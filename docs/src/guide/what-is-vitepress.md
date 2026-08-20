# VitePress 是什么？

VitePress 是一个 [静态站点生成器](https://en.wikipedia.org/wiki/Static_site_generator) (SSG)，专为构建快速、以内容为中心的站点而设计。

## 核心概念

VitePress 获取用 Markdown 编写的内容，对其应用主题，并生成可以轻松部署到任何地方的静态 HTML 页面。

## 使用场景

### 文档网站
VitePress 附带一个专为技术文档设计的默认主题。许多知名项目都使用 VitePress 构建文档：
- [Vite](https://vite.dev/)
- [Rollup](https://rollupjs.org/)
- [Pinia](https://pinia.vuejs.org/)
- [VueUse](https://vueuse.org/)
- [Vitest](https://vitest.dev/)
- [Vue.js 官方文档](https://cn.vuejs.org/)

### 博客和营销网站
VitePress 支持 [完全的自定义主题](../custom-theme.md)，具有标准 Vite + Vue 应用程序的开发体验：
- 基于数据加载生成内容
- 动态路由生成
- 丰富的 Vite 插件生态

## 开发体验

### Vite 驱动
- 即时服务器启动
- 始终立即反映 (<100ms) 编辑变化
- 无需重新加载页面

### 内置 Markdown 扩展
- frontmatter
- 表格
- 语法高亮
- 代码块高级功能

### Vue 增强的 Markdown
- 每个 Markdown 页面都是 Vue 单文件组件
- 可以使用 Vue 模板语法
- 支持导入的 Vue 组件

## 性能特点

### 快速的初始加载
- 静态 HTML 预渲染
- 极快的加载速度
- 最佳的 SEO
- Vue SPA 激活优化

### 快速的页面切换
- 单页应用程序 (SPA) 模式
- 无页面刷新导航
- 动态内容更新
- 流畅的用户体验

## 技术架构

### 静态生成 + SPA 激活
1. 首次访问：静态 HTML + JavaScript bundle
2. 后续导航：SPA 路由切换
3. 内容更新：动态获取并渲染

### 性能优化
- 静态内容优化为占位符节点
- 减少初始 JavaScript 负载
- 客户端激活期间跳过静态部分
- 代码拆分和懒加载