import { useEffect, useState } from 'react';
import { Moon, Sparkles, Sun } from 'lucide-react';

type ThemeChoice = 'light' | 'dark' | 'midnight';

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeChoice>(() => {
    try {
      const saved = localStorage.getItem('color-scheme');
      if (saved === 'light' || saved === 'dark' || saved === 'midnight') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = theme === 'light' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', theme);

    try {
      localStorage.setItem('color-scheme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const cycle = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : prev === 'dark' ? 'midnight' : 'light'));
  };

  return (
    <button
      type="button"
      className="btn"
      onClick={cycle}
      title={`Switch theme (Current: ${theme})`}
      aria-label="Toggle color theme"
    >
      {theme === 'light' ? <Sun size={15} /> : theme === 'dark' ? <Moon size={15} /> : <Sparkles size={15} />}
      <span>{theme === 'light' ? 'Paper' : theme === 'dark' ? 'Obsidian' : 'Midnight'}</span>
    </button>
  );
}
