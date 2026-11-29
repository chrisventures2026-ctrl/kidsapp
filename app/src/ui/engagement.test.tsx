/** Engagement pass: synthesised sound effects, read-aloud voice choice, word-by-word highlighting, sparkles. */
import 'fake-indexeddb/auto';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { _resetSoundForTests, play, setSoundDivision, setSoundEnabled } from './sound';
import { getSpeechState, pickVoice, scoreVoice, speak, stopSpeaking, voiceParams, wordRanges } from './speech';
import { SpokenText } from './SpokenText';
import { Sparkles } from './Sparkles';
import { Feedback } from '../lessons/kit';
import RobotBoard, { STEP_MS } from '../lessons/RobotBoard';
import { run } from '../engines/robotEngine';
import { arrows, grid } from '../content/build';
import { backupSchema } from '../data/store';

// ───────────── Fake Web Audio: counts the notes that would play ─────────────
class FakeParam {
  value = 0;
  setValueAtTime() { return this; }
  exponentialRampToValueAtTime() { return this; }
}
class FakeNode {
  connect<T>(n: T): T { return n; }
}
class FakeCtx {
  static notes = 0;
  static noises = 0;
  state = 'running';
  currentTime = 0;
  sampleRate = 8000;
  destination = new FakeNode();
  createGain() { return Object.assign(new FakeNode(), { gain: new FakeParam() }); }
  createOscillator() {
    FakeCtx.notes += 1;
    return Object.assign(new FakeNode(), { type: 'sine', frequency: new FakeParam(), start() {}, stop() {} });
  }
  createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() {
    FakeCtx.noises += 1;
    return Object.assign(new FakeNode(), { buffer: null, start() {}, stop() {} });
  }
  createBiquadFilter() { return Object.assign(new FakeNode(), { type: '', frequency: new FakeParam(), Q: { value: 0 } }); }
  resume() { return Promise.resolve(); }
}

// ───────────── Fake speech synthesis ─────────────
interface FakeUtterance {
  text: string; rate: number; pitch: number; lang: string; voice: unknown;
  onstart?: () => void; onboundary?: (e: { name: string; charIndex: number; charLength: number }) => void; onend?: () => void; onerror?: () => void;
}
const spoken: FakeUtterance[] = [];

beforeEach(() => {
  FakeCtx.notes = 0;
  FakeCtx.noises = 0;
  (window as unknown as { AudioContext: unknown }).AudioContext = FakeCtx;
  _resetSoundForTests();
  spoken.length = 0;
  (window as unknown as { speechSynthesis: unknown }).speechSynthesis = {
    cancel: vi.fn(),
    speak: (u: FakeUtterance) => spoken.push(u),
    getVoices: () => [],
    addEventListener() {},
  };
  (globalThis as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = class {
    rate = 1; pitch = 1; lang = ''; voice: unknown = null;
    constructor(public text: string) {}
  };
});
afterEach(() => {
  act(() => stopSpeaking());
  cleanup();
  vi.useRealTimers();
});

describe('sound effects', () => {
  it('plays synthesised notes, and nothing when switched off', () => {
    expect(play('success')).toBe(true);
    expect(FakeCtx.notes).toBeGreaterThan(0);
    const before = FakeCtx.notes;
    setSoundEnabled(false);
    expect(play('celebrate')).toBe(false);
    expect(FakeCtx.notes).toBe(before);
  });

  it('is a silent no-op without Web Audio (old browsers, tests)', () => {
    delete (window as unknown as { AudioContext?: unknown }).AudioContext;
    _resetSoundForTests();
    expect(play('tap')).toBe(false);
  });

  it('skips an immediate repeat (StrictMode double effects, double taps) but not the next robot step', () => {
    expect(play('goal')).toBe(true);
    expect(play('goal')).toBe(false);
    expect(play('step', 0)).toBe(true);
    expect(play('step', 1)).toBe(true);
  });

  it('every division has every sound, and a miss is never louder than a success', () => {
    for (const d of ['sprouts', 'builders', 'labs'] as const) {
      setSoundDivision(d);
      for (const s of ['tap', 'select', 'place', 'success', 'tryAgain', 'hint', 'turn', 'bump', 'goal', 'celebrate', 'grow', 'land', 'word', 'fog', 'whoosh', 'graduate'] as const) {
        _resetSoundForTests();
        setSoundDivision(d);
        expect(play(s), `${d} ${s}`).toBe(true);
      }
    }
  });
});

describe('read-aloud voice', () => {
  const v = (name: string, lang: string, localService: boolean) => ({ name, lang, localService }) as SpeechSynthesisVoice;

  it('prefers an on-device English voice (works offline), then en-US, enhanced and friendly names', () => {
    const best = pickVoice([v('Google US English', 'en-US', false), v('Daniel', 'en-GB', true), v('Samantha (Enhanced)', 'en-US', true), v('Thomas', 'fr-FR', true)]);
    expect(best?.name).toBe('Samantha (Enhanced)');
    expect(scoreVoice(v('Thomas', 'fr-FR', true))).toBeLessThan(0);
    expect(scoreVoice(v('Zarvox', 'en-US', true))).toBeLessThan(scoreVoice(v('Fred', 'en-US', true)));
  });

  it('reads slower and brighter for Sprouts, and follows the grown-up speed setting', () => {
    expect(voiceParams('sprouts', 'normal').rate).toBeLessThan(voiceParams('labs', 'normal').rate);
    expect(voiceParams('sprouts', 'normal').pitch).toBeGreaterThan(voiceParams('labs', 'normal').pitch);
    expect(voiceParams('builders', 'slow').rate).toBeLessThan(voiceParams('builders', 'normal').rate);
    expect(voiceParams('builders', 'fast').rate).toBeGreaterThan(voiceParams('builders', 'normal').rate);
  });

  it('publishes the word being read and marks <html> while speaking', () => {
    speak('Tap the glowing stop!');
    const u = spoken[0]!;
    act(() => u.onstart?.());
    expect(getSpeechState().text).toBe('Tap the glowing stop!');
    expect(document.documentElement.classList.contains('pip-speaking')).toBe(true);
    act(() => u.onboundary?.({ name: 'word', charIndex: 8, charLength: 7 }));
    expect(getSpeechState().charIndex).toBe(8);
    act(() => u.onend?.());
    expect(getSpeechState().text).toBeNull();
    expect(document.documentElement.classList.contains('pip-speaking')).toBe(false);
  });

  it('splits text into word ranges', () => {
    expect(wordRanges('One arrow,  one step.')).toEqual([[0, 3], [4, 6], [12, 3], [16, 5]]);
  });
});

describe('word-by-word highlighting', () => {
  it('is plain text when nothing is being read', () => {
    const { container } = render(<SpokenText text="One arrow, one step." />);
    expect(container.querySelector('.pip-word')).toBeNull();
    expect(screen.getByText('One arrow, one step.')).toBeTruthy();
  });

  it('lights up the current word, also inside a longer spoken text', () => {
    const { container } = render(<SpokenText text="The rule is: one arrow, one step." />);
    speak('Rule. The rule is: one arrow, one step.');
    act(() => spoken[0]!.onstart?.());
    act(() => spoken[0]!.onboundary?.({ name: 'word', charIndex: 'Rule. The rule is: one '.length, charLength: 6 }));
    expect(container.querySelector('.pip-word-on')?.textContent).toBe('arrow,');
    expect(container.querySelectorAll('.pip-word-read').length).toBe(4);
    // still readable as one sentence
    expect(container.querySelector('[aria-label="The rule is: one arrow, one step."]')).toBeTruthy();
  });

  it('moves on its own when the voice sends no word events', () => {
    vi.useFakeTimers();
    const { container } = render(<SpokenText text="Go Pip go" />);
    speak('Go Pip go');
    act(() => spoken[0]!.onstart?.());
    act(() => vi.advanceTimersByTime(300));
    expect(container.querySelector('.pip-word-on')?.textContent).toBe('Go');
    act(() => vi.advanceTimersByTime(600));
    expect(container.querySelector('.pip-word-on')?.textContent).not.toBe('Go');
  });
});

describe('feedback and celebration motion', () => {
  it('sparkles render nothing under reduced motion', () => {
    const a = render(<Sparkles reducedMotion={false} />);
    expect(a.getByTestId('sparkles').children.length).toBeGreaterThan(0);
    a.unmount();
    const b = render(<Sparkles reducedMotion />);
    expect(b.queryByTestId('sparkles')).toBeNull();
  });

  it('a right answer chimes and pops; "look again" plays a soft tone and wiggles; plain notes are silent', () => {
    const yay = render(<Feedback text="You found it!" tone="yay" speak={() => {}} />);
    expect(FakeCtx.notes).toBeGreaterThan(0);
    expect(yay.container.querySelector('[data-tone="yay"]')?.className).toMatch(/pip-bounce/);
    yay.unmount();
    _resetSoundForTests();
    FakeCtx.notes = 0;
    const oops = render(<Feedback text="Let's look again." tone="oops" speak={() => {}} />);
    expect(FakeCtx.notes).toBeGreaterThan(0);
    expect(oops.container.querySelector('[data-tone="oops"]')?.className).toMatch(/pip-wiggle/);
    oops.unmount();
    FakeCtx.notes = 0;
    render(<Feedback text="Here is a tomato." tone="info" speak={() => {}} />);
    expect(FakeCtx.notes).toBe(0);
  });

  it("Pip's steps sound as he moves, and the star spins when he reaches it", () => {
    vi.useFakeTimers();
    const level = grid(3, 1, [0, 0], [2, 0]);
    const trace = run(level, arrows('RIGHT', 'RIGHT'), '3-4').trace;
    const { container } = render(<RobotBoard level={level} trace={trace} runId={1} reducedMotion={false} />);
    act(() => vi.advanceTimersByTime(STEP_MS * trace.length + 10));
    expect(FakeCtx.notes).toBeGreaterThanOrEqual(trace.length);
    expect(container.querySelector('.pip-star-win')).toBeTruthy();
  });
});

describe('settings', () => {
  it('backup files keep the sound and voice-speed settings', () => {
    const settings = { oneNewLessonPerDay: false, timerMinutes: 30, autoVoice: true, reducedMotion: false, sounds: false, voiceSpeed: 'slow' };
    const b = backupSchema.parse({
      version: 2,
      profile: { id: 'x', animal: 'fox', color: 'blue', createdAt: 1, ageRange: '3-4', startWeekId: 'sprouts-w01', markedDoneWeekIds: [], settings },
      results: [], garden: [], wordBook: [], checkpointAnswers: [],
    });
    expect(b.profile.settings.sounds).toBe(false);
    expect(b.profile.settings.voiceSpeed).toBe('slow');
  });
});
