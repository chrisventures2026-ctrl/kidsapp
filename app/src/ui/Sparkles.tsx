import { useMemo } from 'react';
import type { DivisionId } from '../contracts';
import './ui.css';

/**
 * Gentle celebration sparkles (DESIGN §4.3: no flashing, no confetti storm, no fast particles).
 * A few soft shapes drift slowly and fade once. Sprouts: petals and stars; Builders: bolts and gears; Labs: small
 * dots and checks. Renders nothing under reduced motion.
 *
 * mode 'burst': pieces spread out from the centre (a right answer). mode 'rise': pieces float up (lesson end).
 */
const COLOURS: Record<DivisionId, string[]> = {
  sprouts: ['#F59E0B', '#22C55E', '#F43F5E', '#9333EA', '#2563EB'],
  builders: ['#2563EB', '#F59E0B', '#0D9488', '#9333EA'],
  labs: ['#0D9488', '#2DD4BF', '#F59E0B'],
};

function Shape({ kind, color, size }: { kind: number; color: string; size: number }) {
  const stroke = 'var(--color-ink, #18181B)';
  if (kind === 0)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2l2.6 6.5L21 9.3l-5 4.4 1.6 6.8L12 17l-5.6 3.5L8 13.7 3 9.3l6.4-.8z" fill={color} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  if (kind === 1)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="6" ry="10" fill={color} stroke={stroke} strokeWidth="1.6" />
      </svg>
    );
  if (kind === 2)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="6" fill={color} stroke={stroke} strokeWidth="1.6" />
        <circle cx="12" cy="12" r="2.2" fill="#fff" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <rect key={a} x="10.6" y="1.5" width="2.8" height="4" rx="1" fill={color} stroke={stroke} strokeWidth="1.2" transform={`rotate(${a} 12 12)`} />
        ))}
      </svg>
    );
  if (kind === 3)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="5" fill={color} />
    </svg>
  );
}

const KINDS: Record<DivisionId, number[]> = { sprouts: [0, 1, 0, 1, 4], builders: [2, 0, 2, 4], labs: [4, 3, 4] };

/** Deterministic pseudo-random so a re-render does not reshuffle the pieces. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function Sparkles({
  division = 'sprouts',
  count,
  mode = 'burst',
  reducedMotion,
  seed = 1,
  behind,
  className = '',
}: {
  /** Draw behind text and pictures (needs an ancestor with `isolate`), so pieces never cover words. Default: 'rise' only. */
  behind?: boolean;
  division?: DivisionId;
  count?: number;
  mode?: 'burst' | 'rise';
  reducedMotion: boolean;
  seed?: number;
  className?: string;
}) {
  const n = count ?? (division === 'labs' ? 6 : division === 'builders' ? 9 : 12);
  const pieces = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const r1 = rand(seed * 31 + i);
        const r2 = rand(seed * 17 + i * 7);
        const angle = (i / n) * Math.PI * 2 + r1 * 0.6;
        const dist = mode === 'burst' ? 70 + r2 * 70 : 0;
        return {
          i,
          kind: KINDS[division][i % KINDS[division].length]!,
          color: COLOURS[division][i % COLOURS[division].length]!,
          size: (division === 'labs' ? 12 : 16) + Math.round(r2 * 10),
          x: mode === 'burst' ? Math.cos(angle) * dist : (r1 - 0.5) * 320,
          y: mode === 'burst' ? Math.sin(angle) * dist : -(70 + r2 * 110),
          rot: Math.round((r1 - 0.5) * 240),
          delay: Math.round((mode === 'rise' ? r2 * 900 : r1 * 120)),
          dur: mode === 'rise' ? 2600 + Math.round(r1 * 1400) : 1100 + Math.round(r2 * 500),
        };
      }),
    [n, seed, division, mode],
  );
  if (reducedMotion) return null;
  return (
    <span aria-hidden="true" data-testid="sparkles" className={`pointer-events-none absolute inset-0 ${(behind ?? mode === 'rise') ? '-z-10' : 'z-20'} grid place-items-center overflow-visible ${className}`}>
      {pieces.map((p) => (
        <span
          key={p.i}
          className={mode === 'burst' ? 'pip-spark-burst' : 'pip-spark-rise'}
          style={{
            position: 'absolute',
            ['--sx' as string]: `${p.x}px`,
            ['--sy' as string]: `${p.y}px`,
            ['--sr' as string]: `${p.rot}deg`,
            animationDelay: `${p.delay}ms`,
            animationDuration: `${p.dur}ms`,
          }}
        >
          <Shape kind={p.kind} color={p.color} size={p.size} />
        </span>
      ))}
    </span>
  );
}

export default Sparkles;
