'use client';

import '@/styles/blog-article.css';

interface BlogSection {
  id: string;
  number: string;
  title: string;
}

interface BlogArticleProps {
  title: string;
  sections: BlogSection[];
  children: React.ReactNode;
  metadata?: {
    published?: string;
    category?: string;
    topics?: string[];
  };
}

export default function BlogArticleLayout({
  title,
  sections,
  children,
  metadata,
}: BlogArticleProps) {
  return (
    <main>
      {/* 标题区 */}
      <header className="shell grid head">
        <h1 className="head__title">{title}</h1>
      </header>

      {/* 三栏区 */}
      <div className="shell grid layout">
        {/* 左栏 TOC */}
        <aside className="toc" aria-label="目录">
          <ul className="toc__list">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="toc__item">
                  <span className="toc__num">{section.number}</span>
                  <span className="toc__text">{section.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* 正文 */}
        <article className="article">{children}</article>

        {/* 右栏 */}
        <aside className="rail" aria-label="文章信息">
          <dl className="meta">
            {metadata?.published && (
              <div className="meta__item">
                <dt className="meta__label">发布</dt>
                <dd className="meta__value">{metadata.published}</dd>
              </div>
            )}

            {metadata?.category && (
              <div className="meta__item">
                <dt className="meta__label">分类</dt>
                <dd className="meta__value">{metadata.category}</dd>
              </div>
            )}

            {metadata?.topics && metadata.topics.length > 0 && (
              <div className="meta__item meta__item--topics">
                <dt className="meta__label">标签</dt>
                <dd className="meta__value">
                  {metadata.topics.map((topic) => (
                    <span key={topic}>{topic}</span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
    </main>
  );
}
