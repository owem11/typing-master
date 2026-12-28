import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import UpperMenu from './UpperMenu';
import Stats from './Stats';
import { useTestMode } from '../Context/TestModeContext';
import { generate as randomWords } from 'random-words';

const INITIAL_WORD_COUNT = 50;
const WORD_REFILL_THRESHOLD = 10;

const calculateWpm = (chars, seconds) => {
    if (!seconds || seconds <= 0) return 0;
    const wpm = Math.round((chars / 5) / (seconds / 60));
    return Number.isFinite(wpm) ? wpm : 0;
};

const TypingBox = () => {
    const inputRef = useRef(null);
    const wordsWrapperRef = useRef(null);
    const activeWordRef = useRef(null);
    const startTimeRef = useRef(null);
    const lastRecordedSecondRef = useRef(0);
    const correctCharsRef = useRef(0);

    const { testTime } = useTestMode();
    const prevTestTimeRef = useRef(testTime);

    // State Declarations
    const [countDown, setCountDown] = useState(testTime);
    const [testStarted, setTestStarted] = useState(false);
    const [testEnded, setTestEnded] = useState(false);
    const [testId, setTestId] = useState(0);

    const [wordsArray, setWordsArray] = useState(() => randomWords(INITIAL_WORD_COUNT));
    const [typingState, setTypingState] = useState({
        wordIndex: 0,
        typedWords: [''],
    });
    const [graphData, setGraphData] = useState([]);

    const focusInput = useCallback(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    // Derive char and word stats purely from wordsArray + typingState so counts
    // never drift or get inflated by backspacing and retyping.
    const { correctChars, incorrectChars, correctWords, incorrectWords } = useMemo(() => {
        let cChars = 0;
        let iChars = 0;
        let cWords = 0;
        let iWords = 0;

        const lastTypedIdx = Math.min(typingState.typedWords.length - 1, wordsArray.length - 1);
        for (let w = 0; w <= lastTypedIdx; w++) {
            const target = wordsArray[w] || '';
            const typed = typingState.typedWords[w] || '';

            for (let c = 0; c < typed.length; c++) {
                if (typed[c] === target[c]) {
                    cChars += 1;
                } else {
                    iChars += 1;
                }
            }

            if (w < typingState.wordIndex) {
                if (target.length > 0 && typed === target) {
                    cWords += 1;
                } else {
                    iWords += 1;
                }
            }
        }

        return {
            correctChars: cChars,
            incorrectChars: iChars,
            correctWords: cWords,
            incorrectWords: iWords,
        };
    }, [wordsArray, typingState]);

    useEffect(() => {
        correctCharsRef.current = correctChars;
    }, [correctChars]);

    const resetTest = useCallback(() => {
        startTimeRef.current = null;
        lastRecordedSecondRef.current = 0;
        correctCharsRef.current = 0;
        setCountDown(testTime);
        setTypingState({
            wordIndex: 0,
            typedWords: [''],
        });
        setTestStarted(false);
        setTestEnded(false);
        setTestId((prev) => prev + 1);
        setWordsArray(randomWords(INITIAL_WORD_COUNT));
        setGraphData([]);
        if (wordsWrapperRef.current) {
            wordsWrapperRef.current.scrollTop = 0;
        }
        focusInput();
    }, [testTime, focusInput]);

    // Reset the full test whenever the user switches test duration mode.
    useEffect(() => {
        if (prevTestTimeRef.current === testTime) return;
        prevTestTimeRef.current = testTime;
        resetTest();
    }, [testTime, resetTest]);

    useEffect(() => {
        focusInput();
    }, [focusInput]);

    // Refill words before fast typists reach the end of the list.
    useEffect(() => {
        if (typingState.wordIndex + WORD_REFILL_THRESHOLD >= wordsArray.length) {
            setWordsArray((prev) => [...prev, ...randomWords(INITIAL_WORD_COUNT)]);
        }
    }, [typingState.wordIndex, wordsArray.length]);

    // Keep the active word visible inside the fixed-height words wrapper.
    useEffect(() => {
        const wrapper = wordsWrapperRef.current;
        if (!wrapper) return;

        if (typingState.wordIndex === 0) {
            wrapper.scrollTop = 0;
            return;
        }

        const activeWord = activeWordRef.current;
        if (!activeWord) return;

        const wrapperRect = wrapper.getBoundingClientRect();
        const wordRect = activeWord.getBoundingClientRect();
        const wordTop = wordRect.top - wrapperRect.top + wrapper.scrollTop;
        const wordBottom = wordTop + wordRect.height;

        if (wordBottom > wrapper.scrollTop + wrapper.clientHeight) {
            wrapper.scrollTop = Math.max(0, wordTop - wordRect.height);
        } else if (wordTop < wrapper.scrollTop) {
            wrapper.scrollTop = wordTop;
        }
    }, [typingState.wordIndex]);

    // Wall-clock timer: avoids cumulative setInterval drift and StrictMode double-updater side effects.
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
                const newPoints = [];
                for (let s = lastRecordedSecondRef.current + 1; s <= cappedElapsed; s++) {
                    newPoints.push([s, calculateWpm(correctCharsRef.current, s)]);
                }
                lastRecordedSecondRef.current = cappedElapsed;
                setGraphData((prev) => [...prev, ...newPoints]);
            }

            setCountDown(remaining);

            if (elapsedSeconds >= testTime) {
                clearInterval(interval);
                setTestStarted(false);
                setTestEnded(true);
            }
        }, 200);

        return () => clearInterval(interval);
    }, [testStarted, testEnded, testTime]);

    const handleKeyDown = (e) => {
        if (testEnded) return;

        // Ignore IME composition and modifier shortcuts (Ctrl/Cmd/Alt)
        if (
            e.nativeEvent.isComposing ||
            e.key === 'Process' ||
            e.ctrlKey ||
            e.metaKey ||
            e.altKey
        ) {
            return;
        }

        // Spacebar logic
        if (e.key === ' ') {
            e.preventDefault();
            if (!testStarted) return;

            setTypingState((prev) => {
                const nextWordIndex = prev.wordIndex + 1;
                if (nextWordIndex >= wordsArray.length) {
                    return prev;
                }
                const nextTypedWords = prev.typedWords.slice();
                if (nextTypedWords[nextWordIndex] === undefined) {
                    nextTypedWords[nextWordIndex] = '';
                }
                return {
                    wordIndex: nextWordIndex,
                    typedWords: nextTypedWords,
                };
            });
            return;
        }

        // Backspace logic
        if (e.key === 'Backspace') {
            if (!testStarted) return;

            setTypingState((prev) => {
                const currentTyped = prev.typedWords[prev.wordIndex] || '';
                if (currentTyped.length === 0) return prev;

                const nextTypedWords = prev.typedWords.slice();
                nextTypedWords[prev.wordIndex] = currentTyped.slice(0, -1);
                return {
                    wordIndex: prev.wordIndex,
                    typedWords: nextTypedWords,
                };
            });
            return;
        }

        // Ignore non-character keys (Shift, Control, Alt, Meta, CapsLock, Tab, Escape, Enter, Arrows, F-keys)
        if (e.key.length !== 1) {
            return;
        }

        if (!testStarted) {
            startTimeRef.current = Date.now();
            lastRecordedSecondRef.current = 0;
            setTestStarted(true);
        }

        const key = e.key;
        setTypingState((prev) => {
            const targetWord = wordsArray[prev.wordIndex] || '';
            const currentTyped = prev.typedWords[prev.wordIndex] || '';
            if (currentTyped.length >= targetWord.length) {
                return prev;
            }
            const nextTypedWords = prev.typedWords.slice();
            nextTypedWords[prev.wordIndex] = currentTyped + key;
            return {
                wordIndex: prev.wordIndex,
                typedWords: nextTypedWords,
            };
        });
    };

    const handleWrapperClick = () => {
        if (!testEnded) {
            focusInput();
        }
    };

    const totalChars = correctChars + incorrectChars;
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0;

    return (
        <div className="typing-box-wrapper" onClick={handleWrapperClick}>
            <UpperMenu countDown={countDown} />

            <input
                type="text"
                className="hidden-input"
                ref={inputRef}
                value=""
                onChange={() => {}}
                onKeyDown={handleKeyDown}
                onPaste={(e) => e.preventDefault()}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Typing input"
            />

            {testEnded ? (
                <Stats
                    wpm={calculateWpm(correctChars, testTime)}
                    accuracy={accuracy}
                    correctWords={correctWords}
                    incorrectWords={incorrectWords}
                    graphData={graphData}
                    resetTest={resetTest}
                />
            ) : (
                <div className="words-wrapper" ref={wordsWrapperRef}>
                    {wordsArray.map((word, index) => {
                        const isCurrentWord = index === typingState.wordIndex;
                        const typedWord = typingState.typedWords[index] || '';

                        return (
                            <span
                                className="word"
                                key={`${testId}-${index}`}
                                ref={isCurrentWord ? activeWordRef : null}
                            >
                                {word.split('').map((char, charIdx) => {
                                    let className = 'char';
                                    if (charIdx < typedWord.length) {
                                        className += typedWord[charIdx] === char ? ' correct' : ' incorrect';
                                    } else if (isCurrentWord && charIdx === typedWord.length) {
                                        className += ' current';
                                    }

                                    return (
                                        <span key={charIdx} className={className}>
                                            {char}
                                        </span>
                                    );
                                })}
                            </span>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default TypingBox;