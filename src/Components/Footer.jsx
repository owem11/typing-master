import React from 'react';
import { useTheme, themeOptions } from '../Context/ThemeContext';

const Footer = () => {
  const { themeName, setAppTheme } = useTheme();

  const handleChange = (e) => {
    setAppTheme(e.target.value);
  };

  const handleRandomTheme = () => {
    setAppTheme('random');
  };

  return (
    <div className="footer">
      {/* Left: GitHub Hyperlink */}
      <div className="footer-left">
        <a
          href="https://github.com/owem11/typing-master"
          target="_blank"
          rel="noopener noreferrer"
          className="github-link"
        >
          github
        </a>
      </div>

      {/* Center: Author Credit */}
      <div className="footer-center">
        created by{' '}
        <a
          href="https://github.com/owem11"
          target="_blank"
          rel="noopener noreferrer"
          className="github-link"
        >
          @owem11
        </a>
      </div>

      {/* Right: Theme Selector & Random Button */}
      <div className="footer-right">
        <div className="theme-controls">
          <select
            value={themeName === 'random' ? 'random' : themeName}
            onChange={handleChange}
            className="theme-select"
            aria-label="Select theme"
          >
            {themeOptions.map((opt) => (
              <option key={opt.label} value={opt.label}>
                {opt.label}
              </option>
            ))}
            {themeName === 'random' && <option value="random">random</option>}
          </select>
          <button
            type="button"
            className="random-theme-btn"
            onClick={handleRandomTheme}
            aria-label="Generate random theme"
          >
            random
          </button>
        </div>
      </div>
    </div>
  );
};

export default Footer;