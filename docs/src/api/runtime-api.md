# 运行时 API

VitePress 提供了丰富的运行时 API，让你可以在组件中访问页面、站点和路由信息。

## useData

访问当前页面的元数据和站点配置。

```typescript
import { useData } from 'vitepress'

const { page, site, theme, frontmatter, lang, localeIndex } = useData()
```

### 返回值

#### page
- `path`: 当前页面的路径
- `title`: 页面标题
- `frontmatter`: 页面的 frontmatter 数据
- `headers`: 页面的标题数组
- `lastUpdated`: 最后更新时间戳
- `isNotFound`: 是否为 404 页面

#### site
- `title`: 站点标题
- `description`: 站点描述
- `lang`: 站点语言
- `head`: 额外的 head 标签
- `locales`: 多语言配置

#### theme
- 来自 `themeConfig` 的配置数据

#### frontmatter
- 当前页面的 frontmatter 数据

#### lang
- 当前页面的语言

#### localeIndex
- 当前语言的索引

## useRoute

访问当前路由信息。

```typescript
import { useRoute } from 'vitepress'

const route = useRoute()
```

### 返回值

- `path`: 当前路由路径
- `data`: 路由数据
- `hash`: URL hash

## useRouter

访问路由器实例。

```typescript
import { useRouter } from 'vitepress'

const router = useRouter()
```

### 方法

- `go(path)`: 导航到指定路径
- `back()`: 返回上一页
- `forward()`: 前进到下一页

## withBase

处理基础路径的辅助函数。

```typescript
import { withBase } from 'vitepress'

const imagePath = withBase('/logo.png')
```

## defineClientComponent

定义客户端组件的辅助函数。

```typescript
import { defineClientComponent } from 'vitepress'

const MyComponent = defineClientComponent(() => import('./MyComponent.vue'))
```

## 使用示例

### 在组件中使用运行时 API

```vue
<script setup>
import { useData, useRoute } from 'vitepress'

const { page, site } = useData()
const route = useRoute()
</script>

<template>
  <div>
    <h1>{{ page.title }}</h1>
    <p>Site: {{ site.title }}</p>
    <p>Path: {{ route.path }}</p>
  </div>
</template>
```