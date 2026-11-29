/**
 * Lemonade-stand regression lab (FR-306, corrected by A5/B7).
 * Model is always fit in °F (canonical storage); °C is a display conversion only.
 */
export interface Point {
  x: number;
  y: number;
}

export interface LinearFit {
  slope: number;
  intercept: number;
  /** Coefficient of determination; null when y has zero variance. */
  r2: number | null;
}

/** Ordinary least squares. Returns null (no line drawn) if n < 2 or all x are equal. */
export function fitLine(points: readonly Point[]): LinearFit | null {
  const n = points.length;
  if (n < 2) return null;
  let sx = 0;
  let sy = 0;
  for (const p of points) {
    sx += p.x;
    sy += p.y;
  }
  const mx = sx / n;
  const my = sy / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of points) {
    const dx = p.x - mx;
    const dy = p.y - my;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  // Relative epsilon: guards against x values that differ only by float noise.
  if (sxx <= 1e-12 * Math.max(1, mx * mx) * n) return null;
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  let r2: number | null = null;
  if (syy > 0) {
    let ssr = 0;
    for (const p of points) {
      const e = p.y - (slope * p.x + intercept);
      ssr += e * e;
    }
    r2 = 1 - ssr / syy;
  }
  return { slope, intercept, r2 };
}

/** Raw line value, clamped to ≥ 0 (you cannot sell negative cups). */
export function predict(fit: LinearFit, x: number): number {
  return Math.max(0, fit.slope * x + fit.intercept);
}

/** Whole cups shown to the child. */
export function predictCups(fit: LinearFit, x: number): number {
  return Math.round(predict(fit, x));
}

export const fToC = (f: number): number => ((f - 32) * 5) / 9;
export const cToF = (c: number): number => (c * 9) / 5 + 32;

/** Display helper: whole degrees in the chosen unit. */
export function displayTemperature(fahrenheit: number, unit: 'F' | 'C'): string {
  return unit === 'F' ? `${Math.round(fahrenheit)}°F` : `${Math.round(fToC(fahrenheit))}°C`;
}

/** The Design doc's reference line y = 2.4x − 135 (x in °F). */
export const DESIGN_LINE: LinearFit = { slope: 2.4, intercept: -135, r2: 1 };
