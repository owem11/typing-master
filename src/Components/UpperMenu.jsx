import React from 'react';
import { useTestMode } from '../Context/TestModeContext';
import { usePreferences } from '../Context/PreferencesContext';

const TIME_MODES = [15, 30, 60, 120];

const BrandIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="2" y="3" width="12" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5 7h2.5M9.5 7H11M5 9.8h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const SoundIcon = ({ enabled }) =>
  enabled ? (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 6.2H5.4L8.6 3.5V12.5L5.4 9.8H3V6.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M10.9 6.1C11.7 6.8 11.7 9.2 10.9 9.9M12.7 4.4C14.3 5.9 14.3 10.1 12.7 11.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  ) : (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 6.2H5.4L8.6 3.5V12.5L5.4 9.8H3V6.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M10.8 6.2L13.6 9.8M13.6 6.2L10.8 9.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );

const CaretIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M5 3.5H11M5 12.5H11M8 3.5V12.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
  </svg>
);

const UpperMenu = ({ isQuiet = false }) => {
  const { testTime, setTestTime } = useTestMode();
  const { soundEnabled, smoothCaret, toggleSound, toggleSmoothCaret } = usePreferences();

  const updateTime = (mode) => {
    if (mode > 0) {
      setTestTime(mode);
    }
  };

  return (
    <header className="top-bar" data-quiet={isQuiet}>
      <div className="brand">
        <span className="brand-mark">
          <BrandIcon />
        </span>
        <span className="brand-text">typing-master</span>
      </div>

      <nav className="control-pill" aria-label="Test controls">
        <div className="mode-group" role="group" aria-label="Test duration">
          {TIME_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className={`time-mode${testTime === mode ? ' active' : ''}`}
              aria-pressed={testTime === mode}
              onClick={() => updateTime(mode)}
            >
              {mode}
            </button>
          ))}
        </div>

        <span className="pill-divider" aria-hidden="true" />

        <button
          type="button"
          className={`icon-toggle${soundEnabled ? ' active' : ''}`}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Mute keystroke sound' : 'Enable keystroke sound'}
          title={soundEnabled ? 'Sound: On' : 'Sound: Off'}
          onClick={toggleSound}
        >
          <SoundIcon enabled={soundEnabled} />
        </button>

        <button
          type="button"
          className={`icon-toggle${smoothCaret ? ' active' : ''}`}
          aria-pressed={smoothCaret}
          aria-label={smoothCaret ? 'Disable smooth caret' : 'Enable smooth caret'}
          title={smoothCaret ? 'Smooth caret: On' : 'Smooth caret: Off'}
          onClick={toggleSmoothCaret}
        >
          <CaretIcon />
        </button>
      </nav>
    </header>
  );
};

export default UpperMenu;
