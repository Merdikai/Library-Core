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
    return 'dark';
  });

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = scheme;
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
    setScheme((prev) => (prev === 'dark' ? 'light' : prev === 'light' ? 'light dark' : 'dark'));
  };

  return (
    <button
      type="button"
      className="btn"
      onClick={cycle}
      title={`Theme: ${scheme === 'light dark' ? 'System' : scheme}`}
      aria-label="Toggle color scheme"
    >
      {scheme === 'dark' ? <Moon size={16} /> : scheme === 'light' ? <Sun size={16} /> : <Monitor size={16} />}
      <span>{scheme === 'dark' ? 'Obsidian' : scheme === 'light' ? 'Alabaster' : 'System'}</span>
    </button>
  );
}
