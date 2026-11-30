/**
 * Read-aloud. The requirements call for pre-recorded audio (D: "Pre-recorded audio; device voice only as backup").
 *
 * - Recorded voice first: every sentence the app can say is pre-rendered in two voices (public/voice/<voice>/, made
 *   by scripts/voice/). A text plays from recordings only when every one of its sentences has a file; otherwise
 *   (a sentence with a number or a child's answer in it, files not reachable, audio blocked) the whole text is read
 *   by the device voice, so one text never switches voice halfway. The child picks the voice on the path screen
 *   (ProfileSettings.voice; Warm by default).
 * - Device voice as backup: picks the best on-device English voice (local voices first, so it keeps working offline; "Enhanced"/"Premium"
 *   voices preferred). Rate and pitch follow the division: slower and a little brighter for Sprouts.
 * - A grown-up can make the voice slower or faster (ProfileSettings.voiceSpeed).
 * - Publishes what is being read and which word is current, so text on screen can highlight each word as it is
 *   spoken (SpokenText) and the talking character can move its mouth (<html class="pip-speaking">).
 *
 * The parent-lock question must NEVER be passed to speak() (parentGate.ts).
 */
import { useSyncExternalStore } from 'react';
import type { DivisionId } from '../contracts';
import { speechSentences, voiceKey, type RecordedVoice, type VoiceChoice } from './voiceLines';

export type VoiceSpeed = 'slow' | 'normal' | 'fast';

const DIVISION_VOICE: Record<DivisionId, { rate: number; pitch: number }> = {
  sprouts: { rate: 0.86, pitch: 1.12 },
  builders: { rate: 0.94, pitch: 1.05 },
  labs: { rate: 1.0, pitch: 1.0 },
};
const SPEED: Record<VoiceSpeed, number> = { slow: 0.82, normal: 1, fast: 1.15 };
/** Playback rate of the recordings (rendered at a calm 0.95): a little slower for Sprouts, a little quicker for Labs. */
const RECORDED_RATE: Record<DivisionId, number> = { sprouts: 0.92, builders: 1.0, labs: 1.05 };

let speed: VoiceSpeed = 'normal';
let division: DivisionId = 'sprouts';
let voice: SpeechSynthesisVoice | null | undefined; // undefined = not picked yet

export function setVoiceSpeed(s: VoiceSpeed): void {
  speed = s;
}
export function setSpeechDivision(d: DivisionId): void {
  division = d;
}

/** Playback rate of a recording for a division and speed (exported for tests). */
export function recordedRate(d: DivisionId, s: VoiceSpeed): number {
  return Math.round(RECORDED_RATE[d] * SPEED[s] * 100) / 100;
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

// ───────────── Recorded voice ─────────────

let voiceChoice: VoiceChoice = 'heart';
/** Which sentences each voice has a file for (voice/<voice>/keys.json), loaded on first use. */
const recorded: Partial<Record<RecordedVoice, Set<string>>> = {};
const pending: Partial<Record<RecordedVoice, Promise<void>>> = {};
const KEYS_WAIT_MS = 2500;

function voiceUrl(v: RecordedVoice, file: string): string {
  return new URL(`voice/${v}/${file}`, document.baseURI).href;
}

function loadKeys(v: RecordedVoice): Promise<void> {
  if (recorded[v] || typeof fetch === 'undefined' || typeof document === 'undefined' || import.meta.env.MODE === 'test') return Promise.resolve();
  return (pending[v] ??= (async () => {
    try {
      const url = voiceUrl(v, 'keys.json');
      let r = await fetch(url).catch(() => undefined);
      // Server down or an error page instead of the list (a dropped tunnel answers 530): use the copy saved offline.
      if (!r?.ok) r = typeof caches === 'undefined' ? undefined : await caches.match(url);
      if (!r?.ok) throw new Error('voice list not reachable');
      recorded[v] = new Set((await r.json()) as string[]);
    } catch {
      /* not reachable: the device voice reads for now, and the next text tries again */
    } finally {
      delete pending[v];
    }
  })());
}

/** The voice Pip reads with: one of the recorded voices, or the device's own. Resolves once that voice is ready. */
export function setVoiceChoice(v: VoiceChoice): Promise<void> {
  voiceChoice = v;
  return v === 'device' ? Promise.resolve() : loadKeys(v);
}
export function getVoiceChoice(): VoiceChoice {
  return voiceChoice;
}
export function _setRecordedKeysForTests(v: RecordedVoice, keys: readonly string[] | null): void {
  if (keys) recorded[v] = new Set(keys);
  else delete recorded[v];
}

/** The recording for each sentence of `text`, or null when any sentence has none (then the device voice reads it). */
export function recordedPlan(text: string, keys: ReadonlySet<string>): { sentence: string; key: string }[] | null {
  const plan = speechSentences(text).map((sentence) => ({ sentence, key: voiceKey(sentence) }));
  return plan.length && plan.every((p) => keys.has(p.key)) ? plan : null;
}

/** Texts the device voice had to read because a sentence has no recording (dev builds; see scripts/voice/README). */
const misses = new Set<string>();
if (typeof window !== 'undefined' && import.meta.env.DEV) (window as unknown as { __pipVoiceMisses: Set<string> }).__pipVoiceMisses = misses;

let audioEl: HTMLAudioElement | null = null;
let unlocked = false;
function audio(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  audioEl ??= new Audio();
  return audioEl;
}
/** iPad Safari only lets an audio element play after a tap: the first tap plays a silent clip on it (App.tsx). */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
export function unlockVoice(): void {
  const a = audio();
  if (!a || unlocked || import.meta.env.MODE === 'test') return;
  unlocked = true;
  try {
    a.src = SILENCE;
    void a.play()?.catch(() => {});
  } catch {
    /* ignore */
  }
}

let gapTimer: number | undefined;
let frame: number | undefined;

/** Plays the recordings one sentence after another and moves the word highlight through each one. */
function playRecorded(text: string, voice: RecordedVoice, plan: { sentence: string; key: string }[], token: number, rate: number) {
  const a = audio()!;
  const words = wordRanges(text);
  let w = 0;
  const parts = plan.map((p) => {
    const n = p.sentence.split(/\s+/).filter(Boolean).length;
    const mine = words.slice(w, w + n);
    w += n;
    // time share of each word: its length, plus a little for the pause after a comma or full stop
    const weights = mine.map(([st, len]) => len + 2 + (/[.!?…:]$/.test(text.slice(st, st + len)) ? 4 : /[,;]$/.test(text.slice(st, st + len)) ? 2 : 0));
    return { ...p, words: mine, weights, total: weights.reduce((x, y) => x + y, 0) };
  });
  const finish = () => {
    if (token !== utterToken) return;
    if (frame !== undefined) cancelAnimationFrame(frame);
    setState({ text: null, charIndex: -1, charLength: 0 });
  };
  const fallBack = (from: number) => {
    if (token !== utterToken) return;
    if (frame !== undefined) cancelAnimationFrame(frame);
    a.onended = a.onerror = null;
    speakDevice(from === 0 ? text : parts.slice(from).map((p) => p.sentence).join(' '), token, {});
  };
  let i = 0;
  const highlight = () => {
    if (token !== utterToken) return;
    const part = parts[i];
    const d = a.duration;
    if (part && part.words.length && Number.isFinite(d) && d > 0) {
      let at = (a.currentTime / d) * part.total;
      let k = 0;
      while (k < part.words.length - 1 && at > part.weights[k]!) at -= part.weights[k++]!;
      const [st, len] = part.words[k]!;
      if (state.charIndex !== st) setState({ text, charIndex: st, charLength: len });
    }
    frame = requestAnimationFrame(highlight);
  };
  const next = () => {
    if (token !== utterToken) return;
    if (i >= parts.length) return finish();
    const part = parts[i]!;
    a.onended = () => {
      if (token !== utterToken) return;
      i += 1;
      gapTimer = window.setTimeout(next, 120);
    };
    a.onerror = () => fallBack(i);
    a.src = voiceUrl(voice, `${part.key}.mp3`);
    a.playbackRate = rate;
    a.preservesPitch = true;
    // fetch the next sentence while this one plays, so there is no wait between them
    if (parts[i + 1]) void fetch(voiceUrl(voice, `${parts[i + 1]!.key}.mp3`)).catch(() => {});
    const p = a.play();
    if (p) p.catch((e: unknown) => (e instanceof DOMException && e.name === 'AbortError' ? undefined : fallBack(i)));
  };
  setState({ text, charIndex: -1, charLength: 0 });
  next();
  frame = requestAnimationFrame(highlight);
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

/** Stops whatever is being read (both voices), without clearing the on-screen state. */
function stopAll() {
  try {
    synth()?.cancel();
  } catch {
    /* ignore */
  }
  if (audioEl) {
    audioEl.onended = audioEl.onerror = null;
    try {
      audioEl.pause();
    } catch {
      /* ignore */
    }
  }
  if (typeof window !== 'undefined') {
    window.clearTimeout(fallbackTimer);
    window.clearTimeout(gapTimer);
    if (frame !== undefined) cancelAnimationFrame(frame);
  }
}

export function speak(text: string, opts: { rate?: number } = {}): void {
  try {
    stopAll();
    const token = ++utterToken;
    if (voiceChoice !== 'device') {
      const v = voiceChoice;
      const keys = recorded[v];
      if (!keys) {
        const loading = loadKeys(v);
        if (pending[v]) {
          // The list of recordings is still on its way: wait for it (briefly) rather than read with the device voice.
          void Promise.race([loading, new Promise((r) => setTimeout(r, KEYS_WAIT_MS))]).then(() => {
            if (token !== utterToken) return;
            const plan = recorded[v] ? recordedPlan(text, recorded[v]) : null;
            if (plan && audio()) playRecorded(text, v, plan, token, opts.rate ?? recordedRate(division, speed));
            else speakDevice(text, token, opts);
          });
          return;
        }
      }
      const plan = keys ? recordedPlan(text, keys) : null;
      if (plan && audio()) return playRecorded(text, voiceChoice, plan, token, opts.rate ?? recordedRate(division, speed));
      if (keys) misses.add(text);
    }
    speakDevice(text, token, opts);
  } catch {
    /* audio is an enhancement; never crash a lesson over it */
  }
}

/** Reads `text` with the device's speech synthesis (the backup voice). */
function speakDevice(text: string, token: number, opts: { rate?: number }): void {
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === 'undefined') {
    if (state.text !== null) setState({ text: null, charIndex: -1, charLength: 0 });
    return;
  }
  try {
    s.cancel();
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
    /* ignore */
  }
}

export function stopSpeaking(): void {
  stopAll();
  utterToken += 1;
  if (state.text !== null) setState({ text: null, charIndex: -1, charLength: 0 });
}
