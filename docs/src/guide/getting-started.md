# 快速开始

欢迎使用 VitePress v2.0.0-alpha.19 快速开始指南。

## 在线尝试

可以直接在 [StackBlitz](https://vitepress.new) 上进行在线尝试 VitePress。

## 安装

### 前置准备

- [Node.js](https://nodejs.org/) 22 及以上版本
- 通过命令行界面 (CLI) 访问 VitePress 的终端
- 支持 [Markdown](https://en.wikipedia.org/wiki/Markdown) 语法的编辑器
  - 推荐 [VSCode](https://code.visualstudio.com/) 及其 [官方 Vue 扩展](https://marketplace.visualstudio.com/items?itemName=Vue.volar)

### 安装方式

VitePress 可以单独使用，也可以安装到现有项目中：

**npm**
```bash
npm add -D vitepress@next
```

**pnpm**
```bash
pnpm add -D vitepress@next
```

**yarn**
```bash
yarn add -D vitepress@next vue
```

**bun**
```bash
bun add -D vitepress@next
```

> **注意**: VitePress 是仅 ESM 的软件包。不要使用 `require()` 导入它，并确保最新的 `package.json` 包含 `"type": "module"`，或者更改相关文件的文件扩展名，例如 `.vitepress/config.js` 到 `.mjs`/ `.mts`。

### 安装向导

VitePress 附带一个命令行设置向导：

```bash
npx vitepress init
```

向导会询问以下问题：
- 配置文件位置
- Markdown 文件位置
- 站点标题
- 站点描述
- 主题选择
- 是否使用 TypeScript
- 是否添加 npm 脚本

## 文件结构

基本的 VitePress 项目结构：

```
.
├─ docs
│  ├─ .vitepress
│  │  └─ config.js
│  ├─ api-examples.md
│  ├─ markdown-examples.md
│  └─ index.md
└─ package.json
```

`docs` 目录作为 VitePress 站点的项目 **根目录**。`.vitepress` 目录是 VitePress 配置文件、开发服务器缓存、构建输出和可选主题自定义代码的位置。

## 启动开发服务器

```bash
npm run docs:dev
```

默认情况下，开发服务器会在 `http://localhost:5173` 启动。

## 构建生产版本

```bash
npm run docs:build
```

构建产物将输出到 `.vitepress/dist` 目录。

## 预览生产构建

```bash
npm run docs:preview
```

这将预览生产构建的站点，默认在 `http://localhost:4173`。