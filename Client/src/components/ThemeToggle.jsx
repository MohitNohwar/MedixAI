import React, { useContext } from 'react';
import ThemeContext from '../context/ThemeContext';
import styles from './ThemeToggle.module.css';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isLight = theme === 'light';

  return (
    <button
      onClick={toggleTheme}
      className={styles.toggleButton}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      type="button"
    >
      {isLight ? (
        <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
          <path d="M14.5 3.2a8.8 8.8 0 1 0 6.3 14.9 1 1 0 0 0-1.2-1.5 7 7 0 0 1-8.7-10.8 1 1 0 0 0-.4-1.7z" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
          <circle cx="12" cy="12" r="4.4" fill="currentColor" />
          <path d="M12 2.4v2.4M12 19.2v2.4M4.8 12H2.4M21.6 12h-2.4M5.9 5.9 4.2 4.2M19.8 19.8l-1.7-1.7M18.1 5.9l1.7-1.7M4.2 19.8l1.7-1.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      )}
    </button>
  );
};

export default ThemeToggle;
