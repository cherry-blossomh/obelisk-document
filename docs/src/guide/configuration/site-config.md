# 站点配置

VitePress 站点配置文件位于 `.vitepress/config.mts`，用于定义站点的全局设置。

## 基本配置

```typescript
import { defineConfig } from 'vitepress'

export default defineConfig({
  // 源目录配置
  srcDir: 'src',
  
  // 站点元数据
  title: 'Obelisk Document',
  description: 'Obelisk 技术文档系统',
  
  // 语言配置
  lang: 'zh-CN',
  
  // 基础路径
  base: '/',
  
  // 标题模板
  titleTemplate: ':title - Obelisk Document'
})
```

## 核心配置选项

### srcDir
源目录配置，相对于项目根目录。默认值为 `'.'`。

### title
站点的标题。用于默认主题的布局、元数据标签等。

### description
站点的描述。用于 HTML 元数据标签。

### lang
站点的语言。默认为 `'en-US'`。

### base
部署的基础路径。如果站点部署在子路径下，需要设置此选项。

### titleTemplate
标题模板，用于生成页面的标题。可以使用 `:title` 占位符。

### head
要注入到页面 head 中的额外标签：

```typescript
head: [
  ['link', { rel: 'icon', href: '/favicon.ico' }],
  ['meta', { name: 'theme-color', content: '#3eaf7c' }]
]
```

### lastUpdated
是否显示最后更新时间。

### themeConfig
主题配置，详见 [默认主题配置](./default-theme-config.md)。

## 构建配置

### build
构建相关配置：

```typescript
build: {
  // 输出目录
  outDir: '.vitepress/dist',
  // 是否生成源码映射
  sourcemap: false,
  // 多页配置
  mpa: false
}
```

## Vite 配置

可以通过 `vite` 选项配置 Vite：

```typescript
vite: {
  // Vite 配置选项
  plugins: [],
  resolve: {
    alias: {
      '@': '/src'
    }
  }
}
```

## Markdown 配置

### markdown
Markdown 相关配置：

```typescript
markdown: {
  // 配置 markdown-it
  config: (md) => {
    // 自定义 markdown-it 配置
  },
  // 锚点配置
  anchor: {
    level: [2, 3],
    permalink: true
  },
  // 代码块配置
  code: {
    lineNumbers: true
  }
}
```

## 异步配置

如果需要动态生成配置，可以导出一个函数：

```typescript
import { defineConfig } from 'vitepress'

export default async () => {
  const posts = await (await fetch('https://my-cms.com/blog-posts')).json()

  return defineConfig({
    title: 'My Site',
    themeConfig: {
      sidebar: posts.map((post) => ({
        text: post.name,
        link: `/posts/${post.name}`
      }))
    }
  })
}
```