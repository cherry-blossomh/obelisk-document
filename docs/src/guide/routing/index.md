# 路由

VitePress 使用基于文件的路由系统，自动将 Markdown 文件映射为 HTML 页面。

## 基于文件的路由

生成的 HTML 页面从源 Markdown 文件的目录结构映射而来。例如：

```
.
├─ guide
│  ├─ getting-started.md
│  └─ index.md
├─ index.md
└─ prologue.md
```

生成的 HTML 页面：

```
index.md                  -->  /index.html (可以通过 / 访问)
prologue.md               -->  /prologue.html
guide/index.md            -->  /guide/index.html (可以通过 /guide/ 访问)
guide/getting-started.md  -->  /guide/getting-started.html
```

## 根目录和源目录

### 项目根目录
项目根目录是 VitePress 寻找 `.vitepress` 特殊目录的地方。`.vitepress` 目录是配置文件、开发服务器缓存、构建输出和主题自定义代码的位置。

### 源目录
源目录是 Markdown 源文件所在的位置。默认情况下，它与项目根目录相同。但可以通过 `srcDir` 配置选项自定义。

例如，对于 `srcDir: 'src'`：

```
.                          # 项目根目录
├─ .vitepress              # 配置目录
└─ src                     # 源目录
   ├─ getting-started.md
   └─ index.md
```

## 链接页面

在页面之间链接时，可以使用绝对路径和相对路径：

```md
[Home](/) <!-- 导航至根目录 -->
[foo](/foo/) <!-- 导航至目录 foo -->
[bar - three](../bar/three) <!-- 相对路径，可以省略扩展名 -->
```

## 动态路由

VitePress 支持动态路由生成，这在构建数据驱动的站点时非常有用。详见 [动态路由](./dynamic-routes.md)。