# 16-Micrometer指标

本指南详细讲解 Spring Modulith 2.1.0+ 与 Micrometer 的指标集成。

## Micrometer 集成概述

Spring Modulith 2.1.0+ 提供与 Micrometer 的深度集成，自动收集模块和事件相关的指标：

- **事件指标**：跟踪事件发布、消费和失败
- **模块指标**：监控模块交互和依赖
- **性能指标**：测量事件处理时间
- **自定义指标**：支持业务指标定义

## 依赖配置

### 添加依赖

```xml
<dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-starter-core</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
```

### 其他注册表支持

```xml
<!-- Atlas -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-atlas</artifactId>
</dependency>

<!-- Datadog -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-datadog</artifactId>
</dependency>

<!-- Influx -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-influx</artifactId>
</dependency>

<!-- Graphite -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-graphite</artifactId>
</dependency>
```

## 基本配置

### 启用指标

```properties
# 启用 Micrometer
management.metrics.enabled=true

# 启用 Modulith 指标
management.metrics.export.prometheus.enabled=true

# 启用 Actuator 端点
management.endpoints.web.exposure.include=prometheus,metrics,health
```

### 全局配置

```properties
# 应用名称
management.metrics.tags.application=modulith-app

# 指标导出间隔
management.metrics.export.step=1m

# 启用百分位直方图
management.metrics.distribution.percentiles-histogram.http.server.requests=true
```

## 内置指标

### 事件指标

Spring Modulith 自动收集以下事件指标：

- `modulith.events.published` - 发布的事件总数
- `modulith.events.consumed` - 消费的事件总数
- `modulith.events.failed` - 失败的事件总数
- `modulith.events.processing.time` - 事件处理时间

### 模块指标

- `modulith.modules.count` - 模块总数
- `modulith.modules.dependencies` - 模块依赖数
- `modulith.modules.violations` - 架构违规数

### 访问指标

```
GET /actuator/metrics
```

### 查看特定指标

```
GET /actuator/metrics/modulith.events.published
```

### 响应示例

```json
{
  "name": "modulith.events.published",
  "description": "Number of events published",
  "measurements": [
    {
      "statistic": "COUNT",
      "value": 150.0
    }
  ],
  "availableTags": [
    {
      "tag": "type",
      "values": ["OrderCreated", "InventoryAllocated", "NotificationSent"]
    },
    {
      "tag": "module",
      "values": ["order", "inventory", "notification"]
    }
  ]
}
```

## 自定义指标

### 计数器指标

```java
@Component
public class OrderMetrics {
    
    private final Counter orderCreatedCounter;
    private final Counter orderCancelledCounter;
    
    public OrderMetrics(MeterRegistry meterRegistry) {
        this.orderCreatedCounter = Counter.builder("orders.created")
            .description("Number of orders created")
            .tag("type", "order")
            .register(meterRegistry);
        
        this.orderCancelledCounter = Counter.builder("orders.cancelled")
            .description("Number of orders cancelled")
            .tag("type", "order")
            .register(meterRegistry);
    }
    
    @EventListener
    public void handleOrderCreated(OrderCreated event) {
        orderCreatedCounter.increment(
            Tags.of("customer", event.order().getCustomerName())
        );
    }
    
    @EventListener
    public void handleOrderCancelled(OrderCancelled event) {
        orderCancelledCounter.increment(
            Tags.of("reason", event.reason())
        );
    }
}
```

### 计时器指标

```java
@Component
public class ProcessingMetrics {
    
    private final Timer orderProcessingTimer;
    private final Timer inventoryAllocationTimer;
    
    public ProcessingMetrics(MeterRegistry meterRegistry) {
        this.orderProcessingTimer = Timer.builder("orders.processing.time")
            .description("Time taken to process orders")
            .tag("type", "order")
            .register(meterRegistry);
        
        this.inventoryAllocationTimer = Timer.builder("inventory.allocation.time")
            .description("Time taken to allocate inventory")
            .tag("type", "inventory")
            .register(meterRegistry);
    }
    
    @EventListener
    public void handleOrderProcessed(OrderProcessed event) {
        orderProcessingTimer.record(
            event.getProcessingTime(), 
            TimeUnit.MILLISECONDS,
            Tags.of("status", event.getStatus().name())
        );
    }
}
```

### 仪表指标

```java
@Component
public class GaugeMetrics {
    
    private final AtomicLong pendingOrders = new AtomicLong(0);
    private final AtomicLong activeConnections = new AtomicLong(0);
    
    public GaugeMetrics(MeterRegistry meterRegistry) {
        Gauge.builder("orders.pending", pendingOrders, AtomicLong::get)
            .description("Number of pending orders")
            .register(meterRegistry);
        
        Gauge.builder("connections.active", activeConnections, AtomicLong::get)
            .description("Number of active connections")
            .register(meterRegistry);
    }
    
    @EventListener
    public void handleOrderCreated(OrderCreated event) {
        pendingOrders.incrementAndGet();
    }
    
    @EventListener
    public void handleOrderCompleted(OrderCompleted event) {
        pendingOrders.decrementAndGet();
    }
}
```

### 分布摘要指标

```java
@Component
public class DistributionMetrics {
    
    private final DistributionSummary orderAmountSummary;
    
    public DistributionMetrics(MeterRegistry meterRegistry) {
        this.orderAmountSummary = DistributionSummary.builder("orders.amount")
            .description("Distribution of order amounts")
            .tag("currency", "USD")
            .register(meterRegistry);
    }
    
    @EventListener
    public void handleOrderCreated(OrderCreated event) {
        orderAmountSummary.record(event.order().getAmount());
    }
}
```

## 事件处理指标

### 处理时间分布

```java
@Component
public class EventProcessingMetrics {
    
    private final MeterRegistry meterRegistry;
    
    public EventProcessingMetrics(MeterRegistry meterRegistry) {
        this.meterRegistry = meterRegistry;
    }
    
    @ApplicationModuleListener
    public void handleOrderCreated(OrderCreated event) {
        Timer.Sample sample = Timer.start(meterRegistry);
        
        try {
            processOrder(event);
            sample.stop(Timer.builder("event.processing.time")
                .tag("event", "OrderCreated")
                .tag("status", "success")
                .register(meterRegistry));
        } catch (Exception e) {
            sample.stop(Timer.builder("event.processing.time")
                .tag("event", "OrderCreated")
                .tag("status", "failed")
                .register(meterRegistry));
            
            meterRegistry.counter("event.processing.errors",
                "event", "OrderCreated",
                "error", e.getClass().getSimpleName()
            ).increment();
        }
    }
}
```

### 批量处理指标

```java
@Component
public class BatchProcessingMetrics {
    
    private final MeterRegistry meterRegistry;
    
    @Scheduled(fixedRate = 5000)
    public void processBatch() {
        Timer.Sample sample = Timer.start(meterRegistry);
        
        try {
            List<OutboxEvent> events = outboxRepository.findUnprocessedEvents(100);
            
            meterRegistry.counter("batch.processing.started",
                "size", String.valueOf(events.size())
            ).increment();
            
            processEvents(events);
            
            sample.stop(Timer.builder("batch.processing.time")
                .tag("status", "success")
                .register(meterRegistry));
            
            meterRegistry.counter("batch.processing.completed",
                "size", String.valueOf(events.size())
            ).increment();
            
        } catch (Exception e) {
            sample.stop(Timer.builder("batch.processing.time")
                .tag("status", "failed")
                .register(meterRegistry));
            
            meterRegistry.counter("batch.processing.errors").increment();
        }
    }
}
```

## 模块交互指标

### 模块调用计数

```java
@Component
public class ModuleInteractionMetrics {
    
    private final MeterRegistry meterRegistry;
    
    public ModuleInteractionMetrics(MeterRegistry meterRegistry) {
        this.meterRegistry = meterRegistry;
    }
    
    @Around("@annotation(org.springframework.modulith.ApplicationModuleListener)")
    public Object trackModuleCall(ProceedingJoinPoint joinPoint) throws Throwable {
        String sourceModule = getSourceModule(joinPoint);
        String targetModule = getTargetModule(joinPoint);
        
        Timer.Sample sample = Timer.start(meterRegistry);
        
        try {
            Object result = joinPoint.proceed();
            
            sample.stop(Timer.builder("module.call.time")
                .tag("source", sourceModule)
                .tag("target", targetModule)
                .tag("status", "success")
                .register(meterRegistry));
            
            meterRegistry.counter("module.call.count",
                "source", sourceModule,
                "target", targetModule
            ).increment();
            
            return result;
        } catch (Exception e) {
            sample.stop(Timer.builder("module.call.time")
                .tag("source", sourceModule)
                .tag("target", targetModule)
                .tag("status", "failed")
                .register(meterRegistry));
            
            meterRegistry.counter("module.call.errors",
                "source", sourceModule,
                "target", targetModule,
                "error", e.getClass().getSimpleName()
            ).increment();
            
            throw e;
        }
    }
}
```

### 依赖关系指标

```java
@Component
public class DependencyMetrics {
    
    @Autowired
    private ApplicationModules applicationModules;
    
    @Autowired
    private MeterRegistry meterRegistry;
    
    @Scheduled(fixedRate = 60000)
    public void reportDependencyMetrics() {
        applicationModules.forEach(module -> {
            String moduleName = module.getName();
            
            // 依赖计数
            meterRegistry.gauge("module.dependencies.count", 
                module.getDependencies().size(),
                Tags.of("module", moduleName));
            
            // 被依赖计数
            meterRegistry.gauge("module.dependents.count",
                module.getDependents().size(),
                Tags.of("module", moduleName));
            
            // 类型计数
            meterRegistry.gauge("module.types.count",
                module.getTypes().size(),
                Tags.of("module", moduleName));
        });
    }
}
```

## Prometheus 配置

### Prometheus 端点

```properties
# 启用 Prometheus 端点
management.endpoints.web.exposure.include=prometheus

# Prometheus 配置
management.metrics.export.prometheus.enabled=true
management.metrics.export.prometheus.step=1m
management.metrics.export.prometheus.descriptions=true
```

### 自定义 Prometheus 配置

```java
@Configuration
public class PrometheusConfiguration {
    
    @Bean
    MeterRegistryCustomizer<PrometheusMeterRegistry> prometheusMetricsCommonTags() {
        return registry -> registry.config().commonTags(
            "application", "modulith-app",
            "region", System.getenv().getOrDefault("REGION", "default"),
            "environment", System.getenv().getOrDefault("ENV", "dev")
        );
    }
}
```

### Prometheus 抓取配置

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'spring-modulith'
    metrics_path: '/actuator/prometheus'
    scrape_interval: 15s
    static_configs:
      - targets: ['localhost:8080']
```

## Grafana 仪表板

### 基础仪表板配置

```json
{
  "dashboard": {
    "title": "Spring Modulith Metrics",
    "panels": [
      {
        "title": "Events Published Rate",
        "targets": [
          {
            "expr": "rate(modulith_events_published_total[5m])",
            "legendFormat": "{{type}}"
          }
        ]
      },
      {
        "title": "Events Processing Time",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(event_processing_time_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Module Calls",
        "targets": [
          {
            "expr": "rate(module_call_count_total[5m])",
            "legendFormat": "{{source}} -> {{target}}"
          }
        ]
      }
    ]
  }
}
```

### 自定义仪表板

```java
@Component
public class GrafanaDashboardConfiguration {
    
    @Value("${grafana.url}")
    private String grafanaUrl;
    
    @Value("${grafana.api-key}")
    private String apiKey;
    
    @PostConstruct
    public void uploadDashboard() {
        RestTemplate restTemplate = new RestTemplate();
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);
        
        HttpEntity<String> request = new HttpEntity<>(
            loadDashboardJson(), 
            headers
        );
        
        restTemplate.postForLocation(
            grafanaUrl + "/api/dashboards/db",
            request
        );
    }
    
    private String loadDashboardJson() {
        // 加载仪表板 JSON 配置
        return "{}";
    }
}
```

## 性能优化

### 指标采样配置

```properties
# 减少高频指标的采样频率
management.metrics.enable.spring.jpa=false
management.metrics.enable.spring.web=false

# 启用关键指标
management.metrics.enable.modulith=true
management.metrics.enable.process.cpu=true
management.metrics.enable.jvm=true
```

### 批量指标更新

```java
@Component
public class BatchMetricsUpdater {
    
    private final MeterRegistry meterRegistry;
    private final Map<String, Double> metricBuffer = new ConcurrentHashMap<>();
    
    @Scheduled(fixedRate = 10000) // 每10秒批量更新
    public void flushMetrics() {
        metricBuffer.forEach((name, value) -> {
            meterRegistry.counter(name).increment(value);
        });
        metricBuffer.clear();
    }
    
    public void incrementMetric(String name, double value) {
        metricBuffer.merge(name, value, Double::sum);
    }
}
```

## 测试

### 指标测试

```java
@ApplicationModuleTest
class MetricsTest {
    
    @Autowired
    private MeterRegistry meterRegistry;
    
    @Autowired
    private OrderService orderService;
    
    @Test
    void shouldRecordOrderCreatedMetric() {
        // 清除现有指标
        meterRegistry.clear();
        
        orderService.createOrder("John Doe", 100.0);
        
        // 验证指标
        Counter counter = meterRegistry.counter("orders.created");
        assertThat(counter.count()).isGreaterThan(0);
    }
    
    @Test
    void shouldRecordProcessingTime() {
        meterRegistry.clear();
        
        orderService.createOrder("John Doe", 100.0);
        
        Timer timer = meterRegistry.timer("orders.processing.time");
        assertThat(timer.count()).isGreaterThan(0);
        assertThat(timer.totalTime(TimeUnit.MILLISECONDS)).isPositive();
    }
}
```

### Mock MeterRegistry

```java
@ApplicationModuleTest
class MockMetricsTest {
    
    @Bean
    @Primary
    MeterRegistry mockMeterRegistry() {
        return new SimpleMeterRegistry();
    }
    
    @Test
    void shouldUseMockRegistry() {
        MeterRegistry registry = applicationContext.getBean(MeterRegistry.class);
        assertThat(registry).isInstanceOf(SimpleMeterRegistry.class);
    }
}
```

## 最佳实践

### 1. 指标命名

```java
// ✅ 好：描述性的指标名称
Counter.builder("orders.created.total")
    .description("Total number of orders created")
    .register(meterRegistry);

// ❌ 差：模糊的指标名称
Counter.builder("events")
    .register(meterRegistry);
```

### 2. 标签使用

```java
// ✅ 好：有意义的标签
Counter.builder("orders.created")
    .tag("customer", customerName)
    .tag("region", region)
    .register(meterRegistry);

// ❌ 差：高基数标签
Counter.builder("orders.created")
    .tag("orderId", orderId) // 每个订单一个标签
    .register(meterRegistry);
```

### 3. 指标粒度

```java
// ✅ 好：适当的粒度
Timer.builder("order.processing.time")
    .description("Order processing time")
    .tag("status", "success")
    .register(meterRegistry);

// ❌ 差：过细的粒度
Timer.builder("order.processing.time.step1")
    .register(meterRegistry);
Timer.builder("order.processing.time.step2")
    .register(meterRegistry);
```

### 4. 性能考虑

```java
// ✅ 好：异步指标更新
@Async
public void recordMetricAsync(String name, double value) {
    meterRegistry.counter(name).increment(value);
}

// ❌ 差：同步指标更新影响性能
public void processOrder(Order order) {
    // 处理逻辑
    meterRegistry.counter("orders.processed").increment(); // 同步调用
}
```

### 5. 指标清理

```java
// ✅ 好：定期清理无用指标
@Scheduled(cron = "0 0 3 * * ?") // 每天凌晨3点
public void cleanupMetrics() {
    meterRegistry.getMeters().stream()
        .filter(meter -> shouldCleanup(meter))
        .forEach(meterRegistry::remove);
}
```

## 故障排查

### 指标未显示

**问题**：自定义指标未在 Prometheus 中显示

**解决方案**：

1. 确认指标已注册到 MeterRegistry
2. 检查 Prometheus 抓取配置
3. 验证标签基数是否过高
4. 查看应用日志错误

### 性能影响

**问题**：指标收集影响应用性能

**解决方案**：

1. 减少高频指标采样
2. 使用异步指标更新
3. 优化标签使用
4. 禁用不必要的指标

### 内存泄漏

**问题**：指标收集导致内存泄漏

**解决方案**：

1. 避免高基数标签
2. 定期清理无用指标
3. 使用批处理更新
4. 监控 MeterRegistry 大小

## 下一步

- 阅读 [17-日志与追踪](./17-日志与追踪.md) 学习分布式追踪
- 阅读 [21-生产环境部署](./21-生产环境部署.md) 学习部署最佳实践
- 阅读 [22-监控与告警](./22-监控与告警.md) 学习监控告警