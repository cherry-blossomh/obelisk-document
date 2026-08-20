# 15-Actuator 集成

本指南详细讲解 Spring Modulith 2.1.0+ 与 Spring Boot Actuator 的集成。

## Actuator 集成概述

Spring Modulith 2.1.0+ 提供与 Spring Boot Actuator 的深度集成，通过专门的端点暴露模块信息和事件统计：

- **模块信息端点**：查看应用模块结构
- **事件统计端点**：监控事件发布和消费
- **健康检查**：验证模块状态
- **指标暴露**：集成 Micrometer 指标

## 依赖配置

### 添加依赖

```xml
<dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-starter-actuator</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

### 完整依赖示例

```xml
<dependencies>
    <!-- Spring Modulith 核心 -->
    <dependency>
        <groupId>org.springframework.modulith</groupId>
        <artifactId>spring-modulith-starter-core</artifactId>
    </dependency>
    
    <!-- Spring Modulith Actuator -->
    <dependency>
        <groupId>org.springframework.modulith</groupId>
        <artifactId>spring-modulith-starter-actuator</artifactId>
    </dependency>
    
    <!-- Spring Boot Actuator -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-actuator</artifactId>
    </dependency>
</dependencies>
```

## 基本配置

### 启用 Actuator 端点

```properties
# 启用所有 Actuator 端点
management.endpoints.web.exposure.include=*

# 或只启用特定端点
management.endpoints.web.exposure.include=health,info,modulith

# 启用 Modulith 专用端点
management.endpoint.modulith.enabled=true
```

### 配置 Modulith 端点

```properties
# Modulith 端点配置
management.endpoint.modulith.enabled=true
management.endpoint.modulith.cache.time-to-live=30s

# 启用运行时验证
spring.modulith.runtime.verification-enabled=true
```

## 模块信息端点

### 访问模块信息

```
GET /actuator/modulith
```

### 响应示例

```json
{
  "modules": [
    {
      "name": "order",
      "displayName": "订单模块",
      "dependencies": ["inventory", "customer"],
      "dependents": [],
      "basePackage": "com.example.order",
      "types": ["domain.Order", "application.OrderService"]
    },
    {
      "name": "inventory",
      "displayName": "库存模块",
      "dependencies": ["product"],
      "dependents": ["order"],
      "basePackage": "com.example.inventory",
      "types": ["domain.Inventory", "application.InventoryService"]
    }
  ],
  "applicationModules": {
    "name": "com.example.DemoApplication",
    "modules": 3,
    "dependencies": 4
  }
}
```

### 单模块信息

```
GET /actuator/modulith/{moduleName}
```

```bash
curl http://localhost:8080/actuator/modulith/order
```

### 响应示例

```json
{
  "name": "order",
  "displayName": "订单模块",
  "dependencies": ["inventory", "customer"],
  "dependents": [],
  "basePackage": "com.example.order",
  "types": [
    "com.example.order.domain.Order",
    "com.example.order.application.OrderService",
    "com.example.order.infrastructure.persistence.OrderRepository"
  ]
}
```

## 事件统计端点

### 访问事件统计

```
GET /actuator/modulith/events
```

### 响应示例

```json
{
  "events": {
    "OrderCreated": {
      "published": 150,
      "consumed": 148,
      "failed": 2,
      "averageProcessingTime": "15ms"
    },
    "InventoryAllocated": {
      "published": 148,
      "consumed": 148,
      "failed": 0,
      "averageProcessingTime": "8ms"
    }
  },
  "totalEvents": {
    "published": 298,
    "consumed": 296,
    "failed": 2
  }
}
```

### 按类型过滤

```
GET /actuator/modulith/events?type=OrderCreated
```

### 按时间范围过滤

```
GET /actuator/modulith/events?from=2024-01-01&to=2024-01-31
```

## 健康检查

### 模块健康检查

```
GET /actuator/health
```

### 自定义健康指示器

```java
@Component
public class ModuleHealthIndicator implements HealthIndicator {
    
    @Autowired
    private ApplicationModules applicationModules;
    
    @Override
    public Health health() {
        try {
            Violations violations = applicationModules.verify();
            
            if (violations.isEmpty()) {
                return Health.up()
                    .withDetail("modules", applicationModules.getModuleNames())
                    .build();
            } else {
                return Health.down()
                    .withDetail("violations", violations.stream()
                        .map(Violation::getDescription)
                        .collect(Collectors.toList()))
                    .build();
            }
        } catch (Exception e) {
            return Health.down(e).build();
        }
    }
}
```

### 模块特定健康检查

```java
@Component
public class OrderModuleHealthIndicator implements HealthIndicator {
    
    @Autowired
    private OrderService orderService;
    
    @Override
    public Health health() {
        try {
            OrderStatus status = orderService.getSystemStatus();
            
            if (status == OrderStatus.HEALTHY) {
                return Health.up()
                    .withDetail("pendingOrders", status.getPendingCount())
                    .withDetail("processingOrders", status.getProcessingCount())
                    .build();
            } else {
                return Health.down()
                    .withDetail("status", status)
                    .build();
            }
        } catch (Exception e) {
            return Health.down(e).build();
        }
    }
}
```

## 自定义端点

### 创建自定义 Modulith 端点

```java
@Endpoint(id = "custom-modulith")
@Component
public class CustomModulithEndpoint {
    
    @Autowired
    private ApplicationModules applicationModules;
    
    @ReadOperation
    public Map<String, Object> customModuleInfo() {
        Map<String, Object> info = new HashMap<>();
        
        applicationModules.forEach(module -> {
            info.put(module.getName(), Map.of(
                "typeCount", module.getTypes().size(),
                "dependencyCount", module.getDependencies().size(),
                "hasCyclicDependency", hasCyclicDependency(module)
            ));
        });
        
        return info;
    }
    
    @ReadOperation
    public Map<String, Object> moduleInfo(@Selector String moduleName) {
        ApplicationModule module = applicationModules.getModule(moduleName);
        
        if (module == null) {
            throw new ModuleNotFoundException(moduleName);
        }
        
        return Map.of(
            "name", module.getName(),
            "typeCount", module.getTypes().size(),
            "dependencies", module.getDependencies()
        );
    }
}
```

### 启用自定义端点

```properties
management.endpoint.custom-modulith.enabled=true
management.endpoints.web.exposure.include=custom-modulith
```

## 指标集成

### Modulith 指标

Spring Modulith 自动暴露以下指标：

- `modulith.modules.count` - 模块总数
- `modulith.events.published` - 发布的事件数
- `modulith.events.consumed` - 消费的事件数
- `modulith.events.failed` - 失败的事件数
- `modulith.events.processing.time` - 事件处理时间

### 访问指标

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
      "value": 150
    }
  ],
  "availableTags": [
    {
      "tag": "type",
      "values": ["OrderCreated", "InventoryAllocated"]
    }
  ]
}
```

### 自定义指标

```java
@Component
public class CustomModulithMetrics {
    
    private final MeterRegistry meterRegistry;
    private final Counter orderCreatedCounter;
    private final Timer orderProcessingTimer;
    
    public CustomModulithMetrics(MeterRegistry meterRegistry) {
        this.meterRegistry = meterRegistry;
        this.orderCreatedCounter = Counter.builder("custom.orders.created")
            .description("Number of orders created")
            .register(meterRegistry);
        this.orderProcessingTimer = Timer.builder("custom.orders.processing.time")
            .description("Time taken to process orders")
            .register(meterRegistry);
    }
    
    @EventListener
    public void handleOrderCreated(OrderCreated event) {
        orderCreatedCounter.increment();
    }
    
    @EventListener
    public void handleOrderProcessed(OrderProcessed event) {
        orderProcessingTimer.record(event.getProcessingTime(), TimeUnit.MILLISECONDS);
    }
}
```

## 信息端点

### 模块信息

```properties
# application.properties
info.app.name=My Modulith Application
info.app.description=Example Spring Modulith application
info.app.version=1.0.0
info.modulith.version=2.1.0
```

### 访问信息

```
GET /actuator/info
```

### 响应示例

```json
{
  "app": {
    "name": "My Modulith Application",
    "description": "Example Spring Modulith application",
    "version": "1.0.0"
  },
  "modulith": {
    "version": "2.1.0",
    "modules": 3
  }
}
```

### 动态信息

```java
@Component
public class ModulithInfoContributor implements InfoContributor {
    
    @Autowired
    private ApplicationModules applicationModules;
    
    @Override
    public void contribute(Info.Builder builder) {
        builder.withDetail("modulith", Map.of(
            "version", "2.1.0",
            "modules", applicationModules.getModuleNames(),
            "moduleCount", applicationModules.stream().count(),
            "dependencies", countDependencies(applicationModules)
        ));
    }
    
    private long countDependencies(ApplicationModules modules) {
        return modules.stream()
            .mapToLong(module -> module.getDependencies().size())
            .sum();
    }
}
```

## 安全配置

### 端点安全

```java
@Configuration
public class ActuatorSecurityConfiguration {
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers("/actuator/info").permitAll()
                .requestMatchers("/actuator/modulith/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .httpBasic(withDefaults());
        
        return http.build();
    }
}
```

### 基于属性的配置

```properties
# Actuator 安全配置
management.endpoints.web.exposure.include=health,info,modulith
management.endpoint.health.show-details=when-authorized

# 基本认证
spring.security.user.name=admin
spring.security.user.password=secret
spring.security.user.roles=ADMIN
```

## 监控与告警

### Prometheus 集成

```properties
# 启用 Prometheus
management.endpoints.web.exposure.include=prometheus
management.metrics.export.prometheus.enabled=true
```

### Grafana 仪表板

创建自定义 Grafana 仪表板监控 Modulith 指标：

```json
{
  "dashboard": {
    "title": "Spring Modulith Monitoring",
    "panels": [
      {
        "title": "Events Published",
        "targets": [
          {
            "expr": "rate(modulith_events_published_total[5m])"
          }
        ]
      },
      {
        "title": "Events Failed",
        "targets": [
          {
            "expr": "rate(modulith_events_failed_total[5m])"
          }
        ]
      }
    ]
  }
}
```

### 告警规则

```yaml
groups:
  - name: modulith_alerts
    rules:
      - alert: HighEventFailureRate
        expr: rate(modulith_events_failed_total[5m]) > 0.1
        for: 5m
        annotations:
          summary: "High event failure rate detected"
      
      - alert: ModuleDependencyViolation
        expr: modulith_violations_total > 0
        annotations:
          summary: "Module dependency violation detected"
```

## 测试

### 端点测试

```java
@ApplicationModuleTest
@AutoConfigureMockMvc
class ActuatorEndpointTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @Test
    void shouldReturnModuleInformation() throws Exception {
        mockMvc.perform(get("/actuator/modulith"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.modules").isArray())
            .andExpect(jsonPath("$.modules[0].name").isNotEmpty());
    }
    
    @Test
    void shouldReturnEventStatistics() throws Exception {
        mockMvc.perform(get("/actuator/modulith/events"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.events").isNotEmpty());
    }
}
```

### 健康检查测试

```java
@ApplicationModuleTest
class HealthCheckTest {
    
    @Autowired
    private HealthEndpoint healthEndpoint;
    
    @Test
    void shouldReturnHealthyStatus() {
        Health health = healthEndpoint.health();
        
        assertThat(health.getStatus()).isEqualTo(Status.UP);
    }
}
```

## 最佳实践

### 1. 端点暴露策略

```properties
# ✅ 好：按需暴露端点
management.endpoints.web.exposure.include=health,info,modulith

# ❌ 差：暴露所有端点
management.endpoints.web.exposure.include=*
```

### 2. 安全配置

```java
// ✅ 好：细粒度安全控制
@Configuration
public class SecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/actuator/health").permitAll()
            .requestMatchers("/actuator/modulith/**").hasRole("ADMIN")
        );
        return http.build();
    }
}

// ❌ 差：无安全控制
// 所有端点都可访问
```

### 3. 指标命名

```java
// ✅ 好：描述性的指标名称
Counter.builder("orders.created.total")
    .description("Total number of orders created")
    .register(meterRegistry);

// ❌ 差：模糊的指标名称
Counter.builder("events")
    .register(meterRegistry);
```

### 4. 健康检查

```java
// ✅ 好：详细的健康检查
@Component
public class DetailedHealthIndicator implements HealthIndicator {
    @Override
    public Health health() {
        return Health.up()
            .withDetail("database", checkDatabase())
            .withDetail("cache", checkCache())
            .withDetail("externalService", checkExternalService())
            .build();
    }
}

// ❌ 差：简单的健康检查
@Component
public class SimpleHealthIndicator implements HealthIndicator {
    @Override
    public Health health() {
        return Health.up().build();
    }
}
```

### 5. 监控频率

```java
// ✅ 好：合理的监控频率
@Scheduled(fixedRate = 60000) // 每分钟
public void monitorMetrics() {
    // 监控逻辑
}

// ❌ 差：过于频繁的监控
@Scheduled(fixedRate = 1000) // 每秒
public void monitorMetrics() {
    // 监控逻辑
}
```

## 故障排查

### 端点不可访问

**问题**：Actuator 端点无法访问

**解决方案**：

1. 检查端点是否启用
2. 验证端口配置
3. 检查安全配置
4. 确认依赖是否正确

### 指标未暴露

**问题**：Modulith 指标未显示

**解决方案**：

1. 确认依赖是否添加
2. 检查 Micrometer 配置
3. 验证指标注册
4. 查看日志错误

### 健康检查失败

**问题**：健康检查始终返回 DOWN

**解决方案**：

1. 检查健康指示器实现
2. 验证依赖服务状态
3. 查看详细错误信息
4. 确认超时配置

## 下一步

- 阅读 [16-Micrometer指标](./16-Micrometer指标.md) 学习指标收集
- 阅读 [17-日志与追踪](./17-日志与追踪.md) 学习分布式追踪
- 阅读 [21-生产环境部署](./21-生产环境部署.md) 学习部署最佳实践