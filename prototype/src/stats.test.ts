import { describe, expect, it } from 'vitest';
import { seededRng } from './rng.js';
import {
  mode,
  probability,
  rainProbabilityPercent,
  spin,
  spinTally,
  totalCount,
  weatherCounts,
  weightedDraw,
} from './stats.js';

describe('weather stats selectors', () => {
  it('counts observations', () => {
    const c = weatherCounts(['SUNNY', 'RAINY', 'SUNNY', 'CLOUDY', 'SUNNY']);
    expect(c).toEqual({ SUNNY: 3, RAINY: 1, CLOUDY: 1 });
    expect(totalCount(c)).toBe(5);
  });

  it('N = 0: no mode, P(rain) is null, wheel cannot draw', () => {
    const c = weatherCounts([]);
    expect(totalCount(c)).toBe(0);
    expect(mode(c)).toEqual({ kind: 'none' });
    expect(rainProbabilityPercent(c)).toBeNull();
    expect(probability(c, 'SUNNY')).toBeNull();
    expect(weightedDraw(c, () => 0.5)).toBeNull();
    expect(spin(c, 'SUNNY', () => 0.5)).toBeNull();
  });

  it('single mode', () => {
    expect(mode(weatherCounts(['RAINY', 'RAINY', 'SUNNY']))).toEqual({ kind: 'single', value: 'RAINY' });
  });

  it('tie returns every tied value', () => {
    expect(mode(weatherCounts(['RAINY', 'SUNNY']))).toEqual({ kind: 'tie', values: ['SUNNY', 'RAINY'] });
    expect(mode(weatherCounts(['RAINY', 'SUNNY', 'CLOUDY']))).toEqual({
      kind: 'tie',
      values: ['SUNNY', 'RAINY', 'CLOUDY'],
    });
  });

  it('P(rain) as a rounded percentage', () => {
    expect(rainProbabilityPercent(weatherCounts(['RAINY', 'SUNNY', 'SUNNY']))).toBe(33);
    expect(rainProbabilityPercent(weatherCounts(['RAINY']))).toBe(100);
    expect(rainProbabilityPercent(weatherCounts(['SUNNY']))).toBe(0);
  });

  it('weighted draw maps rng ranges onto buckets', () => {
    const c = { SUNNY: 2, RAINY: 1, CLOUDY: 1 }; // [0,.5)->SUNNY [.5,.75)->RAINY [.75,1)->CLOUDY
    expect(weightedDraw(c, () => 0)).toBe('SUNNY');
    expect(weightedDraw(c, () => 0.49)).toBe('SUNNY');
    expect(weightedDraw(c, () => 0.5)).toBe('RAINY');
    expect(weightedDraw(c, () => 0.8)).toBe('CLOUDY');
    expect(weightedDraw(c, () => 0.999999)).toBe('CLOUDY');
  });

  it('never draws an empty bucket', () => {
    const c = { SUNNY: 0, RAINY: 3, CLOUDY: 0 };
    const rng = seededRng(1);
    for (let i = 0; i < 500; i++) expect(weightedDraw(c, rng)).toBe('RAINY');
  });

  it('seeded draws are reproducible', () => {
    const c = { SUNNY: 5, RAINY: 3, CLOUDY: 2 };
    const a = spinTally(c, 10, seededRng(42));
    const b = spinTally(c, 10, seededRng(42));
    expect(a).toEqual(b);
    expect(totalCount(a)).toBe(10);
  });

  it('spin compares the guess with the draw', () => {
    const c = { SUNNY: 1, RAINY: 1, CLOUDY: 0 };
    expect(spin(c, 'SUNNY', () => 0.1)).toEqual({ guess: 'SUNNY', drawn: 'SUNNY', matched: true });
    expect(spin(c, 'SUNNY', () => 0.9)).toEqual({ guess: 'SUNNY', drawn: 'RAINY', matched: false });
  });

  it('frequencies converge to the empirical distribution (law of large numbers)', () => {
    const c = { SUNNY: 5, RAINY: 3, CLOUDY: 2 };
    const t = spinTally(c, 20000, seededRng(7));
    expect(t.SUNNY / 20000).toBeCloseTo(0.5, 1);
    expect(t.RAINY / 20000).toBeCloseTo(0.3, 1);
    expect(t.CLOUDY / 20000).toBeCloseTo(0.2, 1);
  });
});
