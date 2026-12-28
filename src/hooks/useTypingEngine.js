import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generate as randomWords } from 'random-words';

const INITIAL_WORD_COUNT = 50;
const WORD_REFILL_THRESHOLD = 10;
const MAX_EXTRA_CHARS = 8;
const TAB_RESTART_WINDOW_MS = 1500;

export const calculateWpm = (chars, seconds) => {
  if (!seconds || seconds <= 0 || !Number.isFinite(seconds)) return 0;
  const wpm = Math.round((chars / 5) * (60 / seconds));
  return Number.isFinite(wpm) ? Math.max(0, wpm) : 0;
};

export const calculateConsistency = (graphData) => {
  if (!Array.isArray(graphData) || graphData.length < 2) return 0;
  const samples = graphData.map((point) => (Number.isFinite(point.raw) ? point.raw : 0));
  const mean = samples.reduce((sum, val) => sum + val, 0) / samples.length;
  if (mean <= 0) return 0;

  const variance = samples.reduce((sum, val) => sum + (val - mean) ** 2, 0) / samples.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean;
  return Math.round(Math.max(0, Math.min(100, (1 - cv) * 100)));
};

const createInitialTypingState = () => ({
  wordIndex: 0,
  typedWords: [''],
});

const createInitialKeystrokes = () => ({
  correct: 0,
  total: 0,
  errors: 0,
  rawTyped: 0,
});

const deriveStats = (wordsArray, typingState) => {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;
  let correctWords = 0;
  let incorrectWords = 0;
  let netChars = 0;
  let rawChars = 0;

  const lastIdx = Math.min(typingState.wordIndex, wordsArray.length - 1);

  for (let w = 0; w <= lastIdx; w++) {
    const target = wordsArray[w] || '';
    const typed = typingState.typedWords[w] || '';
    const compareLen = Math.min(typed.length, target.length);

    for (let c = 0; c < compareLen; c++) {
      if (typed[c] === target[c]) {
        correct += 1;
      } else {
        incorrect += 1;
      }
    }

    if (typed.length > target.length) {
      extra += typed.length - target.length;
    }

    rawChars += typed.length;

    if (w < typingState.wordIndex) {
      // Completed word: count 1 space toward rawChars, missed chars for early Space
      rawChars += 1;
      if (typed.length < target.length) {
        missed += target.length - typed.length;
      }

      if (target.length > 0 && typed === target) {
        correctWords += 1;
        netChars += target.length + 1;
      } else {
        incorrectWords += 1;
      }
    } else if (typed.length > 0 && target.startsWith(typed)) {
      // Active word with no errors so far counts its typed chars toward net WPM
      netChars += typed.length;
    }
  }

  return {
    chars: { correct, incorrect, extra, missed },
    correctWords,
    incorrectWords,
    netChars,
    rawChars,
  };
};

export const useTypingEngine = (testTime, options = {}) => {
  const { onKeySound } = options;
  const onKeySoundRef = useRef(onKeySound);
  useEffect(() => {
    onKeySoundRef.current = onKeySound;
  }, [onKeySound]);

  const inputRef = useRef(null);
  const startTimeRef = useRef(null);
  const lastRecordedSecondRef = useRef(0);
  const lastSnapshotRef = useRef({ rawTyped: 0, errors: 0 });
  const keystrokesRef = useRef(createInitialKeystrokes());
  const netCharsRef = useRef(0);
  const prevTestTimeRef = useRef(testTime);
  const handledByKeyDownRef = useRef(false);
  const isComposingRef = useRef(false);
  const lastTabAtRef = useRef(0);

  const [countDown, setCountDown] = useState(testTime);
  const [testStarted, setTestStarted] = useState(false);
  const [testEnded, setTestEnded] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [testId, setTestId] = useState(0);
  const [wordsArray, setWordsArray] = useState(() => randomWords(INITIAL_WORD_COUNT));
  const [typingState, setTypingState] = useState(createInitialTypingState);
  const [graphData, setGraphData] = useState([]);
  const [keystrokeCounts, setKeystrokeCounts] = useState({ correct: 0, total: 0 });

  // Mirror state for synchronous keystroke math in rapid consecutive inputs
  const wordsArrayRef = useRef(wordsArray);
  const typingStateRef = useRef(typingState);
  const testStartedRef = useRef(testStarted);
  const testEndedRef = useRef(testEnded);

  useEffect(() => {
    wordsArrayRef.current = wordsArray;
  }, [wordsArray]);

  useEffect(() => {
    typingStateRef.current = typingState;
  }, [typingState]);

  useEffect(() => {
    testStartedRef.current = testStarted;
  }, [testStarted]);

  useEffect(() => {
    testEndedRef.current = testEnded;
  }, [testEnded]);

  const stats = useMemo(
    () => deriveStats(wordsArray, typingState),
    [wordsArray, typingState]
  );

  useEffect(() => {
    netCharsRef.current = stats.netChars;
  }, [stats.netChars]);

  const focusInput = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const resetTest = useCallback(() => {
    startTimeRef.current = null;
    lastRecordedSecondRef.current = 0;
    lastSnapshotRef.current = { rawTyped: 0, errors: 0 };
    keystrokesRef.current = createInitialKeystrokes();
    netCharsRef.current = 0;
    handledByKeyDownRef.current = false;
    isComposingRef.current = false;
    lastTabAtRef.current = 0;

    const freshWords = randomWords(INITIAL_WORD_COUNT);
    const freshTyping = createInitialTypingState();

    wordsArrayRef.current = freshWords;
    typingStateRef.current = freshTyping;
    testStartedRef.current = false;
    testEndedRef.current = false;

    setCountDown(testTime);
    setTestStarted(false);
    setTestEnded(false);
    setTestId((prev) => prev + 1);
    setWordsArray(freshWords);
    setTypingState(freshTyping);
    setGraphData([]);
    setKeystrokeCounts({ correct: 0, total: 0 });

    if (inputRef.current) {
      inputRef.current.value = '';
    }
    focusInput();
  }, [testTime, focusInput]);

  // Reset full test whenever testTime changes after initial mount.
  useEffect(() => {
    if (prevTestTimeRef.current === testTime) return;
    prevTestTimeRef.current = testTime;
    resetTest();
  }, [testTime, resetTest]);

  // Focus hidden input on initial mount.
  useEffect(() => {
    focusInput();
  }, [focusInput]);

  // Keep word list populated ahead of fast typists.
  useEffect(() => {
    if (typingState.wordIndex + WORD_REFILL_THRESHOLD >= wordsArray.length) {
      setWordsArray((prev) => [...prev, ...randomWords(INITIAL_WORD_COUNT)]);
    }
  }, [typingState.wordIndex, wordsArray.length]);

  // Wall-clock timer recording cumulative net WPM, momentary raw WPM, and errors per second.
  useEffect(() => {
    if (!testStarted || testEnded) return;

    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }

    const interval = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const cappedElapsed = Math.min(elapsedSeconds, testTime);
      const remaining = Math.max(testTime - cappedElapsed, 0);

      if (cappedElapsed > lastRecordedSecondRef.current) {
        const secondsDelta = cappedElapsed - lastRecordedSecondRef.current;
        const totalRawDelta = keystrokesRef.current.rawTyped - lastSnapshotRef.current.rawTyped;
        const totalErrorDelta = keystrokesRef.current.errors - lastSnapshotRef.current.errors;

        const avgRawPerSec = totalRawDelta / secondsDelta;
        const avgErrorsPerSec = totalErrorDelta / secondsDelta;

        const newPoints = [];
        for (let s = lastRecordedSecondRef.current + 1; s <= cappedElapsed; s++) {
          const isLast = s === cappedElapsed;
          const windowRaw = isLast
            ? totalRawDelta - Math.floor(avgRawPerSec) * (secondsDelta - 1)
            : Math.floor(avgRawPerSec);
          const windowErrors = isLast
            ? totalErrorDelta - Math.floor(avgErrorsPerSec) * (secondsDelta - 1)
            : Math.floor(avgErrorsPerSec);

          newPoints.push({
            second: s,
            wpm: calculateWpm(netCharsRef.current, s),
            raw: calculateWpm(Math.max(0, windowRaw), 1),
            errors: Math.max(0, windowErrors),
          });
        }

        lastRecordedSecondRef.current = cappedElapsed;
        lastSnapshotRef.current = {
          rawTyped: keystrokesRef.current.rawTyped,
          errors: keystrokesRef.current.errors,
        };
        setGraphData((prev) => [...prev, ...newPoints]);
      }

      setCountDown(remaining);

      if (elapsedSeconds >= testTime) {
        clearInterval(interval);
        testStartedRef.current = false;
        testEndedRef.current = true;
        setTestStarted(false);
        setTestEnded(true);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [testStarted, testEnded, testTime]);

  // Global Tab + Enter quick restart without trapping Tab accessibility.
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Tab') {
        lastTabAtRef.current = Date.now();
        return;
      }

      if (e.key === 'Enter' && lastTabAtRef.current > 0) {
        const withinWindow = Date.now() - lastTabAtRef.current < TAB_RESTART_WINDOW_MS;
        lastTabAtRef.current = 0;

        if (!withinWindow) return;

        const tag = e.target?.tagName?.toLowerCase();
        const isInteractive = tag === 'button' || tag === 'a' || tag === 'select' || tag === 'textarea';
        if (isInteractive) return;

        e.preventDefault();
        resetTest();
        return;
      }

      if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'Meta') {
        lastTabAtRef.current = 0;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [resetTest]);

  const startTestIfNeeded = useCallback(() => {
    if (!testStartedRef.current && !testEndedRef.current) {
      startTimeRef.current = Date.now();
      lastRecordedSecondRef.current = 0;
      lastSnapshotRef.current = { rawTyped: 0, errors: 0 };
      testStartedRef.current = true;
      setTestStarted(true);
    }
  }, []);

  const commitTypingSpace = useCallback(() => {
    if (testEndedRef.current || !testStartedRef.current) return;

    const prev = typingStateRef.current;
    const nextWordIndex = prev.wordIndex + 1;
    if (nextWordIndex >= wordsArrayRef.current.length) return;

    const nextTypedWords = prev.typedWords.slice();
    if (nextTypedWords[nextWordIndex] === undefined) {
      nextTypedWords[nextWordIndex] = '';
    }

    const nextState = {
      wordIndex: nextWordIndex,
      typedWords: nextTypedWords,
    };
    typingStateRef.current = nextState;
    keystrokesRef.current.rawTyped += 1;
    onKeySoundRef.current?.('space');
    setTypingState(nextState);
  }, []);

  const commitTypingBackspace = useCallback(() => {
    if (testEndedRef.current || !testStartedRef.current) return;

    const prev = typingStateRef.current;
    const currentTyped = prev.typedWords[prev.wordIndex] || '';
    if (currentTyped.length === 0) return;

    const nextTypedWords = prev.typedWords.slice();
    nextTypedWords[prev.wordIndex] = currentTyped.slice(0, -1);

    const nextState = {
      wordIndex: prev.wordIndex,
      typedWords: nextTypedWords,
    };
    typingStateRef.current = nextState;
    onKeySoundRef.current?.('backspace');
    setTypingState(nextState);
  }, []);

  const commitTypingChar = useCallback(
    (char) => {
      if (testEndedRef.current || !char || char.length !== 1) return;

      startTestIfNeeded();

      const prev = typingStateRef.current;
      const targetWord = wordsArrayRef.current[prev.wordIndex] || '';
      const currentTyped = prev.typedWords[prev.wordIndex] || '';

      if (currentTyped.length >= targetWord.length + MAX_EXTRA_CHARS) {
        return;
      }

      const charIndex = currentTyped.length;
      const isCorrect = charIndex < targetWord.length && char === targetWord[charIndex];

      keystrokesRef.current.total += 1;
      keystrokesRef.current.rawTyped += 1;
      if (isCorrect) {
        keystrokesRef.current.correct += 1;
        onKeySoundRef.current?.('key');
      } else {
        keystrokesRef.current.errors += 1;
        onKeySoundRef.current?.('error');
      }

      const nextTypedWords = prev.typedWords.slice();
      nextTypedWords[prev.wordIndex] = currentTyped + char;

      const nextState = {
        wordIndex: prev.wordIndex,
        typedWords: nextTypedWords,
      };
      typingStateRef.current = nextState;
      setTypingState(nextState);
      setKeystrokeCounts({
        correct: keystrokesRef.current.correct,
        total: keystrokesRef.current.total,
      });
    },
    [startTestIfNeeded]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (testEndedRef.current) return;

      // Defer IME / mobile virtual keyboard sentinel events to onInput
      if (
        e.nativeEvent?.isComposing ||
        e.key === 'Process' ||
        e.key === 'Unidentified' ||
        e.keyCode === 229
      ) {
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        // preventDefault suppresses onInput, so no need to arm handledByKeyDownRef
        commitTypingSpace();
        return;
      }

      if (e.key === 'Backspace') {
        handledByKeyDownRef.current = true;
        window.setTimeout(() => {
          handledByKeyDownRef.current = false;
        }, 0);
        commitTypingBackspace();
        return;
      }

      // Ignore non-printable keys (Shift, CapsLock, Tab, Escape, Enter, Arrows, F-keys)
      if (e.key.length !== 1) {
        return;
      }

      handledByKeyDownRef.current = true;
      window.setTimeout(() => {
        handledByKeyDownRef.current = false;
      }, 0);
      commitTypingChar(e.key);
    },
    [commitTypingSpace, commitTypingBackspace, commitTypingChar]
  );

  const handleInput = useCallback(
    (e) => {
      const target = e.target;

      // Avoid double-counting desktop keystrokes already processed by onKeyDown
      if (handledByKeyDownRef.current) {
        handledByKeyDownRef.current = false;
        if (!isComposingRef.current && target) {
          target.value = '';
        }
        return;
      }

      if (testEndedRef.current || isComposingRef.current) {
        return;
      }

      const inputType = e.nativeEvent?.inputType;
      const data = e.nativeEvent?.data;

      if (inputType === 'deleteContentBackward') {
        commitTypingBackspace();
      } else if (data) {
        for (const ch of data) {
          if (ch === ' ') {
            commitTypingSpace();
          } else if (ch.length === 1) {
            commitTypingChar(ch);
          }
        }
      } else if (target?.value) {
        for (const ch of target.value) {
          if (ch === ' ') {
            commitTypingSpace();
          } else if (ch.length === 1) {
            commitTypingChar(ch);
          }
        }
      }

      if (target) {
        target.value = '';
      }
    },
    [commitTypingSpace, commitTypingBackspace, commitTypingChar]
  );

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(
    (e) => {
      isComposingRef.current = false;
      const data = e.data || '';
      for (const ch of data) {
        if (ch === ' ') {
          commitTypingSpace();
        } else if (ch.length === 1) {
          commitTypingChar(ch);
        }
      }
      if (e.target) {
        e.target.value = '';
      }
    },
    [commitTypingSpace, commitTypingChar]
  );

  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback(() => setIsFocused(false), []);

  const currentWord = wordsArray[typingState.wordIndex] || '';
  const currentTypedWord = typingState.typedWords[typingState.wordIndex] || '';
  const isCaretAfterWord = currentTypedWord.length >= currentWord.length;

  const elapsedForLive = testStarted ? Math.max(1, testTime - countDown) : 0;
  const wpm = calculateWpm(stats.netChars, testTime);
  const liveWpm = testStarted && !testEnded ? calculateWpm(stats.netChars, elapsedForLive) : 0;
  const rawWpm = calculateWpm(stats.rawChars, testTime);
  const accuracy =
    keystrokeCounts.total > 0
      ? Math.min(100, Math.max(0, Math.round((keystrokeCounts.correct / keystrokeCounts.total) * 100)))
      : 0;
  const consistency = useMemo(() => calculateConsistency(graphData), [graphData]);

  return {
    inputRef,
    countDown,
    testStarted,
    testEnded,
    testId,
    isFocused,
    wordsArray,
    wordIndex: typingState.wordIndex,
    typedWords: typingState.typedWords,
    isCaretAfterWord,
    graphData,
    wpm,
    liveWpm,
    rawWpm,
    accuracy,
    consistency,
    charStats: stats.chars,
    correctWords: stats.correctWords,
    incorrectWords: stats.incorrectWords,
    focusInput,
    resetTest,
    handleKeyDown,
    handleInput,
    handleCompositionStart,
    handleCompositionEnd,
    handleFocus,
    handleBlur,
  };
};
