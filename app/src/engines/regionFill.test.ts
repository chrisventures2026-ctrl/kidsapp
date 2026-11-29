import { describe, expect, it } from 'vitest';
import {
  boundaryMaskFromRgba,
  buildLabelMap,
  dilate,
  fillRegion,
  FillHistory,
  regionAt,
  rgba32,
  type LabelMap,
} from './regionFill.js';

// ---------------------------------------------------------------------------
// Synthetic anti-aliased line art helpers (1px strokes, coverage = 1 − |distance|)
// ---------------------------------------------------------------------------
function whitePage(w: number, h: number): Uint8ClampedArray {
  return new Uint8ClampedArray(w * h * 4).fill(255);
}
function ink(rgba: Uint8ClampedArray, w: number, x: number, y: number, coverage: number) {
  if (coverage <= 0) return;
  const j = (y * w + x) * 4;
  const v = Math.round(255 * (1 - Math.min(1, coverage)));
  rgba[j] = Math.min(rgba[j]!, v);
  rgba[j + 1] = Math.min(rgba[j + 1]!, v);
  rgba[j + 2] = Math.min(rgba[j + 2]!, v);
}
function vLine(rgba: Uint8ClampedArray, w: number, h: number, lx: number, y0 = 0, y1 = h - 1) {
  for (let y = y0; y <= y1; y++)
    for (let x = Math.floor(lx) - 1; x <= Math.floor(lx) + 1; x++) if (x >= 0 && x < w) ink(rgba, w, x, y, 1 - Math.abs(x + 0.5 - lx));
}
function hLine(rgba: Uint8ClampedArray, w: number, h: number, ly: number) {
  for (let x = 0; x < w; x++)
    for (let y = Math.floor(ly) - 1; y <= Math.floor(ly) + 1; y++) if (y >= 0 && y < h) ink(rgba, w, x, y, 1 - Math.abs(y + 0.5 - ly));
}
function circle(rgba: Uint8ClampedArray, w: number, h: number, cx: number, cy: number, r: number) {
  for (let y = Math.max(0, Math.floor(cy - r - 2)); y <= Math.min(h - 1, Math.ceil(cy + r + 2)); y++)
    for (let x = Math.max(0, Math.floor(cx - r - 2)); x <= Math.min(w - 1, Math.ceil(cx + r + 2)); x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - r;
      ink(rgba, w, x, y, 1 - Math.abs(d));
    }
}
function labelImage(rgba: Uint8ClampedArray, w: number, h: number): LabelMap {
  return buildLabelMap(boundaryMaskFromRgba(rgba, w, h), w, h);
}

const WHITE = rgba32(255, 255, 255);
const PURPLE = rgba32(139, 92, 246);
const AMBER = rgba32(245, 158, 11);

describe('region-label map', () => {
  it('two regions separated by a 1px anti-aliased line do not bleed', () => {
    const w = 200;
    const h = 100;
    const rgba = whitePage(w, h);
    vLine(rgba, w, h, 100.3); // straddles columns 99 (20% ink) and 100 (80% ink)
    const map = labelImage(rgba, w, h);
    expect(map.regionCount).toBe(2);
    const left = regionAt(map, 10, 50);
    const right = regionAt(map, 190, 50);
    expect(left).not.toBe(right);

    const px = new Uint32Array(w * h).fill(WHITE);
    fillRegion(map, px, left, PURPLE);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (x <= 98) expect(px[y * w + x]).toBe(PURPLE);
        if (x >= 101) expect(px[y * w + x]).toBe(WHITE);
      }
    }
  });

  it('anti-aliased circle: inside and outside are separate, and fill tucks under the stroke', () => {
    const w = 120;
    const h = 120;
    const rgba = whitePage(w, h);
    circle(rgba, w, h, 60.2, 59.7, 35.4);
    const map = labelImage(rgba, w, h);
    expect(map.regionCount).toBe(2);
    const inside = regionAt(map, 60, 60);
    const outside = regionAt(map, 2, 2);
    const px = new Uint32Array(w * h).fill(WHITE);
    const n = fillRegion(map, px, inside, AMBER);
    // Expected disc area ≈ π r² (+ half of the stroke grown back) — sanity bounds.
    expect(n).toBeGreaterThan(Math.PI * 33 * 33);
    expect(n).toBeLessThan(Math.PI * 37 * 37);
    expect(px[2 * w + 2]).toBe(WHITE);
    expect(px[0]).toBe(WHITE);
    expect(outside).not.toBe(inside);
    // Every pixel is assigned after growing labels under the 1px line.
    expect(map.labels.every((l) => l !== 0)).toBe(true);
  });

  it('1px dilation closes a 1px gap in the line that would otherwise leak', () => {
    const w = 60;
    const h = 40;
    const rgba = whitePage(w, h);
    vLine(rgba, w, h, 30.5, 0, 19);
    vLine(rgba, w, h, 30.5, 21, h - 1); // 1px hole at y = 20
    const mask = boundaryMaskFromRgba(rgba, w, h);
    expect(buildLabelMap(mask, w, h, { dilate: 0 }).regionCount).toBe(1); // leaks
    expect(buildLabelMap(mask, w, h, { dilate: 1 }).regionCount).toBe(2); // sealed
  });

  it('a faint 15%-ink edge pixel is ignored, a solid core pixel is ink', () => {
    const rgba = new Uint8ClampedArray([217, 217, 217, 255, 0, 0, 0, 255, 0, 0, 0, 0]);
    expect([...boundaryMaskFromRgba(rgba, 3, 1)]).toEqual([0, 1, 0]); // transparent black is not ink
  });

  it('dilate grows a single pixel into a 3×3 square', () => {
    const m = new Uint8Array(25);
    m[12] = 1;
    expect(dilate(m, 5, 5, 1).reduce((a, b) => a + b, 0)).toBe(9);
  });

  it('regionAt is safe outside the image; fillRegion ignores bad ids', () => {
    const map = buildLabelMap(new Uint8Array(16), 4, 4);
    expect(map.regionCount).toBe(1);
    expect(regionAt(map, -1, 0)).toBe(0);
    expect(regionAt(map, 4, 0)).toBe(0);
    const px = new Uint32Array(16);
    expect(fillRegion(map, px, 0, PURPLE)).toBe(0);
    expect(fillRegion(map, px, 2, PURPLE)).toBe(0);
    expect(fillRegion(map, px, 1, PURPLE)).toBe(16);
  });

  it('labels many enclosed cells', () => {
    const w = 64;
    const h = 64;
    const rgba = whitePage(w, h);
    for (let k = 1; k < 4; k++) {
      vLine(rgba, w, h, k * 16 + 0.5);
      hLine(rgba, w, h, k * 16 + 0.5);
    }
    expect(labelImage(rgba, w, h).regionCount).toBe(16);
  });
});

describe('command undo stack', () => {
  it('paint / undo / redo restore exact pixels', () => {
    const w = 200;
    const h = 100;
    const rgba = whitePage(w, h);
    vLine(rgba, w, h, 100.5);
    const map = labelImage(rgba, w, h);
    const px = new Uint32Array(w * h).fill(WHITE);
    const hist = new FillHistory(map, px, WHITE);
    const left = regionAt(map, 5, 5);
    const right = regionAt(map, 195, 5);
    const original = px.slice();

    expect(hist.paint(left, PURPLE)).toBe(true);
    const afterOne = px.slice();
    expect(hist.paint(left, PURPLE)).toBe(false); // no-op not recorded
    hist.paint(left, AMBER);
    hist.paint(right, PURPLE);
    expect(hist.colorOf(left)).toBe(AMBER);

    hist.undo();
    hist.undo();
    expect(px).toEqual(afterOne);
    hist.undo();
    expect(px).toEqual(original);
    expect(hist.canUndo).toBe(false);
    expect(hist.undo()).toBeNull();

    hist.redo();
    expect(px).toEqual(afterOne);
    hist.paint(right, AMBER); // new action clears redo
    expect(hist.canRedo).toBe(false);
    expect(hist.snapshot()[right]).toBe(AMBER);
  });

  it('respects the depth limit', () => {
    const map = buildLabelMap(new Uint8Array(4), 2, 2);
    const hist = new FillHistory(map, new Uint32Array(4), WHITE, 3);
    for (let i = 0; i < 10; i++) hist.paint(1, rgba32(i, 0, 0));
    let undos = 0;
    while (hist.undo()) undos++;
    expect(undos).toBe(3);
  });
});

describe('benchmark (Node budget for CI; on-device A16 trace is manual QA, see B11)', () => {
  it('labels a 2048×1536 synthetic page and fills regions within budget', () => {
    const w = 2048;
    const h = 1536;
    const rgba = whitePage(w, h);
    for (let x = 64; x < w; x += 64) vLine(rgba, w, h, x + 0.3);
    for (let y = 64; y < h; y += 64) hLine(rgba, w, h, y + 0.7);
    let circles = 0;
    for (let cy = 32; cy < h; cy += 128)
      for (let cx = 32; cx < w; cx += 128) {
        circle(rgba, w, h, cx + 0.25, cy + 0.4, 20.3);
        circles++;
      }

    const t0 = performance.now();
    const mask = boundaryMaskFromRgba(rgba, w, h);
    const t1 = performance.now();
    const map = buildLabelMap(mask, w, h);
    const t2 = performance.now();
    expect(map.regionCount).toBe(32 * 24 + circles);

    const px = new Uint32Array(w * h).fill(WHITE);
    const cell = regionAt(map, 10, 10);
    let painted = 0;
    const timeFill = (m: LabelMap, id: number) => {
      const runs: number[] = [];
      for (let i = 0; i < 15; i++) {
        const s = performance.now();
        painted = fillRegion(m, px, id, i % 2 ? PURPLE : AMBER);
        runs.push(performance.now() - s);
      }
      runs.sort((a, b) => a - b);
      return { median: runs[7]!, max: runs[14]! };
    };
    const cellFill = timeFill(map, cell);
    const cellPx = painted;

    // Worst case: a blank page is one 3.1-megapixel region.
    const t3 = performance.now();
    const blank = buildLabelMap(new Uint8Array(w * h), w, h);
    const blankLabelMs = performance.now() - t3;
    const blankFill = timeFill(blank, 1);
    expect(painted).toBe(w * h);

    const maskMs = t1 - t0;
    const labelMs = t2 - t1;
    console.log(
      `[bench] 2048x1536: mask ${maskMs.toFixed(1)}ms, dilate+label+grow ${labelMs.toFixed(1)}ms ` +
        `(total ${(maskMs + labelMs).toFixed(1)}ms, ${map.regionCount} regions); ` +
        `fill cell (${cellPx}px) median ${cellFill.median.toFixed(3)}ms (max ${cellFill.max.toFixed(3)}ms); ` +
        `blank page label ${blankLabelMs.toFixed(1)}ms; ` +
        `fill full-page region (${w * h}px) median ${blankFill.median.toFixed(2)}ms (max ${blankFill.max.toFixed(2)}ms)`,
    );
    expect(cellPx).toBeGreaterThan(2500); // 64×64 cell minus its inner circle
    expect(blank.regionCount).toBe(1);
    expect(maskMs + labelMs).toBeLessThan(1500);
    expect(cellFill.median).toBeLessThan(30);
    expect(blankFill.median).toBeLessThan(30);
  });
});
