# SSR 兼容性

VitePress 使用 Vue 的服务器端渲染 (SSR) 功能，在生产构建期间预渲染应用程序。这意味着所有自定义代码都需要考虑 SSR 兼容性。

## 基本原则

只在 Vue 组件的 `beforeMount` 或 `mounted` 钩子中访问浏览器或 DOM API。

## `<ClientOnly>` 组件

如果使用不支持 SSR 的组件，可以将它们包装在 `<ClientOnly>` 组件中：

```md
<ClientOnly>
  <NonSSRFriendlyComponent />
</ClientOnly>
```

## 处理浏览器 API 依赖

### 在导入时访问浏览器 API 的库

一些组件或库在 **导入时** 访问浏览器 API，需要动态导入。

#### 在 mounted 钩子中导入

```vue
<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  import('./lib-that-access-window-on-import').then((module) => {
    // use code
  })
})
</script>
```

#### 条件导入

使用 `import.meta.env.SSR` 标志有条件地导入：

```js
if (!import.meta.env.SSR) {
  import('./lib-that-access-window-on-import').then((module) => {
    // use code
  })
}
```

#### 在主题中条件导入

```js
// .vitepress/theme/index.js
export default {
  async enhanceApp({ app }) {
    if (!import.meta.env.SSR) {
      const plugin = await import('plugin-that-access-window-on-import')
      app.use(plugin.default)
    }
  }
}
```

## `defineClientComponent` 辅助函数

VitePress 提供了便捷的辅助函数来处理在导入时访问浏览器 API 的组件：

```vue
<script setup>
import { defineClientComponent } from 'vitepress'

const ClientComp = defineClientComponent(() => {
  return import('component-that-access-window-on-import')
})
</script>

<template>
  <ClientComp />
</template>
```

### 传递参数

```vue
<script setup>
import { ref } from 'vue'
import { defineClientComponent } from 'vitepress'

const clientCompRef = ref(null)
const ClientComp = defineClientComponent(
  () => import('component-that-access-window-on-import'),
  [
    {
      ref: clientCompRef
    },
    {
      default: () => 'default slot',
      foo: () => h('div', 'foo')
    }
  ],
  () => {
    console.log(clientCompRef.value)
  }
)
</script>

<template>
  <ClientComp />
</template>
```

## 常见 SSR 问题

### 1. window/document 未定义

**问题**: 在服务端渲染时访问 `window` 或 `document`

**解决**: 使用 `onMounted` 钩子或条件检查

```js
import { onMounted } from 'vue'

onMounted(() => {
  console.log(window.innerWidth)
})
```

### 2. 事件监听器

**问题**: 在服务端添加事件监听器

**解决**: 只在客户端添加

```js
onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
```

### 3. 第三方库

**问题**: 第三方库不兼容 SSR

**解决**: 使用 `<ClientOnly>` 或动态导入

```md
<ClientOnly>
  <ThirdPartyComponent />
</ClientOnly>
```

## 开发环境检查

VitePress 在开发环境同时运行 SSR 和客户端版本，这有助于发现 SSR 兼容性问题。