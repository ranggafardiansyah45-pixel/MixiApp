import { spacing, radius, typography, elevation } from '../tokens';
import { darkColors } from '../tokens/colors';
import { AppTheme } from './types';

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: darkColors,
  spacing,
  radius,
  typography,
  elevation,
};

export type DarkTheme = AppTheme;
