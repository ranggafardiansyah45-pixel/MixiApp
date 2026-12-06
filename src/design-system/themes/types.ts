import { spacing, radius, typography, elevation } from '../tokens';
import { ColorPalette } from '../tokens/colors';

export type ThemeMode = 'system' | 'light' | 'dark';

export type AppTheme = {
  mode: 'light' | 'dark';
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  elevation: typeof elevation;
};
