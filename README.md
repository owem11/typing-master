# typing-master

A calm, tactile typing speed and accuracy test crafted with frosted-glass chrome, smooth gliding caret physics, curated high-contrast themes, and real-time Chart.js analytics.

![React](https://img.shields.io/badge/React-19-181a1f?style=flat-square&logo=react&logoColor=e2e6ee)
![Vite](https://img.shields.io/badge/Vite-8-181a1f?style=flat-square&logo=vite&logoColor=e2e6ee)
![styled-components](https://img.shields.io/badge/styled--components-6-181a1f?style=flat-square&logo=styledcomponents&logoColor=e2e6ee)
![Chart.js](https://img.shields.io/badge/Chart.js-4-181a1f?style=flat-square&logo=chartdotjs&logoColor=e2e6ee)

![typing-master active typing session](./docs/screenshots/typing-active.png)

---

## Features

- **Custom Typing Engine (`useTypingEngine`):** Decoupled React hook with wall-clock timing (no `setInterval` drift or `StrictMode` double-counting), dynamic word refilling, and rapid consecutive keystroke safety.
- **Monkeytype-Style Scoring:**
  - **Net WPM:** Correctly typed words (including 1 space per completed correct word and error-free prefix of the active word) normalized to 60 seconds.
  - **Raw WPM & Errors Timeline:** Cumulative raw speed plus per-second momentary raw WPM and error counts.
  - **Accuracy & Character Breakdown:** Keystroke-based accuracy clamped `0–100%` alongside `{ correct / incorrect / extra / missed }`, including up to 8 deletable overflow characters per word and early-Space missed tracking.
  - **Consistency:** Coefficient-of-variation stability score mapped cleanly to `0–100%`.
- **Smooth Gliding Caret:** Single GPU-accelerated `transform: translate3d(x, y, 0)` caret with `70ms` easing, solid state while typing, gentle pulse when idle, toggleable in the top bar, and `prefers-reduced-motion` aware.
- **5 Curated Themes + Random Generator:** **Obsidian** (default), **Slate Glass**, **Porcelain**, **Phosphor Mono**, and **Warm Paper**, plus a luminance-balanced random theme generator. Themes, test mode, sound, and caret settings persist in `localStorage`.
- **Web Audio Micro-Sounds:** Zero-asset synthesized muted "thock" keystrokes (default **off**), subtle deeper Space/Backspace taps, and dull error ticks.
- **Distraction-Free Chrome:** Frosted-glass top pill and footer gently dim during active runs and reappear on mouse movement, pause, or completion. Includes a frosted blur/resume overlay when unfocused.
- **Dual-Line Results Graph:** Smooth curved `Net WPM`, dashed `Raw WPM`, and secondary-axis error markers rendered in Chart.js with theme-synced tooltips.
- **Desktop & Mobile Ready:** Keyboard-accessible controls, `onInput`/IME fallback for mobile virtual keyboards, and responsive layout verified from `390px` mobile to `1440px` desktop.

---

## Screenshots

| Idle (`Obsidian`) | Active Typing (`Obsidian`) |
| --- | --- |
| ![typing-master idle state in Obsidian theme](./docs/screenshots/typing-idle.png) | ![typing-master active typing session in Obsidian theme](./docs/screenshots/typing-active.png) |
| **Results & Analytics** | **Light Theme (`Porcelain`)** |
| ![typing-master results screen with Chart.js graph](./docs/screenshots/results.png) | ![typing-master idle state in Porcelain light theme](./docs/screenshots/theme-porcelain.png) |

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Tab` + `Enter` | Quick restart (preserves normal `Tab` navigation on interactive controls) |
| `Backspace` | Delete last typed or extra overflow character in the current word |
| `Space` | Advance to the next word (skipped letters count as `missed`) |
| Any printable key | Start the test or resume when unfocused |

---

## Tech Stack

- **UI:** React 19, `styled-components` 6
- **Build Tool:** Vite 8 + `@vitejs/plugin-react`
- **Typography:** Geist & Geist Mono (Google Fonts with system fallbacks, `tabular-nums`)
- **Charts:** Chart.js 4 + `react-chartjs-2`
- **Audio:** Web Audio API (zero external audio files)
- **Words:** `random-words`

---

## Getting Started

```bash
npm install
npm run dev       # Start local Vite dev server
npm run build     # Build production bundle to build/
npm run preview   # Preview the production build locally
```

---

## Engineering Notes

See [docs/audit-report.md](./docs/audit-report.md) for the Phase 1 codebase audit, bug fixes, and Phase 1.5 Vite migration summary.
