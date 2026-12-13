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

  const handleSectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sectionId = e.target.value;
    setSelectedSection(sectionId);
    if (sectionId) {
      const element = document.getElementById(sectionId);
      element?.scrollIntoView({ behavior: 'smooth' });
    }
  };
  return (
    <main>
      {/* 标题区 */}
      <header className="shell grid head">
        <h1 className="head__title">{title}</h1>
      </header>

      {/* Mobile: Section selector dropdown */}
      {sections.length > 0 && (
        <div className="md:hidden shell grid" style={{ paddingTop: 'var(--s16)', paddingBottom: 'var(--s16)' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <select
              value={selectedSection}
              onChange={handleSectionChange}
              className="w-full border border-border bg-background text-foreground px-4 py-3"
              style={{
                fontFamily: '"Anthropic Sans", sans-serif',
                fontSize: '14px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              <option value="">选择章节...</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.number} {section.title}
                </option>
              ))}
            </select>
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
