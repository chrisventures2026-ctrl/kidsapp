/**
 * Statistics & Probability lab selectors (FR-201..FR-205, corrected by B7/B8).
 * Nothing here is stored: every value is derived from the observation array.
 */
import type { Rng } from './rng.js';
import { WeatherObservationSchema, type WeatherObservation } from './schemas.js';

export const WEATHER_TYPES: readonly WeatherObservation[] = WeatherObservationSchema.options;

export type WeatherCounts = Record<WeatherObservation, number>;

export function weatherCounts(observations: readonly WeatherObservation[]): WeatherCounts {
  const counts: WeatherCounts = { SUNNY: 0, RAINY: 0, CLOUDY: 0 };
  for (const o of observations) counts[o] += 1;
  return counts;
}

export function totalCount(counts: WeatherCounts): number {
  return WEATHER_TYPES.reduce((n, w) => n + counts[w], 0);
}

export type ModeResult =
  | { kind: 'none' } // N = 0: show "—"
  | { kind: 'single'; value: WeatherObservation }
  | { kind: 'tie'; values: WeatherObservation[] }; // show all tied

export function mode(counts: WeatherCounts): ModeResult {
  const max = Math.max(...WEATHER_TYPES.map((w) => counts[w]));
  if (max === 0) return { kind: 'none' };
  const top = WEATHER_TYPES.filter((w) => counts[w] === max);
  if (top.length === 1) return { kind: 'single', value: top[0]! };
  return { kind: 'tie', values: top };
}

/** P(type) as a fraction in [0,1]; null when N = 0 (UI shows "—"). */
export function probability(counts: WeatherCounts, type: WeatherObservation): number | null {
  const n = totalCount(counts);
  return n === 0 ? null : counts[type] / n;
}

/** FR-203 P(Rain) as a whole percentage, or null when N = 0. */
export function rainProbabilityPercent(counts: WeatherCounts): number | null {
  const p = probability(counts, 'RAINY');
  return p === null ? null : Math.round(p * 100);
}

/**
 * Weighted draw from the empirical distribution (B8). Returns null when N = 0
 * (the wheel cannot spin without data). `rng` must return [0,1).
 */
export function weightedDraw(counts: WeatherCounts, rng: Rng): WeatherObservation | null {
  const n = totalCount(counts);
  if (n === 0) return null;
  let r = rng() * n;
  for (const w of WEATHER_TYPES) {
    if (r < counts[w]) return w;
    r -= counts[w];
  }
  // Floating-point fallthrough guard: return the last non-empty bucket.
  return [...WEATHER_TYPES].reverse().find((w) => counts[w] > 0) ?? null;
}

export interface SpinResult {
  guess: WeatherObservation;
  drawn: WeatherObservation;
  matched: boolean;
}

/** B8 flow: child picks a guess card first, then the wheel draws, then we compare. */
export function spin(counts: WeatherCounts, guess: WeatherObservation, rng: Rng): SpinResult | null {
  const drawn = weightedDraw(counts, rng);
  if (drawn === null) return null;
  return { guess, drawn, matched: drawn === guess };
}

/** Tally of N spins (ages 7–8 law-of-large-numbers view). */
export function spinTally(counts: WeatherCounts, spins: number, rng: Rng): WeatherCounts {
  const tally: WeatherCounts = { SUNNY: 0, RAINY: 0, CLOUDY: 0 };
  for (let i = 0; i < spins; i++) {
    const d = weightedDraw(counts, rng);
    if (d) tally[d] += 1;
  }
  return tally;
}
