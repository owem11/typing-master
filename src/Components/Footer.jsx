import React from 'react';
import { useTheme, themeOptions } from '../Context/ThemeContext';

const GitHubIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0.5a7.5 7.5 0 0 0-2.37 14.62c.38.07.52-.16.52-.36v-1.27c-2.1.46-2.54-1.01-2.54-1.01-.34-.87-.84-1.1-.84-1.1-.69-.47.05-.46.05-.46.76.05 1.16.78 1.16.78.68 1.16 1.77.82 2.2.63.07-.49.26-.82.48-1.01-1.68-.19-3.44-.84-3.44-3.73 0-.82.3-1.5.78-2.03-.08-.19-.34-.96.07-2 0 0 .64-.2 2.09.78a7.2 7.2 0 0 1 3.8 0c1.45-.98 2.09-.78 2.09-.78.41 1.04.15 1.81.07 2 .49.53.78 1.21.78 2.03 0 2.9-1.77 3.54-3.45 3.72.27.23.51.7.51 1.41v2.09c0 .2.14.44.52.36A7.5 7.5 0 0 0 8 0.5Z" />
  </svg>
);

const ShuffleIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2.5 4.5H5.2L10.8 11.5H13.5M11.6 9.6L13.5 11.5L11.6 13.4M2.5 11.5H5.2L6.9 9.35M9.1 6.65L10.8 4.5H13.5M11.6 2.6L13.5 4.5L11.6 6.4"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Footer = ({ isQuiet = false }) => {
  const { themeId, setAppTheme } = useTheme();

  const handleChange = (e) => {
    setAppTheme(e.target.value);
  };

  const handleRandomTheme = () => {
    setAppTheme('random');
  };

  return (
    <footer className="footer" data-quiet={isQuiet}>
      <div className="footer-left">
        <a
          href="https://github.com/owem11/typing-master"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          <GitHubIcon />
          <span>github</span>
        </a>
      </div>

      <div className="footer-center">
        <span className="shortcut-hint">
          <kbd className="kbd">Tab</kbd>
          <span>+</span>
          <kbd className="kbd">Enter</kbd>
          <span>to restart</span>
        </span>
      </div>

      <div className="footer-right">
        <div className="theme-controls">
          <select
            value={themeId}
            onChange={handleChange}
            className="theme-select"
            aria-label="Select theme"
          >
            {themeOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
            {themeId === 'random' && <option value="random">Random</option>}
          </select>
          <button
            type="button"
            className="random-theme-btn"
            onClick={handleRandomTheme}
            aria-label="Generate random theme"
            title="Generate random theme"
          >
            <ShuffleIcon />
            <span>random</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
