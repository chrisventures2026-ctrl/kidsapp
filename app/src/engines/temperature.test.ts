import { describe, expect, it } from 'vitest';
import { seededRng } from './rng.js';
import {
  clampTau,
  entropyBits,
  nextWordDistribution,
  requiredLogitGap,
  sampleIndex,
  SILLINESS_STOPS,
  softmax,
} from './temperature.js';

// "Pip ate a big ___": apple, sandwich, cloud, rocket, sock
const LOGITS = [3.0, 2.0, 1.5, 0.5, 0.1];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('temperature softmax', () => {
  it('probabilities sum to 1 at every dial stop', () => {
    for (const tau of SILLINESS_STOPS) expect(sum(softmax(LOGITS, tau))).toBeCloseTo(1, 12);
  });

  it('τ = 0.1 makes the top word > 0.99', () => {
    const p = softmax(LOGITS, 0.1);
    expect(p[0]!).toBeGreaterThan(0.99);
  });

  it('τ = 1.0 is flatter than τ = 0.1, and τ = 1.5 flatter still', () => {
    const p01 = softmax(LOGITS, 0.1);
    const p10 = softmax(LOGITS, 1.0);
    const p15 = softmax(LOGITS, 1.5);
    expect(p10[0]!).toBeLessThan(0.7);
    expect(entropyBits(p10)).toBeGreaterThan(entropyBits(p01));
    expect(entropyBits(p15)).toBeGreaterThan(entropyBits(p10));
    // every alternative word gains weight
    for (let i = 1; i < LOGITS.length; i++) expect(p10[i]!).toBeGreaterThan(p01[i]!);
  });

  it('entropy rises monotonically along the dial', () => {
    const hs = SILLINESS_STOPS.map((t) => entropyBits(softmax(LOGITS, t)));
    for (let i = 1; i < hs.length; i++) expect(hs[i]!).toBeGreaterThan(hs[i - 1]!);
  });

  it('τ is clamped to [0.1, 1.5]; τ = 0 and negatives never divide by zero', () => {
    expect(clampTau(0)).toBe(0.1);
    expect(clampTau(-3)).toBe(0.1);
    expect(clampTau(99)).toBe(1.5);
    expect(clampTau(Number.NaN)).toBe(0.1);
    expect(softmax(LOGITS, 0)).toEqual(softmax(LOGITS, 0.1));
    expect(softmax(LOGITS, 0).every(Number.isFinite)).toBe(true);
  });

  it('is numerically stable for large logits', () => {
    const p = softmax([1000, 999, 998], 0.1);
    expect(p.every(Number.isFinite)).toBe(true);
    expect(sum(p)).toBeCloseTo(1, 12);
  });

  it('"top ≈ 99% at τ=0.1" only holds when the authored top-2 gap is big enough', () => {
    // 5 candidates: gap must be ≥ 0.1·ln(4·99) ≈ 0.60
    const gap = requiredLogitGap(0.99, 0.1, 5);
    expect(gap).toBeCloseTo(0.598, 2);
    const tooClose = softmax([3.0, 2.8, 1, 0.5, 0.1], 0.1);
    expect(tooClose[0]!).toBeLessThan(0.9);
  });

  it('sorted bar-chart data and seeded sampling', () => {
    const d = nextWordDistribution(
      [
        { word: 'sock', logit: 0.1 },
        { word: 'apple', logit: 3 },
      ],
      1,
    );
    expect(d[0]!.word).toBe('apple');
    const p = softmax(LOGITS, 0.1);
    const rng = seededRng(3);
    let top = 0;
    for (let i = 0; i < 1000; i++) if (sampleIndex(p, rng) === 0) top++;
    expect(top).toBeGreaterThan(985);
  });
});
