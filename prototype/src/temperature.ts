/**
 * LLM temperature lab (FR-304, corrected by A6): p = softmax(logits / τ), τ ∈ [0.1, 1.5].
 */
import type { Rng } from './rng.js';

export const TAU_MIN = 0.1;
export const TAU_MAX = 1.5;

/** The 5-stop "Silliness" dial (UI never shows the raw number below age 7). */
export const SILLINESS_STOPS = [0.1, 0.3, 0.6, 1.0, 1.5] as const;

export function clampTau(tau: number): number {
  if (!Number.isFinite(tau)) return TAU_MIN;
  return Math.min(TAU_MAX, Math.max(TAU_MIN, tau));
}

/** Numerically stable softmax of logits/τ (τ is clamped; τ = 0 can never reach the division). */
export function softmax(logits: readonly number[], tau: number): number[] {
  if (logits.length === 0) return [];
  const t = clampTau(tau);
  const scaled = logits.map((l) => l / t);
  const max = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/** Shannon entropy in bits — a single "flatness" number for tests / grown-up view. */
export function entropyBits(probs: readonly number[]): number {
  return -probs.reduce((h, p) => (p > 0 ? h + p * Math.log2(p) : h), 0);
}

/** Sample an index from a probability vector. */
export function sampleIndex(probs: readonly number[], rng: Rng): number {
  let r = rng();
  for (let i = 0; i < probs.length; i++) {
    r -= probs[i]!;
    if (r < 0) return i;
  }
  return probs.length - 1;
}

export interface Candidate {
  word: string;
  logit: number;
}

/** Bar-chart data: candidates with probabilities, sorted high → low. */
export function nextWordDistribution(cands: readonly Candidate[], tau: number) {
  const p = softmax(
    cands.map((c) => c.logit),
    tau,
  );
  return cands.map((c, i) => ({ word: c.word, probability: p[i]! })).sort((a, b) => b.probability - a.probability);
}

/**
 * Smallest top-1 vs top-2 logit gap needed for the top word to exceed `target` at τ.
 * (Two-word lower bound: p1 ≥ 1/(1 + (k−1)e^(−gap/τ)) with k candidates.)
 */
export function requiredLogitGap(target: number, tau: number, k: number): number {
  return clampTau(tau) * Math.log(((k - 1) * target) / (1 - target));
}
