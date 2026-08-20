# 模块测试

Spring Modulith 模块集成测试详解，基于 Kotlin 2.4.10 的最新特性。

## @ApplicationModuleTest 注解

Spring Modulith 提供了 `@ApplicationModuleTest` 注解来简化应用模块集成测试的定义。

### 基本测试结构

```kotlin
@ApplicationModuleTest
class OrderModuleTest {
  
  @Test
  fun someModuleIntegrationTest(scenario: Scenario) {
    // 使用 Scenario API 定义集成测试
  }
}
```

## Scenario API

Scenario API 提供了一种简洁的方式来定义模块集成测试的步骤。

### 定义测试场景

```kotlin
@ApplicationModuleTest
class OrderModuleTest {
  
  @Test
  fun orderCompletionFlow(scenario: Scenario) {
    // 1. 定义系统刺激
    scenario.publish(OrderCompleted(orderId = UUID.randomUUID()))
      // 2. 自定义执行细节
      .andWait { 
        // 3. 定义预期结果
        it.contains(OrderProcessingCompleted::class.java)
      }
  }
}
```

### 使用 Kotlin 扩展函数简化测试

```kotlin
// Scenario 扩展函数
fun Scenario.publishAndVerify(event: ApplicationEvent): Scenario {
  return this.publish(event).andWait {
    it.contains(event::class.java)
  }
}

// 使用扩展函数
@ApplicationModuleTest
class ExtendedScenarioTest {
  
  @Test
  fun testWithExtension(scenario: Scenario) {
    scenario.publishAndVerify(OrderCompleted(UUID.randomUUID()))
  }
}
```

## 测试步骤

### 1. 定义刺激

```kotlin
// 发布事件
scenario.publish(OrderCompleted(orderId = UUID.randomUUID()))

// 调用 Bean
scenario.stimulate { 
  orderManagement.complete(testOrder)
}
```

### 2. 自定义执行细节

```kotlin
scenario.publish(OrderCompleted(orderId))
  .andWait { 
    it.timeout(Duration.ofSeconds(5))
  }
```

### 3. 定义预期结果

```kotlin
scenario.publish(OrderCompleted(orderId))
  .andWait { 
    it.contains(OrderProcessingCompleted::class.java)
    it.containsExactly(2, OrderItemProcessed::class.java)
  }
```

### 4. 额外验证

```kotlin
scenario.publish(OrderCompleted(orderId))
  .andWait { 
    it.contains(OrderProcessingCompleted::class.java)
  }
  .andVerify { events ->
    events.forEach { event ->
      val completedEvent = event as OrderProcessingCompleted
      assertThat(completedEvent.orderId).isEqualTo(orderId)
    }
  }
```

## Kotlin 2.4.10 特性在测试中的应用

### 使用协程进行异步测试

```kotlin
@ApplicationModuleTest
class AsyncModuleTest {
  
  @Test
  fun asyncEventHandling(scenario: Scenario) = runTest {
    val orderId = UUID.randomUUID()
    
    // 使用协程发布事件
    scenario.publish(OrderCompleted(orderId))
      .andWait {
        it.contains(OrderProcessingCompleted::class.java)
      }
  }
}
```

### 使用密封类测试多种事件

```kotlin
sealed class TestEvent : ApplicationEvent() {
  abstract val testId: UUID
}

data class EventA(override val testId: UUID) : TestEvent()
data class EventB(override val testId: UUID) : TestEvent()

@ApplicationModuleTest
class SealedClassEventTest {
  
  @Test
  fun testSealedClassEvents(scenario: Scenario) {
    val testId = UUID.randomUUID()
    
    scenario.publish(EventA(testId))
      .andWait {
        it.contains(EventA::class.java)
      }
  }
}
```

### 使用解构声明验证复杂事件

```kotlin
@ApplicationModuleTest
class ComplexEventTest {
  
  @Test
  fun testComplexEvent(scenario: Scenario) {
    val event = ComplexOrderEvent(
      orderId = UUID.randomUUID(),
      customerId = UUID.randomUUID(),
      items = listOf(OrderItem("item1", 2), OrderItem("item2", 1)),
      metadata = EventMetadata(Instant.now(), "test", UUID.randomUUID())
    )
    
    scenario.publish(event)
      .andWait {
        it.contains(ComplexOrderEvent::class.java)
      }
      .andVerify { events ->
        val processedEvent = events.first() as ComplexOrderEvent
        val (orderId, customerId, items, metadata) = processedEvent
        val (timestamp, source, correlationId) = metadata
        
        assertThat(orderId).isNotNull
        assertThat(customerId).isNotNull
        assertThat(items).hasSize(2)
        assertThat(source).isEqualTo("test")
      }
  }
}
```

### 使用数据类创建测试数据

```kotlin
data class OrderTestData(
  val orderId: UUID = UUID.randomUUID(),
  val customerId: UUID = UUID.randomUUID(),
  val items: List<OrderItem> = emptyList(),
  val status: OrderStatus = OrderStatus.PENDING
)

@ApplicationModuleTest
class DataClassTest {
  
  @Test
  fun testWithDataClass(scenario: Scenario) {
    val testData = OrderTestData(
      items = listOf(OrderItem("item1", 1))
    )
    
    scenario.publish(OrderCreated(testData.orderId, testData.customerId))
      .andWait {
        it.contains(OrderCreated::class.java)
      }
  }
}
```

### 使用范围操作符进行安全验证

```kotlin
@ApplicationModuleTest
class SafeVerificationTest {
  
  @Test
  fun testWithSafeVerification(scenario: Scenario) {
    val orderId = UUID.randomUUID()
    
    scenario.publish(OrderCompleted(orderId))
      .andWait {
        it.contains(OrderProcessingCompleted::class.java)
      }
      .andVerify { events ->
        val event = events.firstOrNull() as? OrderProcessingCompleted
          ?: throw AssertionError("Expected OrderProcessingCompleted event")
        
        assertThat(event.orderId).isEqualTo(orderId)
      }
  }
}
```

## 事务处理

### 测试事务性事件监听器

```kotlin
@ApplicationModuleTest
class TransactionalEventTest {
  
  @Test
  fun testTransactionalEvent(scenario: Scenario) {
    val orderId = UUID.randomUUID()
    
    scenario.publish(OrderCompleted(orderId))
      .andWait {
        it.contains(OrderProcessingCompleted::class.java)
      }
      .andVerify { events ->
        // 验证事件在事务提交后处理
        val event = events.first() as OrderProcessingCompleted
        assertThat(event.processedAt).isAfter(Instant.now().minusSeconds(5))
      }
  }
}
```

## 时间控制

### 使用 Kotlin 时间 DSL

```kotlin
@ApplicationModuleTest
class TimeControlTest {
  
  @Test
  fun testWithTimeControl(scenario: Scenario) {
    val orderId = UUID.randomUUID()
    
    scenario.publish(OrderCompleted(orderId))
      .andWait {
        it.timeout(5.seconds)
        it.contains(OrderProcessingCompleted::class.java)
      }
  }
}
```

## 多线程测试

### 测试并发事件处理

```kotlin
@ApplicationModuleTest
class ConcurrencyTest {
  
  @Test
  fun testConcurrentEventHandling(scenario: Scenario) = runBlocking {
    val orderIds = (1..10).map { UUID.randomUUID() }
    
    // 并发发布多个事件
    orderIds.map { orderId ->
      async {
        scenario.publish(OrderCompleted(orderId))
      }
    }.awaitAll()
    
    // 验证所有事件都被处理
    scenario.andWait {
      it.containsExactly(10, OrderProcessingCompleted::class.java)
    }
  }
}
```

## Boot 切片测试支持 (2.1.0 新特性)

### 与 WebMvcTest 结合

```kotlin
@WebMvcTest(OrderController::class)
@ApplicationModuleTest
class OrderControllerTest {
  
  @Autowired
  private lateinit var mockMvc: MockMvc
  
  @Test
  fun testOrderEndpoint(scenario: Scenario) {
    mockMvc.perform(post("/orders")
      .contentType(MediaType.APPLICATION_JSON)
      .content("""{"orderId": "${UUID.randomUUID()}"}"""))
      .andExpect(status().isOk)
  }
}
```

## PublishedEvents API

### 访问发布的事件

```kotlin
@ApplicationModuleTest
class PublishedEventsTest {
  
  @Test
  fun testPublishedEvents(scenario: Scenario) {
    val orderId = UUID.randomUUID()
    
    scenario.publish(OrderCompleted(orderId))
      .andWait {
        it.contains(OrderProcessingCompleted::class.java)
      }
      .andVerify { events ->
        // 访问所有发布的事件
        val allEvents = events as PublishedEvents
        val completedEvents = allEvents.ofType(OrderProcessingCompleted::class.java)
        
        assertThat(completedEvents).hasSize(1)
      }
  }
}
```

## 下一步

- [结构验证](../verification/) - 验证应用模块结构
- [事件处理](../events/) - 学习如何使用事件驱动架构
- [基础概念](../fundamentals/) - 了解 Spring Modulith 的核心概念