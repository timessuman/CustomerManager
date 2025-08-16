import { DarkTheme, DefaultTheme } from '@react-navigation/native';
import { AppTheme } from '../types/theme';


export const lightColors: AppTheme['colors'] = {
  ...DefaultTheme.colors,
  primary: '#0275d8',
  background: '#f0f0f0',
  card: '#ffffff',
  text: '#000000',
  border: '#cccccc',
  notification: '#ff3b30',
  subtleText: '#6c757d',
  googleButton: '#4285F4',
  error: '#ff3b30',
};

export const darkColors: AppTheme['colors'] = {
  ...DarkTheme.colors,
  primary: '#58a6ff',
  background: '#0d1117',
  card: '#161b22',
  text: '#c9d1d9',
  border: '#30363d',
  notification: '#ff6b61',
  subtleText: '#8b949e',
  googleButton: '#4285F4',
  error: '#f85149',
};

export const fonts: AppTheme['fonts'] = {
  ...DefaultTheme.fonts,
  regular: {
    fontFamily: '',
    fontWeight: 'normal',
  },
  medium: {
    fontFamily: '',
    fontWeight: '500',
  },
  bold: {
    fontFamily: '',
    fontWeight: '700',
  },
  heavy: {
    fontFamily: '',
    fontWeight: '900',
  },
};

export const AppLightTheme: AppTheme = {
  dark: false,
  colors: lightColors,
  fonts,
};

export const AppDarkTheme: AppTheme = {
  dark: true,
  colors: darkColors,
  fonts,
};
