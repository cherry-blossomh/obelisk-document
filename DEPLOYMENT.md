# GitHub Pages 部署指南

## 前置条件

1. 在GitHub上创建仓库（如果还没有）
2. 确保仓库已推送到GitHub
3. 在仓库设置中启用GitHub Pages

## 部署步骤

### 1. 配置仓库信息

请在 `docs/.vitepress/config.mts` 中更新以下配置：

**如果部署到用户页面（username.github.io）：**
```typescript
base: '/'  // 保持默认，无需修改
```

**如果部署到项目页面（username.github.io/repo）：**
```typescript
base: '/repo-name/'  // 替换为你的仓库名称
```

**更新编辑链接：**
```typescript
editLink: {
  pattern: 'https://github.com/your-username/your-repo/edit/main/docs/:path',
  text: '在 GitHub 上编辑此页'
}
```

### 2. 启用GitHub Pages

1. 进入GitHub仓库
2. 点击 **Settings** > **Pages**
3. 在 **Source** 下选择 **GitHub Actions**
4. 保存设置

### 3. 推送代码到GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/your-repo.git
git push -u origin main
```

### 4. 自动部署

推送代码后，GitHub Actions会自动：
1. 安装依赖
2. 构建VitePress站点
3. 部署到GitHub Pages

可以在仓库的 **Actions** 标签页查看部署进度。

### 5. 访问部署的站点

部署完成后，站点将可通过以下地址访问：

- **用户页面：** `https://your-username.github.io/`
- **项目页面：** `https://your-username.github.io/repo-name/`

## 配置文件说明

### `.github/workflows/deploy.yml`

GitHub Actions工作流文件，用于自动化构建和部署：
- 监听 `main` 分支的推送
- 使用Node.js 20构建项目
- 将构建产物部署到GitHub Pages

### 需要修改的配置

根据你的实际情况，需要修改以下文件中的占位符：

1. **`docs/.vitepress/config.mts`**
   - `base`: 根据部署位置设置
   - `editLink.pattern`: 替换为你的GitHub仓库地址

2. **`README.md`**
   - 替换部署命令中的仓库地址

## 本地预览构建

在推送前，可以本地预览构建结果：

```bash
npm run docs:build
npm run docs:preview
```

预览服务器将在 `http://localhost:4173` 启动。

## 故障排查

### 部署失败

1. 检查 **Actions** 标签页的错误日志
2. 确保Node.js版本为20或更高
3. 确保依赖已正确安装

### 站点样式问题

如果样式加载失败，检查 `base` 配置是否正确。

### 最后更新时间不显示

确保项目是Git仓库，并且文件有提交历史。