import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type ThemeMode = 'light' | 'warm' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  dark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const ORDER: ThemeMode[] = ['light', 'warm', 'dark'];

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('edua_theme');
    if (saved === 'light' || saved === 'warm' || saved === 'dark') return saved;
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'warm');
    if (mode === 'dark') root.classList.add('dark');
    if (mode === 'warm') root.classList.add('warm');
    localStorage.setItem('edua_theme', mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prev) => ORDER[(ORDER.indexOf(prev) + 1) % ORDER.length]);
  };

  return (
    <ThemeContext.Provider value={{ mode, dark: mode === 'dark', setMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
