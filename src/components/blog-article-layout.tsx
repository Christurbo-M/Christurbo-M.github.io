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
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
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
      {/* Collapsible section navigator - mobile and desktop - BEFORE TITLE */}
      {sections.length > 0 && (
        <div
          className="border-b border-border bg-background"
          style={{
            position: 'fixed',
            top: '84px',
            left: 0,
            right: 0,
            zIndex: '40',
            opacity: showTopNav ? 1 : 0,
            transform: showTopNav ? 'translateY(0)' : 'translateY(-6px)',
            pointerEvents: showTopNav ? 'auto' : 'none',
            transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
          }}
        >
          {/* Mobile: fixed header */}
          <div className="md:hidden">
            {/* Header button */}
            <button
              onClick={() => setExpandedMenu(!expandedMenu)}
              className="w-full flex items-center justify-between py-4 text-left border-b border-border hover:bg-muted/30 transition-colors focus:outline-none"
              style={{ fontFamily: '"Anthropic Mono", monospace', fontSize: '13px', paddingLeft: 'var(--grid-margin)', paddingRight: 'var(--grid-margin)' }}
            >
              <span className="flex items-center gap-4">
                <span style={{ color: 'var(--color-fg-3)' }}>{currentSection?.number || sections[0]?.number}</span>
                <span className="text-foreground">{currentSection?.title || sections[0]?.title}</span>
              </span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className={`transition-transform duration-300 ${expandedMenu ? 'rotate-180' : ''}`}
                style={{ transitionProperty: 'transform', transitionDuration: '300ms', transitionTimingFunction: 'ease-out' }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {/* Expanded menu - mobile only - overlays content */}
            <div
              className="bg-background overflow-hidden"
              style={{
                maxHeight: expandedMenu ? `${sections.length * 56}px` : '0px',
                opacity: expandedMenu ? 1 : 0,
                transition: 'max-height 0.7s cubic-bezier(0.68, -0.55, 0.265, 1.55), opacity 0.7s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
              }}
            >
              <div className="shell">
                {sections.map((section, idx) => (
                  <button
                    key={section.id}
                    onClick={() => {
                      setSelectedSection(section.id);
                      setExpandedMenu(false);
                      const element = document.getElementById(section.id);
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    onMouseEnter={() => setHoveredSection(section.id)}
                    onMouseLeave={() => setHoveredSection(null)}
                    className={`w-full flex items-center gap-4 py-4 text-left focus:outline-none transition-colors ${
                      idx < sections.length - 1 ? 'border-b border-border' : ''
                    } ${
                      hoveredSection === section.id
                        ? 'bg-muted text-foreground'
                        : hoveredSection
                        ? 'text-foreground/40'
                        : 'text-foreground/60 hover:bg-muted/30'
                    }`}
                    style={{ fontFamily: '"Anthropic Mono", monospace', fontSize: '13px', paddingLeft: 0, paddingRight: 0, marginLeft: 'calc(-1 * var(--grid-margin))', marginRight: 'calc(-1 * var(--grid-margin))', width: 'calc(100% + 2 * var(--grid-margin))' }}
                  >
                    <span style={{ paddingLeft: 'var(--grid-margin)', color: 'var(--color-fg-3)', minWidth: '1.5em' }}>{section.number}</span>
                    <span>{section.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Desktop: fixed header */}
          <div className="hidden md:block">
            {/* Header button */}
            <button
              onClick={() => setExpandedMenu(!expandedMenu)}
              className="w-full flex items-center justify-between py-4 text-left border-b border-border hover:bg-muted/30 transition-colors focus:outline-none"
              style={{ fontFamily: '"Anthropic Mono", monospace', fontSize: '13px', paddingLeft: 'var(--grid-margin)', paddingRight: 'var(--grid-margin)' }}
            >
              <span className="flex items-center gap-4">
                <span style={{ color: 'var(--color-fg-3)' }}>{currentSection?.number || sections[0]?.number}</span>
                <span className="text-foreground">{currentSection?.title || sections[0]?.title}</span>
              </span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className={`transition-transform duration-300 ${expandedMenu ? 'rotate-180' : ''}`}
                style={{ transitionProperty: 'transform', transitionDuration: '300ms', transitionTimingFunction: 'ease-out' }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {/* Dropdown menu - desktop view - overlays content */}
            <div
              className="bg-background overflow-hidden"
              style={{
                maxHeight: expandedMenu ? `${sections.length * 56}px` : '0px',
                opacity: expandedMenu ? 1 : 0,
                transition: 'max-height 0.7s cubic-bezier(0.68, -0.55, 0.265, 1.55), opacity 0.7s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
              }}
            >
              <div className="shell">
                {sections.map((section, idx) => (
                  <button
                    key={section.id}
                    onClick={() => {
                      setSelectedSection(section.id);
                      setExpandedMenu(false);
                      const element = document.getElementById(section.id);
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    onMouseEnter={() => setHoveredSection(section.id)}
                    onMouseLeave={() => setHoveredSection(null)}
                    className={`w-full flex items-center gap-4 py-4 text-left focus:outline-none transition-colors ${
                      idx < sections.length - 1 ? 'border-b border-border' : ''
                    } ${
                      hoveredSection === section.id
                        ? 'bg-muted text-foreground'
                        : hoveredSection
                        ? 'text-foreground/40'
                        : 'text-foreground/60 hover:bg-muted/30'
                    }`}
                    style={{ fontFamily: '"Anthropic Mono", monospace', fontSize: '13px', paddingLeft: 0, paddingRight: 0, marginLeft: 'calc(-1 * var(--grid-margin))', marginRight: 'calc(-1 * var(--grid-margin))', width: 'calc(100% + 2 * var(--grid-margin))' }}
                  >
                    <span style={{ paddingLeft: 'var(--grid-margin)', color: 'var(--color-fg-3)', minWidth: '1.5em' }}>{section.number}</span>
                    <span>{section.title}</span>
                  </button>
                ))}
              </div>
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
