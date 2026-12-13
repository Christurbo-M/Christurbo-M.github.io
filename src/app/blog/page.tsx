import Link from 'next/link';

export default function BlogPage() {
  const articles = [
    {
      slug: 'anthropic-design-inspiration',
      title: 'Anthropic 的设计灵感',
      excerpt: '探索现代科技公司网站背后的优雅设计原则。',
      date: '2026年12月13日',
      category: '设计',
    },
    {
      slug: 'nextjs-tailwind-setup',
      title: 'Next.js 配合 Tailwind CSS 的设置',
      excerpt: '创建现代网页开发环境的完整指南。',
      date: '2026年12月10日',
      category: '开发',
    },
  ];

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
