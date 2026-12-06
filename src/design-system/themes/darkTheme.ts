import {
  colors,
  spacing,
  radius,
  typography,
  elevation,
} from '../tokens';

export const darkTheme = {
  mode: 'dark' as const,
  colors,
  spacing,
  radius,
  typography,
  elevation,
} as const;

export type DarkTheme = typeof darkTheme;
