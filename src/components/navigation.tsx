'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import ThemeToggle from '@/components/theme-toggle';

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  // Lock body scroll when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
      setMenuVisible(true);
    } else {
      document.body.style.overflow = '';
      // Delay hiding to allow fade-out animation
      const timer = setTimeout(() => {
        setMenuVisible(false);
      }, 300);
      return () => clearTimeout(timer);
    }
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

  return (
    <>
      <nav className="border-b border-border bg-background sticky top-0 z-50" style={{ height: '84px' }}>
        <div className="h-full flex items-center justify-between" style={{ paddingLeft: 'var(--nav-pad-x, 80px)', paddingRight: 'var(--nav-pad-x, 80px)' }}>
          <style>{`
            @media (max-width: 768px) {
              :root {
                --nav-pad-x: 24px;
              }
            }
            @media (min-width: 769px) {
              :root {
                --nav-pad-x: 80px;
              }
            }
          `}</style>

          {/* Desktop: Left Navigation — hidden on mobile */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 text-foreground/70 bg-secondary border border-border hover:bg-muted hover:text-foreground transition-all duration-200"
              style={buttonStyle}
            >
              关于
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center justify-center gap-2 text-foreground/70 bg-secondary border border-border hover:bg-muted hover:text-foreground transition-all duration-200"
              style={buttonStyle}
            >
              博客
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                <path d="M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95072 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z" />
              </svg>
            </Link>
          </div>

          {/* Logo: left on mobile, center on desktop */}
          <div className="md:absolute md:left-1/2 md:transform md:-translate-x-1/2">
            <Link href="/" className="font-bold tracking-tight text-foreground" style={{ fontFamily: '"Anthropic Serif", serif', fontSize: '28px', fontWeight: '700' }}>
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

          {/* Mobile: Hamburger button */}
          <button
            className="md:hidden flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors"
            style={{ width: '36px', height: '36px' }}
            onClick={() => setMenuOpen(true)}
            aria-label="打开菜单"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square">
              <line x1="3" y1="7" x2="21" y2="7" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="17" x2="21" y2="17" />
            </svg>
          </button>

        </div>
      </nav>

      {/* Mobile full-screen menu overlay */}
      {menuVisible && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col ${
            menuOpen ? 'animate-in fade-in' : 'animate-out fade-out'
          } duration-300`}
          style={{ paddingLeft: '24px', paddingRight: '24px', backgroundColor: '#1a1a1a' }}
        >
          {/* Overlay header */}
          <div className="flex items-center justify-between" style={{ height: '84px', borderBottom: `1px solid var(--border)` }}>
            <Link
              href="/"
              className="font-bold tracking-tight text-foreground"
              style={{ fontFamily: '"Anthropic Serif", serif', fontSize: '28px', fontWeight: '700' }}
              onClick={() => setMenuOpen(false)}
            >
              Christurbo
            </Link>
            <button
              className="flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors border border-border"
              style={{ width: '36px', height: '36px' }}
              onClick={() => setMenuOpen(false)}
              aria-label="关闭菜单"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square">
                <line x1="4" y1="4" x2="20" y2="20" />
                <line x1="20" y1="4" x2="4" y2="20" />
              </svg>
            </button>
          </div>

          {/* Menu links */}
          <nav className="flex flex-col" style={{ marginTop: '48px', gap: '0' }}>
            <Link
              href="/about"
              className="text-foreground/60 hover:text-foreground transition-colors"
              style={{ fontFamily: '"Anthropic Sans", sans-serif', fontSize: '24px', paddingTop: '20px', paddingBottom: '20px', fontWeight: '700' }}
              onClick={() => setMenuOpen(false)}
            >
              关于
            </Link>
            <Link
              href="/blog"
              className="text-foreground/60 hover:text-foreground transition-colors"
              style={{ fontFamily: '"Anthropic Sans", sans-serif', fontSize: '24px', paddingTop: '20px', paddingBottom: '20px', fontWeight: '700' }}
              onClick={() => setMenuOpen(false)}
            >
              博客
            </Link>
            <Link
              href="https://github.com/christurbo-m"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground/60 hover:text-foreground transition-colors flex items-center gap-3"
              style={{ paddingTop: '20px', paddingBottom: '20px' }}
              onClick={() => setMenuOpen(false)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.373 0 12c0 5.303 3.438 9.8 8.205 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.652.242 2.873.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </Link>
          </nav>

          {/* Theme toggle at bottom of menu */}
          <div style={{ marginTop: '40px' }}>
            <ThemeToggle />
          </div>
        </div>
      )}
    </>
  );
}
