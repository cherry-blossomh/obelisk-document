# API 参考

VitePress v2.0.0-alpha.19 的 API 参考文档。

## 核心 API

### 运行时 API
- [useData](./runtime-api.md) - 访问页面和站点数据
- [useRoute](./runtime-api.md) - 访问当前路由信息
- [useData](./runtime-api.md) - 访问站点配置数据

### 构建时 API
- [createContentLoader](./build-api.md) - 内容加载器辅助函数
- [数据加载](../guide/data-loading.md) - 构建时数据加载系统

## 组件 API

### 内置组件
- [Content](./components.md) - 内容渲染组件
- [ClientOnly](./components.md) - 客户端渲染组件
- [Theme](./components.md) - 主题组件

## 类型定义

### 核心类型
- [Theme](./types.md) - 主题接口定义
- [SiteConfig](./types.md) - 站点配置类型
- [ThemeConfig](./types.md) - 主题配置类型

## 工具函数

### 辅助函数
- [withBase](./utils.md) - 处理基础路径
- [defineClientComponent](./utils.md) - 定义客户端组件