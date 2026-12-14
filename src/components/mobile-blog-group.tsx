'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState } from 'react';

/*
  移动端全屏菜单里的「博客」分组。

  规格取自 Anthropic 官网的移动菜单（Newsroom 4 页 OU0HOa_* / bBp9FW_*）：
  - 一级标签 30px / 600 / 行高 38px，右侧 chevron 20px，间隔 16px；
    展开时标签由灰转白、chevron 旋转 180°，150ms ease-out；
  - 面板顶部留 12px，分类单列自上而下排，条目 13px 灰（深色底上用 gray-500 #87867f），
    上下 padding 6px，hover 变白；
  - 展开/收起沿用参考站的 400ms cubic-bezier(.4,0,.2,1) 高度动画，
    这里用 0fr → 1fr 的栅格行高实现，不需要预先量高度。
  中文在 13px 下会比同字号的拉丁字母显小，所以条目取 15px（视觉重量与参考的 13px 相当）。
*/

const CARET_PATH =
  'M16.1338 6.16015C16.3217 5.95783 16.6375 5.94599 16.8399 6.13378C17.0421 6.32166 17.054 6.6375 16.8662 6.83984L10.3662 13.8398L10.2891 13.9082C10.2053 13.9675 10.1043 14 9.99999 14C9.86101 14 9.72836 13.9417 9.63377 13.8398L3.13374 6.83984L3.07221 6.75976C2.95129 6.56111 2.98312 6.29824 3.16011 6.13378C3.33708 5.96954 3.60085 5.95776 3.78999 6.09277L3.86616 6.16015L9.99999 12.7666L16.1338 6.16015Z';

interface MobileBlogGroupProps {
  categories: string[];
  expanded: boolean;
  onToggle: () => void;
  /** 点进分类后由父级收起整个全屏菜单 */
  onNavigate: () => void;
}

interface GroupItem {
  label: string;
  href: string;
  category: string | null;
}

export default function MobileBlogGroup({
  categories,
  expanded,
  onToggle,
  onNavigate,
}: MobileBlogGroupProps) {
  const panelId = useId();
  const pathname = usePathname() || '/';
  const onBlog = pathname === '/blog' || pathname.startsWith('/blog/');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // 面板只在菜单展开后挂载，此时读 URL 上的 ?category= 是安全的
  useEffect(() => {
    setActiveCategory(new URLSearchParams(window.location.search).get('category'));
  }, [expanded]);

  const items: GroupItem[] = [
    { label: '全部', href: '/blog/', category: null },
    ...categories.map((category) => ({
      label: category,
      href: `/blog/?category=${encodeURIComponent(category)}`,
      category,
    })),
  ];
  // 移动端始终单列：参考站的移动菜单也是单列往下排，分类再长也不并排

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        className={`flex w-full items-center gap-4 text-left transition-opacity ${
          expanded || onBlog ? 'opacity-100' : 'opacity-70 hover:opacity-100'
        }`}
        style={{
          color: 'var(--overlay-fg)',
        }}
      >
        <span
          style={{
            fontFamily: '"Anthropic Sans", sans-serif',
            fontSize: '30px',
            fontWeight: 600,
            lineHeight: '38px',
          }}
        >
          博客
        </span>
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          className="shrink-0 transition-transform duration-150 ease-out"
          style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <path d={CARET_PATH} />
        </svg>
      </button>

      <div
        id={panelId}
        role="region"
        aria-label="博客分类"
        style={{
          display: 'grid',
          gridTemplateRows: expanded ? '1fr' : '0fr',
          transition:
            'grid-template-rows 400ms cubic-bezier(0.4, 0, 0.2, 1), visibility 400ms',
          visibility: expanded ? 'visible' : 'hidden',
        }}
      >
        <div style={{ overflow: 'hidden' }}>
          <ul
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              margin: 0,
              padding: 0,
              paddingTop: '12px',
              paddingBottom: '4px',
              listStyle: 'none',
            }}
          >
            {items.map((item) => {
              const selected =
                item.category === activeCategory ||
                (item.category === null && activeCategory === null && onBlog);

              return (
                <li key={item.href} style={{ minWidth: 0 }}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={`inline-flex items-center py-1.5 text-[15px] leading-[1.54] tracking-[0.01em] transition-colors duration-150 ${
                      selected
                        ? 'text-[color:var(--overlay-fg)]'
                        : 'text-[color:var(--overlay-fg-tertiary)] hover:text-[color:var(--overlay-fg)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
