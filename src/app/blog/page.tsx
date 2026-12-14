import Link from 'next/link';
import { getAllBlogPosts } from '@/lib/markdown';

// 静态导出要求动态路由必须声明可预渲染的参数
export const dynamicParams = false;

export function generateStaticParams() {
  const posts = getAllBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default function BlogPage() {
  const posts = getAllBlogPosts();

  const articles = posts.map((post) => ({
    slug: post.slug,
    title: post.frontmatter.title,
    excerpt: post.frontmatter.excerpt || '',
    date: post.frontmatter.date,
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
      {/* 顶栏已表明当前频道，视觉上不再重复标题；保留 h1 仅供读屏与检索 */}
      <h1 className="sr-only">博客</h1>

      <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <article key={article.slug} className="group flex h-full min-w-0 flex-col">
            <Link href={`/blog/${article.slug}`} className="block min-w-0">
              <h2 className="w-full min-w-0 text-lg leading-snug font-semibold tracking-tight text-foreground line-clamp-2 transition-colors duration-200 group-hover:text-muted-foreground">
                {article.title}
              </h2>
            </Link>
            <p className="mt-3 w-full min-w-0 text-sm leading-relaxed text-muted-foreground line-clamp-3">
              {article.excerpt}
            </p>
            <div className="mt-auto flex items-center gap-2 pt-4 text-xs text-muted-foreground">
              <span className="font-mono tabular-nums">{article.date}</span>
              <span aria-hidden="true" className="text-border">
                /
              </span>
              <span>{article.category}</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
