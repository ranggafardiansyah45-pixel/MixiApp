export const elevation = {
  low: 2,
  medium: 4,
  high: 8,
} as const;

export type AppElevation = typeof elevation;
