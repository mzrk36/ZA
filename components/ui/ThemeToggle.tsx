import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../providers/ThemeProvider';

const SunIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2m0 16v2m10-10h-2M4 12H2m15.5 6.5L17 17m-10 0-1.5 1.5M17 7l1.5-1.5M7 7 5.5 5.5" />
  </svg>
);

const MoonIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="relative inline-flex h-10 w-[72px] items-center rounded-full border border-border p-1 text-muted-foreground transition-all duration-300 hover:text-foreground"
      aria-label="Toggle theme"
    >
      <motion.span
        className="absolute left-1 flex h-8 w-8 items-center justify-center rounded-full bg-muted text-foreground shadow-inner"
        animate={{ x: isDark ? 34 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        {isDark ? <MoonIcon /> : <SunIcon />}
      </motion.span>
    </button>
  );
};

