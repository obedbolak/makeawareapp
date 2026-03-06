import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useColorScheme, Appearance } from 'react-native';
import { storage, STORAGE_KEYS } from '@/utils/storage';
import { lightColors, darkColors } from '@/constants/Colors';
import type { Theme, ThemeMode, ThemeColors } from '@/types/theme';

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  isDark: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  // Determine dark mode
  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  // Pick color set
  const colors = isDark ? darkColors : lightColors;

  // Build theme object
  const theme: Theme = { mode: themeMode, colors, isDark };

  // Load saved theme on mount
  useEffect(() => {
    (async () => {
      try {
        const saved = await storage.get<ThemeMode>(STORAGE_KEYS.THEME_MODE);
        if (saved && ['light', 'dark', 'system'].includes(saved)) {
          setThemeModeState(saved);
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    if (themeMode !== 'system') return;
    const subscription = Appearance.addChangeListener(() => {
      // React will re-render because useColorScheme updates
    });
    return () => subscription.remove();
  }, [themeMode]);

  // Set and persist theme mode
  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await storage.set(STORAGE_KEYS.THEME_MODE, mode);
  }, []);

  // Toggle between light and dark
  const toggleTheme = useCallback(async () => {
    await setThemeMode(isDark ? 'light' : 'dark');
  }, [isDark, setThemeMode]);

  // Don't render until theme is loaded from storage
  if (!isLoaded) return null;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colors,
        isDark,
        themeMode,
        setThemeMode,
        toggleTheme,
      }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook - use this in every component that needs theme
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
