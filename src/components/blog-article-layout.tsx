'use client';

import '@/styles/blog-article.css';
import { useState, useEffect, useRef } from 'react';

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
  const [expandedMenu, setExpandedMenu] = useState(false);
  // null = 尚未观测到 toc；false = toc 已滚出视口（或屏幕太窄不显示）；true = toc 可见
  const [tocVisible, setTocVisible] = useState<boolean | null>(null);
  const tocRef = useRef<HTMLElement>(null);

  const showTopNav = tocVisible === false;

  const currentSection = sections.find((s) => s.id === selectedSection);

  // 左侧 TOC 可见时隐藏顶部分节栏，滚出视口后淡入
  useEffect(() => {
    const toc = tocRef.current;
    if (!toc) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setTocVisible(entry.isIntersecting);
      },
      { threshold: 0 }
    );
    observer.observe(toc);

    return () => observer.disconnect();
  }, []);

  // Track which section is in view
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-80px 0px -66% 0px',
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
      {/* 顶部分节栏：内容内缩到栅格容器起点，背景 / 边框 / hover 铺满整行 */}
      {sections.length > 0 && (
        <div
          className="tocbar"
          style={{
            opacity: showTopNav ? 1 : 0,
            transform: showTopNav ? 'translateY(0)' : 'translateY(-6px)',
            pointerEvents: showTopNav ? 'auto' : 'none',
            transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
          }}
        >
          <button
            type="button"
            className="tocbar__trigger"
            onClick={() => setExpandedMenu((open) => !open)}
            aria-expanded={expandedMenu}
            aria-controls="tocbar-panel"
          >
            <span className="tocbar__label">
              <span className="tocbar__num">{currentSection?.number || sections[0].number}</span>
              <span className="tocbar__text">{currentSection?.title || sections[0].title}</span>
            </span>
            <svg
              className="tocbar__chevron"
              data-open={expandedMenu || undefined}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <div className="tocbar__panel" id="tocbar-panel" data-open={expandedMenu || undefined}>
            <div className="tocbar__panelInner">
              <nav aria-label="章节导航">
                <ul className="tocbar__list">
                  {sections.map((section) => (
                    <li key={section.id} className="tocbar__item">
                      <a
                        href={`#${section.id}`}
                        className="tocbar__link"
                        aria-current={selectedSection === section.id ? 'location' : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          setSelectedSection(section.id);
                          setExpandedMenu(false);
                          document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' });
                          window.history.replaceState(null, '', `#${section.id}`);
                        }}
                      >
                        <span className="tocbar__num">{section.number}</span>
                        <span className="tocbar__text">{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* 标题区 */}
      <header className="shell grid head">
        <h1 className="head__title">{title}</h1>
      </header>

      {/* 三栏区 */}
      <div className="shell grid layout">
        {/* 左栏 TOC */}
        <aside className="toc" ref={tocRef} aria-label="目录">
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
