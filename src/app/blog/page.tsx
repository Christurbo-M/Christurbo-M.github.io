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
    <main className="px-8 md:px-12 py-8 md:py-12">
      <h1 className="text-5xl font-bold tracking-tight mb-12 text-foreground pl-6">博客</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {articles.map((article) => (
          <article
            key={article.slug}
            className="p-6 hover:opacity-75 transition-all"
          >
            <Link href={`/blog/${article.slug}`}>
              <h2 className="text-lg font-semibold mb-3 hover:underline text-foreground line-clamp-2">
                {article.title}
              </h2>
            </Link>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{article.excerpt}</p>
            <div className="flex flex-col gap-2 text-xs text-muted-foreground">
              <span>{article.date}</span>
              <span className="inline-block">{article.category}</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
