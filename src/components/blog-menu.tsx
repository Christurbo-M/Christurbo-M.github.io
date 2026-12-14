'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';

/*
  桌面端「博客」下拉菜单。

  规格取自 Anthropic 站点导航（Newsroom 页）的 mega menu：
  - 触发胶囊与普通按钮同尺寸（28px 高 / 16px 左右内边距 / 全圆角），
    展开时整体反色为深色实底，箭头旋转 180°，过渡 150ms ease-out；
  - 面板 padding 10px、圆角 16px、1px 描边、投影 0 4px 24px rgba(0,0,0,.05)，
    与触发器左边缘差 -10px（让首列文字与胶囊文字左对齐）；
  - 条目 min-height 28px、padding 4px 16px、圆角 8px、13px 字，
    hover 时铺一层 --muted 底色；
  - 面板从 transform-origin 顶部缩放 0.9 → 1，配合 opacity 淡入。
*/

const HOVER_CLOSE_DELAY_MS = 140;
/** 悬停打开前的意图延迟：鼠标只是路过导航时不该弹出面板 */
const HOVER_OPEN_DELAY_MS = 90;
const EXIT_TRANSITION_MS = 160;

/** 卡片与触发胶囊之间的透明过渡带，指针穿过时不会触发 pointerleave */
const HOVER_BRIDGE_PX = 10;
/** 面板左边缘相对胶囊左边缘的偏移，用于对齐首列文字 */
const PANEL_OFFSET_X_PX = -10;

interface BlogMenuProps {
  /** 分类来自博客 frontmatter，由布局层（服务端）注入 */
  categories: string[];
  /** 与其它导航胶囊共用的尺寸样式 */
  pillStyle: CSSProperties;
}

interface MenuItem {
  label: string;
  href: string;
  /** null 表示「全部」 */
  category: string | null;
}

export default function BlogMenu({ categories, pillStyle }: BlogMenuProps) {
  const pathname = usePathname() || '/';
  const onBlog = pathname === '/blog' || pathname.startsWith('/blog/');

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const openTimer = useRef<number | null>(null);
  const pendingFocus = useRef<'first' | 'last' | null>(null);

  const menuId = useId();

  const items: MenuItem[] = [
    { label: '全部', href: '/blog/', category: null },
    ...categories.map((category) => ({
      label: category,
      href: `/blog/?category=${encodeURIComponent(category)}`,
      category,
    })),
  ];
  // 条目少时单列，多了才分两栏（与参考站两栏布局同构）
  const columns = items.length > 4 ? 2 : 1;

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (openTimer.current !== null) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = window.setTimeout(
      () => setOpen(false),
      HOVER_CLOSE_DELAY_MS,
    );
  }, [cancelClose]);

  const openOnHover = useCallback(() => {
    // 触屏设备不响应 hover，避免点一下先展开、再点才跳转
    if (!window.matchMedia('(hover: hover)').matches) return;
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (openTimer.current !== null) return;

    openTimer.current = window.setTimeout(() => {
      openTimer.current = null;
      setOpen(true);
    }, HOVER_OPEN_DELAY_MS);
  }, []);

  // 打开时挂载面板；关闭后等退场动画播完再卸载
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;

    const timer = window.setTimeout(() => setMounted(false), EXIT_TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  // 同步 URL 上的 ?category=，用于高亮当前分类（含浏览器前进/后退）
  useEffect(() => {
    const sync = () => {
      const value = new URLSearchParams(window.location.search).get('category');
      setActiveCategory(value);
    };

    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [pathname]);

  // 点击外部 / Esc 关闭
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // 键盘打开时把焦点交给首/末条目
  useEffect(() => {
    if (!open || !mounted || !pendingFocus.current) return;

    const links = getMenuItems(panelRef.current);
    const target = pendingFocus.current === 'first' ? links[0] : links[links.length - 1];
    target?.focus();
    pendingFocus.current = null;
  }, [open, mounted]);

  useEffect(() => () => cancelClose(), [cancelClose]);

  const openWithFocus = (position: 'first' | 'last') => {
    pendingFocus.current = position;
    setOpen(true);
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    openWithFocus(event.key === 'ArrowDown' ? 'first' : 'last');
  };

  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }

    const move: Record<string, (index: number, total: number) => number> = {
      ArrowDown: (index, total) => (index < 0 ? 0 : (index + 1) % total),
      ArrowUp: (index, total) => (index <= 0 ? total - 1 : index - 1),
      Home: () => 0,
      End: (_index, total) => total - 1,
    };
    const resolve = move[event.key];
    if (!resolve) return;

    const links = getMenuItems(panelRef.current);
    if (links.length === 0) return;

    event.preventDefault();
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    links[resolve(current, links.length)]?.focus();
  };

  const triggerClass = [
    'inline-flex items-center justify-center gap-2 border transition-all duration-200',
    open
      ? 'bg-primary text-primary-foreground border-transparent'
      : onBlog
        ? 'bg-muted text-foreground border-transparent'
        : 'bg-transparent text-foreground/80 border-border/70 hover:bg-muted/60 hover:text-foreground',
  ].join(' ');

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onPointerEnter={openOnHover}
      onPointerLeave={scheduleClose}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleTriggerKeyDown}
        className={triggerClass}
        style={pillStyle}
      >
        博客
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          className="transition-transform duration-150 ease-out"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <path d="M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95072 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z" />
        </svg>
      </button>

      {mounted && (
        <div
          className="absolute z-[120]"
          style={{
            left: `${PANEL_OFFSET_X_PX}px`,
            top: '100%',
            paddingTop: `${HOVER_BRIDGE_PX}px`,
            opacity: open ? 1 : 0,
            transform: open ? 'scale(1)' : 'scale(0.9)',
            transformOrigin: 'top left',
            transition: `opacity ${EXIT_TRANSITION_MS}ms ease, transform ${EXIT_TRANSITION_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`,
            pointerEvents: open ? 'auto' : 'none',
          }}
          onPointerEnter={cancelClose}
        >
          <div
            ref={panelRef}
            id={menuId}
            role="menu"
            aria-label="博客分类"
            onKeyDown={handlePanelKeyDown}
            className="border bg-popover"
            style={{
              padding: '10px',
              borderRadius: '16px',
              borderColor: 'var(--popover-border)',
              boxShadow: 'var(--shadow-popover)',
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, minmax(140px, max-content))`,
              columnGap: '8px',
              rowGap: '4px',
            }}
          >
            {items.map((item) => {
              const selected = item.category === activeCategory ||
                (item.category === null && activeCategory === null && onBlog);

              return (
                <Link
                  key={item.href}
                  role="menuitem"
                  href={item.href}
                  onClick={() => {
                    setActiveCategory(item.category);
                    setOpen(false);
                  }}
                  className={`flex items-center transition-colors duration-200 ${
                    selected
                      ? 'bg-muted text-foreground'
                      : 'text-[color:var(--color-fg-body)] hover:bg-muted hover:text-foreground'
                  }`}
                  style={{
                    minHeight: '28px',
                    padding: '4px 16px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    lineHeight: '154%',
                    letterSpacing: '0.01em',
                    textDecoration: 'none',
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function getMenuItems(root: HTMLElement | null): HTMLAnchorElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]'));
}
