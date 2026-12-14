'use client';

import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

interface UsePopoverOptions {
  open: boolean;
  /** 需要稳定引用（用 useCallback 包一层），否则每次渲染都会重订阅 */
  close: () => void;
  /** 浮层与触发器共同的祖先，用于判断「点击是否在内部」 */
  wrapperRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  /** 退场动画时长，到点才真正卸载面板 */
  exitMs: number;
}

/**
 * 下拉浮层的公共开合逻辑：挂载/卸载时机、点击外部关闭、Esc 关闭并回焦触发器。
 * 只管「开合」，面板内容与面板内的焦点移动由调用方决定。
 */
export function usePopover({
  open,
  close,
  wrapperRef,
  triggerRef,
  exitMs,
}: UsePopoverOptions) {
  const [mounted, setMounted] = useState(false);

  // 打开时挂载；关闭后等退场动画播完再卸载，避免元素瞬间消失
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;

    const timer = window.setTimeout(() => setMounted(false), exitMs);
    return () => window.clearTimeout(timer);
  }, [open, mounted, exitMs]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current?.contains(event.target as Node)) return;
      close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close();
      triggerRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close, wrapperRef, triggerRef]);

  return mounted;
}
