import { useTheme as useNavTheme } from '@react-navigation/native';
import { AppTheme } from '../types/theme';

// This custom hook provides properly typed theme access
export const useTheme = () => {
  const theme = useNavTheme() as AppTheme;
  return theme;
};
