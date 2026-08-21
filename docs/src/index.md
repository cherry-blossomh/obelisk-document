---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "Obelisk Document"
  text: "现代化技术文档系统"
  tagline: 基于 VitePress v2.0.0-alpha.19 构建的优雅文档解决方案
  image:
    src: /obelisk-logo.svg
    alt: Obelisk Document Logo
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/
    - theme: alt
      text: Spring Modulith
      link: /spring-modulith/
    - theme: alt
      text: GitHub
      link: https://github.com/cherry-blossomh/obelisk-document

features:
  - icon: 🚀
    title: 极速体验
    details: 基于 Vite 构建，享受毫秒级热更新和即时启动的开发体验
  - icon: 📖
    title: 专注内容
    details: 纯 Markdown 驱动，让你专注于内容创作而非技术细节
  - icon: 🎨
    title: Vue 驱动
    details: 直接在 Markdown 中使用 Vue 组件，构建丰富的交互式文档
  - icon: 📱
    title: 响应式设计
    details: 完美适配各种设备，提供一致的阅读体验
  - icon: 🔍
    title: 强大搜索
    details: 内置全文搜索功能，快速定位所需内容
  - icon: 🌐
    title: 深度定制
    details: 灵活的主题配置和组件扩展，满足个性化需求
---

<style>
.VPHero .name::before {
  content: '';
  display: inline-block;
  width: 40px;
  height: 40px;
  background-image: url('/obelisk-logo.svg');
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  margin-right: 12px;
  vertical-align: middle;
}
</style>