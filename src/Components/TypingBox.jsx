import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Stats from './Stats';
import { useTestMode } from '../Context/TestModeContext';
import { usePreferences } from '../Context/PreferencesContext';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { playKeySound } from '../utils/soundEngine';

const TypingBox = ({ onSessionChange }) => {
  const wordsWrapperRef = useRef(null);
  const wordsInnerRef = useRef(null);
  const activeWordRef = useRef(null);
  const caretIdleTimerRef = useRef(null);

  const { testTime } = useTestMode();
  const { soundEnabled, smoothCaret } = usePreferences();

  const [isCaretIdle, setIsCaretIdle] = useState(true);
  const [caretStyle, setCaretStyle] = useState({
    x: 0,
    y: 0,
    height: 28,
    visible: false,
  });

  const handleKeySound = useCallback(
    (kind) => {
      if (soundEnabled) {
        playKeySound(kind);
      }
      setIsCaretIdle(false);
      if (caretIdleTimerRef.current) {
        window.clearTimeout(caretIdleTimerRef.current);
      }
      caretIdleTimerRef.current = window.setTimeout(() => {
        setIsCaretIdle(true);
      }, 550);
    },
    [soundEnabled]
  );

  const {
    inputRef,
    countDown,
    testStarted,
    testEnded,
    testId,
    isFocused,
    wordsArray,
    wordIndex,
    typedWords,
    isCaretAfterWord,
    graphData,
    wpm,
    liveWpm,
    rawWpm,
    accuracy,
    consistency,
    charStats,
    correctWords,
    incorrectWords,
    focusInput,
    resetTest,
    handleKeyDown,
    handleInput,
    handleCompositionStart,
    handleCompositionEnd,
    handleFocus,
    handleBlur,
  } = useTypingEngine(testTime, { onKeySound: handleKeySound });

  useEffect(() => {
    return () => {
      if (caretIdleTimerRef.current) {
        window.clearTimeout(caretIdleTimerRef.current);
      }
    };
  }, []);

  // Notify App so surrounding chrome gently dims while typing
  useEffect(() => {
    onSessionChange?.(testStarted && !testEnded && isFocused);
  }, [testStarted, testEnded, isFocused, onSessionChange]);

  // Reset idle caret state when a fresh test begins or ends
  useEffect(() => {
    if (!testStarted || testEnded) {
      setIsCaretIdle(true);
    }
  }, [testStarted, testEnded, testId]);

  // Keep the active word cleanly centered inside the ~3-line fading viewport
  useEffect(() => {
    const wrapper = wordsWrapperRef.current;
    if (!wrapper) return;

    if (wordIndex === 0) {
      wrapper.scrollTop = 0;
      return;
    }

    const activeWord = activeWordRef.current;
    if (!activeWord) return;

    const wrapperRect = wrapper.getBoundingClientRect();
    const wordRect = activeWord.getBoundingClientRect();
    const wordTop = wordRect.top - wrapperRect.top + wrapper.scrollTop;
    const lineHeight = wordRect.height;

    if (wordTop > wrapper.scrollTop + lineHeight * 1.45) {
      wrapper.scrollTop = Math.max(0, wordTop - lineHeight);
    } else if (wordTop < wrapper.scrollTop) {
      wrapper.scrollTop = Math.max(0, wordTop);
    }
  }, [wordIndex, testId]);

  // Compute exact pixel position for the single gliding caret element
  const updateCaretPosition = useCallback(() => {
    if (testEnded) {
      setCaretStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const inner = wordsInnerRef.current;
    const wordEl = activeWordRef.current;
    if (!inner || !wordEl) return;

    const charEls = wordEl.querySelectorAll('.char');
    if (charEls.length === 0) return;

    const innerRect = inner.getBoundingClientRect();
    const typedLen = (typedWords[wordIndex] || '').length;

    let x = 0;
    let y = 0;
    let refRect;

    if (typedLen < charEls.length) {
      refRect = charEls[typedLen].getBoundingClientRect();
      x = refRect.left - innerRect.left - 1;
    } else {
      refRect = charEls[charEls.length - 1].getBoundingClientRect();
      x = refRect.right - innerRect.left + 1;
    }

    const height = Math.max(18, Math.round(refRect.height * 0.72));
    y = Math.round(refRect.top - innerRect.top + (refRect.height - height) / 2);

    setCaretStyle({
      x: Math.round(x),
      y,
      height,
      visible: true,
    });
  }, [testEnded, typedWords, wordIndex]);

  useLayoutEffect(() => {
    updateCaretPosition();
  }, [updateCaretPosition, wordsArray, testId]);

  // Re-measure caret when viewport resizes or webfonts finish loading
  useEffect(() => {
    const handleResize = () => updateCaretPosition();
    window.addEventListener('resize', handleResize);

    let mounted = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (mounted) updateCaretPosition();
      });
    }

    return () => {
      mounted = false;
      window.removeEventListener('resize', handleResize);
    };
  }, [updateCaretPosition]);

  // Allow typing any printable key while unfocused to resume smoothly
  useEffect(() => {
    if (testEnded || isFocused) return;

    const handleResumeKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'button' || tag === 'a' || tag === 'select' || tag === 'input' || tag === 'textarea') {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Escape') {
        return;
      }
      if (e.key.length === 1) {
        focusInput();
      }
    };

    window.addEventListener('keydown', handleResumeKey);
    return () => window.removeEventListener('keydown', handleResumeKey);
  }, [testEnded, isFocused, focusInput]);

  const handleWrapperClick = () => {
    if (!testEnded) {
      focusInput();
    }
  };

  return (
    <div
      className="typing-box-wrapper"
      data-focused={isFocused}
      data-ended={testEnded}
      onClick={handleWrapperClick}
    >
      <input
        type="text"
        className="hidden-input"
        ref={inputRef}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onPaste={(e) => e.preventDefault()}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Typing input"
      />

      {testEnded ? (
        <Stats
          wpm={wpm}
          rawWpm={rawWpm}
          accuracy={accuracy}
          consistency={consistency}
          charStats={charStats}
          correctWords={correctWords}
          incorrectWords={incorrectWords}
          graphData={graphData}
          resetTest={resetTest}
          testTime={testTime}
        />
      ) : (
        <>
          <div className="live-hud">
            <span className={`live-timer${testStarted ? ' active' : ''}`}>{countDown}</span>
            <div className={`live-wpm-pill${testStarted ? ' visible' : ''}`} aria-live="off">
              <span className="live-wpm-value">{liveWpm}</span>
              <span className="live-wpm-label">wpm</span>
            </div>
          </div>

          <div className="words-stage">
            <div
              className={`words-wrapper${!isFocused ? ' unfocused' : ''}`}
              ref={wordsWrapperRef}
            >
              <div className="words-inner" ref={wordsInnerRef}>
                <span
                  aria-hidden="true"
                  className={`caret${smoothCaret ? ' smooth' : ''}${isCaretIdle ? ' idle' : ''}${
                    !caretStyle.visible || !isFocused ? ' hidden' : ''
                  }`}
                  style={{
                    transform: `translate3d(${caretStyle.x}px, ${caretStyle.y}px, 0)`,
                    height: `${caretStyle.height}px`,
                  }}
                />

                {wordsArray.map((word, index) => {
                  const isCurrentWord = index === wordIndex;
                  const typedWord = typedWords[index] || '';
                  const extraChars = typedWord.slice(word.length);

                  return (
                    <span
                      className="word"
                      key={`${testId}-${index}`}
                      ref={isCurrentWord ? activeWordRef : null}
                      data-active={isCurrentWord || undefined}
                      data-after-word={isCurrentWord && isCaretAfterWord ? 'true' : undefined}
                    >
                      {word.split('').map((char, charIdx) => {
                        let className = 'char';
                        if (charIdx < typedWord.length) {
                          className += typedWord[charIdx] === char ? ' correct' : ' incorrect';
                        }

                        return (
                          <span key={charIdx} className={className}>
                            {char}
                          </span>
                        );
                      })}
                      {extraChars.split('').map((char, extraIdx) => (
                        <span key={`extra-${extraIdx}`} className="char extra">
                          {char}
                        </span>
                      ))}
                    </span>
                  );
                })}
              </div>
            </div>

            {!isFocused && (
              <div className="focus-overlay" role="button" tabIndex={-1} onClick={focusInput}>
                <span className="focus-pill">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 4.5H13M3 8H10M3 11.5H7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Click or press any key to resume
                </span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default TypingBox;
