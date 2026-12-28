import React from "react";
import { useTestMode } from "../Context/TestModeContext";

const TIME_MODES = [15, 30, 60, 120];

const UpperMenu = ({ countDown }) => {
    const { testTime, setTestTime } = useTestMode();

    const updateTime = (mode) => {
        if (mode > 0) {
            setTestTime(mode);
        }
    };

    return (
        <div className="upper-menu">
            <div className="countdown">{countDown}</div>
            <div className="modes" role="group" aria-label="Test duration">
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
        </div>
    );
};

export default UpperMenu;