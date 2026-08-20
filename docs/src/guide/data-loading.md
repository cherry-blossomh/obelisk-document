# 构建时数据加载

VitePress 提供了 **数据加载** 功能，允许加载任意数据并从页面或组件中导入它。数据加载 **只在构建时** 执行。

## 基本用法

数据加载文件必须以 `.data.js` 或 `.data.ts` 结尾，提供默认导出的对象，具有 `load()` 方法：

```js
// example.data.js
export default {
  load() {
    return {
      hello: 'world'
    }
  }
}
```

数据加载模块只在 Node.js 中执行，可以按需导入 Node API 和 npm 依赖。

### 在页面中使用

```vue
<script setup>
import { data } from './example.data.js'
</script>

<pre>{{ data }}</pre>
```

### 异步数据加载

```js
export default {
  async load() {
    // 获取远程数据
    return (await fetch('...')).json()
  }
}
```

## 使用本地文件生成数据

使用 `watch` 选项监听本地文件变化：

```js
import fs from 'node:fs'
import { parse } from 'csv-parse/sync'

export default {
  watch: ['./data/*.csv'],
  load(watchedFiles) {
    return watchedFiles.map((file) => {
      return parse(fs.readFileSync(file, 'utf-8'), {
        columns: true,
        skip_empty_lines: true
      })
    })
  }
}
```

## `createContentLoader` 辅助函数

用于创建内容索引页面，如博客文章或 API 页面列表：

```js
// posts.data.js
import { createContentLoader } from 'vitepress'

export default createContentLoader('posts/*.md', {
  includeSrc: true,
  render: true,
  excerpt: true
})
```

### 数据结构

加载的数据类型为 `ContentData[]`：

```typescript
interface ContentData {
  // 页面的映射 URL
  url: string
  // 文件路径 (相对于 srcDir)
  src: string
  // 页面标题
  title: string
  // 页面 frontmatter
  frontmatter: Record<string, any>
  // 提取的文本摘要
  excerpt?: string
  // 渲染后的完整页面 HTML
  html?: string
}
```

### 使用示例

```vue
<script setup>
import { data as posts } from './posts.data.js'
</script>

<template>
  <div v-for="post in posts" :key="post.url">
    <a :href="post.url">{{ post.title }}</a>
    <div v-html="post.excerpt"></div>
  </div>
</template>
```

## 数据缓存

`createContentLoader` 基于文件修改时间戳实现了缓存以提高开发性能。

## 应用场景

### 博客索引
```js
export default createContentLoader('blog/*.md', {
  transform: (posts) => {
    return posts.sort((a, b) => {
      return new Date(b.frontmatter.date) - new Date(a.frontmatter.date)
    })
  }
})
```

### API 文档索引
```js
export default createContentLoader('api/**/*.md', {
  transform: (files) => {
    return files.filter(file => file.frontmatter.api)
  }
})
```

## 注意事项

- 数据加载仅适用于 Markdown 文件
- 匹配的非 Markdown 文件将被跳过
- 数据加载只在构建时执行，不会发送到客户端