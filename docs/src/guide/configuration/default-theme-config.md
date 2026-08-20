# 默认主题配置

VitePress 默认主题提供了丰富的配置选项，可以自定义文档站点的外观和行为。

## 导航栏配置

```typescript
export default defineConfig({
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/' },
      { text: '组件', link: '/components/' },
      {
        text: '下拉菜单',
        items: [
          { text: '选项 A', link: '/option-a' },
          { text: '选项 B', link: '/option-b' }
        ]
      }
    ]
  }
})
```

## 侧边栏配置

### 基础侧边栏

```typescript
export default defineConfig({
  themeConfig: {
    sidebar: [
      {
        text: '指南',
        items: [
          { text: '快速开始', link: '/guide/getting-started' },
          { text: '基础概念', link: '/guide/basic-concepts' }
        ]
      }
    ]
  }
})
```

### 多级侧边栏

```typescript
export default defineConfig({
  themeConfig: {
    sidebar: {
      '/guide/': [
        {
          text: '入门',
          items: [
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '基础概念', link: '/guide/basic-concepts' }
          ]
        },
        {
          text: '进阶',
          items: [
            { text: '自定义主题', link: '/guide/custom-theme' },
            { text: '部署', link: '/guide/deploy' }
          ]
        }
      ]
    }
  }
})
```

### 折叠组

```typescript
export default defineConfig({
  themeConfig: {
    sidebar: [
      {
        text: '可折叠组',
        collapsed: false,
        items: [
          { text: '项目 1', link: '/item-1' },
          { text: '项目 2', link: '/item-2' }
        ]
      }
    ]
  }
})
```

## 首页配置

```yaml
---
layout: home

hero:
  name: "项目名称"
  text: "项目标语"
  tagline: 项目描述
  actions:
    - theme: brand
      text: 开始使用
      link: /guide/
    - theme: alt
      text: GitHub
      link: https://github.com/username/repo

features:
  - title: 特性 A
    details: 特性描述
  - title: 特性 B
    details: 特性描述
---
```

## 页脚配置

```typescript
export default defineConfig({
  themeConfig: {
    footer: {
      message: '基于 MIT 许可发布',
      copyright: 'Copyright © 2024-present'
    }
  }
})
```

## 编辑链接

```typescript
export default defineConfig({
  themeConfig: {
    editLink: {
      pattern: 'https://github.com/username/repo/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    }
  }
})
```

## 上次更新

```typescript
export default defineConfig({
  themeConfig: {
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'full',
        timeStyle: 'medium'
      }
    }
  }
})
```

## 社交链接

```typescript
export default defineConfig({
  themeConfig: {
    socialLinks: [
      { icon: 'github', link: 'https://github.com/username/repo' },
      { icon: 'twitter', link: 'https://twitter.com/username' },
      { icon: 'discord', link: 'https://discord.gg/xxxx' }
    ]
  }
})
```

## 搜索配置

```typescript
export default defineConfig({
  themeConfig: {
    search: {
      provider: 'local',
      options: {
        locales: {
          zh: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档'
              },
              modal: {
                noResultsText: '无法找到相关结果',
                resetButtonTitle: '清除查询条件'
              }
            }
          }
        }
      }
    }
  }
})
```

## 主题色

```typescript
export default defineConfig({
  themeConfig: {
    // 可以通过 CSS 变量自定义主题色
  }
})
```

## 多语言配置

```typescript
export default defineConfig({
  themeConfig: {
    locales: {
      '/': {
        label: '简体中文',
        selectText: '语言',
        editLinkText: '在 GitHub 上编辑此页',
        lastUpdatedText: '最后更新于'
      },
      '/en/': {
        label: 'English',
        selectText: 'Languages',
        editLinkText: 'Edit this page on GitHub',
        lastUpdatedText: 'Last updated'
      }
    }
  }
})
```