/**
 * Region-label colouring engine (FR-101/102, corrected by B1/B11).
 *
 * At load the line art is rasterised once (in the app: draw the SVG to an offscreen
 * canvas and getImageData) and turned into a boundary mask. The mask is dilated by 1px
 * (closes anti-aliasing gaps up to 2px), then every 4-connected non-boundary component
 * gets a Uint16 label using an iterative scanline span fill (no recursion). Finally the
 * labels are grown back under the line pixels so fills tuck beneath the SVG strokes
 * (no white halo). A tap is an O(1) label lookup; a fill paints that label's pixels
 * inside its bounding box. Undo is a stack of (regionId, prevColor, nextColor) commands.
 */

export interface LabelMap {
  width: number;
  height: number;
  /** 0 = unassigned (only if growIntoLines could not reach it), 1..regionCount = regions. */
  labels: Uint16Array;
  regionCount: number;
  /** Per-region bounding boxes, index = label: [minX, minY, maxX, maxY] at 4*label. */
  bbox: Uint16Array;
  /** Per-region pixel count, index = label. */
  area: Uint32Array;
}

export interface LabelOptions {
  /** Dilation radius in px applied to the boundary mask (square kernel). Default 1. */
  dilate?: number;
  /** Passes that grow region labels back into boundary pixels. Default dilate + 1. */
  growIntoLines?: number;
}

export const MAX_REGIONS = 65535;

/** RGBA line art → boundary mask (1 = ink). A pixel is ink if its ink coverage ≥ `minInk` (0..1). */
export function boundaryMaskFromRgba(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number, minInk = 0.25): Uint8Array {
  const n = width * height;
  if (rgba.length !== n * 4) throw new Error('rgba length does not match width*height*4');
  const mask = new Uint8Array(n);
  const limit = minInk * 255 * 255;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    // ink = alpha * darkness; luminance via integer Rec.601 weights
    const lum = (rgba[j]! * 77 + rgba[j + 1]! * 150 + rgba[j + 2]! * 29) >> 8;
    if (rgba[j + 3]! * (255 - lum) >= limit) mask[i] = 1;
  }
  return mask;
}

/** Square-kernel binary dilation (separable: horizontal then vertical). */
export function dilate(mask: Uint8Array, width: number, height: number, radius = 1): Uint8Array {
  if (radius <= 0) return mask.slice();
  const tmp = new Uint8Array(mask.length);
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      if (!mask[row + x]) continue;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width - 1, x + radius);
      for (let k = x0; k <= x1; k++) tmp[row + k] = 1;
    }
  }
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      if (!tmp[row + x]) continue;
      const y0 = Math.max(0, y - radius);
      const y1 = Math.min(height - 1, y + radius);
      for (let k = y0; k <= y1; k++) out[k * width + x] = 1;
    }
  }
  return out;
}

/** Build the region-label map from a boundary mask. */
export function buildLabelMap(boundary: Uint8Array, width: number, height: number, opts: LabelOptions = {}): LabelMap {
  const n = width * height;
  if (boundary.length !== n) throw new Error('mask length does not match width*height');
  if (width > 65535 || height > 65535) throw new Error('image too large for Uint16 bbox');
  const radius = opts.dilate ?? 1;
  const blocked = dilate(boundary, width, height, radius);
  const labels = new Uint16Array(n);

  let bbox = new Uint16Array(4 * 256);
  let area = new Uint32Array(256);
  let stack = new Int32Array(1024);
  let regionCount = 0;

  for (let start = 0; start < n; start++) {
    if (blocked[start] || labels[start]) continue;
    if (regionCount === MAX_REGIONS) throw new Error(`more than ${MAX_REGIONS} regions`);
    const id = ++regionCount;
    if (id >= area.length) {
      const nb = new Uint16Array(bbox.length * 2);
      nb.set(bbox);
      bbox = nb;
      const na = new Uint32Array(area.length * 2);
      na.set(area);
      area = na;
    }
    let minX = width, minY = height, maxX = 0, maxY = 0, count = 0;
    let sp = 0;
    stack[sp++] = start;
    while (sp > 0) {
      const seed = stack[--sp]!;
      if (labels[seed]) continue;
      const y = (seed / width) | 0;
      const row = y * width;
      let xl = seed - row;
      let xr = xl;
      while (xl > 0 && !blocked[row + xl - 1] && !labels[row + xl - 1]) xl--;
      while (xr < width - 1 && !blocked[row + xr + 1] && !labels[row + xr + 1]) xr++;
      labels.fill(id, row + xl, row + xr + 1);
      count += xr - xl + 1;
      if (xl < minX) minX = xl;
      if (xr > maxX) maxX = xr;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      // Push one seed per fillable run in the rows above and below.
      for (let dy = -1; dy <= 1; dy += 2) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        const nrow = ny * width;
        let inRun = false;
        for (let x = xl; x <= xr; x++) {
          const p = nrow + x;
          const open = !blocked[p] && !labels[p];
          if (open && !inRun) {
            if (sp === stack.length) {
              const ns = new Int32Array(stack.length * 2);
              ns.set(stack);
              stack = ns;
            }
            stack[sp++] = p;
          }
          inRun = open;
        }
      }
    }
    bbox[4 * id] = minX;
    bbox[4 * id + 1] = minY;
    bbox[4 * id + 2] = maxX;
    bbox[4 * id + 3] = maxY;
    area[id] = count;
  }

  const map: LabelMap = {
    width,
    height,
    labels,
    regionCount,
    bbox: bbox.slice(0, 4 * (regionCount + 1)),
    area: area.slice(0, regionCount + 1),
  };
  growIntoLines(map, opts.growIntoLines ?? radius + 1);
  return map;
}

/** Assign unlabelled (boundary) pixels to an 8-adjacent region, `passes` pixels deep (Chebyshev). */
function growIntoLines(map: LabelMap, passes: number): void {
  const { width, height, labels, bbox, area } = map;
  let frontier: number[] = [];
  for (let i = 0; i < labels.length; i++) if (labels[i] === 0) frontier.push(i);
  for (let pass = 0; pass < passes && frontier.length > 0; pass++) {
    const assign: number[] = []; // pairs (pixel, label), applied after the pass (no directional bias)
    const rest: number[] = [];
    for (const p of frontier) {
      const x = p % width;
      const y = (p / width) | 0;
      const L = x > 0;
      const R = x < width - 1;
      const U = y > 0;
      const D = y < height - 1;
      // 8-neighbourhood (matches the square dilation kernel); edge neighbours preferred.
      const l =
        (L && labels[p - 1]) ||
        (R && labels[p + 1]) ||
        (U && labels[p - width]) ||
        (D && labels[p + width]) ||
        (L && U && labels[p - width - 1]) ||
        (R && U && labels[p - width + 1]) ||
        (L && D && labels[p + width - 1]) ||
        (R && D && labels[p + width + 1]) ||
        0;
      if (l) assign.push(p, l);
      else rest.push(p);
    }
    for (let k = 0; k < assign.length; k += 2) {
      const p = assign[k]!;
      const l = assign[k + 1]!;
      labels[p] = l;
      area[l] = area[l]! + 1;
      const x = p % width;
      const y = (p / width) | 0;
      if (x < bbox[4 * l]!) bbox[4 * l] = x;
      if (y < bbox[4 * l + 1]!) bbox[4 * l + 1] = y;
      if (x > bbox[4 * l + 2]!) bbox[4 * l + 2] = x;
      if (y > bbox[4 * l + 3]!) bbox[4 * l + 3] = y;
    }
    frontier = rest;
  }
}

/** O(1) tap lookup. Returns 0 if the tap is outside the image or on an unassigned pixel. */
export function regionAt(map: LabelMap, x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  if (xi < 0 || yi < 0 || xi >= map.width || yi >= map.height) return 0;
  return map.labels[yi * map.width + xi]!;
}

/** Paint every pixel of `regionId` with `color` (a Uint32 in the platform's RGBA byte order). Returns pixels painted. */
export function fillRegion(map: LabelMap, pixels: Uint32Array, regionId: number, color: number): number {
  if (regionId < 1 || regionId > map.regionCount) return 0;
  if (pixels.length !== map.labels.length) throw new Error('pixel buffer size mismatch');
  const { width, labels, bbox } = map;
  const x0 = bbox[4 * regionId]!;
  const y0 = bbox[4 * regionId + 1]!;
  const x1 = bbox[4 * regionId + 2]!;
  const y1 = bbox[4 * regionId + 3]!;
  let painted = 0;
  for (let y = y0; y <= y1; y++) {
    const row = y * width;
    for (let p = row + x0, end = row + x1; p <= end; p++) {
      if (labels[p] === regionId) {
        pixels[p] = color;
        painted++;
      }
    }
  }
  return painted;
}

const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;

/** Pack RGBA bytes into a Uint32 matching how a Uint32Array view over ImageData.data reads them. */
export function rgba32(r: number, g: number, b: number, a = 255): number {
  return LITTLE_ENDIAN ? ((a << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | a) >>> 0;
}

export interface FillCommand {
  regionId: number;
  prevColor: number;
  nextColor: number;
}

/**
 * Command-based undo/redo. Each entry is 3 numbers (~24 bytes in a JS object),
 * vs ~12.6 MB per ImageData snapshot at 2048×1536 in the original SPEC.
 */
export class FillHistory {
  private readonly regionColors: Uint32Array;
  private undoStack: FillCommand[] = [];
  private redoStack: FillCommand[] = [];

  constructor(
    private readonly map: LabelMap,
    private readonly pixels: Uint32Array,
    initialColor: number,
    private readonly limit = 200,
  ) {
    this.regionColors = new Uint32Array(map.regionCount + 1).fill(initialColor);
  }

  colorOf(regionId: number): number | undefined {
    return regionId >= 1 && regionId <= this.map.regionCount ? this.regionColors[regionId] : undefined;
  }

  /** Paint a region. Returns false (and records nothing) for a no-op. */
  paint(regionId: number, color: number): boolean {
    const prev = this.colorOf(regionId);
    if (prev === undefined || prev === color) return false;
    this.apply(regionId, color);
    this.undoStack.push({ regionId, prevColor: prev, nextColor: color });
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack = [];
    return true;
  }

  undo(): FillCommand | null {
    const cmd = this.undoStack.pop();
    if (!cmd) return null;
    this.apply(cmd.regionId, cmd.prevColor);
    this.redoStack.push(cmd);
    return cmd;
  }

  redo(): FillCommand | null {
    const cmd = this.redoStack.pop();
    if (!cmd) return null;
    this.apply(cmd.regionId, cmd.nextColor);
    this.undoStack.push(cmd);
    return cmd;
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }
  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  /** Serialisable artwork state for IndexedDB (B5): one colour per region. */
  snapshot(): Uint32Array {
    return this.regionColors.slice();
  }

  private apply(regionId: number, color: number) {
    this.regionColors[regionId] = color;
    fillRegion(this.map, this.pixels, regionId, color);
  }
}
