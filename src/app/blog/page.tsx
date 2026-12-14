import type { Metadata } from 'next';
import { Suspense } from 'react';
import BlogList, { BlogListStatic } from '@/components/blog-list';
import { getAllBlogPosts } from '@/lib/markdown';

export const metadata: Metadata = {
  title: '博客 \\ Christurbo',
};

// 静态导出要求动态路由必须声明可预渲染的参数
export const dynamicParams = false;

export function generateStaticParams() {
  const posts = getAllBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

/**
 * frontmatter 里的日期是「YYYY-MM-DD」字面量。
 * 这里直接切字符串拼装，不走 Date 解析，避免构建机时区把日期推前一天。
 */
function formatDate(date: string): string {
  const matched = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!matched) return date;
  return `${matched[1]}年${Number(matched[2])}月${Number(matched[3])}日`;
}

export default function BlogPage() {
  const posts = getAllBlogPosts();

  const articles = posts.map((post) => ({
    slug: post.slug,
    title: post.frontmatter.title,
    excerpt: post.frontmatter.excerpt || '',
    date: post.frontmatter.date,
    dateLabel: formatDate(post.frontmatter.date),
    category: post.frontmatter.category,
  }));

  return (
    // .shell 与顶部导航共用同一套左右边距（--grid-margin），
    // 宽视口下同样受 --grid-max-width 约束居中，两侧线条始终对齐
    <main
      className="shell"
      style={{
        paddingTop: 'var(--page-top)',
        paddingBottom: 'calc(var(--page-top) * 2)',
      }}
    >
      {/*
        列表按导航下拉里的分类过滤。标题也由列表自己给出（选分类时是类别名 h1），
        所以预渲染阶段用同一形态的静态版本兜底，保证静态 HTML 里有全部文章。
      */}
      <Suspense fallback={<BlogListStatic articles={articles} />}>
        <BlogList articles={articles} />
      </Suspense>
    </main>
  );
}
