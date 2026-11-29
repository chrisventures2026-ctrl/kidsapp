/**
 * "Is it an apple?" classification & bias lab (FR-305, corrected by A7).
 *
 * Model: categorical naive Bayes over 4 features (colour, round, fruit-like, stem),
 * Laplace smoothing α = 1, equal class priors (so the apple/not-apple count imbalance
 * in the training set does not masquerade as "bias"; only the *content* of the
 * training data does). Confidence = P(apple | features) in %.
 */
import { ItemColorSchema, type ClassificationItem } from './schemas.js';

export type Label = 'Apple' | 'Not Apple' | 'Uncertain';

export const APPLE_THRESHOLD = 70; // ≥ 70% → "Apple"
export const NOT_APPLE_THRESHOLD = 30; // ≤ 30% → "Not Apple"; in between → "Uncertain"

const COLORS = ItemColorSchema.options;
const BOOL_FEATURES = ['isRound', 'isFruitLike', 'hasStem'] as const;
type BoolFeature = (typeof BOOL_FEATURES)[number];

type ItemSpec = Omit<ClassificationItem, 'imageUrl'>;
const item = (s: ItemSpec): ClassificationItem => ({ ...s, imageUrl: `/img/classify/${s.id.replace(/-\d+$/, '')}.svg` });

export const RED_APPLE = item({ id: 'red-apple', name: 'Red apple', color: 'RED', isRound: true, isFruitLike: true, hasStem: true, isApple: true });
export const GREEN_APPLE = item({ id: 'green-apple', name: 'Green apple', color: 'GREEN', isRound: true, isFruitLike: true, hasStem: true, isApple: true });
export const RED_BALL = item({ id: 'red-ball', name: 'Red ball', color: 'RED', isRound: true, isFruitLike: false, hasStem: false, isApple: false });
export const TOMATO = item({ id: 'tomato', name: 'Tomato', color: 'RED', isRound: true, isFruitLike: true, hasStem: true, isApple: false });
export const PENGUIN = item({ id: 'penguin', name: 'Penguin', color: 'BLACK_WHITE', isRound: false, isFruitLike: false, hasStem: false, isApple: false });

/** A7 test items. */
export const TEST_ITEMS = [RED_APPLE, GREEN_APPLE, RED_BALL, TOMATO, PENGUIN] as const;

/**
 * Fixed "not an apple" training examples. None of them is a test item. They deliberately
 * include round / fruit-like / stemmed things so that colour carries real weight —
 * otherwise shape features dominate and the bias effect is too small to see.
 */
export const NEGATIVE_TRAINING: readonly ClassificationItem[] = [
  item({ id: 'banana', name: 'Banana', color: 'YELLOW', isRound: false, isFruitLike: true, hasStem: true, isApple: false }),
  item({ id: 'orange', name: 'Orange', color: 'ORANGE', isRound: true, isFruitLike: true, hasStem: true, isApple: false }),
  item({ id: 'lemon', name: 'Lemon', color: 'YELLOW', isRound: true, isFruitLike: true, hasStem: false, isApple: false }),
  item({ id: 'leaf', name: 'Leaf', color: 'GREEN', isRound: false, isFruitLike: false, hasStem: true, isApple: false }),
  item({ id: 'frog', name: 'Frog', color: 'GREEN', isRound: false, isFruitLike: false, hasStem: false, isApple: false }),
  item({ id: 'soccer-ball', name: 'Soccer ball', color: 'BLACK_WHITE', isRound: true, isFruitLike: false, hasStem: false, isApple: false }),
];

const copies = (base: ClassificationItem, n: number) =>
  Array.from({ length: n }, (_, i) => ({ ...base, id: `${base.id}-${i + 1}` }));

export function buildTrainingSet(opts: { includeGreenApples: boolean; redApples?: number; greenApples?: number }) {
  const red = opts.redApples ?? 9;
  const green = opts.includeGreenApples ? (opts.greenApples ?? 4) : 0;
  return [...copies(RED_APPLE, red), ...copies(GREEN_APPLE, green), ...NEGATIVE_TRAINING];
}

interface ClassStats {
  n: number;
  color: Record<string, number>;
  bools: Record<BoolFeature, number>;
}

export interface NaiveBayesModel {
  apple: ClassStats;
  notApple: ClassStats;
  alpha: number;
}

function emptyStats(): ClassStats {
  return {
    n: 0,
    color: Object.fromEntries(COLORS.map((c) => [c, 0])),
    bools: { isRound: 0, isFruitLike: 0, hasStem: 0 },
  };
}

export function train(items: readonly ClassificationItem[], alpha = 1): NaiveBayesModel {
  const apple = emptyStats();
  const notApple = emptyStats();
  for (const it of items) {
    const s = it.isApple ? apple : notApple;
    s.n += 1;
    s.color[it.color] = (s.color[it.color] ?? 0) + 1;
    for (const f of BOOL_FEATURES) if (it[f]) s.bools[f] += 1;
  }
  return { apple, notApple, alpha };
}

function logLikelihood(s: ClassStats, x: ClassificationItem, alpha: number): number {
  let ll = Math.log(((s.color[x.color] ?? 0) + alpha) / (s.n + alpha * COLORS.length));
  for (const f of BOOL_FEATURES) {
    const yes = s.bools[f];
    const count = x[f] ? yes : s.n - yes;
    ll += Math.log((count + alpha) / (s.n + 2 * alpha));
  }
  return ll;
}

/** P(apple | x) as a percentage 0–100 (equal priors). */
export function confidence(model: NaiveBayesModel, x: ClassificationItem): number {
  const la = logLikelihood(model.apple, x, model.alpha);
  const ln = logLikelihood(model.notApple, x, model.alpha);
  const p = 1 / (1 + Math.exp(ln - la));
  return p * 100;
}

export function label(confidencePercent: number): Label {
  if (confidencePercent >= APPLE_THRESHOLD) return 'Apple';
  if (confidencePercent <= NOT_APPLE_THRESHOLD) return 'Not Apple';
  return 'Uncertain';
}

/** Selector for the lab UI: derived from (toggle, selected item) — nothing stored (B7). */
export function classify(includeGreenApples: boolean, x: ClassificationItem) {
  const c = confidence(train(buildTrainingSet({ includeGreenApples })), x);
  return { confidencePercent: Math.round(c), label: label(c) };
}
