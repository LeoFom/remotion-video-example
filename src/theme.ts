import {Easing} from 'remotion';

export const theme = {
  colors: {
    bg: '#070A08',
    surface: '#111812',
    surface2: '#1A241B',
    ink: '#F7FAF5',
    muted: '#ADB9AC',
    hero: '#79FF18',
    danger: '#FF7068',
  },
  fonts: {
    display: 'Bahnschrift, Arial Narrow, sans-serif',
    body: 'Arial, sans-serif',
  },
  spring: {
    smooth: {damping: 24, stiffness: 125, mass: 0.9},
    fast: {damping: 19, stiffness: 210, mass: 0.75},
  },
  ease: {
    out: Easing.bezier(0.2, 0.78, 0.22, 1),
    in: Easing.bezier(0.7, 0, 1, 0.55),
    inOut: Easing.bezier(0.48, 0, 0.22, 1),
  },
} as const;

export const toFrames = (fps: number, seconds: number) => Math.round(fps * seconds);
export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
