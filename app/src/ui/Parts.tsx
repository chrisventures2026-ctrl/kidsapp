/**
 * Pip's Workshop machine parts (Builders collection). Simple ink-outline SVGs drawn in the Warm Sketchbook style
 * (placeholder art until an illustrator delivers, assumption A7). Colours keep their meaning: blue = Builders.
 */
import type { ReactNode } from 'react';
import { PART_NAMES, type PartId } from '../data/collections';

const INK = '#18181B';
const BLUE = '#60A5FA';
const STEEL = '#D4D4D8';
const AMBER = '#F59E0B';

/** A gear outline with `n` square-ish teeth between radii r1 (tips) and r2 (roots). */
function gearPath(cx: number, cy: number, r1: number, r2: number, n: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = Math.PI / n;
    for (const [da, r] of [[-w * 0.5, r2], [-w * 0.32, r1], [w * 0.32, r1], [w * 0.5, r2]] as const) {
      pts.push(`${(cx + r * Math.cos(a + da)).toFixed(1)} ${(cy + r * Math.sin(a + da)).toFixed(1)}`);
    }
  }
  return `M${pts.join(' L')} Z`;
}

const DRAW: Record<PartId, ReactNode> = {
  gear: (
    <g>
      <path d={gearPath(32, 32, 24, 18, 8)} fill={BLUE} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx="32" cy="32" r="8" fill="#fff" stroke={INK} strokeWidth={2.5} />
    </g>
  ),
  bolt: (
    <g>
      <path d="M20 12h24l6 9-6 9H20l-6-9z" fill={STEEL} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <rect x="26" y="30" width="12" height="24" rx="2" fill={STEEL} stroke={INK} strokeWidth={2.5} />
      <path d="M26 36h12M26 42h12M26 48h12" stroke={INK} strokeWidth={2} />
    </g>
  ),
  spring: (
    <g fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round">
      <path d="M18 12h28" />
      <path d="M46 12 Q52 17 18 20 Q12 25 46 28 Q52 33 18 36 Q12 41 46 44 Q52 49 18 52" stroke={BLUE} strokeWidth={5} />
      <path d="M46 12 Q52 17 18 20 Q12 25 46 28 Q52 33 18 36 Q12 41 46 44 Q52 49 18 52" />
      <path d="M18 52h28" />
    </g>
  ),
  wheel: (
    <g>
      <circle cx="32" cy="32" r="22" fill="#3F3F46" stroke={INK} strokeWidth={2.5} />
      <circle cx="32" cy="32" r="13" fill={STEEL} stroke={INK} strokeWidth={2.5} />
      <path d="M32 19v26M19 32h26M23 23l18 18M41 23L23 41" stroke={INK} strokeWidth={2} />
      <circle cx="32" cy="32" r="4" fill={BLUE} stroke={INK} strokeWidth={2} />
    </g>
  ),
  lever: (
    <g>
      <path d="M14 52h36" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path d="M26 52l6-12 6 12z" fill={AMBER} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <rect x="8" y="34" width="48" height="7" rx="3" transform="rotate(-18 32 38)" fill={BLUE} stroke={INK} strokeWidth={2.5} />
      <circle cx="50" cy="22" r="6" fill="#F43F5E" stroke={INK} strokeWidth={2.5} />
    </g>
  ),
  magnet: (
    <g>
      <path d="M14 14h12v20a6 6 0 0 0 12 0V14h12v20a18 18 0 0 1-36 0z" fill="#F43F5E" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <rect x="14" y="14" width="12" height="9" fill={STEEL} stroke={INK} strokeWidth={2.5} />
      <rect x="38" y="14" width="12" height="9" fill={STEEL} stroke={INK} strokeWidth={2.5} />
    </g>
  ),
  battery: (
    <g>
      <rect x="12" y="20" width="36" height="24" rx="5" fill="#fff" stroke={INK} strokeWidth={2.5} />
      <rect x="48" y="27" width="5" height="10" rx="2" fill={STEEL} stroke={INK} strokeWidth={2} />
      <rect x="15" y="23" width="20" height="18" rx="3" fill="#22C55E" />
      <path d="M40 28v8M36 32h8" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  ),
  bulb: (
    <g>
      <path d="M32 8a16 16 0 0 0-9 29c2 2 3 4 3 7h12c0-3 1-5 3-7A16 16 0 0 0 32 8z" fill="#FDE68A" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M28 30l4-6 4 6" fill="none" stroke={AMBER} strokeWidth={2.5} strokeLinecap="round" />
      <rect x="25" y="44" width="14" height="10" rx="2" fill={STEEL} stroke={INK} strokeWidth={2.5} />
      <path d="M25 49h14" stroke={INK} strokeWidth={2} />
    </g>
  ),
  wire: (
    <g fill="none" strokeLinecap="round">
      <path d="M10 44 C20 10 32 58 44 22" stroke={INK} strokeWidth={7} />
      <path d="M10 44 C20 10 32 58 44 22" stroke="#F43F5E" strokeWidth={4} />
      <path d="M44 22l6-6" stroke={AMBER} strokeWidth={4} />
      <circle cx="10" cy="44" r="4" fill={STEEL} stroke={INK} strokeWidth={2} />
    </g>
  ),
  screw: (
    <g>
      <ellipse cx="32" cy="16" rx="14" ry="7" fill={STEEL} stroke={INK} strokeWidth={2.5} />
      <path d="M24 16h16" stroke={INK} strokeWidth={2.5} />
      <path d="M26 20 L32 56 L38 20" fill={STEEL} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M27 28l10-3M28 36l8-3M29 44l6-2" stroke={INK} strokeWidth={2} />
    </g>
  ),
  antenna: (
    <g>
      <path d="M32 20v32" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx="32" cy="16" r="6" fill={AMBER} stroke={INK} strokeWidth={2.5} />
      <path d="M20 8a16 16 0 0 0 0 16M44 8a16 16 0 0 1 0 16" fill="none" stroke={BLUE} strokeWidth={3} strokeLinecap="round" />
      <rect x="22" y="50" width="20" height="6" rx="2" fill={STEEL} stroke={INK} strokeWidth={2.5} />
    </g>
  ),
  propeller: (
    <g>
      <path d="M32 32 C22 26 14 14 22 10 C30 8 33 22 32 32z" fill={BLUE} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M32 32 C42 38 50 50 42 54 C34 56 31 42 32 32z" fill={BLUE} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M32 32 C38 22 50 14 54 22 C56 30 42 33 32 32z" fill="#93C5FD" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M32 32 C26 42 14 50 10 42 C8 34 22 31 32 32z" fill="#93C5FD" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx="32" cy="32" r="5" fill={STEEL} stroke={INK} strokeWidth={2.5} />
    </g>
  ),
};

export function MachinePart({ part, size = 56, label }: { part: PartId; size?: number; label?: string }) {
  const name = label ?? `A ${PART_NAMES[part]}`;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role={name ? 'img' : undefined} aria-label={name || undefined} aria-hidden={name ? undefined : true}>
      {DRAW[part]}
    </svg>
  );
}

/** SVG group for drawing a part inside another SVG (path map stops). */
export function PartGlyph({ part, x, y, size }: { part: PartId; x: number; y: number; size: number }) {
  const s = size / 64;
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`} aria-hidden="true">
      {DRAW[part]}
    </g>
  );
}

export default MachinePart;
