import { clamp } from './date';
import type { Night, Stages } from './types';

/** Deterministic pseudo-random generator so a night always draws the same hypnogram. */
const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const estimateQuality = (durMin: number) => clamp(Math.round(46 + (durMin / 480) * 48), 55, 95);

export const stagesFor = (quality: number, seed = 0): Stages => {
  const rnd = mulberry32(seed * 97 + quality * 13 + 7);
  const deep = clamp(Math.round(13 + rnd() * 9), 10, 26);
  const rem = clamp(Math.round(17 + rnd() * 8), 14, 27);
  const awake = clamp(Math.round(4 + rnd() * 5), 3, 11);
  return { deep, rem, awake, light: 100 - deep - rem - awake };
};

export type Segment = 'awake' | 'light' | 'rem' | 'deep';

export const nightSegments = (night: Night, count = 40): Segment[] => {
  const seed =
    String(night.id)
      .split('')
      .reduce((a, c) => a + c.charCodeAt(0), 0) + night.durMin;
  const rand = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const r = rand();
    if (i < 2 || i > count - 3) return 'awake';
    if (r < 0.14) return 'awake';
    if (r < 0.5) return 'light';
    if (r < 0.78) return 'rem';
    return 'deep';
  });
};

export const qualityBand = (quality: number): 'good' | 'fair' | 'poor' =>
  quality >= 82 ? 'good' : quality >= 70 ? 'fair' : 'poor';

export const verdict = (quality: number) =>
  quality >= 82 ? 'Bien' : quality >= 70 ? 'Regular' : 'Floja';

export const segmentColor: Record<Segment, string> = {
  awake: '#f0b178',
  light: '#b3a9ff',
  rem: '#7fe0c3',
  deep: '#6f7fe0',
};
