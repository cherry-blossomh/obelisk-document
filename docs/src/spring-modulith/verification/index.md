# 结构验证

Spring Modulith 应用模块结构验证详解，基于 Kotlin 2.4.10 的最新特性。

## 验证应用模块结构

通过调用 `ApplicationModules.verify()` 方法来验证代码排列是否符合预期的约束：

```kotlin
ApplicationModules.of(Application::class.java).verify()
```

## 验证规则

验证包括以下规则：

- **应用模块级别无循环** - 模块之间的依赖必须形成有向无环图
- **仅通过 API 包访问传出模块** - 拒绝对应用模块内部包中类型的所有引用
- **仅允许显式声明的应用模块依赖**（可选）- 应用模块可以通过 `@ApplicationModule(allowedDependencies = …)` 定义允许的依赖

## 处理检测到的违规

`ApplicationModules.verify()` 在检测到任何架构违规时会抛出异常。可以改为调用 `ApplicationModules.detectViolations()`
来访问违规信息进行进一步处理：

```kotlin
ApplicationModules.of(Application::class.java)
  .detectViolations()
  .filter { violation -> 
    violation.source?.name?.contains("test") == false
  }
  .throwIfPresent()
```

## 自定义验证

### 使用 VerificationOptions

```kotlin
val hexagonal = JMoleculesArchitectureRules.ensureHexagonal(VerificationDepth.STRICT)
val options = VerificationOptions.defaults()
  .withAdditionalVerifications(hexagonal)

ApplicationModules.of(Application::class.java).verify(options)
```

### 使用 Kotlin 扩展函数简化验证

```kotlin
// 自定义验证扩展函数
fun ApplicationModules.verifyWithHexagonal(): Boolean {
  val hexagonal = JMoleculesArchitectureRules.ensureHexagonal(VerificationDepth.STRICT)
  val options = VerificationOptions.defaults()
    .withAdditionalVerifications(hexagonal)
  
  this.verify(options)
  return true
}

// 使用扩展函数
val isValid = ApplicationModules.of(Application::class.java)
  .verifyWithHexagonal()
```

## 显式模块依赖

### 使用 Kotlin 注解定义依赖

```kotlin
@ApplicationModule(allowedDependencies = [InventoryModule::class])
class OrderModule {
  // 模块实现
}
```

### 使用密封类管理模块依赖

```kotlin
sealed class ModuleDependency {
  data class Specific(val module: KClass<*>) : ModuleDependency()
  data class Pattern(val pattern: String) : ModuleDependency()
}

@ApplicationModule(allowedDependencies = [
  ModuleDependency.Specific(InventoryModule::class),
  ModuleDependency.Pattern("example.*")
])
class FlexibleModule {
  // 灵活模块实现
}
```

## 命名接口

### 使用 Kotlin 接口定义命名接口

```kotlin
@Module(type = Type.OPEN)
interface OrderModule {
  @NamedInterface("public")
  interface Public {
    fun publicApi()
  }
  
  @NamedInterface("internal")
  interface Internal {
    fun internalApi()
  }
}
```

### 使用 Kotlin 扩展函数访问命名接口

```kotlin
fun OrderModule.Public.callPublicApi() {
  this.publicApi()
}

// 使用
val publicInterface = object : OrderModule.Public {
  override fun publicApi() {
    println("Public API called")
  }
}
publicInterface.callPublicApi()
```

## 开放模块

### 使用 Kotlin 密封类定义开放模块

```kotlin
sealed class ModuleOpenness {
  object OPEN : ModuleOpenness()
  object CLOSED : ModuleOpenness()
  object SEMI_OPEN : ModuleOpenness()
}

@Module(type = ModuleOpenness.OPEN)
class InventoryModule {
  // 开放模块实现
}
```

## 使用 Kotlin 数据类定义验证配置

```kotlin
data class VerificationConfig(
  val depth: VerificationDepth = VerificationDepth.STRICT,
  val allowCycles: Boolean = false,
  val enforceApiOnly: Boolean = true,
  val customRules: List<VerificationRule> = emptyList()
)

fun ApplicationModules.verifyWithConfig(config: VerificationConfig): Boolean {
  val options = VerificationOptions.defaults()
    .withDepth(config.depth)
    .also { options ->
      if (!config.allowCycles) {
        options.disallowCycles()
      }
      if (config.enforceApiOnly) {
        options.enforceApiOnly()
      }
    }
  
  config.customRules.forEach { rule ->
    options.withAdditionalVerifications(rule)
  }
  
  this.verify(options)
  return true
}
```

## 使用协程进行异步验证

```kotlin
suspend fun ApplicationModules.verifyAsync(): Boolean = withContext(Dispatchers.Default) {
  this@verifyAsync.verify()
  true
}

// 使用
@ApplicationModuleTest
class AsyncVerificationTest {
  
  @Test
  fun testAsyncVerification() = runTest {
    val isValid = ApplicationModules.of(Application::class.java)
      .verifyAsync()
    
    assertThat(isValid).isTrue()
  }
}
```

## 使用上下文接收器进行验证

```kotlin
context class VerificationContext {
  val strictMode: Boolean = true
  val customRules: MutableList<VerificationRule> = mutableListOf()
}

context(VerificationContext)
fun ApplicationModules.verifyWithContext(): Boolean {
  val options = VerificationOptions.defaults()
    .also { options ->
      if (strictMode) {
        options.withDepth(VerificationDepth.STRICT)
      }
      customRules.forEach { rule ->
        options.withAdditionalVerifications(rule)
      }
    }
  
  this.verify(options)
  return true
}

// 使用
@ApplicationModuleTest
class ContextAwareVerificationTest {
  
  @Test
  fun testWithContext() {
    val context = VerificationContext()
    with(context) {
      val isValid = ApplicationModules.of(Application::class.java)
        .verifyWithContext()
      
      assertThat(isValid).isTrue()
    }
  }
}
```

## 使用解构声明处理违规信息

```kotlin
data class ViolationInfo(
  val source: String,
  val target: String,
  val type: ViolationType,
  val message: String
)

fun Violation.toInfo(): ViolationInfo {
  return ViolationInfo(
    source = this.source?.name ?: "unknown",
    target = this.target?.name ?: "unknown",
    type = this.type,
    message = this.message
  )
}

// 使用
ApplicationModules.of(Application::class.java)
  .detectViolations()
  .map { it.toInfo() }
  .forEach { (source, target, type, message) ->
    println("违规: $source -> $target ($type): $message")
  }
```

## 使用内联类优化违规类型

```kotlin
@JvmInline
value class ViolationType(val value: String)

val TYPE_CYCLE = ViolationType("CYCLE")
val TYPE_API_VIOLATION = ViolationType("API_VIOLATION")
val TYPE_DEPENDENCY_VIOLATION = ViolationType("DEPENDENCY_VIOLATION")
```

## 自定义验证规则

### 使用 Kotlin 函数式接口定义规则

```kotlin
interface VerificationRule {
  fun verify(modules: ApplicationModules): List<Violation>
}

class CustomVerificationRule(
  private val check: (ApplicationModules) -> List<Violation>
) : VerificationRule {
  override fun verify(modules: ApplicationModules): List<Violation> {
    return check(modules)
  }
}

// 使用
val customRule = CustomVerificationRule { modules ->
  modules.filter { module ->
    module.name.contains("legacy")
  }.map { module ->
    Violation("Legacy module detected: ${module.name}")
  }
}

ApplicationModules.of(Application::class.java)
  .verify(VerificationOptions.defaults()
    .withAdditionalVerifications(customRule))
```

## 集成 JMolecules ArchUnit

### Kotlin 风格的 ArchUnit 验证

```kotlin
fun ApplicationModules.verifyWithArchUnit(): Boolean {
  val hexagonal = JMoleculesArchitectureRules.ensureHexagonal(VerificationDepth.STRICT)
  val options = VerificationOptions.defaults()
    .withAdditionalVerifications(hexagonal)
  
  this.verify(options)
  return true
}
```

## 使用范围操作符进行安全验证

```kotlin
fun ApplicationModules.safeVerify(): Result<Boolean> {
  return try {
    this.verify()
    Result.success(true)
  } catch (e: Exception) {
    Result.failure(e)
  }
}

// 使用
val result = ApplicationModules.of(Application::class.java).safeVerify()
result.onSuccess { 
  println("验证成功")
}.onFailure { e ->
  println("验证失败: ${e.message}")
}
```

## 验证报告生成

### 使用 Kotlin DSL 生成报告

```kotlin
data class VerificationReport(
  val isValid: Boolean,
  val violations: List<ViolationInfo>,
  val timestamp: Instant = Instant.now()
)

fun ApplicationModules.generateReport(): VerificationReport {
  val violations = this.detectViolations()
    .map { it.toInfo() }
  
  return VerificationReport(
    isValid = violations.isEmpty(),
    violations = violations
  )
}

// 使用
val report = ApplicationModules.of(Application::class.java).generateReport()
println("验证结果: ${if (report.isValid) "通过" else "失败"}")
report.violations.forEach { violation ->
  println("  - $violation")
}
```

## 下一步

- [文档生成](../documentation/) - 学习如何生成模块架构文档
- [事件处理](../events/) - 学习如何使用事件驱动架构
- [基础概念](../fundamentals/) - 了解 Spring Modulith 的核心概念