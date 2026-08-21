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

<script setup>
import { ref, onMounted } from 'vue'

// 为每个卡片添加悬停状态
const hoveredIndex = ref(-1)

onMounted(() => {
  // 获取所有 feature 卡片
  const featureCards = document.querySelectorAll('.VPFeature')
  
  featureCards.forEach((card, index) => {
    // 添加鼠标进入事件
    card.addEventListener('mouseenter', () => {
      hoveredIndex.value = index
    })
    
    // 添加鼠标离开事件
    card.addEventListener('mouseleave', () => {
      hoveredIndex.value = -1
    })
  })
})
</script>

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

/* Feature 卡片悬停效果 */
.VPFeature {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 12px;
  padding: 8px;
}

.VPFeature:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  background: linear-gradient(135deg, rgba(62, 175, 124, 0.05) 0%, rgba(66, 184, 131, 0.1) 100%);
}

.VPFeature .icon {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.VPFeature:hover .icon {
  transform: scale(1.2) rotate(5deg);
  filter: drop-shadow(0 4px 8px rgba(62, 175, 124, 0.3));
}

.VPFeature .title {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.VPFeature:hover .title {
  color: var(--vp-c-brand-1);
  transform: translateX(4px);
}

.VPFeature .details {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0.8;
}

.VPFeature:hover .details {
  opacity: 1;
  transform: translateX(4px);
}

/* 为不同的卡片添加延迟动画效果 */
.VPFeature:nth-child(1) { transition-delay: 0ms; }
.VPFeature:nth-child(2) { transition-delay: 50ms; }
.VPFeature:nth-child(3) { transition-delay: 100ms; }
.VPFeature:nth-child(4) { transition-delay: 150ms; }
.VPFeature:nth-child(5) { transition-delay: 200ms; }
.VPFeature:nth-child(6) { transition-delay: 250ms; }

/* 移动端优化 */
@media (max-width: 768px) {
  .VPFeature:hover {
    transform: translateY(-4px) scale(1.01);
  }
}
</style>