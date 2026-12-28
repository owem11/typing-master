import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { TestModeContextProvider } from './Context/TestModeContext';
import { ThemeContextProvider } from './Context/ThemeContext';
import { PreferencesContextProvider } from './Context/PreferencesContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeContextProvider>
      <TestModeContextProvider>
        <PreferencesContextProvider>
          <App />
        </PreferencesContextProvider>
      </TestModeContextProvider>
    </ThemeContextProvider>
  </React.StrictMode>
);
