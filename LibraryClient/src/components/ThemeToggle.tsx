import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

type ThemeChoice = 'light dark' | 'light' | 'dark';

export function ThemeToggle() {
  const [scheme, setScheme] = useState<ThemeChoice>(() => {
    try {
      const saved = localStorage.getItem('color-scheme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = scheme;

    const root = document.documentElement;
    if (scheme === 'light dark') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', scheme);
    }

    try {
      if (scheme === 'light dark') {
        localStorage.removeItem('color-scheme');
      } else {
        localStorage.setItem('color-scheme', scheme);
      }
    } catch {
      // ignore
    }
  }, [scheme]);

  const cycle = () => {
    setScheme((prev) => (prev === 'light' ? 'dark' : prev === 'dark' ? 'light dark' : 'light'));
  };

  return (
    <button
      type="button"
      className="btn"
      onClick={cycle}
      title={`Theme: ${scheme === 'light dark' ? 'System' : scheme}`}
      aria-label="Toggle color scheme"
    >
      {scheme === 'dark' ? <Moon size={15} /> : scheme === 'light' ? <Sun size={15} /> : <Monitor size={15} />}
      <span>{scheme === 'dark' ? 'Obsidian' : scheme === 'light' ? 'Paper' : 'System'}</span>
    </button>
  );
}
