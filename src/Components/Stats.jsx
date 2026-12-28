import React from 'react';
import Graph from './Graph';
import { useTheme } from '../Context/ThemeContext';

const Stats = ({
  wpm,
  rawWpm,
  accuracy,
  consistency,
  charStats,
  correctWords,
  incorrectWords,
  graphData,
  resetTest,
  testTime,
}) => {
  const { themeName } = useTheme();
  const chars = charStats || { correct: 0, incorrect: 0, extra: 0, missed: 0 };

  return (
    <section className="stats-wrapper" aria-label="Test results">
      <div className="stats-grid">
        <div className="hero-stats">
          <div className="hero-stat-item">
            <span className="hero-stat-label">wpm</span>
            <span className="hero-stat-value">{wpm}</span>
          </div>

          <div className="hero-stat-item">
            <span className="hero-stat-label">acc</span>
            <span className="hero-stat-value secondary">
              {accuracy}
              <span className="hero-unit">%</span>
            </span>
          </div>

          <span className="session-badge">
            {testTime}s · {themeName}
          </span>
        </div>

        <div className="chart-card">
          <Graph graphData={graphData} />
        </div>
      </div>

      <div className="stat-strip">
        <div className="strip-item" title="Raw typing speed including errors and spaces">
          <span className="strip-label">raw</span>
          <span className="strip-value">{rawWpm}</span>
        </div>

        <div className="strip-item" title="Stability of per-second raw WPM (0–100%)">
          <span className="strip-label">consistency</span>
          <span className="strip-value">{consistency}%</span>
        </div>

        <div
          className="strip-item"
          title={`Correct: ${chars.correct}, Incorrect: ${chars.incorrect}, Extra: ${chars.extra}, Missed: ${chars.missed}`}
        >
          <span className="strip-label">characters</span>
          <span className="strip-value">
            <span className="char-ok">{chars.correct}</span>
            <span className="char-sep">/</span>
            <span className="char-err">{chars.incorrect}</span>
            <span className="char-sep">/</span>
            <span className="char-extra">{chars.extra}</span>
            <span className="char-sep">/</span>
            <span className="char-miss">{chars.missed}</span>
          </span>
        </div>

        <div className="strip-item" title={`Correct words: ${correctWords}, Incorrect words: ${incorrectWords}`}>
          <span className="strip-label">words</span>
          <span className="strip-value">
            <span className="char-ok">{correctWords}</span>
            <span className="char-sep">/</span>
            <span className="char-err">{incorrectWords}</span>
          </span>
        </div>

        <div className="strip-item" title="Selected test duration">
          <span className="strip-label">time</span>
          <span className="strip-value">{testTime}s</span>
        </div>
      </div>

      <div className="results-actions">
        <button type="button" className="restart-btn" onClick={resetTest}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M13 8A5 5 0 1 1 11.4 4.35M13 3.2V6.4H9.8"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Restart Test
        </button>

        <span className="shortcut-hint">
          <kbd className="kbd">Tab</kbd>
          <span>+</span>
          <kbd className="kbd">Enter</kbd>
          <span>to restart</span>
        </span>
      </div>
    </section>
  );
};

export default Stats;
