import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { unlockAudio } from '../utils/soundEngine';

const SOUND_STORAGE_KEY = 'typing-master-sound-enabled';
const SMOOTH_CARET_STORAGE_KEY = 'typing-master-smooth-caret';

const readBoolean = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // Ignore storage access errors
  }
  return fallback;
};

const writeBoolean = (key, value) => {
  try {
    window.localStorage.setItem(key, String(Boolean(value)));
  } catch {
    // Ignore storage write errors
  }
};

const PreferencesContext = createContext();

export const PreferencesContextProvider = ({ children }) => {
  const [soundEnabled, setSoundEnabled] = useState(() => readBoolean(SOUND_STORAGE_KEY, false));
  const [smoothCaret, setSmoothCaret] = useState(() => readBoolean(SMOOTH_CARET_STORAGE_KEY, true));

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        unlockAudio();
      }
      writeBoolean(SOUND_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const toggleSmoothCaret = useCallback(() => {
    setSmoothCaret((prev) => {
      const next = !prev;
      writeBoolean(SMOOTH_CARET_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      soundEnabled,
      smoothCaret,
      toggleSound,
      toggleSmoothCaret,
    }),
    [soundEnabled, smoothCaret, toggleSound, toggleSmoothCaret]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => useContext(PreferencesContext);
