import React from 'react';
import Graph from './Graph';

const Stats = ({
    wpm,
    rawWpm,
    accuracy,
    consistency,
    charStats,
    correctWords,
    incorrectWords,
    graphData,
    resetTest
}) => {
    const chars = charStats || { correct: 0, incorrect: 0, extra: 0, missed: 0 };

    return (
        <div className="stats-wrapper">
            <div className="stats-box">
                <div className="left-stats">
                    <div className="stat-block">
                        <div className="title">WPM</div>
                        <div className="subtitle">{wpm}</div>
                    </div>

                    <div className="stat-block">
                        <div className="title">Raw</div>
                        <div className="subtitle">{rawWpm}</div>
                    </div>

                    <div className="stat-block">
                        <div className="title">Accuracy</div>
                        <div className="subtitle">{accuracy}%</div>
                    </div>

                    <div className="stat-block">
                        <div className="title">Consistency</div>
                        <div className="subtitle">{consistency}%</div>
                    </div>

                    <div className="stat-block">
                        <div className="title">Characters</div>
                        <div className="subtitle stats-chars">
                            {chars.correct}/{chars.incorrect}/{chars.extra}/{chars.missed}
                        </div>
                    </div>

                    <div className="stat-block">
                        <div className="title">Words (Correct / Incorrect)</div>
                        <div className="subtitle stats-chars">
                            {correctWords} / {incorrectWords}
                        </div>
                    </div>
                </div>

                <div className="right-stats">
                    <Graph graphData={graphData} />
                </div>
            </div>

            <div className="restart-btn-wrapper">
                <button type="button" className="restart-btn" onClick={resetTest}>
                    Restart
                </button>
            </div>
        </div>
    );
};

export default Stats;