export const typography = {
  size: {
    caption: 11,
    small: 12,
    body: 14,
    medium: 16,
    subtitle: 18,
    title: 22,
    headline: 28,
    display: 34,
  },

  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export type AppTypography = typeof typography;
