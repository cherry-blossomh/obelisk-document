# 基础概念

Spring Modulith 基础概念详解，基于 Kotlin 2.4.10 的最新特性。

## 应用模块的概念

在 Spring Boot 应用中，应用模块是功能单元，包含以下部分：

- **提供的接口** - 通过 Spring Bean 实例和应用事件暴露给其他模块的 API
- **内部实现** - 不应被其他模块访问的内部实现组件
- **需要的接口** - 对其他模块 API 的引用，以 Spring Bean 依赖、应用事件监听器和配置属性的形式

## ApplicationModules 类型

Spring Modulith 允许检查代码库以基于给定的排列和可选配置派生应用模块模型。

### 创建应用模块模型

```kotlin
val modules = ApplicationModules.of(Application::class.java)
```

### 输出模块结构

```kotlin
modules.forEach { println(it) }
```

### 控制台输出示例

```
## example.inventory ##
> Logical name: inventory
> Base package: example.inventory
> Spring beans:
  + ….InventoryManagement
  o ….SomeInternalComponent

## example.order ##
> Logical name: order
> Base package: example.order
> Spring beans:
  + ….OrderManagement
  + ….internal.SomeInternalComponent
```

## 排除包

如果你想从应用模块检查中排除某些 Java 类或完整包，可以使用以下方式：

```kotlin
val modules = ApplicationModules.of(Application::class.java)
  .excluding("example.inventory.*")
```

## 简单应用模块

默认情况下，Spring Modulith 检测应用主包下的直接子包作为模块：

```
example
├─ Application.kt
├─ inventory
│  ├─ InventoryManagement.kt
│  └─ internal
│     └─ InternalComponent.kt
└─ order
   ├─ OrderManagement.kt
   └─ internal
      └─ InternalComponent.kt
```

## 高级应用模块

### 命名接口

使用 Kotlin 注解定义模块的命名接口：

```kotlin
@Module(type = Type.OPEN)
interface OrderModule {
  @NamedInterface("internal")
  interface Internal {
    fun internalApi()
  }
}
```

### 显式依赖

使用 Kotlin 2.4.10 的扩展函数显式定义模块依赖：

```kotlin
@ApplicationModule(allowedDependencies = [InventoryModule::class])
class OrderModule {
  // 模块实现
}
```

### 开放模块

使用 Kotlin 密封类定义开放模块：

```kotlin
sealed class ModuleType {
  object OPEN : ModuleType()
  object CLOSED : ModuleType()
}

@Module(type = ModuleType.OPEN)
class InventoryModule {
  // 开放模块实现
}
```

## Kotlin 2.4.10 特性应用

### 数据类定义模块配置

```kotlin
data class ModuleConfiguration(
  val name: String,
  val type: ModuleType,
  val dependencies: List<KClass<*>> = emptyList()
)

@Module
class ConfigurableModule(private val config: ModuleConfiguration) {
  // 模块实现
}
```

### 扩展函数简化模块操作

```kotlin
fun ApplicationModules.validateAndReport(): Boolean {
  this.verify()
  return true
}

// 使用
val isValid = modules.validateAndReport()
```

### 协程支持异步模块初始化

```kotlin
@Module
class AsyncModule {
  
  @ModuleOnStartup
  suspend fun initializeModule() {
    // 使用协程进行异步初始化
    delay(1000)
    println("Module initialized")
  }
}
```

### 范围操作符确保安全

```kotlin
fun getModuleByName(modules: ApplicationModules, name: String): ApplicationModule? {
  return modules.find { it.name == name }
}

// 使用范围操作符
val module = getModuleByName(modules, "inventory") ?: throw IllegalArgumentException("Module not found")
```

### 解构声明处理模块信息

```kotlin
data class ModuleInfo(val name: String, val basePackage: String)

fun ApplicationModules.extractInfo(): List<ModuleInfo> {
  return this.map { module ->
    ModuleInfo(module.name, module.basePackage.name)
  }
}

// 使用解构
val (name, basePackage) = moduleInfo
```

## 模块可见性

Spring Modulith 使用以下符号表示 Bean 可见性：

- `+` - 公共 Bean（在 API 包中）
- `o` - 内部 Bean（在内部包中）

### 使用 Kotlin 可见性修饰符

```kotlin
// 公共 API
@Service
class InventoryManagement {
  fun publicApi() {
    // 公共方法
  }
}

// 内部实现
@Service
internal class InternalComponent {
  fun internalMethod() {
    // 内部方法
  }
}
```

## 下一步

- [事件处理](../events/) - 学习如何使用事件驱动架构
- [模块测试](../testing/) - 掌握模块级别的集成测试
- [结构验证](../verification/) - 验证应用模块结构