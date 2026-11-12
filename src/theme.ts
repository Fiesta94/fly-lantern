export type ThemeName = 'night' | 'light';

export type Theme = {
  name: ThemeName;
  // game world
  sky: [string, string, string]; // top, middle, bottom
  star: string;
  starAlpha: number;
  silhouette: string; // pagoda, gate, hills
  cloud: string;
  outline: string | null; // dark outline for the firefly on bright backgrounds
  // interface
  title: string; // big gold headings and the score
  text: string;
  sub: string;
  accent: string;
  accentDeep: string;
  onAccent: string;
  surface: string; // quiet buttons and cards
  border: string;
  overlay: string;
  statusBar: 'light' | 'dark';
};

export const THEMES: Record<ThemeName, Theme> = {
  night: {
    name: 'night',
    sky: ['#170f40', '#40206f', '#82409a'],
    star: '#ffe9b0',
    starAlpha: 0.85,
    silhouette: '#1d1040',
    cloud: '#8f4fae',
    outline: null,
    title: '#ffe7a3',
    text: '#fff3d8',
    sub: '#cfb8ff',
    accent: '#ffc65c',
    accentDeep: '#ff8f3a',
    onAccent: '#3a1c5e',
    surface: 'rgba(150,110,220,0.30)',
    border: 'rgba(255,236,205,0.55)',
    overlay: 'rgba(23,15,64,0.86)',
    statusBar: 'light',
  },
  light: {
    name: 'light',
    sky: ['#fff4dc', '#ffd9a8', '#ffb98a'],
    star: '#d98a2b',
    starAlpha: 0.55,
    silhouette: '#7a4a6e',
    cloud: '#ffe9d0',
    outline: '#6a4210',
    title: '#c85a00',
    text: '#3a1c5e',
    sub: '#7a5aa8',
    accent: '#ee8312',
    accentDeep: '#cf5d00',
    onAccent: '#ffffff',
    surface: 'rgba(90,50,140,0.10)',
    border: 'rgba(90,50,140,0.35)',
    overlay: 'rgba(255,240,215,0.9)',
    statusBar: 'dark',
  },
};

export const FONT = { regular: 'Fredoka_500Medium', bold: 'Fredoka_700Bold' } as const;
