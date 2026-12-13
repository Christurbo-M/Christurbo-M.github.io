---
title: 把博客迁移到 Markdown 的过程
date: 2026-12-13
category: 开发
excerpt: 记录将个人网站博客从硬编码 JSX 迁移到 Markdown 文件驱动的完整过程，以及沿途踩过的几个坑。
topics: ["Next.js", "静态导出", "Turbopack", "博客系统"]
---

## 为什么要改

最初的博客页面是把文章内容直接写在 JSX 里的——标题、段落、列表全部是 React 组件，每次写新文章都要改代码，改完还要重新构建。这对写文章来说摩擦太大了。

理想的状态是：在 `public/blog/` 里放一个 `.md` 文件，push 上去，文章就出来了。这次重构的目标就是这个。

## 技术栈

这个网站基于 Next.js 16（App Router）+ Tailwind CSS v4 + shadcn/ui，部署在 GitHub Pages 上，使用 `output: "export"` 做静态导出。静态导出意味着没有服务端运行时，所有页面必须在构建时预渲染完毕。

## 第一个坑：Turbopack 路径虚拟化

迁移的第一步是在 `src/lib/markdown.ts` 里写一个工具函数，用 `fs.readdirSync` 读取 Markdown 文件，再用 `fs.readFileSync` 读取内容。逻辑本身很简单，问题出在路径上。

在 Turbopack 的构建环境里，`__dirname` 解析出来不是真实的文件系统路径，而是类似 `/ROOT/src/lib` 这样的虚拟路径。`process.cwd()` 在 `generateStaticParams`（构建时运行）里能正确返回项目根目录，但一旦进入页面组件的渲染函数，行为就不稳定了。`fileURLToPath(import.meta.url)` 同样返回虚拟路径。

折腾了很久，最终暂时绕过去的方式是把文章内容硬编码在 `page.tsx` 的一个对象里——能跑通，但显然不是最终答案。

## 第二个坑：Next.js 16 的 params 是 Promise

这才是真正的根因，找到它花了相当长的时间。

调试路径解析的过程中，翻阅 `.next/server/chunks/ssr/` 下的构建产物，发现页面组件实际运行时 slug 始终是 `undefined`——无论怎么读文件，拿到 undefined 的 slug 就永远是"文章不存在"。

原来 Next.js 16 把动态路由的 `params` 从普通对象改成了 `Promise`。之前的写法：

```typescript
export default async function BlogArticlePage({ params }: { params: { slug: string } }) {
  const { slug } = params; // ← slug 是 undefined
```

正确写法：

```typescript
export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; // ← 现在才对
```

加上 `await` 之后，slug 正确解析了。这时候再把路径换回 `process.cwd()` 读取文件，一切都通了。

## 最终的文件读取方案

页面组件里用 `process.cwd()` 拼接路径，在构建时这个值稳定指向项目根目录：

```typescript
const BLOG_DIR = path.join(process.cwd(), 'public', 'blog');

export function generateStaticParams() {
  const files = fs.readdirSync(BLOG_DIR).filter(f => f.endsWith('.md'));
  return files.map(file => ({ slug: file.replace('.md', '') }));
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = fs.readFileSync(path.join(BLOG_DIR, `${slug}.md`), 'utf-8');
  // 解析 frontmatter，用 marked 转 HTML
}
```

Markdown 文件放在 `public/blog/`，`next build` 时 Next.js 会把 `public/` 的内容原样复制到 `out/`，所以文件存在且可读。


## 还有一个低级错误

第一次修复路径问题时，把 `BLOG_DIR` 写成了机器上的绝对路径：

```typescript
const BLOG_DIR = '/Users/christurbo/Desktop/christurbo-m.github.io/public/blog';
```

本地构建当然能过，CI 一跑就 ENOENT。推上去之后 GitHub Actions 的报错才提醒了我。改成 `process.cwd()` 之后就正常了。这种错误事后看很明显，当时调试路径问题调到有点麻木，没有第一时间注意到。

## 现在的工作流

写新文章只需要在 `public/blog/` 里放一个 Markdown 文件，frontmatter 写好 title、date、category、topics，正文用标准 Markdown 语法，push 到 main，GitHub Actions 自动构建部署，完成。

```
public/blog/
  my-new-post.md   ← 新文件名即 URL slug
```

不需要改任何代码，不需要在某个数组里登记新文章——这是这次重构最想达到的结果。
