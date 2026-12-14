'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  /** frontmatter 原始日期，用于 time[datetime] */
  date: string;
  /** 已格式化的中文日期，构建期算好，避免客户端再解析 */
  dateLabel: string;
  category: string;
}

/*
  卡片只靠留白分区（用户此前明确否掉过卡片分隔细线，勿再加 border）；
  行间距 32px，列间距沿用栅格的 16px gutter，两条都不随视口变化。

  列数按「每篇够不够宽」分档，不按「屏幕多大」硬切：
  1 → <768px ／ 2 → 768–1023px ／ 3 → 1024–1535px ／ 4 → ≥1536px。
  4 列只在 2xl 才开，因为更早开的话（如 1024–1280px）单篇只剩 220–268px，
  22px 标题一行仅 10–12 个汉字，中国标题两行必截断。
*/
export function BlogGrid({ articles }: { articles: BlogArticle[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {articles.map((article) => (
        <article key={article.slug} className="flex min-w-0 flex-col gap-4">
          {/* 元信息：分类 / 日期压低成 13px 的说明文字，让标题承担视觉重量 */}
          <header className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] leading-[1.54] tracking-[0.01em] text-muted-foreground">
            <span>{article.category}</span>
            <time dateTime={article.date} className="tabular-nums">
              {article.dateLabel}
            </time>
          </header>

          {/* 标题与摘要是同一条链接：鼠标落在任意一行都能点开文章 */}
          <Link
            href={`/blog/${article.slug}`}
            className="group flex min-w-0 flex-col gap-4 text-inherit no-underline"
          >
            <h2 className="line-clamp-2 font-sans text-[22px] leading-[1.25] font-bold text-pretty text-foreground transition-colors duration-200 group-hover:text-[color:var(--color-fg-4)]">
              {article.title}
            </h2>
            {article.excerpt && (
              <p className="line-clamp-3 text-[15px] leading-[1.5] text-[color:var(--color-fg-body)] transition-colors duration-200 group-hover:text-[color:var(--color-fg-4)]">
                {article.excerpt}
              </p>
            )}
          </Link>
        </article>
      ))}
    </div>
  );
}

/**
 * 分类筛选是纯前端行为：静态导出下 /blog/?category=xx 仍然是同一张页面，
 * 只按查询参数过滤已经构建好的文章数组，不需要额外路由。
 */
export default function BlogList({ articles }: { articles: BlogArticle[] }) {
  const activeCategory = useSearchParams().get('category');
  const filtered = activeCategory
    ? articles.filter((article) => article.category === activeCategory)
    : articles;

  return (
    <>
      {activeCategory ? (
        /*
          选中子分类时，类别名直接充当页面标题（左上角），
          不再用「分类：xx」这种说明文字；右侧留一个退出筛选的入口。
        */
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 md:mb-10">
          <h1 className="font-serif text-[30px] leading-[1.1] tracking-[-0.01em] text-foreground md:text-[40px]">
            {activeCategory}
          </h1>
          <Link
            href="/blog/"
            className="text-[13px] leading-[1.54] tracking-[0.01em] text-muted-foreground underline decoration-1 underline-offset-4 transition-colors hover:text-foreground"
          >
            查看全部
          </Link>
        </div>
      ) : (
        // 全部文章时仍不显示可见标题，只留语义标题给读屏与检索
        <h1 className="sr-only">博客</h1>
      )}

      {filtered.length > 0 ? (
        <BlogGrid articles={filtered} />
      ) : (
        <p className="text-[15px] leading-[1.5] text-muted-foreground">
          该分类下还没有文章。
        </p>
      )}
    </>
  );
}

/** 静态预渲染用的同一形态：不做筛选，标题只保留语义 */
export function BlogListStatic({ articles }: { articles: BlogArticle[] }) {
  return (
    <>
      <h1 className="sr-only">博客</h1>
      <BlogGrid articles={articles} />
    </>
  );
}
