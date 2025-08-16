import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDarkTheme, AppLightTheme } from '../theme/theme';
import { AppTheme } from '../types/theme';


type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  appTheme: AppTheme;
  setTheme: (theme: Theme) => void;
  isSystemTheme: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemTheme = useColorScheme(); // 'light' or 'dark'
  const [theme, setThemeState] = useState<Theme>('system');

  // Load saved theme from storage on initial load
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = (await AsyncStorage.getItem(
          'app-theme',
        )) as Theme | null;
        if (savedTheme) {
          setThemeState(savedTheme);
        }
      } catch (error) {
        console.error('Failed to load theme from storage.', error);
      }
    };
    loadTheme();
  }, []);

  const setTheme = async (newTheme: Theme) => {
    try {
      await AsyncStorage.setItem('app-theme', newTheme);
      setThemeState(newTheme);
    } catch (error) {
      console.error('Failed to save theme to storage.', error);
    }
  };

  const isSystemTheme = theme === 'system';
  const currentTheme = isSystemTheme ? systemTheme : theme;
  const appTheme = currentTheme === 'dark' ? AppDarkTheme : AppLightTheme;

  return (
    <ThemeContext.Provider value={{ theme, appTheme, setTheme, isSystemTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
};
