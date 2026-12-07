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
  bubble: {
    mine: string;
    mineText: string;
    theirs: string;
    theirsText: string;
  };
  text: { primary: string; secondary: string; muted: string };
  status: { success: string; danger: string; warning: string };
};

export const colors: ColorPalette = {
  primary: '#9CC3F0',
  secondary: '#6FA3DC',
  iceBlue: '#D1E4F5',
  textOnPrimary: '#0B1220',
  background: '#101319',
  surface: '#171C24',
  surfaceElevated: '#1E2530',
  glass: 'rgba(255, 255, 255, 0.08)',
  border: '#292F39',
  divider: 'rgba(255, 255, 255, 0.06)',
  message: { outgoingTime: 'rgba(209, 228, 245, 0.70)' },
  bubble: {
    mine: '#25303F',
    mineText: '#E6EAF0',
    theirs: '#1D232D',
    theirsText: '#E6EAF0',
  },
  text: { primary: '#E6EAF0', secondary: '#A3ADBB', muted: '#6B7585' },
  status: { success: '#34C759', danger: '#FF453A', warning: '#FF9F0A' },
};

export const darkColors = colors;
export type AppColors = ColorPalette;
