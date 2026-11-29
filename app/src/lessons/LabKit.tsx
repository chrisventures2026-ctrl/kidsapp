/**
 * Labs (ages 11–15) lesson look: a calm maker-lab workbench on graph paper, light and dark.
 * Colours are CSS variables on `.pip-lab`; the platform puts `.labs-dark` on the root in dark mode.
 * Calm feedback: problems use amber with a ◆ glyph, never red. Targets ≥ 48px, text 16–20px.
 * Used by CodeLab, TokenLab, Rubric and WriteUp (owned by the Labs lessons stream).
 */
import { useEffect, useState, type ReactNode } from 'react';
import type { CharacterId, Choice } from '../contracts';
import { Character } from '../ui/Characters';
import { Picture } from '../ui/Picture';
import { SpokenText } from '../ui/SpokenText';
import { useIsSpeaking } from '../ui/SpeakButton';
import { Sparkles } from '../ui/Sparkles';
import { play } from '../ui/sound';
import { useMotionOff } from '../ui/motion';
import { SpeakerIcon, TONE_SOUND } from './kit';

const LAB_CSS = `
.pip-lab {
  --lab-bg: #FCFBF7; --lab-surface: #FFFFFF; --lab-text: #18181B; --lab-soft: #52525B; --lab-line: #D9D4C7; --lab-edge: #18181B;
  --lab-grid: rgba(15, 118, 110, 0.08); --lab-accent: #0F766E; --lab-accent-text: #0F766E; --lab-accent-wash: #E9F7F5;
  --lab-amber: #F59E0B; --lab-amber-t: #B45309; --lab-amber-wash: #FFF7E6;
  --lab-green: #22C55E; --lab-green-t: #15803D; --lab-green-wash: #ECFDF3;
  --lab-blue: #2563EB; --lab-blue-t: #1D4ED8; --lab-blue-wash: #EEF3FE;
  --lab-purple: #9333EA; --lab-purple-t: #7E22CE; --lab-purple-wash: #F6EEFE;
  --lab-code-bg: #FBFAF6; --lab-hl: #FFF1C2; --lab-shadow: rgba(24, 24, 27, 0.10);
  --lab-mono: var(--font-mono, "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace);
  /* touch target: 48px in Labs, the division's larger target when Builders use Lab activities (read-only Python, write-ups) */
  --lab-tap: max(48px, var(--pip-tap, 48px));
  background-color: var(--lab-bg);
  background-image: linear-gradient(var(--lab-grid) 1px, transparent 1px), linear-gradient(90deg, var(--lab-grid) 1px, transparent 1px);
  background-size: 24px 24px;
  color: var(--lab-text);
  font-size: 18px;
  -webkit-user-select: text; user-select: text;
}
.labs-dark .pip-lab, .pip-lab.labs-dark {
  --lab-bg: #18181B; --lab-surface: #27272A; --lab-text: #FCFBF7; --lab-soft: #A1A1AA; --lab-line: #3F3F46; --lab-edge: #52525B;
  --lab-grid: rgba(45, 212, 191, 0.07); --lab-accent: #0D9488; --lab-accent-text: #2DD4BF; --lab-accent-wash: #11302D;
  --lab-amber: #F59E0B; --lab-amber-t: #FBBF24; --lab-amber-wash: #3A2E12;
  --lab-green: #22C55E; --lab-green-t: #4ADE80; --lab-green-wash: #14301F;
  --lab-blue: #60A5FA; --lab-blue-t: #93C5FD; --lab-blue-wash: #1E2A44;
  --lab-purple: #C084FC; --lab-purple-t: #D8B4FE; --lab-purple-wash: #2E2140;
  --lab-code-bg: #1F1F23; --lab-hl: #4A3B12; --lab-shadow: rgba(0, 0, 0, 0.35);
}
.pip-lab :focus-visible { outline: 3px solid var(--lab-blue); outline-offset: 2px; }
.pip-lab textarea, .pip-lab input { -webkit-user-select: text; user-select: text; }
`;

if (typeof document !== 'undefined' && !document.getElementById('pip-lab-css')) {
  const el = document.createElement('style');
  el.id = 'pip-lab-css';
  el.textContent = LAB_CSS;
  document.head.appendChild(el);
}

export const card = 'rounded-[18px] border-2 border-[var(--lab-edge)] bg-[var(--lab-surface)] shadow-[0_3px_0_var(--lab-shadow)]';

/** The workbench: graph-paper background and lab colours for one Labs activity. */
export function LabFrame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="pip-lab min-h-full w-full font-body" data-division="labs" aria-label={label}>
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 p-4">{children}</div>
    </div>
  );
}

export function LabSpeak({ text, speak, label = 'Read aloud' }: { text: string; speak: (t: string) => void; label?: string }) {
  const on = useIsSpeaking(text);
  return (
    <button
      type="button"
      aria-label={label}
      data-speaking={on ? 'true' : 'false'}
      onClick={() => speak(text)}
      className={`pip-press inline-flex h-[var(--lab-tap)] w-[var(--lab-tap)] flex-none items-center justify-center rounded-full border-2 border-[var(--lab-edge)] text-[var(--lab-text)] ${on ? 'pip-speaking-btn bg-[var(--lab-green-wash)]' : 'bg-[var(--lab-surface)]'}`}
    >
      <SpeakerIcon size={22} />
    </button>
  );
}

/** Instruction strip: host face, the prompt as a full sentence, a read-aloud button (not auto-spoken in Labs). */
export function LabPrompt({ text, speak, host = 'pip', title }: { text: string; speak: (t: string) => void; host?: CharacterId; title?: string }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${card}`}>
      <Character id={host} size={48} mood="happy" look="labs" talk />
      <div className="flex-1">
        {title && <p className="m-0 text-[14px] font-bold uppercase tracking-wide text-[var(--lab-accent-text)]">{title}</p>}
        <p className="m-0 font-display text-[21px] font-semibold leading-snug"><SpokenText text={text} /></p>
      </div>
      <LabSpeak text={text} speak={speak} />
    </div>
  );
}

type NoteTone = 'info' | 'oops' | 'yay' | 'hint';
const NOTE_BG: Record<NoteTone, string> = {
  info: 'bg-[var(--lab-surface)]',
  oops: 'bg-[var(--lab-amber-wash)]',
  hint: 'bg-[var(--lab-amber-wash)]',
  yay: 'bg-[var(--lab-green-wash)]',
};
const NOTE_GLYPH: Record<NoteTone, { g: string; c: string; word: string }> = {
  info: { g: '▶', c: 'text-[var(--lab-blue-t)]', word: 'Note' },
  oops: { g: '◆', c: 'text-[var(--lab-amber-t)]', word: 'Look again' },
  hint: { g: '◆', c: 'text-[var(--lab-amber-t)]', word: 'Hint' },
  yay: { g: '●', c: 'text-[var(--lab-green-t)]', word: 'Nice work' },
};

/** Calm message panel (role=status). Amber for problems, green for success. */
export function LabNote({ text, tone = 'info', speak, children, title }: { text: string; tone?: NoteTone; speak?: (t: string) => void; children?: ReactNode; title?: string }) {
  const g = NOTE_GLYPH[tone];
  const motionOff = useMotionOff();
  useEffect(() => {
    const snd = TONE_SOUND[tone];
    if (snd) play(snd);
  }, [text, tone]);
  return (
    <div key={`${tone}:${text}`} role="status" aria-live="polite" className={`relative flex items-start gap-3 rounded-[16px] border-2 border-[var(--lab-edge)] px-4 py-3 ${NOTE_BG[tone]} ${tone === 'oops' ? 'pip-wiggle' : tone === 'yay' ? 'pip-bounce' : 'pip-pop-in'}`} data-tone={tone}>
      {tone === 'yay' && <Sparkles division="labs" reducedMotion={motionOff} count={5} />}
      <span className={`mt-0.5 text-[20px] leading-none ${g.c}`} aria-hidden="true">
        {g.g}
      </span>
      <div className="flex-1">
        <p className="m-0 text-[14px] font-bold uppercase tracking-wide text-[var(--lab-soft)]">{title ?? g.word}</p>
        <p className="m-0 text-[18px] leading-snug"><SpokenText text={text} /></p>
        {children}
      </div>
      {speak && <LabSpeak text={text} speak={speak} />}
    </div>
  );
}

type BtnTone = 'primary' | 'go' | 'plain' | 'amber';
const BTN: Record<BtnTone, string> = {
  primary: 'bg-[var(--lab-accent)] text-white',
  go: 'bg-[var(--lab-green)] text-[#18181B]',
  plain: 'bg-[var(--lab-surface)] text-[var(--lab-text)]',
  amber: 'bg-[var(--lab-amber)] text-[#18181B]',
};

export function LabButton({
  children,
  onClick,
  tone = 'plain',
  disabled,
  label,
  className = '',
  pressed,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: BtnTone;
  disabled?: boolean;
  label?: string;
  className?: string;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-[var(--lab-tap)] min-w-[var(--lab-tap)] items-center justify-center gap-2 rounded-[14px] border-2 border-[var(--lab-edge)] px-4 font-display text-[18px] font-semibold shadow-[0_2px_0_var(--lab-edge)] active:translate-y-[2px] active:shadow-none disabled:opacity-45 ${BTN[tone]} ${className}`}
    >
      {children}
    </button>
  );
}

/** Read-only code with line numbers; `activeLine` gets a soft highlight and ▶, `problemLine` an amber ◆. */
export function CodeView({ code, activeLine, problemLine, label = 'Python code' }: { code: string; activeLine?: number | null; problemLine?: number | null; label?: string }) {
  const lines = code.split('\n');
  return (
    <div className={`overflow-x-auto ${card} bg-[var(--lab-code-bg)] py-2`} role="group" aria-label={label} data-testid="code-view">
      <pre className="m-0" style={{ fontFamily: 'var(--lab-mono)', fontSize: 17, lineHeight: '28px' }}>
        {lines.map((l, i) => {
          const n = i + 1;
          const active = n === activeLine;
          const problem = n === problemLine;
          return (
            <div
              key={i}
              data-line={n}
              data-active={active || undefined}
              aria-current={active ? 'step' : undefined}
              className={`flex pr-4 ${active ? 'bg-[var(--lab-hl)]' : problem ? 'bg-[var(--lab-amber-wash)]' : ''}`}
            >
              <span className="w-12 flex-none select-none pr-3 text-right text-[var(--lab-soft)]" aria-hidden="true">
                {active ? '▶' : problem ? <span className="text-[var(--lab-amber-t)]">◆</span> : n}
              </span>
              <code className="whitespace-pre">{l || ' '}</code>
            </div>
          );
        })}
      </pre>
    </div>
  );
}

/** Console output panel. */
export function OutputPanel({ lines, empty = 'Nothing printed yet.' }: { lines: readonly string[]; empty?: string }) {
  return (
    <div className={`${card} bg-[var(--lab-code-bg)] px-4 py-2`} role="log" aria-label="Output" data-testid="output">
      <p className="m-0 text-[14px] font-bold uppercase tracking-wide text-[var(--lab-soft)]">Output</p>
      {lines.length === 0 ? (
        <p className="m-0 text-[16px] text-[var(--lab-soft)]">{empty}</p>
      ) : (
        <pre className="m-0 max-h-[240px] overflow-auto whitespace-pre-wrap" style={{ fontFamily: 'var(--lab-mono)', fontSize: 16, lineHeight: '24px' }}>
          {lines.join('\n')}
        </pre>
      )}
    </div>
  );
}

/**
 * A question with text choices (tapChoice-style). Multi-select when `correct` has more than one id.
 * Calls onSolved(firstTry) once when the right answer is chosen; wrong picks get a calm amber "look again".
 */
export function LabQuestion({
  question,
  choices,
  correct,
  onSolved,
  hint,
  onMiss,
}: {
  question: string;
  choices: Choice[];
  correct: string[];
  onSolved(first: { answer: string; correct: boolean }): void;
  hint?: string;
  onMiss?(): void;
}) {
  const multi = correct.length > 1;
  const [picked, setPicked] = useState<string[]>([]);
  const [look, setLook] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [first, setFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const [misses, setMisses] = useState(0);

  const check = (ids: string[]) => {
    const ok = ids.length === correct.length && ids.every((id) => correct.includes(id));
    const f = first ?? { answer: ids.join(','), correct: ok };
    if (!first) setFirst(f);
    if (ok) {
      setSolved(true);
      setLook([]);
      onSolved(f);
    } else {
      setMisses((m) => m + 1);
      onMiss?.();
      setLook(multi ? ids.filter((id) => !correct.includes(id)) : ids);
    }
  };
  const tap = (id: string) => {
    if (solved) return;
    if (!multi) {
      setPicked([id]);
      check([id]);
      return;
    }
    setLook([]);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  return (
    <div className={`flex flex-col gap-3 p-4 ${card}`} role="group" aria-label={question}>
      <p className="m-0 font-display text-[20px] font-semibold">{question}</p>
      {multi && <p className="m-0 text-[16px] text-[var(--lab-soft)]">Choose all that are true, then press Check.</p>}
      <div className="flex flex-wrap gap-3">
        {choices.map((c) => {
          const right = solved && correct.includes(c.id);
          const isLook = look.includes(c.id);
          const sel = picked.includes(c.id);
          const cls = right
            ? 'bg-[var(--lab-green-wash)] outline outline-[3px] outline-[var(--lab-green)]'
            : isLook
              ? 'bg-[var(--lab-amber-wash)] outline outline-[3px] outline-[var(--lab-amber)]'
              : sel
                ? 'bg-[var(--lab-blue-wash)] outline outline-[3px] outline-[var(--lab-blue)]'
                : 'bg-[var(--lab-surface)]';
          return (
            <button
              key={c.id}
              type="button"
              data-choice={c.id}
              aria-pressed={sel}
              onClick={() => tap(c.id)}
              className={`inline-flex min-h-[max(52px,var(--lab-tap))] items-center gap-2 rounded-[14px] border-2 border-[var(--lab-edge)] px-4 py-2 text-left text-[18px] font-semibold ${cls}`}
            >
              {right && <span aria-hidden="true">●</span>}
              {isLook && <span aria-hidden="true">◆</span>}
              {c.picture && <Picture id={c.picture} size={28} label="" />}
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>
      {multi && !solved && (
        <div>
          <LabButton tone="go" onClick={() => check(picked)} disabled={picked.length === 0}>
            <span aria-hidden="true">●</span> Check
          </LabButton>
        </div>
      )}
      {look.length > 0 && !solved && (
        <LabNote tone="oops" text={misses >= 2 && hint ? `Not quite yet. ${hint}` : 'Not quite yet. Read it again and try another answer.'} />
      )}
    </div>
  );
}

/** Small privacy note used wherever children type. */
export function PrivacyNote() {
  return (
    <p className="m-0 flex items-center gap-2 text-[16px] text-[var(--lab-soft)]" data-testid="privacy-note">
      <span aria-hidden="true">🔒</span> Don't write names or private details. Your work stays on this device.
    </p>
  );
}

/** Email or phone-number-like text: Labs never stores contact details. */
export function looksPrivate(text: string): boolean {
  return /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text) || /(\+?\d[\d\s().-]{8,}\d)/.test(text);
}
