# 自定义主题

VitePress 支持完全自定义主题，可以创建独特的文档站点体验。

## 主题解析

创建自定义主题需要在 `.vitepress/theme/index.js` 或 `.vitepress/theme/index.ts` 文件中定义主题入口：

```
.
├─ docs                # 项目根目录
│  ├─ .vitepress
│  │  ├─ theme
│  │  │  └─ index.js   # 主题入口
│  │  └─ config.js     # 配置文件
│  └─ index.md
└─ package.json
```

## 主题接口

VitePress 自定义主题是一个对象，具有以下接口：

```typescript
interface Theme {
  /**
   * 每个页面的根布局组件
   * @required
   */
  Layout: Component
  
  /**
   * 增强 Vue 应用实例
   * @optional
   */
  enhanceApp?: (ctx: EnhanceAppContext) => Awaitable<void>
  
  /**
   * 扩展另一个主题
   * @optional
   */
  extends?: Theme
}

interface EnhanceAppContext {
  app: App // Vue 应用实例
  router: Router // VitePress 路由实例
  siteData: Ref<SiteData> // 站点级元数据
}
```

## 基本主题入口

```js
// .vitepress/theme/index.js
import Layout from './Layout.vue'

export default {
  Layout,
  enhanceApp({ app, router, siteData }) {
    // 自定义应用逻辑
  }
}
```

## 构建布局组件

最基本的布局组件需要包含 `<Content />` 组件：

```vue
<template>
  <h1>Custom Layout!</h1>
  <Content />
</template>
```

## 处理 404 错误

```vue
<script setup>
import { useData } from 'vitepress'
const { page } = useData()
</script>

<template>
  <h1>Custom Layout!</h1>
  <div v-if="page.isNotFound">
    Custom 404 page!
  </div>
  <Content v-else />
</template>
```

## 基于 Frontmatter 的布局

```vue
<script setup>
import { useData } from 'vitepress'
const { page, frontmatter } = useData()
</script>

<template>
  <h1>Custom Layout!</h1>
  <div v-if="page.isNotFound">
    Custom 404 page!
  </div>
  <div v-if="frontmatter.layout === 'home'">
    Custom home page!
  </div>
  <Content v-else />
</template>
```

## 模块化布局

```vue
<script setup>
import { useData } from 'vitepress'
import NotFound from './NotFound.vue'
import Home from './Home.vue'
import Page from './Page.vue'

const { page, frontmatter } = useData()
</script>

<template>
  <NotFound v-if="page.isNotFound" />
  <Home v-else-if="frontmatter.layout === 'home'" />
  <Page v-else />
</template>
```

## 使用 Vue 组件

主题入口文件可以直接导入 Vue 文件，VitePress 已预先配置 `@vitejs/plugin-vue`。

## SSR 兼容性

自定义主题需要保证 SSR 兼容，参见 [SSR 兼容性](../ssr-compat.md)。