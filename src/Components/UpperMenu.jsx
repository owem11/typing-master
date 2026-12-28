import React from "react";
import { useTestMode } from "../Context/TestModeContext";

const TIME_MODES = [15, 30, 60, 120];

const UpperMenu = ({ countDown }) => {
    const { setTestTime } = useTestMode();

    const updateTime = (mode) => {
        if (mode > 0) {
            setTestTime(mode);
        }
    };

    return (
        <div className="upper-menu">
            <div className="countdown">{countDown}</div>
            <div className="modes">
                {TIME_MODES.map((mode) => (
                    <div
                        key={mode}
                        className="time-mode"
                        onClick={() => updateTime(mode)}
                    >
                        {mode}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UpperMenu;