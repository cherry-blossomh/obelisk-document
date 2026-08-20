# 14-JDBC集成

本指南详细讲解 Spring Modulith 2.1.0+ 中与 JDBC 的事件外部化集成。

## JDBC 集成概述

Spring Modulith 2.1.0+ 提供与 JDBC 的深度集成，通过发件箱模式将事件可靠地发布到数据库：

- **可靠发布**：确保事件最终发布到数据库
- **事务一致性**：事件发布与业务事务保持一致
- **跨数据库支持**：支持多种关系型数据库
- **高性能**：批量写入和优化处理

## 依赖配置

### 添加依赖

```xml
<dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-events-api</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-events-jdbc</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
```

### 数据库驱动

```xml
<!-- MySQL -->
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>
</dependency>

<!-- PostgreSQL -->
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
</dependency>

<!-- H2 (测试用) -->
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>test</scope>
</dependency>
```

## 数据库配置

### 基本配置

```properties
# 数据源配置
spring.datasource.url=jdbc:mysql://localhost:3306/modulith
spring.datasource.username=root
spring.datasource.password=password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA 配置
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false

# 启用事件外部化
spring.modulith.events.externalization.enabled=true
```

### 高级配置

```properties
# 连接池配置
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.connection-timeout=30000
spring.datasource.hikari.idle-timeout=600000
spring.datasource.hikari.max-lifetime=1800000

# JDBC 外部化配置
spring.modulith.events.externalization.jdbc.enabled=true
spring.modulith.events.externalization.jdbc.schema-init=true
```

## 发件箱表结构

### 默认表结构

```sql
CREATE TABLE MODULITH_EVENT (
    ID VARCHAR(36) PRIMARY KEY,
    EVENT_TYPE VARCHAR(255) NOT NULL,
    EVENT_DATA BLOB NOT NULL,
    SERIALIZATION_TYPE VARCHAR(50),
    PUBLICATION_DATE TIMESTAMP,
    COMPLETION_DATE TIMESTAMP,
    LISTENER_ID VARCHAR(255),
    RETRY_COUNT INT DEFAULT 0
);

CREATE INDEX IDX_MODULITH_EVENT_PUBLICATION_DATE 
    ON MODULITH_EVENT(PUBLICATION_DATE);
CREATE INDEX IDX_MODULITH_EVENT_COMPLETION_DATE 
    ON MODULITH_EVENT(COMPLETION_DATE);
```

### MySQL 优化表结构

```sql
CREATE TABLE MODULITH_EVENT (
    ID VARCHAR(36) PRIMARY KEY,
    EVENT_TYPE VARCHAR(255) NOT NULL,
    EVENT_DATA JSON NOT NULL,
    SERIALIZATION_TYPE VARCHAR(50),
    PUBLICATION_DATE TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    COMPLETION_DATE TIMESTAMP NULL,
    LISTENER_ID VARCHAR(255),
    RETRY_COUNT INT DEFAULT 0,
    INDEX idx_publication_date (PUBLICATION_DATE),
    INDEX idx_completion_date (COMPLETION_DATE),
    INDEX idx_event_type (EVENT_TYPE)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### PostgreSQL 优化表结构

```sql
CREATE TABLE MODULITH_EVENT (
    ID UUID PRIMARY KEY,
    EVENT_TYPE VARCHAR(255) NOT NULL,
    EVENT_DATA JSONB NOT NULL,
    SERIALIZATION_TYPE VARCHAR(50),
    PUBLICATION_DATE TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    COMPLETION_DATE TIMESTAMP NULL,
    LISTENER_ID VARCHAR(255),
    RETRY_COUNT INT DEFAULT 0
);

CREATE INDEX idx_modulith_event_publication_date 
    ON MODULITH_EVENT(PUBLICATION_DATE);
CREATE INDEX idx_modulith_event_completion_date 
    ON MODULITH_EVENT(COMPLETION_DATE);
CREATE INDEX idx_modulith_event_event_type 
    ON MODULITH_EVENT(EVENT_TYPE);
```

## 事件发布

### 自动发布

```java
@Service
public class OrderService {
    
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    @Transactional
    public Order createOrder(String customerName, double amount) {
        Order order = new Order(customerName, amount);
        orderRepository.save(order);
        
        // 自动写入发件箱
        eventPublisher.publishEvent(new OrderCreated(order));
        
        return order;
    }
    
    @Externalized
    public record OrderCreated(Order order) {}
}
```

### 手动控制

```java
@Service
public class OrderService {
    
    @Autowired
    private OutboxRepository outboxRepository;
    
    @Transactional
    public Order createOrder(String customerName, double amount) {
        Order order = new Order(customerName, amount);
        orderRepository.save(order);
        
        // 手动写入发件箱
        OutboxEvent outboxEvent = new OutboxEvent(
            UUID.randomUUID(),
            "OrderCreated",
            new OrderCreated(order),
            Instant.now()
        );
        outboxRepository.save(outboxEvent);
        
        return order;
    }
}
```

## 事件消费

### JDBC 事件消费

```java
@Service
public class EventConsumerService {
    
    @Autowired
    private OutboxRepository outboxRepository;
    
    @Scheduled(fixedRate = 5000)
    @Transactional
    public void consumeEvents() {
        List<OutboxEvent> events = outboxRepository
            .findUnprocessedEvents(100);
        
        for (OutboxEvent event : events) {
            try {
                processEvent(event);
                outboxRepository.markAsProcessed(event.getId());
            } catch (Exception e) {
                log.error("Failed to process event: {}", event.getId(), e);
                outboxRepository.incrementRetryCount(event.getId());
            }
        }
    }
    
    private void processEvent(OutboxEvent event) {
        if (event.getEventType().equals("OrderCreated")) {
            OrderCreated orderCreated = event.deserialize(OrderCreated.class);
            // 处理订单创建事件
        }
    }
}
```

### 多消费者支持

```java
@Service
public class MultiConsumerService {
    
    @Scheduled(fixedRate = 5000)
    @Transactional
    public void consumeOrderEvents() {
        List<OutboxEvent> events = outboxRepository
            .findUnprocessedEventsByType("OrderCreated", 50);
        
        processEvents(events, "order-consumer");
    }
    
    @Scheduled(fixedRate = 5000)
    @Transactional
    public void consumeInventoryEvents() {
        List<OutboxEvent> events = outboxRepository
            .findUnprocessedEventsByType("InventoryAllocated", 50);
        
        processEvents(events, "inventory-consumer");
    }
}
```

## 序列化配置

### JSON 序列化

```java
@Configuration
class JdbcSerializationConfiguration {
    
    @Bean
    EventSerializer jsonEventSerializer() {
        return new JsonEventSerializer();
    }
}

public class JsonEventSerializer implements EventSerializer {
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    @Override
    public String serialize(Object event) {
        try {
            return objectMapper.writeValueAsString(event);
        } catch (JsonProcessingException e) {
            throw new EventSerializationException(e);
        }
    }
    
    @Override
    public Object deserialize(String serialized, Class<?> type) {
        try {
            return objectMapper.readValue(serialized, type);
        } catch (JsonProcessingException e) {
            throw new EventDeserializationException(e);
        }
    }
}
```

### JDBC 特定序列化

```java
public class JdbcEventSerializer implements EventSerializer {
    
    @Override
    public String serialize(Object event) {
        // JDBC 特定序列化逻辑
        if (event instanceof Serializable) {
            return serializeToBase64((Serializable) event);
        }
        return serializeToJson(event);
    }
    
    @Override
    public Object deserialize(String serialized, Class<?> type) {
        // JDBC 特定反序列化逻辑
        if (Serializable.class.isAssignableFrom(type)) {
            return deserializeFromBase64(serialized, type);
        }
        return deserializeFromJson(serialized, type);
    }
}
```

## 性能优化

### 批量处理

```java
@Service
public class BatchEventProcessor {
    
    @Scheduled(fixedRate = 5000)
    @Transactional
    public void processBatch() {
        List<OutboxEvent> events = outboxRepository
            .findUnprocessedEvents(1000);
        
        if (events.isEmpty()) {
            return;
        }
        
        // 批量处理
        List<OutboxEvent> processedEvents = new ArrayList<>();
        for (OutboxEvent event : events) {
            try {
                processEvent(event);
                processedEvents.add(event);
            } catch (Exception e) {
                log.error("Failed to process event: {}", event.getId(), e);
                outboxRepository.incrementRetryCount(event.getId());
            }
        }
        
        // 批量更新
        outboxRepository.markAsProcessedBatch(processedEvents);
    }
}
```

### 批量写入

```java
@Service
public class BatchEventWriter {
    
    @Autowired
    private OutboxRepository outboxRepository;
    
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    @Transactional
    public void createOrdersBatch(List<CreateOrderCommand> commands) {
        List<Order> orders = new ArrayList<>();
        List<OutboxEvent> outboxEvents = new ArrayList<>();
        
        for (CreateOrderCommand command : commands) {
            Order order = new Order(command);
            orders.add(order);
            
            OutboxEvent outboxEvent = new OutboxEvent(
                UUID.randomUUID(),
                "OrderCreated",
                new OrderCreated(order),
                Instant.now()
            );
            outboxEvents.add(outboxEvent);
        }
        
        // 批量保存
        orderRepository.saveAll(orders);
        outboxRepository.saveAll(outboxEvents);
    }
}
```

### 索引优化

```sql
-- 为常用查询添加索引
CREATE INDEX idx_modulith_event_unprocessed 
    ON MODULITH_EVENT(COMPLETION_DATE) 
    WHERE COMPLETION_DATE IS NULL;

CREATE INDEX idx_modulith_event_by_type 
    ON MODULITH_EVENT(EVENT_TYPE, PUBLICATION_DATE);
```

## 错误处理

### 重试机制

```java
@Service
public class RetryableEventProcessor {
    
    @Scheduled(fixedRate = 5000)
    @Transactional
    public void processWithRetry() {
        List<OutboxEvent> events = outboxRepository
            .findFailedEvents(50);
        
        for (OutboxEvent event : events) {
            if (event.getRetryCount() < 3) {
                try {
                    processEvent(event);
                    outboxRepository.markAsProcessed(event.getId());
                } catch (Exception e) {
                    log.error("Retry failed for event: {}", event.getId(), e);
                    outboxRepository.incrementRetryCount(event.getId());
                }
            } else {
                // 超过最大重试次数，转移到错误表
                outboxRepository.moveToErrorTable(event.getId());
            }
        }
    }
}
```

### 错误表

```sql
CREATE TABLE MODULITH_EVENT_ERROR (
    ID VARCHAR(36) PRIMARY KEY,
    EVENT_TYPE VARCHAR(255) NOT NULL,
    EVENT_DATA BLOB NOT NULL,
    ERROR_MESSAGE TEXT,
    ERROR_TIMESTAMP TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    RETRY_COUNT INT DEFAULT 0
);
```

### 死信队列

```java
@Service
public class DeadLetterService {
    
    @Autowired
    private OutboxErrorRepository errorRepository;
    
    @Scheduled(cron = "0 0 * * * ?") // 每小时
    public void processDeadLetters() {
        List<OutboxEventError> errors = errorRepository
            .findRecentErrors(100);
        
        for (OutboxEventError error : errors) {
            // 尝试重新处理或通知管理员
            alertService.notifyError(error);
        }
    }
}
```

## 监控与观测

### 发件箱监控

```java
@Component
public class OutboxMonitor {
    
    @Autowired
    private OutboxRepository outboxRepository;
    
    @Scheduled(fixedRate = 60000)
    public void monitorOutbox() {
        long unprocessedCount = outboxRepository.countUnprocessed();
        long failedCount = outboxRepository.countFailed();
        long totalProcessed = outboxRepository.countProcessed();
        
        log.info("Outbox status - Unprocessed: {}, Failed: {}, Processed: {}", 
            unprocessedCount, failedCount, totalProcessed);
        
        if (unprocessedCount > 1000) {
            log.warn("Large backlog of unprocessed events: {}", unprocessedCount);
        }
    }
}
```

### 性能指标

```java
@Component
public class JdbcEventMetrics {
    
    private final MeterRegistry meterRegistry;
    
    @EventListener
    public void handleEventWritten(OutboxEventWritten event) {
        meterRegistry.counter("jdbc.events.written").increment();
    }
    
    @EventListener
    public void handleEventProcessed(OutboxEventProcessed event) {
        meterRegistry.counter("jdbc.events.processed").increment();
        meterRegistry.timer("jdbc.events.processing.time")
            .record(event.getProcessingTime(), TimeUnit.MILLISECONDS);
    }
    
    @EventListener
    public void handleEventFailed(OutboxEventFailed event) {
        meterRegistry.counter("jdbc.events.failed").increment();
    }
}
```

## 数据库特定配置

### MySQL 配置

```properties
# MySQL 特定配置
spring.datasource.url=jdbc:mysql://localhost:3306/modulith?useSSL=false&serverTimezone=UTC
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# MySQL 连接池优化
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=10
```

### PostgreSQL 配置

```properties
# PostgreSQL 特定配置
spring.datasource.url=jdbc:postgresql://localhost:5432/modulith
spring.datasource.driver-class-name=org.postgresql.Driver

# PostgreSQL 连接池优化
spring.datasource.hikari.maximum-pool-size=15
spring.datasource.hikari.minimum-idle=5
```

### H2 配置（测试）

```properties
# H2 测试配置
spring.datasource.url=jdbc:h2:mem:testdb
spring.datasource.driver-class-name=org.h2.Driver
spring.jpa.hibernate.ddl-auto=create-drop
```

## 测试

### 发件箱测试

```java
@ApplicationModuleTest
@DataJpaTest
class JdbcOutboxTest {
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private OutboxRepository outboxRepository;
    
    @Test
    void shouldWriteEventToOutbox() {
        Order order = orderService.createOrder("John Doe", 100.0);
        
        List<OutboxEvent> events = outboxRepository.findAll();
        
        assertThat(events).hasSize(1);
        assertThat(events.get(0).getEventType())
            .isEqualTo("OrderCreated");
    }
}
```

### 事件消费测试

```java
@ApplicationModuleTest
class JdbcEventConsumptionTest {
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private EventConsumerService eventConsumerService;
    
    @Autowired
    private OutboxRepository outboxRepository;
    
    @Test
    void shouldConsumeEventFromOutbox() {
        Order order = orderService.createOrder("John Doe", 100.0);
        
        // 手动触发消费
        eventConsumerService.consumeEvents();
        
        // 验证事件已处理
        OutboxEvent event = outboxRepository.findById(order.getId()).orElse(null);
        assertThat(event).isNotNull();
        assertThat(event.getCompletionDate()).isNotNull();
    }
}
```

## 最佳实践

### 1. 表结构设计

```sql
-- ✅ 好：优化的表结构
CREATE TABLE MODULITH_EVENT (
    ID UUID PRIMARY KEY,
    EVENT_TYPE VARCHAR(255) NOT NULL,
    EVENT_DATA JSONB NOT NULL,
    PUBLICATION_DATE TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    COMPLETION_DATE TIMESTAMP NULL,
    RETRY_COUNT INT DEFAULT 0,
    INDEX idx_unprocessed (COMPLETION_DATE) WHERE COMPLETION_DATE IS NULL
);

-- ❌ 差：缺少索引
CREATE TABLE MODULITH_EVENT (
    ID VARCHAR(36) PRIMARY KEY,
    EVENT_TYPE VARCHAR(255),
    EVENT_DATA TEXT
);
```

### 2. 批量处理

```java
// ✅ 好：批量处理
@Scheduled(fixedRate = 5000)
public void processBatch() {
    List<OutboxEvent> events = outboxRepository.findUnprocessedEvents(100);
    processBatch(events);
}

// ❌ 差：逐个处理
@Scheduled(fixedRate = 5000)
public void processSingle() {
    OutboxEvent event = outboxRepository.findFirstUnprocessed();
    processEvent(event);
}
```

### 3. 错误处理

```java
// ✅ 好：完善的错误处理
@Service
public class ErrorHandlingService {
    
    @Scheduled(fixedRate = 5000)
    public void processWithRetry() {
        List<OutboxEvent> events = outboxRepository.findFailedEvents(50);
        
        for (OutboxEvent event : events) {
            if (event.getRetryCount() < 3) {
                retryEvent(event);
            } else {
                moveToErrorTable(event);
            }
        }
    }
}

// ❌ 差：忽略错误
@Service
public class NoErrorHandlingService {
    
    @Scheduled(fixedRate = 5000)
    public void process() {
        List<OutboxEvent> events = outboxRepository.findUnprocessedEvents(50);
        
        for (OutboxEvent event : events) {
            try {
                processEvent(event);
            } catch (Exception e) {
                // 忽略错误
            }
        }
    }
}
```

### 4. 监控

```java
// ✅ 好：完善的监控
@Component
public class OutboxMonitor {
    
    @Scheduled(fixedRate = 60000)
    public void monitor() {
        long unprocessed = outboxRepository.countUnprocessed();
        long failed = outboxRepository.countFailed();
        
        log.info("Outbox status - Unprocessed: {}, Failed: {}", unprocessed, failed);
        
        if (unprocessed > 1000) {
            alertService.sendAlert("High backlog");
        }
    }
}

// ❌ 差：无监控
// 没有监控机制
```

### 5. 数据清理

```java
// ✅ 好：定期清理
@Scheduled(cron = "0 0 2 * * ?") // 每天凌晨2点
public void cleanup() {
    LocalDateTime cutoff = LocalDateTime.now().minusDays(7);
    outboxRepository.deleteProcessedBefore(cutoff);
}

// ❌ 差：不清理
// 表会无限增长
```

## 故障排查

### 连接池耗尽

**问题**：数据库连接池耗尽

**解决方案**：

1. 增加连接池大小
2. 优化查询性能
3. 减少事务持有时间
4. 检查连接泄漏

### 表锁问题

**问题**：发件箱表锁导致性能问题

**解决方案**：

1. 使用合适的隔离级别
2. 优化批量操作
3. 减少锁持有时间
4. 考虑分区表

### 序列化失败

**问题**：事件序列化失败

**解决方案**：

1. 检查事件类可序列化
2. 验证序列化器配置
3. 处理序列化异常
4. 使用兼容的序列化格式

## 下一步

- 阅读 [15-Actuator 集成](./15-Actuator集成.md) 学习运行时监控
- 阅读 [16-Micrometer指标](./16-Micrometer指标.md) 学习指标收集
- 阅读 [17-日志与追踪](./17-日志与追踪.md) 学习分布式追踪