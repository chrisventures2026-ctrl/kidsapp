/**
 * Shared lesson UI kit: instruction strip with speaker, big buttons, calm feedback, Pip drawing.
 * Design §4 (Warm Sketchbook) and §4.3 (calm feedback): no red errors, no buzzers, no "wrong".
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CharacterId } from '../contracts';
import { Character } from '../ui/Characters';
import { Picture } from '../ui/Picture';
import { SpokenText } from '../ui/SpokenText';
import { useIsSpeaking } from '../ui/SpeakButton';
import { Sparkles } from '../ui/Sparkles';
import { play, type SoundName } from '../ui/sound';
import { useDivisionAttr, useMotionOff } from '../ui/motion';

export const LOOK_AGAIN = "Let's look again.";
export const MISSES_BEFORE_HINT = 2;

/** Speak `text` once when it first appears (and again whenever it changes). */
export function useSpeakOnMount(speak: (t: string) => void, text: string | null | undefined, silent = false) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (text && last.current !== text) {
      last.current = text;
      if (!silent) speak(text);
    }
  }, [speak, text, silent]);
}

/** Guards onComplete so it fires exactly once. */
export function useCompleteOnce<R>(onComplete: (r: R) => void) {
  const done = useRef(false);
  return useCallback(
    (r: R) => {
      if (done.current) return;
      done.current = true;
      onComplete(r);
    },
    [onComplete],
  );
}

/** Counts attempts and misses; the hint shows after MISSES_BEFORE_HINT misses (counted once in hintsUsed). */
export function useTries() {
  const [attempts, setAttempts] = useState(0);
  const [misses, setMisses] = useState(0);
  const showHint = misses >= MISSES_BEFORE_HINT;
  return {
    attempts,
    misses,
    showHint,
    hintsUsed: showHint ? 1 : 0,
    attempt: () => setAttempts((a) => a + 1),
    miss: () => setMisses((m) => m + 1),
  };
}

export function SpeakerIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <path className="pip-wave-1" d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path className="pip-wave-2" d="M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function SpeakButton({ text, speak, label = 'Hear it again' }: { text: string; speak: (t: string) => void; label?: string }) {
  const on = useIsSpeaking(text);
  return (
    <button
      type="button"
      aria-label={label}
      data-speaking={on ? 'true' : 'false'}
      onClick={() => speak(text)}
      className={`inline-flex h-16 w-16 flex-none items-center justify-center rounded-full border-[2.5px] border-ink text-ink shadow-[0_3px_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none ${on ? 'pip-speaking-btn bg-teal-wash' : 'bg-sheet'}`}
    >
      <SpeakerIcon />
    </button>
  );
}

/** Small round Pip (Sprouts look): green body, ink outline. */
export function PipFigure({ size = 72, mood = 'happy' }: { size?: number; mood?: 'happy' | 'think' | 'oops' }) {
  const ink = 'var(--color-ink)';
  // face details sit on the white visor: keep them dark in the Labs dark lab too
  const face = '#18181B';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Pip the robot">
      <line x1="50" y1="16" x2="50" y2="6" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="50" cy="6" r="5" fill="var(--color-amber)" stroke={ink} strokeWidth="2.5" />
      <circle cx="50" cy="56" r="38" fill="var(--color-green)" stroke={ink} strokeWidth="4" />
      <ellipse cx="50" cy="50" rx="25" ry="19" fill="#fff" stroke={ink} strokeWidth="3" />
      <circle cx="41" cy={mood === 'think' ? 46 : 48} r="4.5" fill={face} />
      <circle cx="59" cy={mood === 'think' ? 46 : 48} r="4.5" fill={face} />
      {mood === 'oops' ? (
        <ellipse cx="50" cy="59" rx="4" ry="3.5" fill={face} />
      ) : mood === 'think' ? (
        <path d="M43 59 Q50 57 57 60" stroke={face} strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M42 57 Q50 64 58 57" stroke={face} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      <circle cx="30" cy="80" r="5" fill="#3F3F46" stroke={ink} strokeWidth="2.5" />
      <circle cx="70" cy="80" r="5" fill="#3F3F46" stroke={ink} strokeWidth="2.5" />
    </svg>
  );
}

/** The lesson host, drawn by the shared character art (src/ui/Characters). It blinks and talks while its words are read;
 *  it never floats around in lessons (motion stays where it helps: feedback, Pip's moves). */
export function HostFace({ host, size = 72, mood, talk = true }: { host: CharacterId; size?: number; mood?: 'happy' | 'think' | 'oops' | 'cheer'; talk?: boolean }) {
  return <Character id={host} size={size * 0.86} mood={mood ?? 'happy'} talk={talk} />;
}

/** The single instruction strip: host face + big text + speaker. Auto-speaks on mount. */
export function Prompt({ text, speak, host = 'pip', mood }: { text: string; speak: (t: string) => void; host?: CharacterId; mood?: 'happy' | 'think' | 'oops' }) {
  useSpeakOnMount(speak, text);
  return (
    <div className="flex items-center gap-4 rounded-card border-[2.5px] border-ink bg-sheet px-5 py-3 shadow-sketch">
      <HostFace host={host} size={64} mood={mood} />
      <p className="m-0 flex-1 font-display text-[28px] font-semibold leading-tight"><SpokenText text={text} /></p>
      <SpeakButton text={text} speak={speak} />
    </div>
  );
}

/** The sound each feedback tone makes (soft; never a buzzer). */
export const TONE_SOUND: Record<'info' | 'oops' | 'yay' | 'hint', SoundName | null> = { info: null, oops: 'tryAgain', yay: 'success', hint: 'hint' };

type Tone = 'plain' | 'go' | 'blue' | 'purple' | 'amber';
const TONE: Record<Tone, string> = {
  plain: 'bg-sheet text-ink',
  go: 'bg-green text-ink',
  blue: 'bg-blue text-white',
  purple: 'bg-purple text-white',
  amber: 'bg-amber text-ink',
};

export function BigButton({
  children,
  onClick,
  tone = 'plain',
  disabled,
  label,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: Tone;
  disabled?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-[72px] min-w-[72px] items-center justify-center gap-3 rounded-[24px] border-[2.5px] border-ink px-7 font-display text-[26px] font-semibold shadow-[0_3px_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none disabled:opacity-45 ${TONE[tone]} ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Calm message panel. 'oops' uses the soft amber wash (never red); 'yay' green wash; 'info' plain.
 * Auto-speaks its text when it changes.
 */
export function Feedback({
  text,
  tone = 'info',
  speak,
  host = 'pip',
  quiet,
  children,
}: {
  text: string;
  tone?: 'info' | 'oops' | 'yay' | 'hint';
  speak: (t: string) => void;
  host?: CharacterId;
  /** Don't auto-speak (another message on screen already says it). */
  quiet?: boolean;
  children?: ReactNode;
}) {
  useSpeakOnMount(speak, text, quiet);
  const motionOff = useMotionOff();
  const division = useDivisionAttr();
  useEffect(() => {
    const snd = TONE_SOUND[tone];
    if (snd) play(snd);
  }, [text, tone]);
  const bg = tone === 'oops' || tone === 'hint' ? 'bg-amber-wash' : tone === 'yay' ? 'bg-green-wash' : 'bg-sheet';
  const anim = tone === 'oops' ? 'pip-wiggle' : tone === 'yay' ? 'pip-bounce' : 'pip-pop-in';
  return (
    <div key={`${tone}:${text}`} role="status" aria-live="polite" data-tone={tone} className={`relative flex items-center gap-4 rounded-[22px] border-[2.5px] border-ink px-5 py-3 ${bg} ${anim}`}>
      {tone === 'yay' && <Sparkles division={division} reducedMotion={motionOff} count={division === 'labs' ? 5 : 8} />}
      <HostFace host={host} size={56} mood={tone === 'oops' ? 'oops' : tone === 'hint' ? 'think' : tone === 'yay' ? 'cheer' : 'happy'} />
      <p className="m-0 flex-1 font-display text-[24px] font-semibold leading-snug">
        {tone === 'hint' && <span className="mr-2 text-amber-t" aria-hidden="true">◆</span>}
        <SpokenText text={text} />
      </p>
      <SpeakButton text={text} speak={speak} />
      {children}
    </div>
  );
}

/** Green "done" button shown after success; one tap completes the activity. */
export function DoneButton({ onClick, label = 'Done' }: { onClick: () => void; label?: string }) {
  return (
    <BigButton tone="go" onClick={onClick} label={label}>
      <span aria-hidden="true">●</span> {label}
    </BigButton>
  );
}

/** Wrapper for an activity screen: column layout on paper, max width for iPad. */
export function Screen({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5 p-4 font-body text-ink">{children}</div>;
}

/** Each card state's little motion: picked cards pop, a right card bounces, "look again" wiggles. */
const STATE_ANIM: Partial<Record<string, string>> = { selected: 'pip-selected-anim', right: 'pip-bounce', look: 'pip-wiggle', hint: 'pip-wiggle' };

/** A picture card button (≥ 64px target). `state` drives a calm outline and a small motion. */
export function PictureCard({
  choice,
  onClick,
  state = 'idle',
  size = 96,
  speak,
  disabled,
}: {
  choice: { id: string; picture: string; label: string };
  onClick?: () => void;
  state?: 'idle' | 'selected' | 'look' | 'hint' | 'right' | 'placed';
  size?: number;
  speak?: (t: string) => void;
  disabled?: boolean;
}) {
  const ring =
    state === 'selected'
      ? 'outline outline-4 outline-offset-2 outline-blue bg-blue-wash'
      : state === 'look'
        ? 'bg-amber-wash outline outline-4 outline-offset-2 outline-amber'
        : state === 'hint'
          ? 'bg-amber-wash outline outline-4 outline-dashed outline-offset-2 outline-amber-t'
          : state === 'right'
            ? 'bg-green-wash outline outline-4 outline-offset-2 outline-green'
            : state === 'placed'
              ? 'bg-paper opacity-40'
              : 'bg-sheet';
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={choice.label}
      aria-pressed={state === 'selected'}
      data-choice={choice.id}
      onClick={() => {
        speak?.(choice.label);
        onClick?.();
      }}
      data-state={state}
      className={`pip-press flex min-h-[64px] min-w-[64px] flex-col items-center justify-center gap-1 rounded-card border-[2.5px] border-ink p-3 shadow-sketch ${ring} ${STATE_ANIM[state] ?? ''}`}
    >
      <Picture id={choice.picture} size={size} label={choice.label} />
      <span className="font-display text-[22px] font-semibold leading-tight">{choice.label}</span>
    </button>
  );
}
