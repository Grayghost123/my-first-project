import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('cms-theme');
    return saved || 'dark-blue';
  });

  const [accent, setAccent] = useState(() => {
    const saved = localStorage.getItem('cms-accent');
    return saved || 'blue';
  });

  useEffect(() => {
    localStorage.setItem('cms-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('cms-accent', accent);
    document.documentElement.setAttribute('data-accent', accent);
  }, [accent]);

  const themes = [
    { id: 'dark-blue', name: 'Dark Blue (Black & Blue)', bg: '#0f172a', text: '#e2e8f0' },
    { id: 'light-blue', name: 'Light Blue', bg: '#f1f5f9', text: '#0f172a' },
    { id: 'dark-purple', name: 'Dark Purple', bg: '#1a0933', text: '#e2e8f0' },
    { id: 'dark-green', name: 'Dark Green', bg: '#051f1f', text: '#e2e8f0' }
  ];

  const accents = [
    { id: 'blue', name: 'Blue', color: '#3b82f6' },
    { id: 'cyan', name: 'Cyan', color: '#06b6d4' },
    { id: 'purple', name: 'Purple', color: '#a855f7' },
    { id: 'green', name: 'Green', color: '#22c55e' }
  ];

  const currentTheme = themes.find(t => t.id === theme);
  const currentAccent = accents.find(a => a.id === accent);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        accent,
        setAccent,
        themes,
        accents,
        currentTheme,
        currentAccent
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
