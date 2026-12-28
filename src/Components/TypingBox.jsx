import React, { useEffect, useRef } from 'react';
import UpperMenu from './UpperMenu';
import Stats from './Stats';
import { useTestMode } from '../Context/TestModeContext';
import { useTypingEngine } from '../hooks/useTypingEngine';

const TypingBox = () => {
    const wordsWrapperRef = useRef(null);
    const activeWordRef = useRef(null);
    const { testTime } = useTestMode();

    const {
        inputRef,
        countDown,
        testEnded,
        testId,
        isFocused,
        wordsArray,
        wordIndex,
        typedWords,
        isCaretAfterWord,
        graphData,
        wpm,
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
    } = useTypingEngine(testTime);

    // Keep the active word visible inside the fixed-height words wrapper.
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
        const wordBottom = wordTop + wordRect.height;

        if (wordBottom > wrapper.scrollTop + wrapper.clientHeight) {
            wrapper.scrollTop = Math.max(0, wordTop - wordRect.height);
        } else if (wordTop < wrapper.scrollTop) {
            wrapper.scrollTop = wordTop;
        }
    }, [wordIndex]);

    const handleWrapperClick = () => {
        if (!testEnded) {
            focusInput();
        }
    };

    return (
        <div
            className="typing-box-wrapper"
            data-focused={isFocused}
            onClick={handleWrapperClick}
        >
            <UpperMenu countDown={countDown} />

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
                />
            ) : (
                <div className="words-wrapper" ref={wordsWrapperRef}>
                    {wordsArray.map((word, index) => {
                        const isCurrentWord = index === wordIndex;
                        const typedWord = typedWords[index] || '';
                        const extraChars = typedWord.slice(word.length);

                        return (
                            <span
                                className="word"
                                key={`${testId}-${index}`}
                                ref={isCurrentWord ? activeWordRef : null}
                            >
                                {word.split('').map((char, charIdx) => {
                                    const isLastTarget = charIdx === word.length - 1;
                                    let className = 'char';

                                    if (charIdx < typedWord.length) {
                                        className += typedWord[charIdx] === char ? ' correct' : ' incorrect';
                                    } else if (isCurrentWord && charIdx === typedWord.length) {
                                        className += ' current';
                                    }

                                    if (isCurrentWord && isCaretAfterWord && extraChars.length === 0 && isLastTarget) {
                                        className += ' current-after';
                                    }

                                    return (
                                        <span key={charIdx} className={className}>
                                            {char}
                                        </span>
                                    );
                                })}
                                {extraChars.split('').map((char, extraIdx) => {
                                    const isLastExtra = extraIdx === extraChars.length - 1;
                                    const className =
                                        isCurrentWord && isCaretAfterWord && isLastExtra
                                            ? 'char extra current-after'
                                            : 'char extra';

                                    return (
                                        <span key={`extra-${extraIdx}`} className={className}>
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