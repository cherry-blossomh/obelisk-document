# Obelisk Document

一个基于 VitePress 构建的现代化技术文档系统，专注于 Spring Modulith 教程文档的展示。

## 📖 项目简介

Obelisk Document 是一个功能完整的文档站点，提供了：

- **Spring Modulith 完整教程**：涵盖 2.1.0 到 2.2.0 版本的所有特性和最佳实践
- **现代化技术栈**：基于 VitePress 2.0.0-alpha.19 和 Vue 3
- **自动化部署**：通过 GitHub Actions 自动部署到 GitHub Pages
- **响应式设计**：支持移动端和桌面端访问
- **中文本地化**：完整的中文界面和文档

## 🚀 快速开始

### 前置要求

- Node.js 20 或更高版本
- npm 或 yarn 包管理器
- Git

### 安装

1. 克隆仓库

```bash
git clone https://github.com/cherry-blossomh/obelisk-document.git
cd obelisk-document
```

2. 安装依赖

```bash
npm install
```

3. 启动开发服务器

```bash
npm run docs:dev
```

开发服务器将在 `http://localhost:5173` 启动。

### 构建

构建生产版本：

```bash
npm run docs:build
```

构建产物将生成在 `docs/.vitepress/dist/` 目录中。

### 预览构建结果

预览生产构建：

```bash
npm run docs:preview
```

预览服务器将在 `http://localhost:4173` 启动。

## 📁 项目结构

```
obelisk-document/
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Actions 部署配置
├── docs/
│   ├── .vitepress/
│   │   └── config.mts       # VitePress 配置文件
│   └── src/
│       ├── index.md         # 首页
│       ├── guide/           # VitePress 使用指南
│       ├── api/             # API 参考文档
│       ├── components/      # 组件文档
│       ├── examples/        # 示例文档
│       └── spring-modulith/  # Spring Modulith 教程
│           ├── index.md     # 教程概览
│           ├── 01-快速开始指南.md
│           ├── 02-核心概念与架构.md
│           ├── ...           # 其他教程文档
│           ├── fundamentals/ # 基础概念
│           ├── getting-started/ # 快速开始
│           ├── events/       # 事件处理
│           ├── testing/      # 测试相关
│           └── verification/ # 结构验证
├── .gitignore               # Git 忽略文件
├── DEPLOYMENT.md            # 部署指南
├── package.json             # 项目配置
├── package-lock.json        # 依赖锁文件
└── README.md                # 项目说明文档
```

## 🎯 功能特性

### VitePress 特性

- ⚡️ **即时启动**：基于 Vite 的即时服务器启动
- 🔄 **热更新**：编辑内容后无需刷新页面
- 📝 **Markdown 增强**：支持丰富的 Markdown 扩展
- 🎨 **Vue 组件**：可以在 Markdown 中使用 Vue 组件
- 🔍 **本地搜索**：内置全文搜索功能
- 🌙 **深色模式**：自动适配系统主题

### Spring Modulith 教程

- 📚 **25+ 篇教程文档**：涵盖从入门到高级的所有主题
- 🏗️ **模块化架构**：详细的模块定义和配置指南
- 🔄 **事件驱动**：完整的事件发布和消费机制
- 🧪 **测试支持**：模块集成测试和事件测试
- 📊 **发件箱模式**：Kafka 和 JDBC 集成
- 📈 **监控观测**：Actuator、Micrometer、日志追踪
- 🚀 **生产部署**：部署、监控、性能优化指南
- 🔄 **迁移指南**：从 2.0 迁移和传统架构迁移

### 中文化配置

- 🇨🇳 **完整中文界面**：导航、按钮、提示全部中文化
- 📅 **最后更新时间**：显示文档最后更新时间
- 🔝 **返回顶部**：便捷的返回顶部按钮
- 📑 **目录导航**：清晰的页面目录结构
- 🔗 **编辑链接**：直接跳转到 GitHub 编辑页面

## 🛠️ 技术栈

- **VitePress**: 2.0.0-alpha.19
- **Vue**: 3.5.41
- **Node.js**: 20+
- **包管理器**: npm

## 📦 可用脚本

| 命令                   | 说明           |
|------------------------|----------------|
| `npm run docs:dev`     | 启动开发服务器 |
| `npm run docs:build`   | 构建生产版本   |
| `npm run docs:preview` | 预览生产构建   |

## 🌐 在线访问

项目已部署到 GitHub Pages：

- **在线地址**: https://cherry-blossomh.github.io/obelisk-document/

## 🚀 部署指南

项目使用 GitHub Actions 自动部署到 GitHub Pages。详细的部署指南请查看 [DEPLOYMENT.md](./DEPLOYMENT.md)。

### 部署流程

1. 推送代码到 `main` 分支
2. GitHub Actions 自动触发构建
3. 构建完成后自动部署到 GitHub Pages
4. 访问 https://cherry-blossomh.github.io/obelisk-document/ 查看最新版本

### 手动触发部署

在 GitHub 仓库的 Actions 页面，选择 "Deploy VitePress site to Pages" 工作流，点击 "Run workflow" 手动触发部署。

## 🔧 配置说明

### VitePress 配置

配置文件位于 `docs/.vitepress/config.mts`，主要配置包括：

- **base**: `/obelisk-document/` - GitHub Pages 项目页面部署路径
- **srcDir**: `src` - 源文件目录
- **lastUpdated**: `true` - 启用最后更新时间显示
- **lang**: `zh-CN` - 语言设置为简体中文

### 主题配置

- **导航栏**: 首页、使用指南、Spring Modulith、API 参考、组件文档、示例
- **侧边栏**: 按不同路径分组的导航菜单
- **返回顶部**: 启用返回顶部按钮
- **目录导航**: 中文化的目录标题
- **页脚**: 版权信息和协议声明
- **编辑链接**: 指向 GitHub 仓库的编辑页面
- **搜索**: 本地搜索功能

## 📚 Spring Modulith 教程目录

### 核心概念与快速入门

- [快速开始指南](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/01-快速开始指南.md)
- [核心概念与架构](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/02-核心概念与架构.md)

### 模块管理

- [模块定义与配置](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/03-模块定义与配置.md)
- [模块依赖管理](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/04-模块依赖管理.md)
- [模块结构验证](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/05-模块结构验证.md)

### 事件驱动架构

- [事件发布与消费](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/06-事件发布与消费.md)
- [事务事件监听器](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/07-事务事件监听器.md)
- [异步事件处理](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/08-异步事件处理.md)

### 测试支持

- [模块集成测试](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/09-模块集成测试.md)
- [事件测试](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/10-事件测试.md)
- [时间机器](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/11-时间机器.md)

### 发件箱模式

- [发件箱模式基础](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/12-发件箱模式基础.md)
- [Kafka 集成](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/13-Kafka集成.md)
- [JDBC 集成](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/14-JDBC集成.md)

### 运行时观测

- [Actuator 集成](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/15-Actuator集成.md)
- [Micrometer 指标](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/16-Micrometer指标.md)
- [日志与追踪](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/17-日志与追踪.md)

### 高级特性

- [自定义模块排列](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/18-自定义模块排列.md)
- [条件模块加载](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/19-条件模块加载.md)
- [动态模块配置](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/20-动态模块配置.md)

### 生产环境

- [生产环境部署](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/21-生产环境部署.md)
- [监控与告警](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/22-监控与告警.md)
- [性能优化](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/23-性能优化.md)

### 迁移指南

- [从 2.0 迁移到 2.1](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/24-从2.0迁移到2.1.md)
- [从传统架构迁移](https://cherry-blossomh.github.io/obelisk-document/spring-modulith/25-从传统架构迁移.md)

## 🤝 贡献指南

欢迎贡献！如果你想改进这个项目，请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 贡献规范

- 遵循现有的代码风格
- 添加必要的文档说明
- 确保所有链接正常工作
- 本地测试构建和预览

## 📝 版本信息

- **Spring Modulith**: 2.1.0 (稳定版) / 2.2.0-M1 (里程碑版)
- **Spring Boot**: 3.2.x / 3.3.x
- **Spring Framework**: 6.1.x / 6.2.x
- **Java**: 17+
- **Kotlin**: 2.4.10+ (本项目使用 Kotlin)

## 🔐 许可证

本项目基于 MIT 协议发布。详见 [LICENSE](./LICENSE) 文件。

## 📧 联系方式

- **GitHub**: [cherry-blossomh/obelisk-document](https://github.com/cherry-blossomh/obelisk-document)
- **问题反馈**: [GitHub Issues](https://github.com/cherry-blossomh/obelisk-document/issues)

## 🙏 致谢

- [VitePress](https://vitepress.dev/) - 强大的静态站点生成器
- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Spring Modulith](https://spring.io/projects/spring-modulith) - 模块化单体应用框架

## 📖 相关资源

- [VitePress 官方文档](https://vitepress.dev/)
- [Spring Modulith 官方文档](https://docs.spring.io/spring-modulith/reference/)
- [Vue.js 官方文档](https://cn.vuejs.org/)

---

**注意**: 本教程仅涵盖 Spring Modulith 2.1.0+ 的最新特性，所有 2.0 之前的用法已被弃用或移除。