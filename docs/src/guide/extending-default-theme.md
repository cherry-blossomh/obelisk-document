# 扩展默认主题

基于默认主题进行扩展，可以在保留默认功能的同时添加自定义功能。

## 扩展方式

创建扩展主题文件：

```js
// .vitepress/theme/index.js
import DefaultTheme from 'vitepress/theme'
import MyComponent from './MyComponent.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('MyComponent', MyComponent)
  }
}
```

## 注册全局组件

在扩展主题中注册全局组件：

```js
// .vitepress/theme/index.js
import DefaultTheme from 'vitepress/theme'
import MyBadge from './components/MyBadge.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('MyBadge', MyBadge)
  }
}
```

## 自定义布局插槽

默认主题提供了多个布局插槽，可以在主题配置中自定义：

```typescript
// .vitepress/config.mts
export default defineConfig({
  themeConfig: {
    // 自定义顶部插槽
    'layout-top': () => h('div', 'Top content'),
    // 自定义底部插槽
    'layout-bottom': () => h('div', 'Bottom content'),
    // 自定义侧边栏顶部
    'sidebar-top': () => h('div', 'Sidebar top'),
    // 自定义侧边栏底部
    'sidebar-bottom': () => h('div', 'Sidebar bottom')
  }
})
```

## 覆盖默认组件

可以覆盖默认主题的组件：

```js
// .vitepress/theme/index.js
import DefaultTheme from 'vitepress/theme'
import Home from './components/Home.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 覆盖默认的 Home 组件
    app.provide('home-component', Home)
  }
}
```

## 样式自定义

### CSS 变量覆盖

在 `.vitepress/theme/custom.css` 中覆盖 CSS 变量：

```css
:root {
  --vp-c-brand: #your-color;
  --vp-c-brand-light: #your-light-color;
  --vp-c-brand-dark: #your-dark-color;
}
```

在主题入口中导入：

```js
// .vitepress/theme/index.js
import './custom.css'
import DefaultTheme from 'vitepress/theme'

export default {
  extends: DefaultTheme
}
```

## 扩展默认主题的优势

- 保留默认主题的所有功能
- 只需编写自定义部分的代码
- 更容易维护和升级
- 减少开发工作量