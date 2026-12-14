'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import { usePopover } from '@/lib/use-popover';
import {
  THEME_OPTIONS,
  applyTheme,
  readThemePreference,
  systemPrefersDark,
  writeThemePreference,
  type ThemePreference,
} from '@/lib/theme';

/*
  外观切换：从「两态图标按钮」改成「三态菜单」。

  为什么不用单击循环：系统是深色时，「深色」和「跟随系统」在页面上长得一模一样，
  用户点一下看不到任何变化，会以为按钮坏了。列表式 UI 才能把「现在是什么」说清楚。

  variant:
  - nav     —— 桌面导航右侧，面板往右下展开（右边缘对齐），用页面配色
  - overlay —— 移动端全屏菜单底部，面板往上展开（左边缘对齐）；
               全屏菜单是恒定的深色底，所以面板必须用固定的深色表面，
               否则深色主题下 --popover 和 #1a1a1a 叠在一起几乎看不见
*/

const EXIT_TRANSITION_MS = 150;

/** 触发器与面板之间的透明过渡带，指针穿过时不会误判成移出 */
const HOVER_BRIDGE_PX = 10;

interface ThemeToggleProps {
  variant?: 'nav' | 'overlay';
}

export default function ThemeToggle({ variant = 'nav' }: ThemeToggleProps) {
  const overlay = variant === 'overlay';

  // null 表示还没读到（服务端渲染时无从得知）；面板只在交互后展开，所以看不到空态
  const [preference, setPreference] = useState<ThemePreference | null>(null);
  const [open, setOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<'first' | 'last' | null>(null);

  const menuId = useId();

  const close = useCallback(() => setOpen(false), []);
  const mounted = usePopover({ open, close, wrapperRef, triggerRef, exitMs: EXIT_TRANSITION_MS });

  /*
    useLayoutEffect 而不是 useEffect：
    1. 内联脚本已在解析阶段设好 class，这里补一次，覆盖 dev 下 Strict Mode 重挂
       把 <html> 属性重置回 JSX 值的情况；
    2. 同时订阅系统深浅色变化——只有选了 system 才真正跟随；选了 light/dark 时
       applyTheme 只是重新落回同一个值，天然是空操作。
  */
  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const sync = (systemDark: boolean) => {
      const current = readThemePreference();
      setPreference(current);
      applyTheme(current, systemDark);
    };

    sync(media.matches);

    const onChange = (event: MediaQueryListEvent) => sync(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // 键盘打开时把焦点交给首/末条目
  useEffect(() => {
    if (!open || !mounted || !pendingFocus.current) return;

    const options = getOptionButtons(panelRef.current);
    const target = pendingFocus.current === 'first' ? options[0] : options[options.length - 1];
    target?.focus();
    pendingFocus.current = null;
  }, [open, mounted]);

  const openWithFocus = (position: 'first' | 'last') => {
    pendingFocus.current = position;
    setOpen(true);
  };

  const choose = (value: ThemePreference) => {
    setPreference(value);
    applyTheme(value, systemPrefersDark());
    writeThemePreference(value);
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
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

    const options = getOptionButtons(panelRef.current);
    if (options.length === 0) return;

    event.preventDefault();
    const current = options.indexOf(document.activeElement as HTMLButtonElement);
    options[resolve(current, options.length)]?.focus();
  };

  const itemStyle: CSSProperties = {
    width: '100%',
    minHeight: '32px',
    padding: '4px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    lineHeight: '154%',
    letterSpacing: '0.01em',
    textAlign: 'left',
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label="外观设置"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex items-center justify-center rounded-full outline-none transition-colors duration-200 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted"
        style={{ width: '32px', height: '32px', padding: '8px' }}
      >
        {/*
          两个图标都渲染，由 CSS 按 <html> 上的 .dark 决定显示哪个：
          服务端与客户端 DOM 完全一致，不会有 hydration 差异，首帧即正确图标。
        */}
        <Moon width={16} height={16} className="dark:hidden" aria-hidden="true" />
        <Sun width={16} height={16} className="hidden dark:block" aria-hidden="true" />
      </button>

      {mounted && (
        <div
          className="absolute z-[120]"
          style={{
            ...(overlay
              ? {
                  left: 0,
                  bottom: '100%',
                  paddingBottom: `${HOVER_BRIDGE_PX}px`,
                  transformOrigin: 'bottom left',
                }
              : {
                  right: 0,
                  top: '100%',
                  paddingTop: `${HOVER_BRIDGE_PX}px`,
                  transformOrigin: 'top right',
                }),
            opacity: open ? 1 : 0,
            transform: open ? 'scale(1)' : 'scale(0.9)',
            transition: `opacity ${EXIT_TRANSITION_MS}ms ease, transform ${EXIT_TRANSITION_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`,
            pointerEvents: open ? 'auto' : 'none',
          }}
        >
          <div
            ref={panelRef}
            id={menuId}
            role="menu"
            aria-label="外观"
            onKeyDown={handlePanelKeyDown}
            className="border"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              minWidth: '156px',
              padding: '10px',
              borderRadius: '16px',
              borderColor: overlay ? 'var(--overlay-surface-border)' : 'var(--popover-border)',
              backgroundColor: overlay ? 'var(--overlay-surface)' : 'var(--popover)',
              boxShadow: 'var(--shadow-popover)',
            }}
          >
            {THEME_OPTIONS.map((option) => {
              const selected = preference === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => choose(option.value)}
                  className={`flex items-center justify-between gap-6 outline-none transition-colors duration-150 ${
                    overlay
                      ? selected
                        ? 'bg-white/15 text-[#faf9f5]'
                        : 'text-[#faf9f5]/70 hover:bg-white/10 hover:text-[#faf9f5]'
                      : selected
                        ? 'bg-muted text-foreground'
                        : 'text-[color:var(--color-fg-body)] hover:bg-muted hover:text-foreground'
                  }`}
                  style={itemStyle}
                >
                  <span>{option.label}</span>
                  {selected && <Check width={14} height={14} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function getOptionButtons(root: HTMLElement | null): HTMLButtonElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
}
