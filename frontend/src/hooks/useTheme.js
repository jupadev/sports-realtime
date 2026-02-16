import { useState, useEffect } from 'react';

const getInitialTheme = () => {
  // Check localStorage first
  const saved = localStorage.getItem('theme-preference');
  if (saved === 'light' || saved === 'dark') {
    return saved;
  }

  // Fall back to system preference
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }

  // Default to light
  return 'light';
};

export default function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', theme);

    // Persist to localStorage
    localStorage.setItem('theme-preference', theme);
  }, [theme]);

  return [theme, setTheme];
}
