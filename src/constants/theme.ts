export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark

export const Colors = {
  light: {
    background: '#FFFFFF', surface: '#FAFAF9', surfaceSecondary: '#F4F6F5',
    border: '#E2E7E4', borderStrong: '#6B7280', textPrimary: '#0B0D0C', textSecondary: '#5C6661',
    accent: '#C6F24E', onAccent: '#0B0D0C', accentText: '#5A7011',
    success: '#15803D', warning: '#B45309', danger: '#DC2626',
  },
  dark: {
    background: '#0B0D0C', surface: '#141816', surfaceSecondary: '#1C221F',
    border: '#2A322E', borderStrong: '#6B7280', textPrimary: '#F2F5F3', textSecondary: '#9AA5A0',
    accent: '#C6F24E', onAccent: '#0B0D0C', accentText: '#C6F24E',
    success: '#4ADE80', warning: '#FBBF24', danger: '#F87171',
  },
} as const

export const Palette = {
  photoShade: 'rgba(11,13,12,0.47)',
  photoStrongShade: 'rgba(11,13,12,0.63)',
  photoBorder: 'rgba(242,245,243,0.28)',
} as const

export const Fonts = {
  display: 'BebasNeue_400Regular',
  regular: 'SplineSans_400Regular',
  medium: 'SplineSans_500Medium',
  strong: 'SplineSans_600SemiBold',
} as const

export const Spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48, 16: 64 } as const
export const Radius = { chip: 10, card: 18, panel: 24, full: 999 } as const
