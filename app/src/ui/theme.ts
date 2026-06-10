export const theme = {
  color: {
    background: '#FFF9F1',
    surface: '#FFFFFF',
    surfaceMuted: '#F8EFE3',
    text: '#251B14',
    textMuted: '#7A6757',
    primary: '#8B4D2E',
    primaryPressed: '#6F3B22',
    danger: '#B3261E',
    border: '#E5D5C3',
  },
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 24,
    6: 32,
  },
  radii: {
    sm: 8,
    md: 14,
    lg: 22,
  },
  type: {
    caption: 13,
    body: 16,
    title: 22,
    hero: 32,
  },
} as const

export type Theme = typeof theme
