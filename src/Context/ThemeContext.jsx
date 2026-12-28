import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { themeOptions, generateRandomTheme } from '../utils/themeOptions';

export { themeOptions };

const THEME_STORAGE_KEY = 'typing-master-theme';
const THEME_NAME_STORAGE_KEY = 'typing-master-theme-id';

const isValidThemeObject = (obj) =>
  Boolean(
    obj &&
      typeof obj === 'object' &&
      typeof obj.bg === 'string' &&
      typeof obj.main === 'string' &&
      typeof obj.sub === 'string' &&
      typeof obj.text === 'string' &&
      typeof obj.error === 'string' &&
      typeof obj.surface === 'string'
  );

const readStoredTheme = () => {
  try {
    const storedId = window.localStorage.getItem(THEME_NAME_STORAGE_KEY);
    if (storedId === 'random') {
      const parsed = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY) || 'null');
      if (isValidThemeObject(parsed)) {
        return { themeId: 'random', themeName: 'Random', theme: parsed };
      }
    } else if (storedId) {
      const match = themeOptions.find((opt) => opt.id === storedId || opt.label === storedId);
      if (match) {
        return { themeId: match.id, themeName: match.label, theme: match.value };
      }
    }
  } catch {
    // Ignore storage or JSON parsing errors and fall back to Obsidian
  }
  return {
    themeId: themeOptions[0].id,
    themeName: themeOptions[0].label,
    theme: themeOptions[0].value,
  };
};

const persistTheme = (id, value) => {
  try {
    window.localStorage.setItem(THEME_NAME_STORAGE_KEY, id);
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage write errors
  }
};

const ThemeContext = createContext();

export const ThemeContextProvider = ({ children }) => {
  const [initial] = useState(readStoredTheme);
  const [theme, setTheme] = useState(initial.theme);
  const [themeId, setThemeId] = useState(initial.themeId);
  const [themeName, setThemeName] = useState(initial.themeName);

  const setAppTheme = useCallback((selectedOption) => {
    if (selectedOption === 'random') {
      const randomTheme = generateRandomTheme();
      setTheme(randomTheme);
      setThemeId('random');
      setThemeName('Random');
      persistTheme('random', randomTheme);
      return;
    }

    const foundOption = themeOptions.find(
      (opt) => opt.id === selectedOption || opt.label === selectedOption
    );
    if (foundOption) {
      setTheme(foundOption.value);
      setThemeId(foundOption.id);
      setThemeName(foundOption.label);
      persistTheme(foundOption.id, foundOption.value);
    }
  }, []);

  const contextValue = useMemo(
    () => ({ theme, themeId, themeName, setAppTheme }),
    [theme, themeId, themeName, setAppTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
