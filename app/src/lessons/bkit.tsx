/**
 * Builders/Labs additions to the lesson kit: division-aware sizes, the Workshop panel (pegboard detail),
 * a small chip button, a tapChoice-style question block and the closed-sandbox badge.
 * Builders: targets ≥ 56px, body ≥ 18px. Labs: targets ≥ 44px, keyboard friendly (real buttons, focus rings).
 */
import { useState, type ReactNode } from 'react';
import type { CharacterId, Choice, DivisionId } from '../contracts';
import { Picture } from '../ui/Picture';
import { Feedback, LOOK_AGAIN, useTries } from './kit';

export interface Sizes {
  division: DivisionId;
  /** Minimum touch target in px. */
  target: number;
  /** Body text px. */
  body: number;
  /** Picture size for cards. */
  pic: number;
}

export function sizesFor(division: DivisionId | undefined): Sizes {
  if (division === 'labs') return { division, target: 44, body: 18, pic: 44 };
  if (division === 'sprouts') return { division, target: 64, body: 22, pic: 72 };
  return { division: 'builders', target: 56, body: 20, pic: 56 };
}

/** Workshop panel: white sheet with a faint pegboard dot pattern along the top (Builders look). */
export function Workshop({ children, className = '', label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section
      aria-label={label}
      className={`relative rounded-card border-[2.5px] border-ink bg-sheet p-4 shadow-sketch ${className}`}
      style={{
        backgroundImage: 'radial-gradient(circle, rgba(24,24,27,.13) 1.6px, transparent 2px)',
        backgroundSize: '18px 18px',
        backgroundPosition: '9px 9px',
        backgroundRepeat: 'repeat-x',
      }}
    >
      {children}
    </section>
  );
}

type ChipTone = 'plain' | 'blue' | 'purple' | 'amber' | 'go' | 'teal';
const CHIP: Record<ChipTone, string> = {
  plain: 'bg-sheet text-ink',
  blue: 'bg-blue text-white',
  purple: 'bg-purple text-white',
  amber: 'bg-amber text-ink',
  go: 'bg-green text-ink',
  teal: 'bg-teal text-white',
};

/** Compact button, sized to the division's minimum target. `state` draws a calm outline. */
export function Chip({
  children,
  onClick,
  tone = 'plain',
  sizes,
  label,
  disabled,
  state = 'idle',
  className = '',
  pressed,
  testId,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: ChipTone;
  sizes: Sizes;
  label?: string;
  disabled?: boolean;
  state?: 'idle' | 'selected' | 'look' | 'hint' | 'right';
  className?: string;
  pressed?: boolean;
  testId?: string;
}) {
  const ring =
    state === 'selected'
      ? 'outline outline-4 outline-offset-2 outline-blue'
      : state === 'look'
        ? 'outline outline-4 outline-offset-2 outline-amber bg-amber-wash!'
        : state === 'hint'
          ? 'outline outline-4 outline-dashed outline-offset-2 outline-amber-t'
          : state === 'right'
            ? 'outline outline-4 outline-offset-2 outline-green bg-green-wash!'
            : '';
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      style={{ minHeight: sizes.target, minWidth: sizes.target, fontSize: sizes.body }}
      className={`inline-flex items-center justify-center gap-2 rounded-[16px] border-[2.5px] border-ink px-3 py-1.5 font-display font-semibold leading-tight shadow-[0_3px_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none disabled:opacity-45 ${CHIP[tone]} ${ring} ${className}`}
    >
      {children}
    </button>
  );
}

/** "Practice answers written and checked by people. No live AI." */
export function SandboxBadge() {
  return (
    <p className="m-0 inline-flex items-center gap-2 self-start rounded-full border-2 border-teal-t bg-teal-wash px-3 py-1 font-body text-[16px] font-bold text-teal-t">
      <span aria-hidden="true">✎</span> Practice answers written and checked by people. No live AI.
    </p>
  );
}

/**
 * A tapChoice-style question block used after a chart / helper compare. Multi-select when `correct` has >1 id.
 * Calls onRight(firstAnswer, firstCorrect, attempts, hintsUsed) once the child finds the answer.
 */
export function Question({
  question,
  choices,
  correct,
  explain,
  hint,
  speak,
  host,
  sizes,
  onRight,
}: {
  question: string;
  choices: Choice[];
  correct: string[];
  explain: string;
  hint?: string;
  speak: (t: string) => void;
  host: CharacterId;
  sizes: Sizes;
  onRight(r: { answer: string; correct: boolean; attempts: number; hintsUsed: number }): void;
}) {
  const multi = correct.length > 1;
  const [picked, setPicked] = useState<string[]>([]);
  const [look, setLook] = useState<string[]>([]);
  const [first, setFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const [right, setRight] = useState(false);
  const tries = useTries();
  const isRight = (ids: string[]) => ids.length === correct.length && ids.every((i) => correct.includes(i));

  const check = (ids: string[]) => {
    tries.attempt();
    const ok = isRight(ids);
    const f = first ?? { answer: [...ids].sort().join(','), correct: ok };
    if (!first) setFirst(f);
    if (ok) {
      setRight(true);
      setLook([]);
      onRight({ ...f, attempts: tries.attempts + 1, hintsUsed: tries.hintsUsed });
    } else {
      tries.miss();
      setLook(ids.filter((i) => !correct.includes(i)));
    }
  };
  const tap = (id: string) => {
    if (right) return;
    if (!multi) {
      setPicked([id]);
      check([id]);
      return;
    }
    setLook([]);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  const hintText = hint ?? explain;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <p className="m-0 flex-1 font-display font-semibold" style={{ fontSize: sizes.body + 4 }}>
          {question}
        </p>
        <button type="button" aria-label="Hear the question" onClick={() => speak(question)} className="rounded-full border-2 border-ink bg-sheet px-3 font-bold" style={{ minHeight: sizes.target, minWidth: sizes.target }}>
          <span aria-hidden="true">🔊</span>
        </button>
      </div>
      <div className="flex flex-wrap gap-3">
        {choices.map((c) => (
          <Chip
            key={c.id}
            sizes={sizes}
            label={c.label}
            testId={`q-${c.id}`}
            pressed={picked.includes(c.id)}
            onClick={() => {
              speak(c.label);
              tap(c.id);
            }}
            state={right && correct.includes(c.id) ? 'right' : look.includes(c.id) ? 'look' : tries.showHint && correct.includes(c.id) ? 'hint' : picked.includes(c.id) ? 'selected' : 'idle'}
          >
            {c.picture && <Picture id={c.picture} size={Math.round(sizes.pic * 0.7)} label={c.label} />}
            {c.label}
          </Chip>
        ))}
        {multi && !right && (
          <Chip sizes={sizes} tone="go" onClick={() => check(picked)} disabled={picked.length === 0} label="Check">
            <span aria-hidden="true">●</span> Check
          </Chip>
        )}
      </div>
      {!right && tries.misses > 0 && <Feedback key={tries.misses} text={`${LOOK_AGAIN}${tries.showHint ? ' ' + hintText : ''}`} tone="oops" speak={speak} host={host} />}
      {right && <Feedback text={explain} tone="yay" speak={speak} host={host} />}
    </div>
  );
}

/** Teal confidence % bar (Builders and Labs read numbers). */
export function ConfidenceBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div className="w-full" role="meter" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className="relative h-8 overflow-hidden rounded-full border-[2.5px] border-ink bg-[#F1EEE6]">
        <div className="h-full border-r-[2.5px] border-ink bg-teal" style={{ width: `${Math.max(3, percent)}%` }} />
        <span className="absolute inset-0 flex items-center justify-center font-display text-[18px] font-semibold">{percent}%</span>
      </div>
    </div>
  );
}
