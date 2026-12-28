import { createContext, useCallback, useContext, useMemo, useState } from 'react';

export const themeOptions = [
  { label: 'default', value: { bg: '#000', main: '#8c00ff', sub: '#646669', text: '#d1d0c5', error: '#ca4754' } },
  { label: 'white', value: { bg: '#ffffff', main: '#2b2b2b', sub: '#888888', text: '#111111', error: '#d9534f' } },
  { label: 'terminal', value: { bg: '#0d1117', main: '#00ff66', sub: '#006622', text: '#00ff41', error: '#ff3333' } },
];

const THEME_STORAGE_KEY = 'typing-master-theme';
const THEME_NAME_STORAGE_KEY = 'typing-master-theme-name';

const getRandomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

const isValidThemeObject = (obj) =>
  Boolean(
    obj &&
    typeof obj === 'object' &&
    typeof obj.bg === 'string' &&
    typeof obj.main === 'string' &&
    typeof obj.sub === 'string' &&
    typeof obj.text === 'string' &&
    typeof obj.error === 'string'
  );

const readStoredTheme = () => {
  try {
    const storedName = window.localStorage.getItem(THEME_NAME_STORAGE_KEY);
    if (storedName === 'random') {
      const parsed = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY) || 'null');
      if (isValidThemeObject(parsed)) {
        return { themeName: 'random', theme: parsed };
      }
    } else if (storedName) {
      const match = themeOptions.find((opt) => opt.label === storedName);
      if (match) {
        return { themeName: match.label, theme: match.value };
      }
    }
  } catch {
    // Ignore storage or JSON parsing errors and fall back to default
  }
  return { themeName: themeOptions[0].label, theme: themeOptions[0].value };
};

const persistTheme = (name, value) => {
  try {
    window.localStorage.setItem(THEME_NAME_STORAGE_KEY, name);
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage write errors
  }
};

const ThemeContext = createContext();

export const ThemeContextProvider = ({ children }) => {
  const [initial] = useState(readStoredTheme);
  const [theme, setTheme] = useState(initial.theme);
  const [themeName, setThemeName] = useState(initial.themeName);

  const setAppTheme = useCallback((selectedOption) => {
    if (selectedOption === 'random') {
      const randomTheme = {
        bg: getRandomColor(),
        main: getRandomColor(),
        sub: getRandomColor(),
        text: getRandomColor(),
        error: '#ca4754',
      };
      setTheme(randomTheme);
      setThemeName('random');
      persistTheme('random', randomTheme);
    } else {
      const foundOption = themeOptions.find((opt) => opt.label === selectedOption);
      if (foundOption) {
        setTheme(foundOption.value);
        setThemeName(foundOption.label);
        persistTheme(foundOption.label, foundOption.value);
      }
    }
  }, []);

  const contextValue = useMemo(
    () => ({ theme, themeName, setAppTheme }),
    [theme, themeName, setAppTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);