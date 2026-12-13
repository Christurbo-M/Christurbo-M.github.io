---
title: Next.js 配合 Tailwind CSS 的设置
date: 2026-12-10
category: 开发
excerpt: 创建现代网页开发环境的完整指南。
topics: ["Next.js", "Tailwind CSS", "React", "前端开发"]
---

## 环境搭建

本教程将引导你设置一个现代化的 Next.js 开发环境，配合 Tailwind CSS 进行快速的样式开发。

## 项目初始化

首先创建新的 Next.js 项目：

```bash
npx create-next-app@latest my-project
cd my-project
```

## 安装 Tailwind CSS

使用 npm 安装 Tailwind CSS 及其依赖：

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## 配置 Tailwind

在 `tailwind.config.js` 中配置内容路径：

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

## 样式文件

在 `src/app/globals.css` 中引入 Tailwind：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## 开始开发

运行开发服务器：

```bash
npm run dev
```

现在你可以开始使用 Tailwind 的工具类进行开发了！
