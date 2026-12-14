/*
  主题偏好的单一数据源。

  存储模型刻意只有两个值：localStorage 里要么是 "light"，要么是 "dark"。
  「跟随系统」= 这个 key 不存在。这样读取逻辑既天然向后兼容
  （老访客存的就是 light/dark），也和 layout.tsx 里那段首屏内联脚本的判断完全同构：

    var d = s === "dark" ? true : s === "light" ? false : 系统偏好

  三态里唯一没有落盘的就是 system，它只是「没有记录」这个事实的命名。
*/

export type ThemePreference = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'theme';

export const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'system', label: '跟随系统' },
];

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    // 隐私模式下 localStorage 可能直接抛错，当作没存过
    return 'system';
  }
}

export function writeThemePreference(preference: ThemePreference) {
  try {
    if (preference === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // 存不下只影响下次访问，当前页面照常切换
  }
}

export function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** 把偏好落到 <html> 的 class 上；class 而非 data 属性，因为 Tailwind 的 dark: 变体认这个 */
export function applyTheme(preference: ThemePreference, systemDark: boolean) {
  const dark = preference === 'dark' || (preference === 'system' && systemDark);
  document.documentElement.classList.toggle('dark', dark);
}
