# 内置组件

VitePress 提供了一些内置组件，可以在 Markdown 和 Vue 组件中使用。

## Content

内容渲染组件，用于渲染 Markdown 内容。

```vue
<template>
  <Content />
</template>
```

在自定义主题的布局组件中必须包含此组件来渲染页面内容。

## ClientOnly

客户端渲染组件，用于包装只在客户端渲染的内容。

```md
<ClientOnly>
  <NonSSRFriendlyComponent />
</ClientOnly>
```

**使用场景：**
- 不支持 SSR 的第三方组件
- 依赖浏览器 API 的组件
- 只在客户端需要的功能

## 注意事项

### Content 组件
- 必须在自定义主题的布局中使用
- 自动渲染当前页面的 Markdown 内容
- 支持动态切换和热更新

### ClientOnly 组件
- 内容只在客户端渲染
- 在服务端渲染时显示占位符
- 不影响 SEO（因为内容不在服务端渲染）