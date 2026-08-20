# 事件处理

Spring Modulith 事件处理详解，基于 Kotlin 2.4.10 的最新特性。

## 事件驱动架构

为了保持应用模块尽可能解耦，它们之间的主要交互手段应该是事件发布和消费。这避免了发起模块需要知道所有潜在的感兴趣的方。

## 发布应用事件

### 使用 ApplicationEventPublisher

```kotlin
@Service
class OrderManagement(
  private val events: ApplicationEventPublisher,
  private val dependency: OrderInternal
) {
  
  @Transactional
  fun complete(order: Order) {
    // 订单聚合的状态转换逻辑
    
    events.publishEvent(OrderCompleted(order.id))
  }
}
```

### 使用 Kotlin 数据类定义事件

```kotlin
data class OrderCompleted(
  val orderId: UUID,
  val completedAt: Instant = Instant.now(),
  val additionalInfo: Map<String, Any> = emptyMap()
) : ApplicationEvent()
```

### 使用协程进行异步事件发布

```kotlin
@Service
class AsyncOrderManagement(
  private val events: ApplicationEventPublisher
) {
  
  @Transactional
  suspend fun completeAsync(order: Order) = withContext(Dispatchers.IO) {
    // 异步处理逻辑
    events.publishEvent(OrderCompleted(order.id))
  }
}
```

## 监听应用事件

### 基本事件监听器

```kotlin
@Component
class OrderEventListener {
  
  @EventListener
  fun handleOrderCompleted(event: OrderCompleted) {
    println("订单完成: ${event.orderId}")
  }
}
```

### 事务性事件监听器

```kotlin
@Component
class InventoryEventListener {
  
  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  fun handleOrderCompleted(event: OrderCompleted) {
    // 在事务提交后处理库存更新
    updateInventoryForOrder(event.orderId)
  }
}
```

### 使用 Kotlin 扩展函数简化监听器

```kotlin
@Component
class ExtendedEventListener {
  
  @EventListener
  fun OrderCompleted.handle() {
    // 使用扩展函数作为事件处理器
    processCompletion()
  }
  
  private fun OrderCompleted.processCompletion() {
    println("处理订单完成: $orderId")
  }
}
```

## 异步事务事件处理 (AML)

### 配置异步事务事件监听器

```kotlin
@Configuration
class ModulithConfig {
  
  @Bean
  fun applicationEventMulticaster(): SimpleApplicationEventMulticaster {
    val multicaster = SimpleApplicationEventMulticaster()
    multicaster.taskExecutor = taskExecutor()
    return multicaster
  }
  
  @Bean
  fun taskExecutor(): TaskExecutor {
    val executor = ThreadPoolTaskExecutor()
    executor.corePoolSize = 5
    executor.maxPoolSize = 10
    executor.setThreadNamePrefix("async-event-")
    executor.initialize()
    return executor
  }
}
```

### 简化的事件监听器声明

Kotlin 2.4.10 支持使用注解组合简化事件监听器：

```kotlin
@Async
@Transactional
@TransactionalEventListener
fun handleOrderEvent(event: OrderCompleted) {
  // 异步事务事件处理
}
```

## 事件 Outbox 模式 (2.1.0 新特性)

### 配置 Outbox 支持

```kotlin
@Configuration
class OutboxConfig {
  
  @Bean
  fun eventOutboxRepository(): EventOutboxRepository {
    return JdbcEventOutboxRepository(dataSource())
  }
}
```

### 使用 Outbox 发布事件

```kotlin
@Service
class OutboxOrderManagement(
  private val events: ApplicationEventPublisher,
  private val outbox: EventOutboxRepository
) {
  
  @Transactional
  fun completeWithOutbox(order: Order) {
    // 业务逻辑
    events.publishEvent(OrderCompleted(order.id))
    
    // 事件会自动通过 Outbox 处理
  }
}
```

### JobRunr 集成

```kotlin
@Configuration
class JobRunrConfig {
  
  @Bean
  fun backgroundJobServer(): BackgroundJobServer {
    return BackgroundJobServerBuilder()
      .andThreadPool(10)
      .build()
  }
}
```

## 使用上下文接收器的事件处理

Kotlin 2.4.10 的上下文接收器特性可以让事件处理更加优雅：

```kotlin
context class EventContext {
  val eventTime: Instant = Instant.now()
  val correlationId: UUID = UUID.randomUUID()
}

@Component
class ContextAwareEventListener {
  
  @EventListener
  context(EventContext::class)
  fun handleOrderCompleted(event: OrderCompleted) {
    println("事件时间: $eventTime")
    println("关联ID: $correlationId")
    println("订单ID: ${event.orderId}")
  }
}
```

## 使用密封类的事件类型

```kotlin
sealed class OrderEvent : ApplicationEvent() {
  abstract val orderId: UUID
}

data class OrderCreated(override val orderId: UUID) : OrderEvent()
data class OrderCompleted(override val orderId: UUID) : OrderEvent()
data class OrderCancelled(override val orderId: UUID, val reason: String) : OrderEvent()

@Component
class SealedClassEventListener {
  
  @EventListener
  fun handleOrderEvent(event: OrderEvent) {
    when (event) {
      is OrderCreated -> handleCreation(event)
      is OrderCompleted -> handleCompletion(event)
      is OrderCancelled -> handleCancellation(event)
    }
  }
  
  private fun handleCreation(event: OrderCreated) {
    println("订单创建: ${event.orderId}")
  }
  
  private fun handleCompletion(event: OrderCompleted) {
    println("订单完成: ${event.orderId}")
  }
  
  private fun handleCancellation(event: OrderCancelled) {
    println("订单取消: ${event.orderId}, 原因: ${event.reason}")
  }
}
```

## 使用解构声明处理复杂事件

```kotlin
data class ComplexOrderEvent(
  val orderId: UUID,
  val customerId: UUID,
  val items: List<OrderItem>,
  val metadata: EventMetadata
) : ApplicationEvent()

data class EventMetadata(
  val timestamp: Instant,
  val source: String,
  val correlationId: UUID
)

@Component
class ComplexEventListener {
  
  @EventListener
  fun handleComplexEvent(event: ComplexOrderEvent) {
    val (orderId, customerId, items, metadata) = event
    val (timestamp, source, correlationId) = metadata
    
    println("订单ID: $orderId")
    println("客户ID: $customerId")
    println("项目数量: ${items.size}")
    println("时间戳: $timestamp")
    println("来源: $source")
    println("关联ID: $correlationId")
  }
}
```

## 使用内联类优化事件性能

```kotlin
@JvmInline
value class EventId(val value: UUID)

data class OptimizedEvent(
  val eventId: EventId,
  val payload: String
) : ApplicationEvent()
```

## 下一步

- [模块测试](../testing/) - 掌握模块级别的集成测试
- [结构验证](../verification/) - 验证应用模块结构
- [基础概念](../fundamentals/) - 了解 Spring Modulith 的核心概念