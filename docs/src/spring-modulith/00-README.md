# Spring Modulith 2.1.0 - 2.2 完整教程

本教程系列基于 Spring Modulith 最新版本 2.1.0 和即将发布的 2.2.0，涵盖所有最新特性和最佳实践。

## 教程文档列表

### 核心概念与快速入门

- [01-快速开始指南](./01-快速开始指南.md) - 项目搭建与基础配置
- [02-核心概念与架构](./02-核心概念与架构.md) - 模块化单体架构原理

### 模块管理

- [03-模块定义与配置](./03-模块定义与配置.md) - @ApplicationModule 注解详解
- [04-模块依赖管理](./04-模块依赖管理.md) - allowedDependencies 使用
- [05-模块结构验证](./05-模块结构验证.md) - 架构规则与静态分析

### 事件驱动架构

- [06-事件发布与消费](./06-事件发布与消费.md) - ApplicationEvent 机制
- [07-事务事件监听器](./07-事务事件监听器.md) - @TransactionalEventListener
- [08-异步事件处理](./08-异步事件处理.md) - @Async 事件机制

### 测试支持

- [09-模块集成测试](./09-模块集成测试.md) - @ApplicationModuleTest
- [10-事件测试](./10-事件测试.md) - PublishedEvents 与 Scenario
- [11-时间机器](./11-时间机器.md) - TimeMachine 时间控制

### 发件箱模式

- [12-发件箱模式基础](./12-发件箱模式基础.md) - Event Externalization
- [13-Kafka 集成](./13-Kafka集成.md) - Kafka 事件外部化
- [14-JDBC 集成](./14-JDBC集成.md) - JDBC 事件外部化

### 运行时观测

- [15-Actuator 集成](./15-Actuator集成.md) - 模块交互监控
- [16-Micrometer 指标](./16-Micrometer指标.md) - 性能指标收集
- [17-日志与追踪](./17-日志与追踪.md) - 分布式追踪支持

### 高级特性

- [18-自定义模块排列](./18-自定义模块排列.md) - ModuleArrangement 自定义
- [19-条件模块加载](./19-条件模块加载.md) - 条件化模块启动
- [20-动态模块配置](./20-动态模块配置.md) - 运行时配置

### 生产环境

- [21-生产环境部署](./21-生产环境部署.md) - 部署最佳实践
- [22-监控与告警](./22-监控与告警.md) - 生产监控配置
- [23-性能优化](./23-性能优化.md) - 性能调优指南

### 迁移指南

- [24-从2.0迁移到2.1](./24-从2.0迁移到2.1.md) - 迁移注意事项
- [25-从传统架构迁移](./25-从传统架构迁移.md) - 遗留系统迁移

## 版本信息

- **Spring Modulith**: 2.1.0 (稳定版) / 2.2.0-M1 (里程碑版)
- **Spring Boot**: 3.2.x / 3.3.x
- **Spring Framework**: 6.1.x / 6.2.x
- **Java**: 17+

## 技术要求

- JDK 17 或更高版本
- Maven 3.6+ 或 Gradle 7.x+
- IDE: IntelliJ IDEA 2023.2+ (推荐，内置 Spring Modulith 支持)

## 学习路径建议

1. 新手：01 → 02 → 03 → 06 → 09
2. 进阶：04 → 05 → 07 → 08 → 10 → 11
3. 高级：12 → 13 → 14 → 15 → 16 → 17
4. 架构师：18 → 19 → 20 → 21 → 22 → 23
5. 迁移：24 → 25

## 重要提示

⚠️ **本教程仅涵盖 2.1.0+ 的最新特性，所有 2.0 之前的用法已被弃用或移除。**

❌ **避免使用的过时特性：**

- `@Modulith` 注解（已被 `@ApplicationModule` 替代）
- 手动模块定义（改用注解驱动）
- 旧版测试 API（使用新的 `@ApplicationModuleTest`）

✅ **推荐使用的最新特性：**

- `@ApplicationModule` 注解
- `@ApplicationModuleTest` 测试支持
- 发件箱模式（Event Externalization）
- 增强的事件测试（PublishedEvents 跨线程捕获）
- TimeMachine 时间控制

## 参考资源

- [官方 GitHub 仓库](https://github.com/spring-projects/spring-modulith)
- [官方参考文档](https://docs.spring.io/spring-modulith/reference/)
- [Spring 项目页面](https://spring.io/projects/spring-modulith)