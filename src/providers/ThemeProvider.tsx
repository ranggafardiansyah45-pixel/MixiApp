import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import {
  AppTheme,
  ThemeMode,
  darkTheme,
  lightTheme,
} from '../design-system/themes';

type ThemeContextValue = {
  theme: AppTheme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

type ThemeProviderProps = {
  children: React.ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  const value = useMemo<ThemeContextValue>(() => {
    const resolved =
      mode === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : mode;
    return {
      theme: resolved === 'light' ? lightTheme : darkTheme,
      mode,
      setMode,
    };
  }, [mode, systemScheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

export function useTheme() {
  return useThemeContext().theme;
}

export function useThemeMode() {
  const { mode, setMode } = useThemeContext();
  return { mode, setMode };
}
