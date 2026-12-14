'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import ThemeToggle from '@/components/theme-toggle';

const MENU_ID = 'mobile-nav-panel';
const SHELL_TRANSITION_MS = 300;
const MENU_LINKS = [
  { href: '/about', label: '关于' },
  { href: '/blog', label: '博客' },
];
const OVERLAY_BG = '#1a1a1a';
const OVERLAY_FG = '#faf9f5';

/**
 * 汉堡包图标的单根线条样式。
 * 三根线都画在 viewBox 的 y=12 上，靠 translateY 分出上下两条，
 * 这样展开时只需改旋转角度，线条不会“跳位”，能就地变成 X。
 */
function barStyle(bar: 'top' | 'middle' | 'bottom', open: boolean): CSSProperties {
  const base: CSSProperties = {
    transformBox: 'view-box',
    transformOrigin: '12px 12px',
    transition:
      'transform 320ms cubic-bezier(0.65, 0, 0.35, 1), opacity 180ms ease-out',
  };

  if (!open) {
    return {
      ...base,
      transform:
        bar === 'top'
          ? 'translateY(-5px)'
          : bar === 'bottom'
            ? 'translateY(5px)'
            : 'none',
    };
  }

  if (bar === 'top') return { ...base, transform: 'rotate(45deg)' };
  if (bar === 'bottom') return { ...base, transform: 'rotate(-45deg)' };
  return { ...base, transform: 'scaleX(0.6)', opacity: 0 };
}

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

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
        菜单展开时它把背景、边框、文字色一起过渡成深色，
        因为层级高于面板，logo 与按钮始终是同一个节点，位置绝不会跳。
      */}
      <nav
        className={`sticky top-0 z-[101] border-b transition-colors duration-300 ease-out ${
          menuOpen ? 'bg-transparent' : 'border-border bg-background'
        }`}
        style={{
          height: 'var(--nav-h)',
          borderBottomColor: menuOpen
            ? 'rgba(250, 249, 245, 0.12)'
            : undefined,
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
              关于
            </Link>
            <Link
              href="/blog"
              aria-current={isActive('/blog') ? 'page' : undefined}
              className={navLinkClass('/blog')}
              style={buttonStyle}
            >
              博客
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" className="opacity-55">
                <path d="M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95072 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z" />
              </svg>
            </Link>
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

          {/* Mobile: 同一个按钮，图标就地 汉堡 ⇄ X */}
          <button
            ref={toggleRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
            className={`md:hidden flex items-center justify-center rounded-sm transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${
              menuOpen
                ? 'text-[#faf9f5]'
                : 'text-foreground/70 hover:text-foreground'
            }`}
            style={{ width: '36px', height: '36px' }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="square"
              aria-hidden="true"
            >
              <line x1="3" y1="12" x2="21" y2="12" style={barStyle('top', menuOpen)} />
              <line x1="3" y1="12" x2="21" y2="12" style={barStyle('middle', menuOpen)} />
              <line x1="3" y1="12" x2="21" y2="12" style={barStyle('bottom', menuOpen)} />
            </svg>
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
            >
              {MENU_LINKS.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={`transition-opacity hover:opacity-70 ${
                    menuOpen ? 'menu-item-enter' : ''
                  } ${isActive(link.href) ? 'underline decoration-1 underline-offset-8' : 'opacity-70'}`}
                  style={{
                    fontFamily: '"Anthropic Sans", sans-serif',
                    fontSize: '24px',
                    paddingTop: '20px',
                    paddingBottom: '20px',
                    fontWeight: '700',
                    color: OVERLAY_FG,
                    animationDelay: `${100 + index * 60}ms`,
                  }}
                >
                  {link.label}
                </Link>
              ))}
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
                  paddingTop: '20px',
                  paddingBottom: '20px',
                  color: OVERLAY_FG,
                  animationDelay: `${100 + MENU_LINKS.length * 60}ms`,
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.373 0 12c0 5.303 3.438 9.8 8.205 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.652.242 2.873.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </Link>
            </nav>

            {/* Theme toggle at bottom of menu */}
            <div
              className={menuOpen ? 'menu-item-enter' : ''}
              style={{
                marginTop: '40px',
                color: OVERLAY_FG,
                animationDelay: `${100 + (MENU_LINKS.length + 1) * 60}ms`,
              }}
            >
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
