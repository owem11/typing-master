import { createContext, useContext, useMemo, useState } from "react";

const VALID_TEST_TIMES = [15, 30, 60, 120];
const DEFAULT_TEST_TIME = 15;
const STORAGE_KEY = "typing-master-test-time";

const readStoredTestTime = () => {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = Number(raw);
        if (VALID_TEST_TIMES.includes(parsed)) {
            return parsed;
        }
    } catch {
        // Ignore storage access errors (private browsing / restricted storage)
    }
    return DEFAULT_TEST_TIME;
};

const TestModeContext = createContext();

export const TestModeContextProvider = ({ children }) => {
    const [testTime, setTestTimeState] = useState(readStoredTestTime);

    const setTestTime = (nextTime) => {
        const parsed = Number(nextTime);
        if (!VALID_TEST_TIMES.includes(parsed)) return;
        setTestTimeState(parsed);
        try {
            window.localStorage.setItem(STORAGE_KEY, String(parsed));
        } catch {
            // Ignore storage write errors
        }
    };

    const values = useMemo(
        () => ({
            testTime,
            setTestTime,
            validTestTimes: VALID_TEST_TIMES,
        }),
        [testTime]
    );

    return (
        <TestModeContext.Provider value={values}>
            {children}
        </TestModeContext.Provider>
    );
};

export const useTestMode = () => useContext(TestModeContext);