export type ColorScheme = 'light' | 'dark';

export const palette = {
  light: {
    bg: '#f6f7fb',
    surface: '#ffffff',
    surface2: '#eef1f7',
    text: '#172033',
    muted: '#667085',
    line: '#d9deea',
    primary: '#3155c6',
    primaryText: '#ffffff',
    primarySoft: '#e8edff',
    accent: '#18a999',
    danger: '#b42318',
    tabBar: '#ffffff',
  },
  dark: {
    bg: '#101420',
    surface: '#171d2d',
    surface2: '#20283b',
    text: '#edf1ff',
    muted: '#a8b0c3',
    line: '#30394f',
    primary: '#a9bcff',
    primaryText: '#101420',
    primarySoft: '#26365f',
    accent: '#6ee7d6',
    danger: '#ff8f87',
    tabBar: '#171d2d',
  },
} as const;

export type Theme = (typeof palette)[ColorScheme];
