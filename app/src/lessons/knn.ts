/**
 * Tiny k-nearest-neighbour model for trainModel (Builders 2-class, Labs 3–4 classes) and chart maths.
 * Pure and deterministic.
 */
export interface Example {
  classId: string;
  features: readonly number[];
}

export interface KnnGuess {
  classId: string;
  /** Share of the k nearest examples that voted for classId, 0–100. */
  confidence: number;
  votes: Record<string, number>;
}

const dist2 = (a: readonly number[], b: readonly number[]) => {
  let s = 0;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    s += d * d;
  }
  return s;
};

/** k-NN with Euclidean distance. Vote ties go to the class with the closest member. null if no examples. */
export function knnClassify(train: readonly Example[], x: readonly number[], k = 3): KnnGuess | null {
  if (train.length === 0) return null;
  const sorted = train.map((e, i) => ({ e, d: dist2(e.features, x), i })).sort((a, b) => a.d - b.d || a.i - b.i);
  const near = sorted.slice(0, Math.min(k, sorted.length));
  const votes: Record<string, number> = {};
  const closest: Record<string, number> = {};
  for (const { e, d } of near) {
    votes[e.classId] = (votes[e.classId] ?? 0) + 1;
    if (closest[e.classId] === undefined) closest[e.classId] = d;
  }
  const best = Object.keys(votes).sort((a, b) => votes[b]! - votes[a]! || closest[a]! - closest[b]!)[0]!;
  return { classId: best, confidence: Math.round((votes[best]! / near.length) * 100), votes };
}

/** rows = actual class, cols = predicted class, in `classIds` order. */
export function confusionMatrix(classIds: readonly string[], pairs: readonly { actual: string; predicted: string }[]): number[][] {
  const m = classIds.map(() => classIds.map(() => 0));
  for (const p of pairs) {
    const r = classIds.indexOf(p.actual);
    const c = classIds.indexOf(p.predicted);
    if (r >= 0 && c >= 0) m[r]![c]! += 1;
  }
  return m;
}

/** Whole-number accuracy %, or null for no tests. */
export function accuracyPercent(pairs: readonly { actual: string; predicted: string }[]): number | null {
  if (pairs.length === 0) return null;
  return Math.round((pairs.filter((p) => p.actual === p.predicted).length / pairs.length) * 100);
}

/** "One basket has many more examples": the biggest basket is at least twice the smallest (and 2+ more). */
export function isUnbalanced(counts: readonly number[]): boolean {
  if (counts.length < 2) return false;
  const max = Math.max(...counts);
  const min = Math.min(...counts);
  return max - min >= 2 && max >= 2 * min;
}

// ───────────────────────── chart maths ─────────────────────────

export function mean(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Round to at most one decimal for display. */
export const round1 = (n: number) => Math.round(n * 10) / 10;

/** True when an outlier pulls the mean away from the median (more than 15% of the range). */
export function meanIsPulled(values: readonly number[]): boolean {
  const a = mean(values);
  const b = median(values);
  if (a === null || b === null) return false;
  const range = Math.max(...values) - Math.min(...values);
  return range > 0 && Math.abs(a - b) > 0.15 * range;
}
