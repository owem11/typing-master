import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
  :root {
    --bg-color: ${({ theme }) => theme.bg};
    --surface-color: ${({ theme }) => theme.surface};
    --surface-strong: ${({ theme }) => theme.surfaceStrong};
    --border-color: ${({ theme }) => theme.border};
    --border-strong: ${({ theme }) => theme.borderStrong};
    --main-color: ${({ theme }) => theme.main};
    --sub-color: ${({ theme }) => theme.sub};
    --muted-color: ${({ theme }) => theme.muted};
    --text-color: ${({ theme }) => theme.text};
    --error-color: ${({ theme }) => theme.error};
    --bg-glow: ${({ theme }) => theme.bgGlow};
    --button-text: ${({ theme }) => theme.buttonText};
    --font-sans: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    --font-mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --transition-theme: 200ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html,
  body {
    width: 100%;
    overflow-x: hidden;
  }

  body {
    font-family: var(--font-sans);
    background-color: var(--bg-color);
    background-image: var(--bg-glow);
    background-attachment: fixed;
    color: var(--text-color);
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    transition: background-color var(--transition-theme), color var(--transition-theme);
  }

  #root {
    width: 100%;
    min-height: 100vh;
  }

  button,
  select {
    font-family: var(--font-sans);
  }

  .tabular {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  /* App Shell */
  .App {
    width: 100%;
    max-width: 1080px;
    min-height: 100vh;
    margin: 0 auto;
    padding: 1.75rem clamp(1rem, 4vw, 2.5rem) 1.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.5rem;
  }

  /* Top Bar / Frosted Chrome */
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
    transition: opacity 280ms ease;
  }

  .top-bar[data-quiet='true'],
  .footer[data-quiet='true'] {
    opacity: 0.32;
  }

  .top-bar[data-quiet='true']:hover,
  .top-bar[data-quiet='true']:focus-within,
  .footer[data-quiet='true']:hover,
  .footer[data-quiet='true']:focus-within {
    opacity: 1;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--text-color);
    text-decoration: none;
    user-select: none;
    flex-shrink: 0;
  }

  .brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: var(--surface-strong);
    border: 1px solid var(--border-color);
    color: var(--main-color);
    transition: background-color var(--transition-theme), border-color var(--transition-theme), color var(--transition-theme);
  }

  .brand-text {
    font-family: var(--font-sans);
    font-size: 0.98rem;
    font-weight: 600;
    letter-spacing: -0.025em;
    color: var(--text-color);
  }

  .control-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.28rem;
    border-radius: 999px;
    background: var(--surface-color);
    border: 1px solid var(--border-color);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    transition: background-color var(--transition-theme), border-color var(--transition-theme);
  }

  .mode-group {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
  }

  .time-mode {
    cursor: pointer;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 999px;
    color: var(--muted-color);
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.82rem;
    font-weight: 500;
    padding: 0.36rem 0.72rem;
    line-height: 1;
    transition: color 150ms ease, background-color 150ms ease, border-color 150ms ease;
  }

  .time-mode:hover {
    color: var(--text-color);
  }

  .time-mode.active {
    background: var(--surface-strong);
    border-color: var(--border-strong);
    color: var(--main-color);
  }

  .time-mode:focus-visible,
  .icon-toggle:focus-visible,
  .theme-select:focus-visible,
  .random-theme-btn:focus-visible,
  .restart-btn:focus-visible,
  .footer-link:focus-visible {
    outline: 2px solid var(--main-color);
    outline-offset: 2px;
  }

  .pill-divider {
    width: 1px;
    height: 16px;
    background: var(--border-color);
    margin: 0 0.25rem;
  }

  .icon-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 999px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--muted-color);
    cursor: pointer;
    transition: color 150ms ease, background-color 150ms ease, border-color 150ms ease;
  }

  .icon-toggle:hover {
    color: var(--text-color);
    background: var(--surface-color);
  }

  .icon-toggle.active {
    color: var(--main-color);
    background: var(--surface-strong);
    border-color: var(--border-color);
  }

  /* Main Typing Workspace */
  .main-stage {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: clamp(1.25rem, 6vh, 4rem) 0;
  }

  /* Hidden Input */
  .hidden-input {
    opacity: 0;
    position: fixed;
    top: -100px;
    left: -100px;
    width: 1px;
    height: 1px;
    pointer-events: none;
  }

  .typing-box-wrapper {
    position: relative;
    width: 100%;
    max-width: 920px;
    margin: 0 auto;
    cursor: text;
    outline: none;
  }

  .typing-box-wrapper[data-ended='true'] {
    max-width: 980px;
    cursor: default;
  }

  /* Live HUD above words */
  .live-hud {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 2.5rem;
    margin-bottom: 1.1rem;
    padding: 0 0.1rem;
  }

  .live-timer {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: clamp(1.35rem, 2.2vw, 1.65rem);
    font-weight: 500;
    letter-spacing: -0.02em;
    color: var(--muted-color);
    transition: color 200ms ease;
  }

  .live-timer.active {
    color: var(--main-color);
  }

  .live-wpm-pill {
    display: inline-flex;
    align-items: baseline;
    gap: 0.4rem;
    padding: 0.3rem 0.78rem;
    border-radius: 999px;
    background: var(--surface-color);
    border: 1px solid var(--border-color);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    opacity: 0;
    transform: translateY(4px);
    pointer-events: none;
    transition: opacity 200ms ease, transform 200ms ease;
  }

  .live-wpm-pill.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .live-wpm-value {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-color);
  }

  .live-wpm-label {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted-color);
  }

  /* Reading Canvas */
  .words-stage {
    position: relative;
    width: 100%;
  }

  .words-wrapper {
    position: relative;
    width: 100%;
    font-family: var(--font-mono);
    font-size: clamp(1.35rem, 2.2vw, 1.75rem);
    line-height: 1.85;
    letter-spacing: 0.015em;
    color: var(--sub-color);
    user-select: none;
    /* Show ~3 comfortable lines with soft top/bottom fade */
    max-height: calc(1.85em * 3 + 0.6em);
    overflow: hidden;
    padding: 0.3em 0;
    -webkit-mask-image: linear-gradient(
      to bottom,
      transparent 0%,
      #000 10%,
      #000 88%,
      transparent 100%
    );
    mask-image: linear-gradient(
      to bottom,
      transparent 0%,
      #000 10%,
      #000 88%,
      transparent 100%
    );
    transition: filter 220ms ease, opacity 220ms ease;
  }

  .words-wrapper.unfocused {
    filter: blur(4px);
    opacity: 0.42;
  }

  .words-inner {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    column-gap: 0.62em;
    row-gap: 0.08em;
  }

  .word {
    display: inline-flex;
    white-space: nowrap;
  }

  .char {
    position: relative;
    transition: color 90ms ease;
  }

  .char.correct {
    color: var(--text-color);
  }

  .char.incorrect {
    color: var(--error-color);
    text-decoration: underline;
    text-decoration-color: ${({ theme }) => theme.error}66;
    text-underline-offset: 0.16em;
    text-decoration-thickness: 1.5px;
  }

  .char.extra {
    color: var(--error-color);
    opacity: 0.78;
    text-decoration: underline;
    text-decoration-color: ${({ theme }) => theme.error}80;
    text-underline-offset: 0.16em;
  }

  /* Single Smooth Gliding Caret */
  .caret {
    position: absolute;
    top: 0;
    left: 0;
    width: 2.5px;
    border-radius: 999px;
    background-color: var(--main-color);
    pointer-events: none;
    will-change: transform;
    z-index: 2;
  }

  .caret.smooth {
    transition: transform 70ms cubic-bezier(0.22, 1, 0.36, 1), height 70ms ease, opacity 140ms ease;
  }

  .caret.idle {
    animation: caret-pulse 1.15s ease-in-out infinite;
  }

  .caret.hidden {
    opacity: 0;
  }

  @keyframes caret-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.28; }
  }

  /* Blur / Resume Overlay */
  .focus-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 5;
    cursor: pointer;
  }

  .focus-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.65rem 1.2rem;
    border-radius: 999px;
    background: var(--surface-strong);
    border: 1px solid var(--border-strong);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    color: var(--text-color);
    font-size: 0.88rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    box-shadow: 0 12px 32px rgba(0, 0, 0, ${({ theme }) => (theme.isLight ? '0.08' : '0.32')});
  }

  /* Results Screen */
  .stats-wrapper {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    animation: fade-up 260ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes fade-up {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .stats-grid {
    display: grid;
    grid-template-columns: minmax(190px, 230px) 1fr;
    gap: 1.5rem;
    align-items: stretch;
  }

  .hero-stats {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1.25rem;
    padding: 1.5rem;
    border-radius: 18px;
    background: var(--surface-color);
    border: 1px solid var(--border-color);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }

  .hero-stat-item {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .hero-stat-label {
    font-size: 0.78rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted-color);
  }

  .hero-stat-value {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: clamp(2.8rem, 4.8vw, 3.65rem);
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 1.02;
    color: var(--main-color);
  }

  .hero-stat-value.secondary {
    color: var(--text-color);
  }

  .hero-unit {
    font-size: 0.42em;
    font-weight: 500;
    color: var(--muted-color);
    margin-left: 0.1em;
    letter-spacing: 0;
  }

  .session-badge {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 0.4rem;
    margin-top: 0.25rem;
    padding: 0.3rem 0.65rem;
    border-radius: 999px;
    background: var(--surface-strong);
    border: 1px solid var(--border-color);
    color: var(--muted-color);
    font-family: var(--font-mono);
    font-size: 0.74rem;
  }

  .chart-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 270px;
    padding: 1.25rem 1.35rem 1rem;
    border-radius: 18px;
    background: var(--surface-color);
    border: 1px solid var(--border-color);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }

  .chart-inner {
    position: relative;
    width: 100%;
    height: 245px;
  }

  .chart-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--muted-color);
    font-size: 0.88rem;
  }

  .stat-strip {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.85rem;
    padding: 1.05rem 1.35rem;
    border-radius: 16px;
    background: var(--surface-color);
    border: 1px solid var(--border-color);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  .strip-item {
    display: flex;
    flex-direction: column;
    gap: 0.22rem;
    min-width: 0;
  }

  .strip-label {
    font-size: 0.72rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--muted-color);
  }

  .strip-value {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 1.22rem;
    font-weight: 600;
    color: var(--text-color);
    white-space: nowrap;
  }

  .char-sep {
    color: var(--sub-color);
    font-weight: 400;
    margin: 0 0.14em;
  }

  .char-ok { color: var(--text-color); }
  .char-err { color: var(--error-color); }
  .char-extra { color: var(--error-color); opacity: 0.72; }
  .char-miss { color: var(--muted-color); }

  .results-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.15rem;
    flex-wrap: wrap;
    margin-top: 0.35rem;
  }

  .restart-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.68rem 1.45rem;
    border-radius: 999px;
    border: 1px solid var(--main-color);
    background: var(--main-color);
    color: var(--button-text);
    font-size: 0.9rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    cursor: pointer;
    transition: transform 140ms ease, opacity 140ms ease;
  }

  .restart-btn:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  .restart-btn:active {
    transform: translateY(0);
  }

  /* Keycap Hint */
  .shortcut-hint {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.78rem;
    color: var(--muted-color);
    user-select: none;
  }

  .kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.16rem 0.44rem;
    border-radius: 5px;
    background: var(--surface-color);
    border: 1px solid var(--border-strong);
    color: var(--text-color);
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 500;
    line-height: 1.25;
  }

  /* Footer */
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
    padding-top: 0.75rem;
    color: var(--muted-color);
    font-size: 0.82rem;
    transition: opacity 280ms ease;
  }

  .footer-left,
  .footer-center,
  .footer-right {
    display: flex;
    align-items: center;
  }

  .footer-left {
    justify-content: flex-start;
    flex: 1;
  }

  .footer-center {
    justify-content: center;
    flex: 1;
  }

  .footer-right {
    justify-content: flex-end;
    flex: 1;
  }

  .footer-link {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    color: var(--muted-color);
    text-decoration: none;
    font-weight: 500;
    transition: color 150ms ease;
  }

  .footer-link:hover {
    color: var(--text-color);
  }

  .theme-controls {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .theme-select,
  .random-theme-btn {
    background-color: var(--surface-color);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    padding: 0.36rem 0.7rem;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 500;
    cursor: pointer;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    transition: border-color 160ms ease, background-color var(--transition-theme), color 160ms ease;
  }

  .theme-select {
    appearance: none;
    -webkit-appearance: none;
    padding: 0.36rem 1.95rem 0.36rem 0.82rem;
    background-image: ${({ theme }) => {
      const stroke = encodeURIComponent(theme.muted);
      return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M4 6.25L8 10.25L12 6.25' stroke='${stroke}' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`;
    }};
    background-repeat: no-repeat;
    background-position: right 0.65rem center;
    background-size: 12px 12px;
  }

  .theme-select option {
    background-color: var(--bg-color);
    color: var(--text-color);
  }

  .random-theme-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.36rem;
  }

  .theme-select:hover,
  .random-theme-btn:hover {
    border-color: var(--border-strong);
    background-color: var(--surface-strong);
  }

  /* Responsive */
  @media (max-width: 820px) {
    .stats-grid {
      grid-template-columns: 1fr;
    }

    .hero-stats {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      padding: 1.15rem 1.25rem;
    }

    .stat-strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.9rem;
    }

    .footer-center {
      display: none;
    }
  }

  @media (max-width: 560px) {
    .App {
      padding: 1rem 0.9rem 1.15rem;
      gap: 1rem;
    }

    .top-bar {
      flex-direction: column;
      align-items: stretch;
      gap: 0.75rem;
    }

    .brand {
      justify-content: center;
    }

    .control-pill {
      justify-content: center;
      width: 100%;
    }

    .time-mode {
      padding: 0.34rem 0.58rem;
      font-size: 0.78rem;
    }

    .words-wrapper {
      max-height: calc(1.85em * 4 + 0.6em);
    }

    .stat-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .footer {
      flex-direction: column-reverse;
      gap: 0.7rem;
    }

    .footer-left,
    .footer-right {
      flex: unset;
      justify-content: center;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
