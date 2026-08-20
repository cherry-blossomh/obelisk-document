# 组件文档

VitePress v2.0.0-alpha.19 的组件使用指南。

## 内置组件

### Content 组件
用于渲染 Markdown 内容的核心组件，在自定义主题中必须使用。

### ClientOnly 组件
用于包装只在客户端渲染的内容，解决 SSR 兼容性问题。

## 自定义组件

### 创建自定义组件
在 `.vitepress/theme/components/` 目录下创建 Vue 组件：

```vue
<template>
  <div class="custom-component">
    <slot />
  </div>
</template>

<style scoped>
.custom-component {
  color: var(--vp-c-brand);
}
</style>
```

### 在 Markdown 中使用组件

```md
<script setup>
import CustomComponent from '../../components/CustomComponent.vue'
</script>

<CustomComponent>
  自定义内容
</CustomComponent>
```

### 全局注册组件

在主题入口文件中全局注册：

```js
// .vitepress/theme/index.js
import CustomComponent from './components/CustomComponent.vue'

export default {
  enhanceApp({ app }) {
    app.component('CustomComponent', CustomComponent)
  }
}
```

## 组件最佳实践

### SSR 兼容性
- 确保组件支持服务端渲染
- 使用 `onMounted` 钩子处理浏览器 API
- 使用 `<ClientOnly>` 包装不兼容 SSR 的组件

### 样式作用域
- 优先使用 CSS Modules (`<style module>`)
- 避免使用 `<style scoped>`，会增加页面大小
- 使用 CSS 变量利用主题样式

### 性能优化
- 按需导入组件
- 使用动态导入减少初始加载体积
- 避免在组件中进行复杂计算