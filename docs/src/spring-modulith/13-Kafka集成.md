# 13-Kafka集成

本指南详细讲解 Spring Modulith 2.1.0+ 中与 Apache Kafka 的事件外部化集成。

## Kafka 集成概述

Spring Modulith 2.1.0+ 提供与 Apache Kafka 的深度集成，通过发件箱模式将事件可靠地发布到 Kafka：

- **可靠发布**：确保事件最终发布到 Kafka
- **事务一致性**：Kafka 发布与业务事务保持一致
- **错误恢复**：支持失败重试和死信队列
- **高性能**：批量发布和异步处理

## 依赖配置

### 添加依赖

```xml
<dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-events-api</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-events-kafka</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.kafka</groupId>
    <artifactId>spring-kafka</artifactId>
</dependency>
```

### Maven BOM

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.modulith</groupId>
            <artifactId>spring-modulith-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

## Kafka 配置

### 基本配置

```properties
# Kafka 服务器地址
spring.kafka.bootstrap-servers=localhost:9092

# 启用事件外部化到 Kafka
spring.modulith.events.externalization.enabled=true

# Kafka 外部化配置
spring.modulith.events.externalization.kafka.enabled=true
```

### 高级配置

```properties
# Kafka 生产者配置
spring.kafka.producer.key-serializer=org.apache.kafka.common.serialization.StringSerializer
spring.kafka.producer.value-serializer=org.springframework.kafka.support.serializer.JsonSerializer
spring.kafka.producer.acks=all
spring.kafka.producer.retries=3

# Kafka 消费者配置
spring.kafka.consumer.key-deserializer=org.apache.kafka.common.serialization.StringDeserializer
spring.kafka.consumer.value-deserializer=org.springframework.kafka.support.serializer.JsonDeserializer
spring.kafka.consumer.auto-offset-reset=earliest
spring.kafka.consumer.group-id=modulith-events

# 主题配置
spring.modulith.events.externalization.kafka.topic.prefix=modulith-
spring.modulith.events.externalization.kafka.topic.suffix=-events
```

## 事件发布到 Kafka

### 自动发布

使用 `@Externalized` 注解自动发布到 Kafka：

```java
@Service
public class OrderService {
    
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    public Order createOrder(String customerName, double amount) {
        Order order = new Order(customerName, amount);
        orderRepository.save(order);
        
        // 自动发布到 Kafka
        eventPublisher.publishEvent(new OrderCreated(order));
        
        return order;
    }
    
    @Externalized
    public record OrderCreated(Order order) {}
}
```

### 自定义主题

```java
@Externalized(target = "order-created-topic")
public record OrderCreated(Order order) {}
```

### 条件发布

```java
@Externalized(
    target = "order-created-topic",
    condition = "#{event.order.amount > 1000}"
)
public record OrderCreated(Order order) {}
```

## Kafka 主题管理

### 自动主题创建

```properties
# 启用自动主题创建
spring.kafka.admin.auto-create-topics=true

# 主题分区数
spring.modulith.events.externalization.kafka.topic.partitions=3

# 主题复制因子
spring.modulith.events.externalization.kafka.topic.replication-factor=1
```

### 手动主题配置

```java
@Configuration
class KafkaTopicConfiguration {
    
    @Bean
    NewTopic orderCreatedTopic() {
        return TopicBuilder.name("order-created-topic")
            .partitions(3)
            .replicas(1)
            .build();
    }
}
```

### 主题命名策略

```java
@Configuration
class TopicNamingConfiguration {
    
    @Bean
    TopicNamingStrategy customTopicNaming() {
        return (eventType) -> {
            String simpleName = eventType.getSimpleName();
            return simpleName.toLowerCase().replace("event", "") + "-topic";
        };
    }
}
```

## 序列化配置

### JSON 序列化

```java
@Configuration
class KafkaSerializationConfiguration {
    
    @Bean
    ProducerFactory<String, Object> producerFactory() {
        Map<String, Object> config = new HashMap<>();
        config.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        config.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        config.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        
        return new DefaultKafkaProducerFactory<>(config);
    }
}
```

### 自定义序列化器

```java
public class CustomEventSerializer implements Serializer<Object> {
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    @Override
    public void configure(Map<String, ?> configs, boolean isKey) {
        // 配置逻辑
    }
    
    @Override
    public byte[] serialize(String topic, Object data) {
        try {
            return objectMapper.writeValueAsBytes(data);
        } catch (JsonProcessingException e) {
            throw new SerializationException("Error serializing event", e);
        }
    }
    
    @Override
    public void close() {
        // 清理逻辑
    }
}
```

## 错误处理

### 重试配置

```properties
# Kafka 生产者重试
spring.kafka.producer.retries=3
spring.kafka.producer.retry-backoff-ms=1000

# 发件箱重试
spring.modulith.events.externalization.retry-max-attempts=3
spring.modulith.events.externalization.retry-delay=1000
```

### 死信队列

```java
@Configuration
class DeadLetterConfiguration {
    
    @Bean
    NewTopic deadLetterTopic() {
        return TopicBuilder.name("events-dlt")
            .partitions(1)
            .replicas(1)
            .build();
    }
    
    @Bean
    KafkaListenerContainerFactory<?> kafkaListenerContainerFactory(
        ConcurrentKafkaListenerContainerFactoryConfigurer configurer,
        ConsumerFactory<Object, Object> consumerFactory) {
        
        ConcurrentKafkaListenerContainerFactory<Object, Object> factory = 
            new ConcurrentKafkaListenerContainerFactory<>();
        configurer.configure(factory, consumerFactory);
        
        factory.setErrorHandler(new SeekToCurrentErrorHandler(
            new DeadLetterPublishingRecoverer(),
            new FixedBackOff(1000L, 3L)
        ));
        
        return factory;
    }
}
```

### 自定义错误处理

```java
@Component
public class KafkaErrorHandler implements ErrorHandler {
    
    @Override
    public void handle(Exception e, ConsumerRecord<?, ?> record) {
        log.error("Error processing record: {}", record, e);
        
        // 自定义错误处理逻辑
        if (isRecoverable(e)) {
            retryLater(record);
        } else {
            sendToDeadLetterQueue(record);
        }
    }
}
```

## 性能优化

### 批量发布

```properties
# 批量大小
spring.kafka.producer.batch-size=16384

# 批量发送延迟
spring.kafka.producer.properties.linger.ms=10

# 缓冲区大小
spring.kafka.producer.buffer-memory=33554432
```

### 压缩配置

```properties
# 启用压缩
spring.kafka.producer.compression-type=snappy
```

### 异步发送

```java
@Service
public class AsyncOrderService {
    
    @Async
    public CompletableFuture<Order> createOrderAsync(String customerName, double amount) {
        Order order = new Order(customerName, amount);
        orderRepository.save(order);
        
        eventPublisher.publishEvent(new OrderCreated(order));
        
        return CompletableFuture.completedFuture(order);
    }
}
```

## 监控与观测

### Kafka 指标

```java
@Component
public class KafkaMetrics {
    
    @Autowired
    private MeterRegistry meterRegistry;
    
    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;
    
    @EventListener
    public void handleEventSent(OutboxEventSent event) {
        meterRegistry.counter("kafka.events.sent",
            "topic", event.getTopic(),
            "type", event.getEventType()
        ).increment();
    }
    
    @EventListener
    public void handleEventFailed(OutboxEventFailed event) {
        meterRegistry.counter("kafka.events.failed",
            "topic", event.getTopic(),
            "error", event.getErrorType()
        ).increment();
    }
}
```

### Actuator 集成

```properties
# 启用 Kafka 健康检查
management.health.kafka.enabled=true

# 启用 Kafka 指标
management.metrics.export.prometheus.enabled=true
```

## 测试

### 使用 Embedded Kafka

```xml
<dependency>
    <groupId>org.springframework.kafka</groupId>
    <artifactId>spring-kafka-test</artifactId>
    <scope>test</scope>
</dependency>
```

```java
@ApplicationModuleTest
@EmbeddedKafka(partitions = 1, brokerProperties = {
    "listeners=PLAINTEXT://localhost:9092",
    "port=9092"
})
class KafkaEventTest {
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;
    
    @Autowired
    private Consumer<String, Object> consumer;
    
    @Test
    void shouldPublishEventToKafka() throws Exception {
        Order order = orderService.createOrder("John Doe", 100.0);
        
        // 等待事件发布
        Thread.sleep(1000);
        
        // 验证 Kafka 中的事件
        ConsumerRecord<String, Object> record = 
            KafkaTestUtils.getSingleRecord(consumer, "order-created-topic");
        
        assertThat(record.value()).isInstanceOf(OrderCreated.class);
    }
}
```

### Mock Kafka

```java
@ApplicationModuleTest
class MockKafkaTest {
    
    @MockBean
    private KafkaTemplate<String, Object> kafkaTemplate;
    
    @Autowired
    private OrderService orderService;
    
    @Test
    void shouldPublishToKafka() {
        Order order = orderService.createOrder("John Doe", 100.0);
        
        verify(kafkaTemplate).send(
            eq("order-created-topic"),
            any(OrderCreated.class)
        );
    }
}
```

## 安全配置

### SSL 配置

```properties
# SSL 配置
spring.kafka.properties.security.protocol=SSL
spring.kafka.properties.ssl.truststore.location=/path/to/truststore.jks
spring.kafka.properties.ssl.truststore.password=password
spring.kafka.properties.ssl.keystore.location=/path/to/keystore.jks
spring.kafka.properties.ssl.keystore.password=password
```

### SASL 认证

```properties
# SASL 配置
spring.kafka.properties.security.protocol=SASL_SSL
spring.kafka.properties.sasl.mechanism=PLAIN
spring.kafka.properties.sasl.jaas.config=org.apache.kafka.common.security.plain.PlainLoginModule required username="user" password="password";
```

### ACL 配置

```java
@Configuration
class KafkaAclConfiguration {
    
    @Bean
    AdminClient kafkaAdmin() {
        Map<String, Object> config = new HashMap<>();
        config.put(AdminClientConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        return AdminClient.create(config);
    }
    
    @PostConstruct
    public void setupAcls() {
        // ACL 配置逻辑
    }
}
```

## 最佳实践

### 1. 事件设计

```java
// ✅ 好：简洁的事件
@Externalized(target = "order-created")
public record OrderCreated(UUID orderId, String customerName) {}

// ❌ 差：复杂的事件
@Externalized(target = "order-created")
public record OrderCreated(
    UUID orderId,
    String customerName,
    List<OrderItem> items,
    Address shippingAddress,
    // ... 更多字段
) {}
```

### 2. 主题命名

```java
// ✅ 好：描述性的主题名
@Externalized(target = "order-created-topic")
public record OrderCreated(Order order) {}

// ❌ 差：模糊的主题名
@Externalized(target = "events")
public record OrderCreated(Order order) {}
```

### 3. 错误处理

```java
// ✅ 好：完善的错误处理
@Configuration
class ErrorHandlerConfiguration {
    
    @Bean
    ErrorHandler errorHandler() {
        return new SeekToCurrentErrorHandler(
            new DeadLetterPublishingRecoverer(),
            new FixedBackOff(1000L, 3L)
        );
    }
}

// ❌ 差：忽略错误
// 没有错误处理配置
```

### 4. 监控

```java
// ✅ 好：完善的监控
@Component
public class KafkaMonitor {
    
    @Scheduled(fixedRate = 60000)
    public void monitorKafka() {
        // 监控指标
    }
}

// ❌ 差：无监控
// 没有监控机制
```

### 5. 幂等性

```java
// ✅ 好：幂等的消费者
@KafkaListener(topics = "order-created-topic")
public void handleOrderCreated(OrderCreated event) {
    if (orderRepository.existsById(event.orderId())) {
        return; // 已处理
    }
    processOrder(event);
}

// ❌ 差：非幂等消费者
@KafkaListener(topics = "order-created-topic")
public void handleOrderCreated(OrderCreated event) {
    processOrder(event); // 可能重复处理
}
```

## 故障排查

### Kafka 连接失败

**问题**：无法连接到 Kafka 服务器

**解决方案**：

1. 检查 Kafka 服务器是否运行
2. 验证 bootstrap-servers 配置
3. 检查网络连接
4. 查看防火墙设置

### 事件未发布

**问题**：事件没有发布到 Kafka

**解决方案**：

1. 检查 `@Externalized` 注解
2. 验证 Kafka 配置
3. 查看错误日志
4. 检查发件箱表

### 性能问题

**问题**：Kafka 发布影响性能

**解决方案**：

1. 启用批量发送
2. 使用异步发送
3. 调整批量大小
4. 启用压缩

## 下一步

- 阅读 [14-JDBC集成](./14-JDBC集成.md) 学习 JDBC 事件外部化
- 阅读 [15-Actuator 集成](./15-Actuator集成.md) 学习运行时监控
- 阅读 [16-Micrometer指标](./16-Micrometer指标.md) 学习指标收集