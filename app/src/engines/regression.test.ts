import { describe, expect, it } from 'vitest';
import { cToF, DESIGN_LINE, displayTemperature, fitLine, fToC, predict, predictCups } from './regression.js';
import { REGRESSION_MAX_F, REGRESSION_MIN_F } from './schemas.js';

describe('least-squares regression', () => {
  it('recovers y = 2.4x − 135 from points on the line', () => {
    const pts = [60, 70, 75, 80, 90, 100].map((x) => ({ x, y: 2.4 * x - 135 }));
    const fit = fitLine(pts)!;
    expect(fit.slope).toBeCloseTo(2.4, 10);
    expect(fit.intercept).toBeCloseTo(-135, 8);
    expect(fit.r2).toBeCloseTo(1, 10);
  });

  it('88°F predicts 76 cups', () => {
    expect(predictCups(DESIGN_LINE, 88)).toBe(76);
    expect(predict(DESIGN_LINE, 88)).toBeCloseTo(76.2, 10);
  });

  it('returns null with fewer than two points', () => {
    expect(fitLine([])).toBeNull();
    expect(fitLine([{ x: 70, y: 30 }])).toBeNull();
  });

  it('returns null with zero x-variance', () => {
    expect(fitLine([{ x: 80, y: 10 }, { x: 80, y: 50 }, { x: 80, y: 30 }])).toBeNull();
  });

  it('handles noisy data and zero y-variance', () => {
    const fit = fitLine([{ x: 60, y: 10 }, { x: 80, y: 10 }])!;
    expect(fit.slope).toBe(0);
    expect(fit.r2).toBeNull();
    const noisy = fitLine([{ x: 60, y: 12 }, { x: 70, y: 30 }, { x: 80, y: 55 }, { x: 90, y: 75 }])!;
    expect(noisy.slope).toBeGreaterThan(2);
    expect(noisy.r2!).toBeGreaterThan(0.95);
  });

  it('clamps predictions to ≥ 0 (55°F would be −3 cups)', () => {
    expect(DESIGN_LINE.slope * 55 + DESIGN_LINE.intercept).toBeCloseTo(-3, 10);
    expect(predict(DESIGN_LINE, 55)).toBe(0);
    expect(predictCups(DESIGN_LINE, REGRESSION_MIN_F)).toBe(9);
    expect(predictCups(DESIGN_LINE, REGRESSION_MAX_F)).toBe(105);
  });

  it('°F/°C helpers round-trip and format', () => {
    expect(fToC(212)).toBeCloseTo(100);
    expect(cToF(0)).toBe(32);
    expect(cToF(fToC(88))).toBeCloseTo(88, 10);
    expect(displayTemperature(88, 'F')).toBe('88°F');
    expect(displayTemperature(88, 'C')).toBe('31°C');
    expect(displayTemperature(REGRESSION_MIN_F, 'C')).toBe('16°C');
    expect(displayTemperature(REGRESSION_MAX_F, 'C')).toBe('38°C');
  });
});
