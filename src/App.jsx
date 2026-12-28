import { useCallback, useEffect, useState } from 'react';
import { ThemeProvider } from 'styled-components';
import TypingBox from './Components/TypingBox';
import UpperMenu from './Components/UpperMenu';
import Footer from './Components/Footer';
import { GlobalStyles } from './Styles/global';
import { useTheme } from './Context/ThemeContext';

function App() {
  const { theme } = useTheme();
  const [isTestRunning, setIsTestRunning] = useState(false);
  const [isMouseActive, setIsMouseActive] = useState(false);

  // Sync browser theme-color meta tag with the active theme
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && theme?.bg) {
      meta.setAttribute('content', theme.bg);
    }
  }, [theme]);

  // Restore dimmed chrome when the pointer moves during an active test
  useEffect(() => {
    if (!isTestRunning) {
      setIsMouseActive(false);
      return;
    }

    let idleTimer = null;
    const handleMouseMove = () => {
      setIsMouseActive(true);
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setIsMouseActive(false), 1800);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (idleTimer) window.clearTimeout(idleTimer);
    };
  }, [isTestRunning]);

  const handleSessionChange = useCallback((running) => {
    setIsTestRunning(running);
  }, []);

  const isQuiet = isTestRunning && !isMouseActive;

  return (
    <ThemeProvider theme={theme}>
      <div className="App">
        <GlobalStyles />
        <UpperMenu isQuiet={isQuiet} />
        <main className="main-stage">
          <TypingBox onSessionChange={handleSessionChange} />
        </main>
        <Footer isQuiet={isQuiet} />
      </div>
    </ThemeProvider>
  );
}

export default App;
