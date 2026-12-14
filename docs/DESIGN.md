# 设计语言文档

这份文档记录的不是规范 checklist，而是每一个设计决策背后的理由。每当要新增页面、修改组件或引入新的 UI 模式时，先读这里。

---

## 调性

这是一个带有编辑/出版气质的个人网站，而不是典型的「科技博客」或「作品集展示页」。
视觉上靠近纸质杂志：内容优先，装饰克制，排版驱动气氛。

---

## 字体系统

三种字体对应三种语义角色，不能混用：

| 变量 | 字体 | 用途 |
|---|---|---|
| `font-serif` | Anthropic Serif + Noto Serif SC | 正文、长文阅读 |
| `font-sans` | Anthropic Sans + Noto Sans SC | UI 元素、标题（文章页用 Sans 写 h2，布局标题用 Serif） |
| `font-mono` | Anthropic Mono | 代码、序号、元信息标注 |

**为什么用 Anthropic 字体族**：这套字体对中英混排的视觉重量处理得比较自然，Serif 和 Sans 属于同一个设计家族，混排时不会产生风格割裂。Noto 系列作为中文 fallback 保持了相近的气质。

**中文字体策略**：通过 `@font-face` 直接加载 woff2，只加载基础字重，不依赖 Google Fonts CDN 对中文的全量加载。

---

## 颜色系统

整套配色无彩色（achromatic），只有一个例外：`--destructive: #c0582e`（暖橙红，仅用于错误/警告）。

**亮色模式**（主模式）：

| Token | 值 | 语义 |
|---|---|---|
| `--color-bg` | `#faf9f5` | 页面背景，微微偏暖，纸张感 |
| `--color-fg` | `#141413` | 主文字，近黑但不纯黑 |
| `--color-fg-body` | `#3d3d3a` | 正文段落，比标题略浅 |
| `--color-fg-3` | `#73726c` | 次要信息、序号、label |
| `--color-fg-caption` | `#5e5d59` | 图注专用（深色主题为 `#87867f`，取自参考站 gray-600 / gray-500） |
| `--color-fg-4` | `#b0aea5` | 最弱，hover 时非焦点项褪色用 |
| `--color-border` | `#e8e6dc` | 分割线，与背景色差很小，用线而不用色块分区 |

**为什么不用纯黑白**：`#faf9f5` 和 `#141413` 比 `#ffffff`/`#000000` 在屏幕上读起来更柔和，长文阅读时眼睛不疲劳。这个色差用肉眼几乎看不出来，但是会被感知到。

**规则**：写样式时只用 CSS 变量，不用 Tailwind 具体颜色（如 `text-gray-500`）。颜色永远通过 token 传递，这样以后改调色板只改一处。

---

## 间距系统

用 `--s*` token，不用 Tailwind 的 `px-*`/`py-*`/`gap-*`：

```
--s4   4px     细节间距
--s8   8px
--s12  12px    紧凑行距
--s16  16px    标准间距
--s20  20px    段落间距（p + p）
--s24  24px
--s32  32px
--s48  48px    章节间距（h2 margin-top）
--s64  64px
--s80  80px
--s96  96px    页面底部留白
```

---

## 布局系统

### 容器

`.shell` 是唯一的水平约束容器：

```css
.shell {
  width: 100%;
  max-width: 1920px;
  margin-inline: auto;
  padding-inline: var(--grid-margin); /* 32px / 48px / 80px */
}
```

不要用 `max-w-7xl`、`mx-auto`、`px-6` 等 Tailwind 类直接控制页面级宽度。

### 栅格

`.grid` 在 `.shell` 内使用：移动端 4 栏，≥768 变 12 栏，列间距 16px。

### 文章三栏布局（`BlogArticleLayout`）

这是整个设计里最有主张的部分：

| 栏 | 位置 | 显示条件 | 内容 |
|---|---|---|---|
| 左栏 TOC | 第 1–2 栏 | ≥1440px | 目录，吸顶，悬停时非焦点项褪为 `fg-4` |
| 正文 | 移动全宽 → 第 3–10 栏 → 第 4–9 栏 | 始终 | `max-width: 720px`，居中 |
| 右栏 meta | 移动在正文上方 → ≥1280 第 11–12 栏 | 始终 | 发布日期、分类、标签 |

**为什么 TOC 要到 1440 才出现**：TOC 是给深度阅读者用的奖励，不是默认导航。窄屏上它会压缩正文，得不偿失。宽屏上它让页面「活」起来，补充了左侧的空白。

**为什么三栏而不是两栏**：强迫内容有层级——什么是正文，什么是导航，什么是元信息——而不是把它们都塞进一列。这个决策让文章排版有了出版物的感觉。

---

## 图片与图注

文章里的图片由 markdown 编译而来，**不经过 `next/image`**（静态导出 + `unoptimized`），所以尺寸、格式、懒加载都要在源文件上自己负责。

**图注复用 markdown 的 `title`**：独占一段的图片只要写了 title，渲染器就输出 `<figure><img><figcaption>`；不写 title 则退化成裸 `<img>`。行内图片不受影响。

```markdown
![alt 文字](/blog/文章slug/fig-1.png "图 1：图注内容")
```

- 图注排版对齐 Anthropic 原站 `Caption` 组件：`13px` Sans / 行高 `1.54` / 字距 `.01em` /
  `font-feature-settings: "pnum" on, "lnum" on, "liga" on` / `var(--color-fg-caption)`，距图 `--s16`，
  `max-width: 540px`（比正文栏窄，形成「图宽注窄」的版面节奏）
- 文章内所有图片圆角 `4px`（参考站 `--spacing-4`）；代码块仍是 `8px`
- 整个 figure 与上下文保持 `--s32` 间距；图片在 figure 内不再带外边距
- **alt 写给读屏软件和图片加载失败时用**，title 写给读者看，两者内容不要重复

**为什么不用 `title` 的默认行为**：浏览器原生 tooltip 由操作系统渲染，颜色字体都无法控制，且移动端没有 hover。把它挪用成图注是这里唯一能兼顾「md 写作体验」和「排版可控」的做法。

---

## 导航

高度固定 84px（`--nav-h: 84px`），`sticky top-0`，底部有 1px border。

三段式：左侧文字导航链接 → 中间 Logo（Serif 32px，绝对居中）→ 右侧图标链接。

导航按钮用胶囊形（`border-radius: 999999px`），这是整个设计里**唯一大量出现曲线**的地方，与页面其余部分的零圆角（`--radius: 0`）形成对比，让导航在视觉上「浮」起来，区别于内容区。

---

## 待统一的项

- `src/app/about/page.tsx` 目前用了 `max-w-7xl`、`px-6`、`space-y-8` 等 Tailwind 类，尚未迁移到 `.shell` + `.grid` 布局体系。
