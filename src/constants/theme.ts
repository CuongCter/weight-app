import { Platform } from 'react-native';

/** Bảng màu sáng / tối của app. */
export const Colors = {
  light: {
    text: '#11181C',
    textSecondary: '#60646C',
    background: '#F4F6F5',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E3F4EA',
    border: '#E0E3E1',
    primary: '#1F9D55',
    primaryText: '#FFFFFF',
    warning: '#C77700',
    danger: '#D93636',
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#A0A6AB',
    background: '#000000',
    backgroundElement: '#1A1C1E',
    backgroundSelected: '#173A26',
    border: '#2C2F31',
    primary: '#34C26F',
    primaryText: '#04140A',
    warning: '#F0A43A',
    danger: '#FF6B6B',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'system-ui, sans-serif',
    serif: 'Georgia, serif',
    rounded: 'ui-rounded, system-ui, sans-serif',
    mono: 'ui-monospace, monospace',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 10,
  medium: 14,
  large: 20,
} as const;
