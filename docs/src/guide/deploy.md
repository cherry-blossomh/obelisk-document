# 部署 VitePress 站点

本指南详细介绍如何将 VitePress 站点部署到各种平台。

## 本地构建与测试

### 构建文档

```bash
npm run docs:build
```

### 预览生产构建

```bash
npm run docs:preview
```

默认在 `http://localhost:4173` 启动服务。

### 自定义端口

```json
{
  "scripts": {
    "docs:preview": "vitepress preview docs --port 8080"
  }
}
```

## 设定 public 根目录

如果站点部署在子路径中，需要设置 `base` 选项：

```typescript
// .vitepress/config.mts
export default defineConfig({
  base: '/blog/' // 始终以斜杠开头和结尾
})
```

## HTTP 缓存标头

配置缓存标头以获得更好的性能：

### Netlify
在 `docs/public/_headers` 文件中：

```
/assets/*
  cache-control: max-age=31536000
  cache-control: immutable
```

### Vercel
在根目录的 `vercel.json` 文件中：

```json
{
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

## 各平台部署指南

### Netlify / Vercel / Cloudflare Pages / AWS Amplify / Render

**配置设置：**
- **构建命令：** `npm run docs:build`
- **输出目录：** `docs/.vitepress/dist`
- **Node 版本：** 20 或更高版本

> **警告**: 不要为 HTML 代码启用 Auto Minify 等选项，这会删除对 Vue 有意义的注释。

### GitHub Pages

#### 使用 GitHub Actions

在 `.github/workflows/deploy.yml` 中：

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run docs:build
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./docs/.vitepress/dist
```

### GitLab Pages

在 `.gitlab-ci.yml` 中：

```yaml
pages:
  script:
    - npm ci
    - npm run docs:build
  artifacts:
    paths:
      - docs/.vitepress/dist
  only:
    - main
```

### 通用静态服务器

可以将 `docs/.vitepress/dist` 目录部署到任何支持静态文件的 Web 服务器：
- Nginx
- Apache
- Caddy
- 任何 CDN

## 环境变量

在构建时可以使用环境变量：

```bash
VITE_MY_API_KEY=xxx npm run docs:build
```

在代码中访问：

```js
const apiKey = import.meta.env.VITE_MY_API_KEY
```

## 预渲染配置

对于静态站点，VitePress 默认预渲染所有页面。如需自定义：

```typescript
export default defineConfig({
  build: {
    mpa: false // 启用多页应用模式
  }
})
```