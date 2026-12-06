import { spacing, radius, typography, elevation } from '../tokens';
import { ColorPalette } from '../tokens/colors';

export type ThemeName = 'light' | 'dark' | 'pink';
export type ThemeMode = 'system' | ThemeName;

export type AppTheme = {
  mode: ThemeName;
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  elevation: typeof elevation;
};
