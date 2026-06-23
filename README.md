# 极简个人博客

用 Markdown 写文章，一个小脚本生成纯静态 HTML。无框架、无数据库、无后台。

## 快速开始

```bash
cd blog
npm install      # 安装依赖（marked、gray-matter）
npm run dev      # 构建并在 http://localhost:4000 预览
```

只构建、不预览：

```bash
npm run build    # 生成到 dist/
```

## 写文章

在 `posts/` 下新建 `YYYY-MM-DD-标题.md`：

```markdown
---
title: 文章标题
date: 2026-06-24
summary: 一句话摘要（可选）
draft: false      # 设为 true 则不发布
---

正文……
```

然后 `npm run build`。文件名里的日期前缀会自动从链接中去掉。

## 自定义

- **站点信息**（标题、作者）：改 `build.js` 顶部的 `site`。
- **样式**：改 `public/style.css`，已是极简风格。
- **页面结构**：改 `build.js` 里的 `layout` 模板。

## 部署

`dist/` 是纯静态目录，直接部署到 GitHub Pages / Vercel / Netlify / 任意静态托管即可。

## 目录结构

```
blog/
├── posts/          # 你的 Markdown 文章
├── public/         # 静态资源（style.css）
├── build.js        # 构建脚本（核心逻辑都在这）
├── serve.js        # 本地预览服务器（零依赖）
└── dist/           # 构建产物（自动生成，已 gitignore）
```
