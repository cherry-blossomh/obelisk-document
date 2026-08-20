# Spring Modulith 2.1.0 - 2.2 完整教程

本教程系列基于 Spring Modulith 最新版本 2.1.0 和即将发布的 2.2.0，涵盖所有最新特性和最佳实践。

## 教程文档列表

### 核心概念与快速入门

- [快速开始指南](./getting-started/quick-start.md) - 项目搭建与基础配置
- [核心概念与架构](./fundamentals/core-concepts.md) - 模块化单体架构原理

### 模块管理

- [模块定义与配置](./fundamentals/module-definition.md) - @ApplicationModule 注解详解
- [模块依赖管理](./fundamentals/dependency-management.md) - allowedDependencies 使用
- [模块结构验证](./verification/module-verification.md) - 架构规则与静态分析

### 事件驱动架构

- [事件发布与消费](./events/event-publishing.md) - ApplicationEvent 机制
- [事务事件监听器](./events/transactional-events.md) - @TransactionalEventListener
- [异步事件处理](./events/async-events.md) - @Async 事件机制

### 测试支持

- [模块集成测试](./testing/module-testing.md) - @ApplicationModuleTest
- [事件测试](./testing/event-testing.md) - PublishedEvents 与 Scenario
- [时间机器](./testing/time-machine.md) - TimeMachine 时间控制

### 发件箱模式

- [发件箱模式基础](./outbox/outbox-basics.md) - Event Externalization
- [Kafka 集成](./outbox/kafka-integration.md) - Kafka 事件外部化
- [JDBC 集成](./outbox/jdbc-integration.md) - JDBC 事件外部化

### 运行时观测

- [Actuator 集成](./observability/actuator.md) - 模块交互监控
- [Micrometer 指标](./observability/micrometer.md) - 性能指标收集
- [日志与追踪](./observability/logging-tracing.md) - 分布式追踪支持

### 高级特性

- [自定义模块排列](./advanced/custom-arrangement.md) - ModuleArrangement 自定义
- [条件模块加载](./advanced/conditional-loading.md) - 条件化模块启动
- [动态模块配置](./advanced/dynamic-config.md) - 运行时配置

### 生产环境

- [生产环境部署](./production/deployment.md) - 部署最佳实践
- [监控与告警](./production/monitoring.md) - 生产监控配置
- [性能优化](./production/performance.md) - 性能调优指南

### 迁移指南

- [从2.0迁移到2.1](./migration/migration-2.0-to-2.1.md) - 迁移注意事项
- [从传统架构迁移](./migration/migration-legacy.md) - 遗留系统迁移

## 版本信息

- **Spring Modulith**: 2.1.0 (稳定版) / 2.2.0-M1 (里程碑版)
- **Spring Boot**: 3.2.x / 3.3.x
- **Spring Framework**: 6.1.x / 6.2.x
- **Java**: 17+
- **Kotlin**: 2.4.10+ (本项目使用 Kotlin)

## 技术要求

- JDK 17 或更高版本
- Maven 3.6+ 或 Gradle 7.x+
- IDE: IntelliJ IDEA 2023.2+ (推荐，内置 Spring Modulith 支持)

## 学习路径建议

1. 新手：快速开始 → 核心概念 → 模块定义 → 事件发布 → 模块测试
2. 进阶：依赖管理 → 结构验证 → 事务事件 → 异步事件 → 事件测试 → 时间机器
3. 高级：发件箱基础 → Kafka 集成 → JDBC 集成 → Actuator → Micrometer → 日志追踪
4. 架构师：自定义排列 → 条件加载 → 动态配置 → 生产部署 → 监控告警 → 性能优化
5. 迁移：从2.0迁移 → 从传统架构迁移

## 重要提示

⚠️ **本教程仅涵盖 2.1.0+ 的最新特性，所有 2.0 之前的用法已被弃用或移除。**

## Kotlin 特性说明

本项目的 Spring Modulith 教程基于 Kotlin 2.4.10，代码示例使用 Kotlin 编写。如需 Java 版本，请参考官方文档。