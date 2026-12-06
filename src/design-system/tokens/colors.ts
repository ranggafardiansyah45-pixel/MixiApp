export type ColorPalette = {
  primary: string;
  secondary: string;
  iceBlue: string;
  textOnPrimary: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  glass: string;
  border: string;
  divider: string;
  message: { outgoingTime: string };
  text: { primary: string; secondary: string; muted: string };
  status: { success: string; danger: string; warning: string };
};

export const colors: ColorPalette = {
  primary: '#0A84FF',
  secondary: '#64B5FF',
  iceBlue: '#A9D8FF',
  textOnPrimary: '#FFFFFF',

  background: '#0B0E14',
  surface: '#14181F',
  surfaceElevated: '#1C222D',

  glass: 'rgba(255, 255, 255, 0.10)',
  border: 'rgba(255, 255, 255, 0.12)',
  divider: 'rgba(255,255,255,0.07)',
  message: {
    outgoingTime: 'rgba(255,255,255,0.72)',
  },

  text: {
    primary: '#E5E7EB',
    secondary: '#A1AAB8',
    muted: '#6B7280',
  },

  status: {
    success: '#34C759',
    danger: '#FF453A',
    warning: '#FF9F0A',
  },
};

export const darkColors = colors;
export type AppColors = ColorPalette;
