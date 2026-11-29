/**
 * Read-aloud. The requirements call for pre-recorded audio (D: "Pre-recorded audio; device voice only as backup").
 * No recordings exist yet, so the app uses the device voice (assumption A6).
 *
 * - Picks the best on-device English voice (local voices first, so it keeps working offline; "Enhanced"/"Premium"
 *   voices preferred). Rate and pitch follow the division: slower and a little brighter for Sprouts.
 * - A grown-up can make the voice slower or faster (ProfileSettings.voiceSpeed).
 * - Publishes what is being read and which word is current, so text on screen can highlight each word as it is
 *   spoken (SpokenText) and the talking character can move its mouth (<html class="pip-speaking">).
 *
 * The parent-lock question must NEVER be passed to speak() (parentGate.ts).
 */
import { useSyncExternalStore } from 'react';
import type { DivisionId } from '../contracts';

export type VoiceSpeed = 'slow' | 'normal' | 'fast';

const DIVISION_VOICE: Record<DivisionId, { rate: number; pitch: number }> = {
  sprouts: { rate: 0.86, pitch: 1.12 },
  builders: { rate: 0.94, pitch: 1.05 },
  labs: { rate: 1.0, pitch: 1.0 },
};
const SPEED: Record<VoiceSpeed, number> = { slow: 0.82, normal: 1, fast: 1.15 };

let speed: VoiceSpeed = 'normal';
let division: DivisionId = 'sprouts';
let voice: SpeechSynthesisVoice | null | undefined; // undefined = not picked yet

export function setVoiceSpeed(s: VoiceSpeed): void {
  speed = s;
}
export function setSpeechDivision(d: DivisionId): void {
  division = d;
}

/** Voice settings for a division and speed (exported for tests). */
export function voiceParams(d: DivisionId, s: VoiceSpeed): { rate: number; pitch: number } {
  const v = DIVISION_VOICE[d];
  return { rate: Math.round(v.rate * SPEED[s] * 100) / 100, pitch: v.pitch };
}

/** Friendly, clear voices that ship on iPad / Mac / Windows / Android, best first. */
const PREFERRED = [/samantha/i, /ava/i, /allison/i, /susan/i, /karen/i, /moira/i, /tessa/i, /serena/i, /kate/i, /aria/i, /jenny/i, /zira/i, /google us english/i];

/** Score a voice: on-device first (offline), English, en-US, enhanced quality, then a known friendly name. */
export function scoreVoice(v: Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>): number {
  if (!/^en([-_]|$)/i.test(v.lang)) return -1;
  let s = 0;
  if (v.localService) s += 100;
  if (/^en[-_]us$/i.test(v.lang)) s += 20;
  if (/enhanced|premium|natural|neural/i.test(v.name)) s += 15;
  const i = PREFERRED.findIndex((re) => re.test(v.name));
  if (i >= 0) s += 30 - i;
  if (/compact|novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|wobble/i.test(v.name)) s -= 200;
  return s;
}

export function pickVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const sc = scoreVoice(v);
    if (sc > bestScore) {
      best = v;
      bestScore = sc;
    }
  }
  return best;
}

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis ? window.speechSynthesis : null;
}

function currentVoice(): SpeechSynthesisVoice | null {
  const s = synth();
  if (!s) return null;
  if (voice === undefined || voice === null) {
    const vs = s.getVoices?.() ?? [];
    if (vs.length) voice = pickVoice(vs);
  }
  return voice ?? null;
}
if (typeof window !== 'undefined' && synth()) {
  try {
    synth()!.addEventListener?.('voiceschanged', () => {
      voice = undefined;
    });
  } catch {
    /* ignore */
  }
}

// ───────────── What is being read now (for word highlighting and the talking mouth) ─────────────

export interface SpeechState {
  /** The text being read, or null. */
  text: string | null;
  /** Start and length of the word being read inside `text` (−1 before the first word). */
  charIndex: number;
  charLength: number;
}

let state: SpeechState = { text: null, charIndex: -1, charLength: 0 };
const listeners = new Set<() => void>();
function setState(s: SpeechState) {
  state = s;
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('pip-speaking', s.text !== null);
  for (const l of listeners) l();
}
export function subscribeSpeech(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function getSpeechState(): SpeechState {
  return state;
}
/** React hook: re-renders when the spoken word changes. */
export function useSpeech(): SpeechState {
  return useSyncExternalStore(subscribeSpeech, getSpeechState, getSpeechState);
}

/** Word ranges of a text: [start, length] for every run of non-space characters. */
export function wordRanges(text: string): [number, number][] {
  const out: [number, number][] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push([m.index, m[0].length]);
  return out;
}

let fallbackTimer: number | undefined;
let sawBoundary = false;

/** Some voices send no word events: estimate the timing from the rate so the highlight still moves. */
function startFallback(text: string, rate: number, token: number) {
  window.clearTimeout(fallbackTimer);
  const words = wordRanges(text);
  let i = 0;
  const msPerChar = 62 / rate;
  const next = () => {
    if (token !== utterToken || sawBoundary || i >= words.length) return;
    const [start, len] = words[i]!;
    setState({ text, charIndex: start, charLength: len });
    i += 1;
    // pauses after sentence punctuation feel natural
    const pause = /[.!?…:]$/.test(text.slice(start, start + len)) ? 260 : /[,;]$/.test(text.slice(start, start + len)) ? 120 : 0;
    fallbackTimer = window.setTimeout(next, 90 + len * msPerChar + pause);
  };
  fallbackTimer = window.setTimeout(next, 250);
}

let utterToken = 0;

export function speak(text: string, opts: { rate?: number } = {}): void {
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === 'undefined') return;
  try {
    s.cancel();
    window.clearTimeout(fallbackTimer);
    const token = ++utterToken;
    const u = new SpeechSynthesisUtterance(text);
    const p = voiceParams(division, speed);
    u.rate = opts.rate ?? p.rate;
    u.pitch = p.pitch;
    const v = currentVoice();
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else u.lang = 'en-US';
    sawBoundary = false;
    u.onstart = () => {
      if (token !== utterToken) return;
      setState({ text, charIndex: -1, charLength: 0 });
      startFallback(text, u.rate, token);
    };
    u.onboundary = (e: SpeechSynthesisEvent) => {
      if (token !== utterToken || e.name === 'sentence') return;
      sawBoundary = true;
      const len = e.charLength || (text.slice(e.charIndex).match(/^\S+/)?.[0].length ?? 0);
      setState({ text, charIndex: e.charIndex, charLength: len });
    };
    const end = () => {
      if (token !== utterToken) return;
      window.clearTimeout(fallbackTimer);
      setState({ text: null, charIndex: -1, charLength: 0 });
    };
    u.onend = end;
    u.onerror = end;
    s.speak(u);
  } catch {
    /* audio is an enhancement; never crash a lesson over it */
  }
}

export function stopSpeaking(): void {
  try {
    synth()?.cancel();
  } catch {
    /* ignore */
  }
  utterToken += 1;
  if (typeof window !== 'undefined') window.clearTimeout(fallbackTimer);
  if (state.text !== null) setState({ text: null, charIndex: -1, charLength: 0 });
}
