export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  accent: string;

  background: string;
  surface: string;
  surfaceVariant: string;

  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  success: string;
  warning: string;
  error: string;
  info: string;

  border: string;
  divider: string;

  card: string;
  cardShadow: string;
  inputBackground: string;
  inputBorder: string;
  tabBar: string;
  tabBarBorder: string;

  artActive: string;
  artDefaulter: string;
  artLost: string;
  artTransferred: string;
}

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
}
