/**
 * Libre Sleep — Nocturne design tokens.
 * One source of truth for colour, type and rhythm.
 */
export const C = {
  ink: '#06080f',
  ink2: '#0a0e18',
  panel: '#0d1320',
  panel2: '#111929',
  panel3: '#151e30',
  line: 'rgba(238,233,221,0.075)',
  line2: 'rgba(238,233,221,0.14)',
  text: '#f1ede4',
  muted: '#8b93a7',
  faint: '#5c6579',
  champagne: '#e8d5ab',
  champagneSoft: 'rgba(232,213,171,0.12)',
  amber: '#f0b178',
  lilac: '#b3a9ff',
  mint: '#7fe0c3',
  rose: '#f0a49e',
  good: '#8fe0b8',
  fair: '#e8cf94',
  poor: '#ef9d97',
  danger: '#ef9d97',
} as const;

export const F = {
  serif: 'Fraunces_400Regular',
  serifLight: 'Fraunces_300Light',
  serifSemi: 'Fraunces_600SemiBold',
  serifItalic: 'Fraunces_400Regular_Italic',
  sans: 'Manrope_400Regular',
  sansMedium: 'Manrope_500Medium',
  sansSemi: 'Manrope_600SemiBold',
  sansBold: 'Manrope_700Bold',
  sansExtra: 'Manrope_800ExtraBold',
} as const;

export const R = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 24,
  xl: 30,
} as const;

export const S = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s7: 32,
} as const;
