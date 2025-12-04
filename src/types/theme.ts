import { Theme } from '@react-navigation/native';

export interface AppTheme extends Theme {
  colors: Theme['colors'] & {
    subtleText: string;
    googleButton: string;
    error: string;
  };
}
