# 在 Markdown 中使用 Vue

在 VitePress 中，每个 Markdown 文件都被编译成 HTML，并作为 Vue 单文件组件处理。

## 模板化

### 插值语法

可以在文本中使用 Vue 的插值语法：

```md
{{ 1 + 1 }}
```

输出：2

### 指令

也可以使用指令：

```html
<span v-for="i in 3">{{ i }}</span>
```

输出：1 2 3

## `<script>` 和 `<style>`

Markdown 文件中的根级 `<script>` 和 `<style>` 标签与 Vue SFC 中的一样：

```html
---
hello: world
---

<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

## Markdown Content

The count is: {{ count }}

<button :class="$style.button" @click="count++">Increment</button>

<style module>
.button {
  color: red;
  font-weight: bold;
}
</style>
```

> **注意**: 避免在 Markdown 中使用 `<style scoped>`，因为它会显著增加页面大小。推荐使用 `<style module>`。

### 访问运行时 API

可以访问 VitePress 的运行时 API：

```html
<script setup>
import { useData } from 'vitepress'

const { page } = useData()
</script>

<pre>{{ page }}</pre>
```

## 使用组件

### 在 Markdown 中导入组件

```md
<script setup>
import CustomComponent from '../../components/CustomComponent.vue'
</script>

# Docs

This is a .md using a custom component

<CustomComponent />
```

### 注册全局组件

通过自定义 Vue 实例全局注册组件：

```js
// .vitepress/theme/index.js
export default {
  enhanceApp({ app }) {
    app.component('GlobalComponent', GlobalComponent)
  }
}
```

> **重要**: 确保自定义组件的名称包含连字符或采用 PascalCase，否则将被视为内联元素。

## 组件中的静态优化

VitePress 利用 Vue 的编译器自动检测和优化 Markdown 内容的纯静态部分。静态内容被优化为单个占位符节点，从页面的 JavaScript 负载中删除。