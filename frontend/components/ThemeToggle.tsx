'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { useHydrated } from '@/lib/useHydrated';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useHydrated();
  if (!mounted) return <div className="w-8 h-8" />;

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-md hover:bg-zinc-700 dark:hover:bg-zinc-700 hover:bg-zinc-200 transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
