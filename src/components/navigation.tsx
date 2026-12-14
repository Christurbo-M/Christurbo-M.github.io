'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import BlogMenu from '@/components/blog-menu';
import MobileBlogGroup from '@/components/mobile-blog-group';
import ThemeToggle from '@/components/theme-toggle';

const MENU_ID = 'mobile-nav-panel';
const SHELL_TRANSITION_MS = 300;
const OVERLAY_BG = 'var(--overlay-bg)';
const OVERLAY_FG = 'var(--overlay-fg)';

/** 移动端菜单一级标签：30px / 600 / 38px 行高，与参考站移动菜单一致 */
function overlayLabelStyle(index: number): CSSProperties {
  return {
    fontFamily: '"Anthropic Sans", sans-serif',
    fontSize: '30px',
    fontWeight: 600,
    lineHeight: '38px',
    color: OVERLAY_FG,
    animationDelay: `${100 + index * 60}ms`,
  };
}

/*
  图标沿用 Anthropic 官网的 20×20 剪影路径：
  汉堡包是「两条通栏 + 一条左对齐短线」，关闭是一个细笔画 X。
  两者都是实心路径，只能整块切换，所以用同尺寸叠放 + 交叉淡入淡出，
  容器尺寸、描边、圆角在开合之间完全不动。
*/
const MENU_ICON_PATH =
  'M9.375 13.875C9.65099 13.8752 9.875 14.099 9.875 14.375C9.87497 14.651 9.65098 14.8748 9.375 14.875H3.95801C3.68203 14.8748 3.45804 14.651 3.45801 14.375C3.45801 14.099 3.68202 13.8752 3.95801 13.875H9.375ZM16.041 9.5C16.3172 9.5 16.541 9.72386 16.541 10C16.541 10.2761 16.3171 10.5 16.041 10.5H3.95801C3.68203 10.4998 3.45804 10.276 3.45801 10C3.45801 9.72397 3.68202 9.50018 3.95801 9.5H16.041ZM16.041 5.125C16.3172 5.125 16.541 5.34886 16.541 5.625C16.541 5.90111 16.3171 6.125 16.041 6.125H3.95801C3.68204 6.12482 3.45804 5.901 3.45801 5.625C3.45801 5.34897 3.68202 5.12518 3.95801 5.125H16.041Z';

const CLOSE_ICON_PATH =
  'M15.1465 4.14642C15.3418 3.95121 15.6583 3.95118 15.8536 4.14642C16.0487 4.34168 16.0488 4.65822 15.8536 4.85346L10.7071 9.99997L15.8536 15.1465C16.0487 15.3417 16.0488 15.6583 15.8536 15.8535C15.6828 16.0244 15.4187 16.0461 15.2247 15.918L15.1465 15.8535L10 10.707L4.85352 15.8535C4.65827 16.0486 4.34168 16.0486 4.14648 15.8535C3.95129 15.6583 3.95142 15.3418 4.14648 15.1465L9.293 9.99997L4.14648 4.85346C3.95142 4.65818 3.95129 4.34162 4.14648 4.14642C4.34168 3.95128 4.65825 3.95138 4.85352 4.14642L10 9.29294L15.1465 4.14642Z';

/** 两个图标共用的切换动效：淡入淡出 + 轻微旋转缩放，避免生硬闪现 */
function iconStyle(visible: boolean, from: 'left' | 'right'): CSSProperties {
  return {
    opacity: visible ? 1 : 0,
    transform: visible
      ? 'rotate(0deg) scale(1)'
      : `rotate(${from === 'left' ? '-60deg' : '60deg'}) scale(0.7)`,
  };
}

export default function Navigation({ categories = [] }: { categories?: string[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [blogOpen, setBlogOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  // 全屏菜单收起时把「博客」分组也复位，下次打开从折叠态开始
  useEffect(() => {
    if (!menuOpen) setBlogOpen(false);
  }, [menuOpen]);

  // 打开时挂载面板；关闭后等退场动画播完再卸载
  useEffect(() => {
    if (menuOpen) {
      setMenuMounted(true);
      return;
    }
    if (!menuMounted) return;

    const timer = window.setTimeout(
      () => setMenuMounted(false),
      SHELL_TRANSITION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [menuOpen, menuMounted]);

  // 菜单展开期间锁定页面滚动
  useEffect(() => {
    if (!menuMounted) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuMounted]);

  // Esc 关闭、视口变宽时自动收起
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      toggleRef.current?.focus({ preventScroll: true });
    };

    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const onViewportChange = () => {
      if (desktopQuery.matches) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    desktopQuery.addEventListener('change', onViewportChange);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      desktopQuery.removeEventListener('change', onViewportChange);
    };
  }, [menuOpen]);

  const buttonStyle = {
    height: '28px',
    paddingLeft: '16px',
    paddingRight: '16px',
    paddingTop: '8px',
    paddingBottom: '8px',
    borderRadius: '999999px',
    fontSize: '13px',
  };

  /*
    当前频道判定：trailingSlash 下 pathname 可能带尾斜杠，先归一化；
    /blog/xxx 这类子路由也算「博客」选中。
  */
  const pathname = usePathname() || '/';
  const currentPath = pathname.replace(/\/+$/, '') || '/';
  const isActive = (href: string) =>
    currentPath === href || currentPath.startsWith(`${href}/`);

  // 桌面导航：选中态 = 浅色实底胶囊（--muted）+ 无描边；其余是透明底 + 细描边
  const navLinkClass = (href: string) => {
    const active = isActive(href);
    return [
      'inline-flex items-center justify-center gap-2 border transition-all duration-200',
      active
        ? 'bg-muted text-foreground border-transparent'
        : 'bg-transparent text-foreground/80 border-border/70 hover:bg-muted/60 hover:text-foreground',
    ].join(' ');
  };

  return (
    <>
      {/*
        顶栏本身承担两件事：页面导航条 + 全屏菜单的头部。
        菜单展开时它把背景与文字色一起过渡成深色（底部分隔线已移除），
        因为层级高于面板，logo 与按钮始终是同一个节点，位置绝不会跳。
      */}
      <nav
        className={`sticky top-0 z-[101] transition-colors duration-300 ease-out ${
          menuOpen ? 'bg-transparent' : 'bg-background'
        }`}
        style={{
          height: 'var(--nav-h)',
        }}
      >
        <div className="shell h-full flex items-center justify-between">
          {/* Desktop: Left Navigation — hidden on mobile */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/about"
              aria-current={isActive('/about') ? 'page' : undefined}
              className={navLinkClass('/about')}
              style={buttonStyle}
            >
              关于我
            </Link>
            <BlogMenu categories={categories} pillStyle={buttonStyle} />
          </div>

          {/* Logo: left on mobile, center on desktop */}
          <div className="md:absolute md:left-1/2 md:transform md:-translate-x-1/2">
            <Link
              href="/"
              onClick={closeMenu}
              className={`font-bold tracking-tight transition-colors duration-300 ease-out ${
                menuOpen ? 'text-[#faf9f5]' : 'text-foreground'
              }`}
              style={{
                fontFamily: '"Anthropic Serif", serif',
                fontSize: '28px',
                fontWeight: '700',
              }}
            >
              Christurbo
            </Link>
          </div>

          {/* Desktop: Right Navigation — hidden on mobile */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="https://github.com/christurbo-m"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center text-foreground/70 hover:text-foreground transition-all duration-200"
              style={{ ...buttonStyle, paddingLeft: '12px', paddingRight: '12px' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.373 0 12c0 5.303 3.438 9.8 8.205 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.652.242 2.873.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </Link>
          </div>

          {/* Mobile: 圆角方形描边按钮，与 Anthropic 官网一致；图标就地 汉堡 ⇄ X */}
          <button
            ref={toggleRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
            className={`md:hidden relative flex items-center justify-center border transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current after:absolute after:content-[''] after:-inset-[6px] ${
              menuOpen
                ? 'border-white/15 bg-white/[0.05] text-[#faf9f5] hover:bg-white/10'
                : 'border-border/80 bg-transparent text-foreground/80 hover:bg-secondary/60 hover:text-foreground'
            }`}
            style={{ width: '32px', height: '32px', borderRadius: '9px' }}
          >
            <span
              aria-hidden="true"
              className="relative block"
              style={{ width: '24px', height: '24px' }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="nav-icon-swap"
                style={iconStyle(!menuOpen, 'right')}
              >
                <path d={MENU_ICON_PATH} />
              </svg>
              <svg
                width="24"
                height="24"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="nav-icon-swap"
                style={iconStyle(menuOpen, 'left')}
              >
                <path d={CLOSE_ICON_PATH} />
              </svg>
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile full-screen menu: 只负责背景与链接，头部由顶栏自身承担 */}
      {menuMounted && (
        <div
          id={MENU_ID}
          className="fixed inset-0 z-[100] overscroll-contain md:hidden"
        >
          {/* 深色背景与顶栏背景同频过渡，视觉上就是“顶栏变暗并向下铺满” */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-300 ease-out ${
              menuOpen ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ backgroundColor: OVERLAY_BG }}
          />

          <div className="shell relative flex h-full flex-col">
            {/* 让出顶栏高度，链接从顶栏下沿开始 */}
            <div aria-hidden="true" style={{ height: 'var(--nav-h)', flexShrink: 0 }} />

            <nav
              aria-label="移动端导航"
              className={`flex flex-col transition-opacity duration-200 ease-out ${
                menuOpen ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ gap: '16px', paddingTop: '24px' }}
            >
              <Link
                href="/about"
                onClick={closeMenu}
                aria-current={isActive('/about') ? 'page' : undefined}
                className={`transition-opacity hover:opacity-70 ${
                  menuOpen ? 'menu-item-enter' : ''
                } ${isActive('/about') ? 'underline decoration-1 underline-offset-8' : 'opacity-70'}`}
                style={overlayLabelStyle(0)}
              >
                关于我
              </Link>

              {/* 博客：一级标签本身就是分组开关，展开后是两列分类（参考站移动菜单的 accordion） */}
              <div
                className={menuOpen ? 'menu-item-enter' : ''}
                style={{ animationDelay: `${100 + 60}ms` }}
              >
                <MobileBlogGroup
                  categories={categories}
                  expanded={blogOpen}
                  onToggle={() => setBlogOpen((open) => !open)}
                  onNavigate={closeMenu}
                />
              </div>

              <Link
                href="https://github.com/christurbo-m"
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenu}
                aria-label="GitHub"
                className={`flex items-center gap-3 opacity-70 transition-opacity hover:opacity-100 ${
                  menuOpen ? 'menu-item-enter' : ''
                }`}
                style={{
                  paddingTop: '8px',
                  paddingBottom: '8px',
                  color: OVERLAY_FG,
                  animationDelay: `${100 + 2 * 60}ms`,
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.373 0 12c0 5.303 3.438 9.8 8.205 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.652.242 2.873.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </Link>
            </nav>

            {/* 主题切换压到菜单底部，与参考站把 footer 推到底部同理 */}
            <div
              className={menuOpen ? 'menu-item-enter' : ''}
              style={{
                marginTop: 'auto',
                paddingBottom: '24px',
                color: OVERLAY_FG,
                animationDelay: `${100 + 3 * 60}ms`,
              }}
            >
              <ThemeToggle variant="overlay" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
