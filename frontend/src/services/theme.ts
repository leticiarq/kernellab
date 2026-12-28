import { useEffect, useState } from 'react';
export type Theme = 'light' | 'dark';
export function readTheme(): Theme {
  try {
    return localStorage.getItem('kernellab.theme') === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}
export function useTheme() {
  const [theme, setTheme] = useState(readTheme);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    try {
      localStorage.setItem('kernellab.theme', next);
      setNotice('');
    } catch {
      setNotice('Tema aplicado nesta sessão; não foi possível salvá-lo.');
    }
  }
  return { theme, toggle, notice };
}
