# Markdown 扩展

VitePress 带有内置的 Markdown 扩展，让你能创建更丰富的文档内容。

## 标题锚点

标题会自动应用锚点。可以使用 `markdown.anchor` 选项配置锚点的渲染。

### 自定义锚点

要为标题指定自定义锚点：

```md
# 使用自定义锚点 {#my-anchor}
```

这将允许将标题链接为 `#my-anchor`，而不是默认的锚点。

## 链接

### 内部链接

内部链接将转换为单页导航的路由链接：

```md
[Home](/) <!-- 导航至根目录 -->
[foo](/foo/) <!-- 导航至目录 foo -->
[bar - three](../bar/three) <!-- 相对路径，可以省略扩展名 -->
```

### 外部链接

外部链接带有 `target="_blank" rel="noreferrer"`：

```md
[vuejs.org](https://cn.vuejs.org)
[VitePress on GitHub](https://github.com/vuejs/vitepress)
```

## Frontmatter

YAML 格式的 frontmatter 开箱即用：

```yaml
---
title: Blogging Like a Hacker
lang: en-US
---
```

## GitHub 风格的表格

```md
| Tables        |      Are      |  Cool |
| ------------- | :-----------: | ----: |
| col 3 is      | right-aligned | $1600 |
| col 2 is      |   centered    |   $12 |
| zebra stripes |   are neat    |    $1 |
```

## Emoji

```md
:tada: :100:
```

输出：🎉 💯

## 目录表 (TOC)

```md
[[toc]]
```

## 自定义容器

```md
::: info
这是信息容器
:::

::: tip
这是提示容器
:::

::: warning
这是警告容器
:::

::: danger
这是危险容器
:::

::: details
这是详情容器
:::
```

### 自定义标题

```md
::: tip 自定义标题
这是带自定义标题的提示
:::
```

### 原始 HTML

```md
::: raw
<div class="custom-container">
  这是原始 HTML 容器
</div>
:::
```

## GitHub 风格的警报

```md
> [!NOTE]
> 有用的信息

> [!TIP]
> 有用的提示

> [!IMPORTANT]
> 重要信息

> [!WARNING]
> 警告信息

> [!CAUTION]
> 危险信息
```

## 语法高亮

VitePress 使用 Shiki 进行语法高亮：

```md
```js
export default {
  data () {
    return {
      msg: 'Highlighted!'
    }
  }
}
```
```

### 行高亮

```md
```js{4}
export default {
  data () {
    return {
      msg: 'Highlighted!' // 行 4 高亮
    }
  }
}
```
```

### 多行高亮

```md
```js{1,4,6-8}
export default { // 行 1
  data () {
    return {
      msg: 'Highlighted!' // 行 4
    }
  }
}
export default { // 行 6-8
  data () {
    return {
      msg: 'Highlighted!'
    }
  }
}
```
```

## 代码块中的行号

```md
```ts:line-numbers
const line2 = 'This is line 2'
const line3 = 'This is line 3'
```
```

## 导入代码片段

```md
<<< @/snippets/snippet.js
```

指定行数：

```md
<<< @/snippets/snippet.js{2,4-6}
```

## 数学公式

行内数学：$E = mc^2$

块级数学：

$$
E = mc^2
$$

## 自定义容器中的 Vue

```md
::: tip 使用 Vue 组件
<CustomComponent />
:::
```