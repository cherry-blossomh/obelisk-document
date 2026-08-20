# 资源处理

VitePress 提供了灵活的资源处理机制，支持静态资源的引用和管理。

## 引用静态资源

所有的 Markdown 文件都会被编译成 Vue 组件，并由 Vite 处理。可以 **并且应该** 使用相对路径来引用资源：

```md
![An image](./image.png)
```

可以在 Markdown 文件、主题中的 `*.vue` 组件、样式和普通的 `.css` 文件中引用静态资源。

### 资源类型
- 常见的图像、媒体和字体文件会被自动检测并视作资源
- 未使用的资源不会被复制到输出目录
- 小于 4kb 的图像资源会采用 base64 内联

### 绝对路径 vs 相对路径
- 绝对路径：基于项目根目录
- 相对路径：基于文件系统（类似 Vite、Vue CLI 的行为）

## public 目录

### 作用
- 存放静态资源但未直接被 Markdown 或主题组件引用的文件
- 提供原始文件名的文件（如 robots.txt、favicons、PWA 图标）

### 位置
放置在源目录的 `public` 目录中。例如：
- 项目根目录：`./docs`
- 源目录：`./docs`（默认）
- public 目录：`./docs/public`

### 引用方式
使用根绝对路径引用 public 中的文件：

```md
![An image](/image-inside-public.png)
```

## 根 URL 配置

如果站点没有部署在根 URL 上，需要在配置中设置 `base` 选项：

```typescript
// .vitepress/config.mts
export default defineConfig({
  base: '/bar/' // 始终以斜杠开头和结尾
})
```

### 自动路径处理
所有静态资源路径都会自动适应不同的 `base` 配置：

```md
![An image](/image-inside-public.png)
```

更改 `base` 配置时，无需更新该引用。

## 动态资源链接

在主题组件中动态链接到资源时，使用 `withBase` helper：

```vue
<script setup>
import { withBase, useData } from 'vitepress'

const { theme } = useData()
</script>

<template>
  <img :src="withBase(theme.logoPath)" />
</template>
```

## 图片优化

### 自动优化
- 小于 4kb 的图片自动内联为 base64
- 可通过 Vite 配置调整阈值

### 图片格式
支持常见图片格式：
- PNG、JPG、JPEG
- GIF、SVG
- WebP、AVIF

## 字体文件

字体文件也会被自动处理：

```css
@font-face {
  font-family: 'MyFont';
  src: url('./fonts/my-font.woff2') format('woff2');
}
```

## JSON 和其他资源

Vite 支持导入 JSON 文件和其他资源类型：

```md
<script setup>
import data from './data.json'
</script>
```

## CDN 资源

对于 CDN 资源，直接在配置中添加：

```typescript
export default defineConfig({
  head: [
    ['link', { rel: 'stylesheet', href: 'https://cdn.example.com/style.css' }]
  ]
})
```