# Spring Modulith 2.1.0+ 快速开始

本指南基于 Spring Modulith 2.1.0 最新版本，介绍了如何快速开始使用这个强大的模块化应用开发工具。

## 什么是 Spring Modulith？

Spring Modulith 是一个用于构建领域驱动、模块化 Spring Boot 应用的意见性工具包。它实现了对应用功能结构的意见，允许各个逻辑部分之间相互交互。

## 核心特性

- **模块化结构验证** - 自动验证应用模块结构
- **事件驱动架构** - 内置事件发布和消费机制
- **模块集成测试** - 简化的模块级别集成测试
- **文档生成** - 自动生成模块架构文档
- **可观测性** - 模块交互的运行时监控

## 系统要求

- Java 17 或更高版本
- Kotlin 2.4.10 或更高版本
- Spring Boot 3.2+ 兼容版本
- Maven 3.6+ 或 Gradle 7+

## 项目结构

Spring Modulith 基于以下默认包结构自动检测模块：

```
example
├─ Application.kt           # 主应用类
├─ inventory                 # inventory 模块
│  ├─ InventoryManagement.kt
│  └─ …
└─ order                     # order 模块
   ├─ OrderManagement.kt
   └─ …
```

## 添加依赖

### Maven 配置

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.springframework.modulith</groupId>
      <artifactId>spring-modulith-bom</artifactId>
      <version>2.1.0</version>
      <scope>import</scope>
      <type>pom</type>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <!-- Kotlin 插件配置 -->
  <dependency>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-stdlib</artifactId>
    <version>2.4.10</version>
  </dependency>
  
  <!-- 核心依赖 -->
  <dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-core</artifactId>
  </dependency>
  
  <!-- 测试依赖 -->
  <dependency>
    <groupId>org.springframework.modulith</groupId>
    <artifactId>spring-modulith-starter-test</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>
```

### Gradle 配置

```kotlin
dependencyManagement {
  imports {
    mavenBom("org.springframework.modulith:spring-modulith-bom:2.1.0")
  }
}

dependencies {
  implementation(kotlin("stdlib", version = "2.4.10"))
  implementation("org.springframework.modulith:spring-modulith-core")
  testImplementation("org.springframework.modulith:spring-modulith-starter-test")
}
```

## 创建第一个模块

### 1. 创建主应用类

```kotlin
// src/main/kotlin/example/Application.kt
@SpringBootApplication
class Application

fun main(args: Array<String>) {
  runApplication<Application>(*args)
}
```

### 2. 创建业务模块

```kotlin
// src/main/kotlin/example/inventory/InventoryManagement.kt
@Service
class InventoryManagement {
  
  fun updateStockFor(order: Order) {
    // 库存更新逻辑
  }
}
```

```kotlin
// src/main/kotlin/example/order/OrderManagement.kt
@Service
class OrderManagement {
  
  @Transactional
  fun complete(order: Order) {
    // 订单完成逻辑
  }
}
```

### 3. 验证模块结构

```kotlin
@Test
fun verifyModuleStructure() {
  val modules = ApplicationModules.of(Application::class.java)
  modules.forEach { println(it) }
  modules.verify()
}
```

## 新特性概览 (2.1.0)

### Outbox 支持

通过 Namastack 支持事件 Outbox 模式，提供可靠的事件投递机制。

### EPR 改进

事件发布注册表 (EPR) 的增强功能，包括 JDBC 模式创建支持。

### 测试增强

支持与 Boot 的切片测试支持结合的应用模块测试。

### 可观测性优化

改进的可观测性基础设施，支持更好的模块交互监控。

## Kotlin 2.4.10 特性使用

本教程中的代码使用了 Kotlin 2.4.10 的最新特性：

- **扩展函数和属性** - 提供更简洁的 API 调用
- **数据类** - 简化数据模型定义
- **协程支持** - 异步编程优化
- **范围操作符** - 更安全的空值处理
- **解构声明** - 简化多返回值处理

## 下一步

- [基础概念](../fundamentals/) - 了解 Spring Modulith 的核心概念
- [事件处理](../events/) - 学习如何使用事件驱动架构
- [模块测试](../testing/) - 掌握模块级别的集成测试
- [结构验证](../verification/) - 验证应用模块结构