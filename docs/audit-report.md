# Phase 1 Codebase Audit Report — `typing-master`

Date: 2026-12-28  
Branch: `redesign-v2` (HEAD `0bc2fb1`)

---

## 1. Detected Tech Stack & Scripts

- **Framework / UI:** React `^19.2.8`, React DOM `^19.2.8` (with `React.StrictMode` enabled in `src/index.js`)
- **Language:** JavaScript (JSX), no TypeScript
- **Bundler / Tooling:** Create React App (`react-scripts` `5.0.1`) — webpack 5, Babel, Jest, ESLint (`react-app`, `react-app/jest`)
- **Styling:** `styled-components` `^6.5.3` (`createGlobalStyle` + `ThemeProvider`) with CSS custom properties
- **State Management:** React Context API (`TestModeContext`, `ThemeContext`) + local component state
- **Charts & Utilities:** `chart.js` `^4.5.1`, `react-chartjs-2` `^5.3.1`, `random-words` `^2.0.1`
- **Base Path / Deployment Config:** Default CRA root (`/`); no `homepage` field, router, or deployment config file present
- **Tests:** Zero test files exist in `src/`
- **Unused Installed Dependencies:** `@mui/material`, `@emotion/react`, `@emotion/styled`, `firebase`, `react-toastify`, `web-vitals`

### `package.json` Scripts
| Script | Command | Notes |
| --- | --- | --- |
| `start` | `react-scripts start` | Dev server |
| `build` | `CI=false react-scripts build` | **Broken on Windows** (`'CI' is not recognized as an internal or external command`) |
| `test` | `react-scripts test` | Jest runner (no test files exist) |
| `eject` | `react-scripts eject` | Standard CRA eject |

### Baseline Verification
- **`npm run build`:** Failed on Windows due to Unix-style `CI=false` prefix.
- **`npx react-scripts build`:** Passed (`Compiled successfully`, `build/static/js/main.a909c6a6.js` 137.31 kB gzipped).
- **`npx eslint src --ext .js,.jsx`:** Passed with 0 errors and 0 warnings.

---

## 2. Audit Findings

### Critical

| # | File & Reference | Root Cause | Fix (Phase 1) |
| --- | --- | --- | --- |
| C1 | `src/Components/TypingBox.jsx:51-76` (`useEffect` timer) | `setTestEnded(true)`, `setTestStarted(false)`, `clearInterval(interval)`, and `setGraphData(...)` are called inside the `setCountDown` state updater. Under `React.StrictMode` (`src/index.js:9`), updaters run twice in development, duplicating `graphData` entries on every tick. Naive `setInterval(..., 1000)` also drifts over time and skips recording the final second (`timeElapsed === testTime`). | Replace with wall-clock timing (`startTimeRef` via `Date.now()`) polled every 200ms, track `lastRecordedSecondRef`, and move all state updates and `clearInterval` outside updater callbacks. Record final point at `timeElapsed === testTime`. |
| C2 | `src/Components/TypingBox.jsx:78-138` (`handleKeyDown`) | Only `keyCode === 32` (Space) and `keyCode === 8` (Backspace) are handled specially. Non-character keys (`Shift`, `Control`, `Alt`, `Meta`, `CapsLock`, `Tab`, `Escape`, `Enter`, arrows, F-keys), modifier combos (`Ctrl+C`, `Cmd+R`), and IME composition events all start the timer, mark characters `.incorrect`, increment `incorrectChars`, and advance the cursor. Uses deprecated `e.keyCode`. | Guard `e.isComposing`, `e.key === 'Process'`, `e.ctrlKey`, `e.metaKey`, and `e.altKey`. Switch to `e.key === ' '` and `e.key === 'Backspace'`. Accept only single printable characters (`e.key.length === 1`). Call `e.preventDefault()` on Space. Start the timer only on the first valid printable character. |
| C3 | `src/Components/TypingBox.jsx:85-138, 181-193` (DOM mutation & backspace math) | (1) Backspace moves the cursor back without adjusting `correctChars` or `incorrectChars`, allowing users to inflate WPM arbitrarily by typing and backspacing and distorting accuracy. (2) Character states (`.correct`, `.incorrect`, `.current`) are applied via direct DOM mutation (`wordSpanRef...className = ...`) while React renders with array index keys (`key={index}`, `key={charIdx}`). On `resetTest()`, React reuses the same DOM `<span>` elements and leaves stale `.correct`/`.incorrect`/`.current` classes from the previous test on the new words. | Replace imperative `wordSpanRef` DOM mutations with declarative React state (`typingState: { wordIndex, typedWords }`). Derive `correctChars`, `incorrectChars`, `correctWords`, and `incorrectWords` purely from `(wordsArray, typingState)` via `useMemo` so counts can never drift or be exploited by backspace, and resets are always spotless. Use single functional state updates to prevent races during rapid consecutive keystrokes. |
| C4 | `src/Components/TypingBox.jsx:104-108` & `src/Styles/global.js:97-105` (word exhaustion & clipped active line) | (1) Only 50 words are generated per test; fast typists in 60s/120s mode reach word 50 and get stuck scoring the final word repeatedly on Space. (2) `.words-wrapper` has `max-height: 140px; overflow: hidden;` with no scrolling logic, so lines after row 3 clip off-screen and the user types blind. | Dynamically append 50 more random words when within 10 words of the end. Programmatically adjust `wordsWrapperRef.current.scrollTop` using `getBoundingClientRect()` whenever `typingState.wordIndex` changes so the active word line stays visible (no CSS/layout redesign). |

### Medium

| # | File & Reference | Root Cause | Fix (Phase 1) |
| --- | --- | --- | --- |
| M1 | `src/Components/TypingBox.jsx:37-39` (`testTime` change effect) | Changing time mode (`15`/`30`/`60`/`120`) only updates `countDown`. It does not reset `testStarted`, `testEnded`, `wordsArray`, cursor position, character/word stats, or `graphData`. Changing mode after a test ends leaves old `Stats` visible; changing mode mid-test restarts the timer interval with stale progress. | Trigger a full `resetTest()` whenever `testTime` changes after initial mount (via a `prevTestTimeRef` guard so initial word generation isn't duplicated even under `React.StrictMode`) and refocus the hidden input. |
| M2 | `src/Components/TypingBox.jsx:140-142` (`calculateWPM`) | `Math.round((correctChars / 5) / (testTime / 60))` has no guard against `testTime <= 0` (produces `Infinity`/`NaN`). Graph WPM uses `|| 0`, which catches `NaN` but not `Infinity`. | Guard `elapsedSeconds <= 0` and `testTime <= 0` to return `0` in a shared `calculateWpm(chars, seconds)` helper. |
| M3 | `src/Components/TypingBox.jsx:160-169` (hidden input hygiene & focus handling) | Hidden `<input>` lacks `onPaste` prevention, controlled empty value (typed text accumulates indefinitely in DOM), and autocomplete/spellcheck suppression flags. Clicking anywhere inside `.typing-box-wrapper` calls `focusInput()` even while `testEnded` is `true` (stealing focus from the Restart button). | Add `value=""`, `onChange={() => {}}`, `onPaste={(e) => e.preventDefault()}`, `autoComplete="off"`, `autoCorrect="off"`, `autoCapitalize="off"`, `spellCheck={false}`, and `aria-label="Typing input"`. Only call `focusInput()` on wrapper click when `!testEnded`. |
| M4 | `src/Components/UpperMenu.jsx:8-23` (`updateTime`) | Reads `Number(e.target.id)` from DOM `id={15}` attributes on `<div>` elements. Fragile if children are ever added (`Number('') === 0`, breaking timer & WPM math). | Define `const TIME_MODES = [15, 30, 60, 120]` and pass mode value directly to `updateTime(mode)` with a `mode > 0` guard. |
| M5 | `src/Styles/global.js:165, 174, 179` (`text_decoration`) | Invalid CSS property name `text_decoration: none` (underscore instead of hyphen) repeated three times; ignored by browsers and redundant on flex containers. | Remove invalid `text_decoration: none` lines. |
| M6 | `package.json:24` (`build` script) | `CI=false react-scripts build` fails on Windows PowerShell/CMD because Unix inline env syntax isn't recognized. | Change to `"build": "react-scripts build"` so builds work cross-platform (0 ESLint warnings exist). If warning-tolerant CI is ever desired, configure `CI=false` in the CI host or install `cross-env`. |
| M7 | `public/index.html:5, 12` (duplicate favicon) | Two `<link rel="icon">` tags point to `%PUBLIC_URL%/favicon.ico` and `%PUBLIC_URL%/bingus.png`. | Keep a single canonical favicon link (`%PUBLIC_URL%/bingus.png` since it was added later to override the CRA default) — note `favicon.ico` remains in `public/` until user decides on cleanup. |
| M8 | `src/Styles/global.js:217-318` (duplicate CSS blocks) | `.stats-wrapper`, `.stats-box`, `.left-stats`, `.stat-block`, `.title`, `.subtitle`, and `.restart-btn-wrapper` are each declared twice; the second block overrides most properties of the first while leaving a few subtle un-overridden properties (`align-items: flex-start`, `margin-top: 4px`, etc.). Also mixes `var(--main-color)` / `var(--sub-color)` with direct `${({ theme }) => ...}` interpolation. | Merge only exact shadowed duplicates? Deferred broader CSS consolidation to Phase 2 to guarantee zero visual change; removed strictly dead `.result-view` rules and invalid `text_decoration` in Phase 1. |
| M9 | `src/Components/TypingBox.jsx:28-31` (`correctCharsRef` timing) | Using `useEffect` to sync `correctCharsRef` runs after commit, so a synchronous timer callback inside an event/effect boundary could read a value lagging by one tick. Not an issue with clean wall-clock polling unless a keystroke lands at the exact cutoff millisecond. | Sync `correctCharsRef.current = correctChars` directly via `useEffect` (still safe in React 19 concurrent rendering) and compute derived stats cleanly. |

### Low

| # | File & Reference | Details | Recommendation |
| --- | --- | --- | --- |
| L1 | `src/Styles/global.js:132-156` | Dead CSS rules for `.result-view`, `.result-view h1`, `.result-view button` (leftover from pre-`Stats.jsx` version). | Removed in Phase 1. |
| L2 | `src/Components/TypingBox.jsx:182, 185` | Uses array indices as React `key`s (`wordsArray` is only ever appended to during a test and completely replaced on reset). Now safe after removing DOM mutations, though pairing words with a `testId` prefix guarantees fresh mount on reset. | Add `testId` prefix or leave as declarative state (implemented `key={`${testId}-${index}`}` on word spans). |
| L3 | `src/Components/TypingBox.jsx` (UX edge cases) | (a) Spaces between completed words are not counted toward WPM (only word characters). (b) Skipped characters when pressing Space early do not count as incorrect chars for accuracy. (c) No visual caret appears between the last letter of a word and pressing Space. (d) No extra-character typing beyond word length. (e) No raw WPM or character breakdown shown in `Stats.jsx`. (f) No visual "click to focus / unfocused" overlay when hidden input blurs. (g) No mobile virtual-keyboard (`onInput` / `beforeinput`) support. | Decide desired Monkeytype-parity rules and implement in Phase 2. |
| L4 | `src/Components/UpperMenu.jsx:18-23` | Time modes are plain `<div>`s without `button` semantics, keyboard focusability, or active-mode highlight. | Refactor to accessible `<button type="button">` with active styling in Phase 2. |
| L5 | `src/Components/Footer.jsx:11-16, 48-50` | `onClick` on `<select>` triggers random theme regeneration simply by opening the dropdown when `random` is active. Missing `aria-label` on `<select>`. | Move random regeneration to an explicit shuffle/dice button in Phase 2. |
| L6 | `src/Components/Graph.jsx:28-43` | Chart.js uses default dark gray axis/grid/legend colors, which have poor contrast on dark themes (`default`, `terminal`). `data` object is rebuilt on every render. No empty-state handling if user finishes with 0s data. | Theme Chart.js options via `theme` tokens and handle empty datasets in Phase 2. |
| L7 | `src/Components/Stats.jsx:43` | `<button className="restart-btn">` lacks explicit `type="button"`. | Added/noted for Phase 2 (`type="button"` added in Phase 1). |
| L8 | `src/Context/TestModeContext.jsx` & `ThemeContext.jsx` | Context value objects are recreated each render; no `useTestMode`/`useTheme` provider guard; neither setting is persisted to `localStorage`. `getRandomColor()` can generate unreadable contrast pairs. Default theme `sub: #646669` on `#000` is ~3.6:1 contrast (below WCAG AA 4.5:1 for normal text). | Add `localStorage` persistence, contrast-safe palettes, and context memoization in Phase 2. |
| L9 | `src/Styles/global.js:19, 22-25, 66` | `'Roboto Mono'` is referenced without being loaded (no Google Fonts `<link>` or `@font-face`). `.modes` uses hardcoded `rgba(0,0,0,0.15)` which is invisible on dark themes. `body` flex alignment + `#root` implicit width can affect responsive layouts. | Load webfonts properly and clean up responsive/surface tokens in Phase 2. |
| L10 | `public/index.html` & `public/manifest.json` | `<title>` says `"Type Master"` while header/README say `"Typing Master"`. `manifest.json` and meta description still contain CRA boilerplate (`"React App"`, `"Create React App Sample"`). | Update branding/metadata in Phase 2. |
| L11 | `public/bingus_profile.jpg`, `public/favicon.ico` | `bingus_profile.jpg` is unreferenced anywhere in the repo. `favicon.ico` is redundant if `bingus.png` is the chosen icon. | Confirm with user before deleting unused assets. |
| L12 | `src/Components/TypingBox.jsx` (re-renders) | Every keystroke re-renders `TypingBox`, `UpperMenu`, and all rendered word spans. | For 50–150 words this is fast in React 19, but memoizing `UpperMenu` and `Word` components (or isolating input state) is worth doing in Phase 2 when adding features/longer tests. |
| L13 | Repository health | No automated unit/integration tests despite `@testing-library/*` being installed. | Add Vitest/Jest tests for typing engine math and keyboard handling in Phase 2. |

---

## 3. Recommended Dependency Upgrades & Architectural Refactors (Deferred to Phase 2)

1. **Migrate CRA (`react-scripts@5.0.1`) → Vite:** `react-scripts` is officially deprecated/unmaintained (last release 2022) and paired here with React `19.2.8`. Migrating to Vite will dramatically speed up dev/build times and unblock modern tooling.
2. **Remove unused dependencies** (after confirming none are planned for Phase 2):
   - `@mui/material` (`^9.4.0`), `@emotion/react` (`^11.14.0`), `@emotion/styled` (`^11.14.1`)
   - `firebase` (`^12.18.0`)
   - `react-toastify` (`^11.1.0`)
   - `web-vitals` (`^2.1.4`)
3. **Update/align testing dependencies:** `@testing-library/user-event` is `^13.5.0` while `@testing-library/react` is `^16.3.3` (React 19). Upgrade `user-event` to v14+ (or switch to Vitest + Testing Library) when adding tests.
4. **Consolidate `src/Styles/global.js`:** Remove duplicated `.stats-*` blocks, unify CSS variable usage vs `styled-components` theme props, and evaluate whether to keep `styled-components` or move to CSS Modules / Tailwind for the redesign.
5. **Decouple typing engine into a custom hook (`useTypingEngine`)** + memoized `Word` / `UpperMenu` components so Phase 2 UI redesign can swap presentation cleanly without touching engine math.
6. **Typing engine feature decisions for Phase 2:**
   - Whether spaces between words should count toward WPM (`correctChars + completedSpaces`).
   - Whether skipped characters on early Spacebar should count as incorrect for accuracy.
   - Whether to allow typing extra overflow characters past a word's length (Monkeytype-style).
   - Whether to add Raw WPM, consistency %, and char breakdown (`correct/incorrect/extra/missed`) to `Stats`.
   - Whether to support `onInput` / mobile virtual keyboards and IME composition text.
   - Whether to add Tab+Enter quick restart and an unfocused/blur overlay prompt.
   - Optional: word-count modes (10/25/50/100 words), punctuation/numbers toggles, and `localStorage` persistence for theme/mode/personal bests.

---

## 4. Phase 1.5 Completion Summary (2026-12-28)

### Dependency Cleanup & Vite Migration
- **Uninstalled unused/deprecated packages:** `@mui/material`, `@emotion/react`, `@emotion/styled`, `firebase`, `react-toastify`, `web-vitals`, `react-scripts` (`-1,374` packages; `package-lock.json` shrank by ~19,400 lines).
- **Installed dev dependencies:** `vite` `^8.4.6`, `@vitejs/plugin-react` `^6.4.0` (`0` vulnerabilities, 60 total audited packages).
- **Config & scripts:** Added `"type": "module"`, created `vite.config.js` (`outDir: 'build'`), replaced CRA scripts with `"dev": "vite"`, `"build": "vite build"`, `"preview": "vite preview"`, and removed CRA `eslintConfig` / `browserslist`.
- **Entry & public assets:** Moved `public/index.html` → `index.html` (replaced `%PUBLIC_URL%/` with `/`, title `Typing Master`, `<script type="module" src="/src/index.jsx"></script>`), renamed `src/index.js` → `src/index.jsx` and `src/App.js` → `src/App.jsx`, updated `public/manifest.json` to `Typing Master` + `/bingus.png`, and removed unreferenced `public/favicon.ico` and `public/bingus_profile.jpg`.
- **Note:** `public/logo192.png` and `public/logo512.png` were kept on disk (no longer referenced in `manifest.json`) in case Phase 2 wants PWA icons; safe to delete whenever desired.

### `useTypingEngine` & Upgraded Scoring (`src/hooks/useTypingEngine.js`)
- **Net WPM:** `(chars in correctly typed words + 1 space per completed correct word + error-free prefix of active word) / 5 * (60 / elapsedSeconds)` with guards for `<= 0` and non-finite values.
- **Raw WPM:** All typed characters (including incorrect/extra + 1 space per completed word) `/ 5 * (60 / elapsedSeconds)`. Per-second graph records `{ second, wpm, raw, errors }` (cumulative net WPM, momentary per-second raw WPM, errors in that second).
- **Accuracy:** Keystroke-based `correctKeystrokes / totalKeystrokes * 100`, clamped to `0–100`.
- **Character breakdown:** `{ correct, incorrect, extra, missed }`, with early Space counting skipped letters as `missed` and up to **8 extra overflow characters** allowed per word (deletable via Backspace).
- **Consistency:** Coefficient-of-variation mapping `round(clamp(0, 100, (1 - sd/mean) * 100))` over per-second raw WPM samples.
- **Caret, focus & input compatibility:** Exposes `isFocused` and `isCaretAfterWord` (works for both target end and overflow end); keeps desktop `onKeyDown` primary with `onInput` fallback for mobile virtual keyboards (clearing `handledByKeyDownRef` safely on next tick so desktop Space/Backspace never swallow mobile inputs); supports `Tab` + `Enter` quick restart via window listener without trapping Tab navigation on interactive elements.

### Architecture & Accessibility Baseline
- Consolidated duplicate `.stats-*` CSS blocks in `src/Styles/global.js` and added minimal functional styles for `.char.extra`, `.char.current-after`, `button.time-mode`, and `.random-theme-btn`.
- Converted `UpperMenu` modes into semantic `<button type="button">` elements with `aria-pressed` and `.active` class.
- Moved `Footer` random-theme generation out of `<select>` `onClick` into a dedicated accessible `<button type="button" aria-label="Generate random theme">`.
- Persisted `testTime` (`TestModeContext`) and `theme` / `themeName` (`ThemeContext`) to `localStorage` with safe validation/fallback parsing and memoized context values.
- Updated `Stats.jsx` to display `WPM`, `Raw`, `Accuracy`, `Consistency`, `Characters` (`correct/incorrect/extra/missed`), and `Words (Correct / Incorrect)`.
- Updated `Graph.jsx` to plot `WPM`, `Raw`, and `Errors` (secondary axis) with theme-aware tick, grid, and legend colors.

### Build Verification
- **Phase 1 (CRA `react-scripts`):** `137.73 kB` gzipped (~12–15s build time)
- **Phase 1.5 (Vite `8.4.6`):** `build/index.html` `0.65 kB` (`0.37 kB` gzip), `build/assets/index-B2qFaxlt.js` `421.75 kB` (`141.82 kB` gzipped) — **built in `162ms`**, 0 errors, 0 warnings.
- Delta vs. Phase 1: `+4.09 kB` gzipped (due to upgraded scoring engine, multi-series chart config, extra stats, mobile/IME fallback, and `localStorage` persistence).
