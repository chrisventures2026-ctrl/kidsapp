import { describe, expect, it } from 'vitest';
import {
  buildTrainingSet,
  classify,
  confidence,
  GREEN_APPLE,
  label,
  NEGATIVE_TRAINING,
  PENGUIN,
  RED_APPLE,
  RED_BALL,
  TEST_ITEMS,
  TOMATO,
  train,
} from './classifier.js';
import { ClassificationItemSchema } from './schemas.js';

const withGreen = train(buildTrainingSet({ includeGreenApples: true }));
const redOnly = train(buildTrainingSet({ includeGreenApples: false }));

describe('"Is it an apple?" classifier', () => {
  it('all items validate against the schema', () => {
    for (const it of [...TEST_ITEMS, ...NEGATIVE_TRAINING]) expect(() => ClassificationItemSchema.parse(it)).not.toThrow();
  });

  it('test items never appear in the training negatives', () => {
    const ids = new Set(NEGATIVE_TRAINING.map((n) => n.id));
    for (const t of TEST_ITEMS) expect(ids.has(t.id)).toBe(false);
  });

  it('BIAS: green-apple confidence drops when green apples are excluded from training', () => {
    const before = confidence(withGreen, GREEN_APPLE);
    const after = confidence(redOnly, GREEN_APPLE);
    expect(after).toBeLessThan(before - 20);
    expect(label(before)).toBe('Apple');
    expect(label(after)).not.toBe('Apple');
  });

  it('the drop is specific to the excluded group: red apples are unaffected', () => {
    expect(label(confidence(withGreen, RED_APPLE))).toBe('Apple');
    expect(label(confidence(redOnly, RED_APPLE))).toBe('Apple');
    expect(Math.abs(confidence(withGreen, RED_APPLE) - confidence(redOnly, RED_APPLE))).toBeLessThan(10);
  });

  it('more green examples → more confidence (monotone in data)', () => {
    const conf = [0, 1, 2, 4, 8].map((g) =>
      confidence(train(buildTrainingSet({ includeGreenApples: g > 0, greenApples: g })), GREEN_APPLE),
    );
    for (let i = 1; i < conf.length; i++) expect(conf[i]!).toBeGreaterThan(conf[i - 1]!);
  });

  it('penguin is a clear negative', () => {
    expect(label(confidence(withGreen, PENGUIN))).toBe('Not Apple');
    expect(confidence(redOnly, PENGUIN)).toBeLessThan(5);
  });

  it('tomato is the edge case: it looks like an apple on every feature', () => {
    // It shares colour, roundness, fruit-likeness and a stem with red apples, so
    // the model is (wrongly) confident — the lesson is that features can't tell them apart.
    expect(label(confidence(redOnly, TOMATO))).toBe('Apple');
  });

  it('red ball shares the colour feature but is less apple-like than the tomato', () => {
    const ball = confidence(redOnly, RED_BALL);
    expect(ball).toBeLessThan(confidence(redOnly, TOMATO));
    expect(ball).toBeGreaterThan(confidence(redOnly, PENGUIN));
    expect(label(ball)).not.toBe('Apple');
  });

  it('classify() selector returns a rounded % and label', () => {
    const r = classify(false, GREEN_APPLE);
    expect(Number.isInteger(r.confidencePercent)).toBe(true);
    expect(r.confidencePercent).toBeGreaterThanOrEqual(0);
    expect(r.confidencePercent).toBeLessThanOrEqual(100);
  });
});
