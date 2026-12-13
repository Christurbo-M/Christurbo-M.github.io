'use client';

import '@/styles/blog-article.css';
import { useState, useEffect } from 'react';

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
  const [selectedSection, setSelectedSection] = useState('');

  // Track which section is in view
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-80px 0px -66% 0px', // Start detecting from nav height, bottom at 66% from top
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setSelectedSection(entry.target.id);
        }
      });
    }, observerOptions);

    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      sections.forEach((section) => {
        const element = document.getElementById(section.id);
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, [sections]);
  return (
    <main>
      {/* 标题区 */}
      <header className="shell grid head">
        <h1 className="head__title">{title}</h1>
      </header>

      {/* Mobile: Horizontal section navigator */}
      {sections.length > 0 && (
        <div
          className="md:hidden border-b border-border bg-background sticky"
          style={{ top: '84px', zIndex: '40', overflowX: 'auto', overflowY: 'hidden' }}
        >
          <div
            style={{
              display: 'flex',
              gap: '0',
              paddingLeft: 'var(--nav-pad-x, 24px)',
              paddingRight: 'var(--nav-pad-x, 24px)',
            }}
          >
            {sections.map((section, index) => (
              <button
                key={section.id}
                onClick={() => {
                  setSelectedSection(section.id);
                  const element = document.getElementById(section.id);
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  selectedSection === section.id
                    ? 'border-b-foreground text-foreground'
                    : 'border-b-transparent text-foreground/60 hover:text-foreground'
                }`}
                style={{
                  fontFamily: '"Anthropic Mono", monospace',
                  fontSize: '13px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ color: 'var(--color-fg-3)' }}>{section.number}</span>
                <span>{section.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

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
