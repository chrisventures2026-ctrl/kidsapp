/**
 * Sound effects, synthesised with the Web Audio API: no audio files, nothing to download, works offline.
 *
 * Design rules (DESIGN §4.3, §10): soft and short, never a buzzer or an alarm. A miss gets a gentle "hmm" tone,
 * a success a small chime. Each division has its own voice: Sprouts bubbly and warm, Builders wooden clicks and
 * dings, Labs quiet ticks. A grown-up can switch sound effects off (ProfileSettings.sounds).
 *
 * iPad Safari only plays audio after a user gesture, so `unlockAudio()` is called from the first tap (App.tsx).
 * Everything is a no-op where Web Audio is missing (tests, old browsers).
 */
import type { DivisionId } from '../contracts';

export type SoundName =
  | 'tap' // any button
  | 'select' // picked a card / chip
  | 'place' // dropped into a basket / slot
  | 'success' // right answer, puzzle solved
  | 'tryAgain' // calm "look again"
  | 'hint' // a hint appears
  | 'step' // Pip takes one step (pitch rises with the step number)
  | 'turn' // Pip turns on the spot
  | 'bump' // Pip bumps a wall (soft boing)
  | 'goal' // Pip reaches the star
  | 'celebrate' // lesson finished
  | 'grow' // the plant / part grows
  | 'land' // it lands in the collection
  | 'word' // a new word of the week
  | 'fog' // tapped a stop that is not reached yet (soft puff)
  | 'whoosh' // screen change
  | 'graduate'; // graduation moment

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let division: DivisionId = 'sprouts';
const lastPlayed = new Map<string, number>();

/** Quieter as children get older. */
const DIVISION_VOLUME: Record<DivisionId, number> = { sprouts: 0.5, builders: 0.42, labs: 0.3 };

type AudioCtor = typeof AudioContext;
function audioCtor(): AudioCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** Turn effects on/off (grown-up setting). */
export function setSoundEnabled(on: boolean): void {
  enabled = on;
}
export function soundEnabled(): boolean {
  return enabled;
}
/** The division whose sound set plays (follows `<html data-division>`). */
export function setSoundDivision(d: DivisionId): void {
  division = d;
  if (master && ctx) master.gain.setValueAtTime(DIVISION_VOLUME[d], ctx.currentTime);
}

/** Create / resume the audio context. Call from a user gesture (first tap). Safe to call often. */
export function unlockAudio(): void {
  if (!enabled) return;
  try {
    if (!ctx) {
      const C = audioCtor();
      if (!C) return;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = DIVISION_VOLUME[division];
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
    master = null;
  }
}

interface ToneOpts {
  type?: OscillatorType;
  gain?: number;
  attack?: number;
  /** Glide to this frequency over the note. */
  slideTo?: number;
  /** Add a quiet octave-up partial for a bell-like colour. */
  bell?: boolean;
}

function tone(freq: number, at: number, dur: number, o: ToneOpts = {}): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, at);
  if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, at + dur);
  const peak = o.gain ?? 0.3;
  const attack = o.attack ?? 0.008;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.02);
  if (o.bell) tone(freq * 2, at, dur * 0.7, { type: 'sine', gain: peak * 0.25, attack });
}

function noise(at: number, dur: number, { gain = 0.12, freq = 1800, q = 0.8, sweepTo }: { gain?: number; freq?: number; q?: number; sweepTo?: number } = {}): void {
  if (!ctx || !master) return;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(freq, at);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, at + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f).connect(g).connect(master);
  src.start(at);
  src.stop(at + dur + 0.02);
}

// Notes (Hz). A major pentatonic keeps every combination pleasant.
const N = { C4: 261.6, D4: 293.7, E4: 329.6, G4: 392, A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784, A5: 880, C6: 1046.5, E6: 1318.5 };
const STEP_SCALE = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6];

type Player = (t: number, arg: number) => void;

const SPROUTS: Record<SoundName, Player> = {
  tap: (t) => tone(620, t, 0.09, { slideTo: 900, gain: 0.18 }),
  select: (t) => { tone(N.E5, t, 0.08, { gain: 0.18 }); tone(N.A5, t + 0.06, 0.1, { gain: 0.18 }); },
  place: (t) => tone(420, t, 0.14, { slideTo: 260, gain: 0.25, type: 'triangle' }),
  success: (t) => [N.C5, N.E5, N.G5].forEach((f, i) => tone(f, t + i * 0.09, 0.32, { gain: 0.24, bell: true })),
  tryAgain: (t) => { tone(N.G4, t, 0.16, { type: 'triangle', gain: 0.16 }); tone(N.E4, t + 0.13, 0.24, { type: 'triangle', gain: 0.14 }); },
  hint: (t) => [N.G5, N.C6].forEach((f, i) => tone(f, t + i * 0.07, 0.2, { gain: 0.12, bell: true })),
  step: (t, i) => tone(STEP_SCALE[i % STEP_SCALE.length]!, t, 0.12, { gain: 0.16, type: 'triangle' }),
  turn: (t) => tone(500, t, 0.1, { slideTo: 700, gain: 0.12, type: 'triangle' }),
  bump: (t) => tone(220, t, 0.32, { slideTo: 150, gain: 0.22, type: 'sine' }),
  goal: (t) => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, t + i * 0.08, 0.36, { gain: 0.22, bell: true })),
  celebrate: (t) => [N.C5, N.E5, N.G5, N.E5, N.C6].forEach((f, i) => tone(f, t + i * 0.11, 0.42, { gain: 0.2, bell: true })),
  grow: (t) => tone(300, t, 0.9, { slideTo: 900, gain: 0.12, type: 'sine', attack: 0.2 }),
  land: (t) => { tone(N.E6, t, 0.3, { gain: 0.16, bell: true }); tone(N.C6, t + 0.08, 0.4, { gain: 0.12, bell: true }); },
  word: (t) => [N.G4, N.C5, N.E5].forEach((f, i) => tone(f, t + i * 0.1, 0.3, { gain: 0.2, bell: true })),
  fog: (t) => noise(t, 0.35, { gain: 0.08, freq: 700, sweepTo: 300 }),
  whoosh: (t) => noise(t, 0.28, { gain: 0.05, freq: 600, sweepTo: 2400, q: 0.6 }),
  graduate: (t) => [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E6].forEach((f, i) => tone(f, t + i * 0.16, 0.6, { gain: 0.2, bell: true })),
};

/** Builders: workshop clicks and dings. */
const BUILDERS: Record<SoundName, Player> = {
  ...SPROUTS,
  tap: (t) => { noise(t, 0.04, { gain: 0.14, freq: 2400, q: 3 }); tone(880, t, 0.04, { gain: 0.06, type: 'square' }); },
  select: (t) => { noise(t, 0.04, { gain: 0.12, freq: 3000, q: 3 }); tone(N.A5, t + 0.03, 0.09, { gain: 0.12, type: 'triangle' }); },
  place: (t) => { noise(t, 0.06, { gain: 0.16, freq: 900, q: 2 }); tone(180, t, 0.1, { gain: 0.14, type: 'triangle' }); },
  step: (t, i) => { noise(t, 0.03, { gain: 0.1, freq: 3200, q: 4 }); tone(STEP_SCALE[i % STEP_SCALE.length]!, t, 0.09, { gain: 0.1, type: 'square' }); },
  turn: (t) => [0, 0.04, 0.08].forEach((d) => noise(t + d, 0.03, { gain: 0.1, freq: 2600, q: 4 })),
  bump: (t) => { noise(t, 0.1, { gain: 0.14, freq: 500, q: 1.5 }); tone(180, t, 0.25, { slideTo: 120, gain: 0.16 }); },
};

/** Labs: quiet, minimal. */
const LABS: Record<SoundName, Player> = {
  ...SPROUTS,
  tap: (t) => tone(1400, t, 0.035, { gain: 0.08 }),
  select: (t) => tone(1100, t, 0.06, { gain: 0.1 }),
  place: (t) => tone(500, t, 0.08, { gain: 0.12, type: 'triangle' }),
  success: (t) => { tone(N.E5, t, 0.28, { gain: 0.16, bell: true }); tone(N.A5, t + 0.1, 0.36, { gain: 0.16, bell: true }); },
  tryAgain: (t) => tone(N.E4, t, 0.22, { type: 'triangle', gain: 0.1 }),
  hint: (t) => tone(N.A5, t, 0.2, { gain: 0.08, bell: true }),
  step: (t, i) => tone(STEP_SCALE[i % STEP_SCALE.length]! * 2, t, 0.05, { gain: 0.06 }),
  turn: (t) => tone(1600, t, 0.04, { gain: 0.05 }),
  celebrate: (t) => [N.C5, N.G5, N.C6].forEach((f, i) => tone(f, t + i * 0.1, 0.4, { gain: 0.14, bell: true })),
  word: (t) => [N.E5, N.A5].forEach((f, i) => tone(f, t + i * 0.09, 0.26, { gain: 0.12, bell: true })),
};

const SETS: Record<DivisionId, Record<SoundName, Player>> = { sprouts: SPROUTS, builders: BUILDERS, labs: LABS };

/** Minimum gap before the same sound plays again (StrictMode double effects, fast double taps). */
const DEDUPE_MS: Partial<Record<SoundName, number>> = { step: 40, tap: 50 };

/**
 * Play a sound effect. `arg` is a number some sounds use (step index). `delayMs` schedules it ahead (sequences).
 * Returns whether it was scheduled.
 */
export function play(name: SoundName, arg = 0, delayMs = 0): boolean {
  if (!enabled) return false;
  if (!ctx) unlockAudio();
  if (!ctx || !master) return false;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const key = name === 'step' ? `${name}:${arg}` : name;
  const prev = lastPlayed.get(key) ?? -Infinity;
  if (now - prev < (DEDUPE_MS[name] ?? 120)) return false;
  lastPlayed.set(key, now);
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    SETS[division][name](ctx.currentTime + 0.01 + delayMs / 1000, arg);
    return true;
  } catch {
    return false; // sound is an enhancement; never break a lesson over it
  }
}

/** Test hook: forget the context so a test can install a fake one. */
export function _resetSoundForTests(): void {
  ctx = null;
  master = null;
  lastPlayed.clear();
  enabled = true;
  division = 'sprouts';
}
