/** Recorded voice: sentence keys, coverage of the recording script, and speak() choosing recording vs device voice. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { content } from '../content';
import { stories } from '../content/stories';
import lines from '../../scripts/voice/lines.json';
import heartKeys from '../../public/voice/heart/keys.json';
import bellaKeys from '../../public/voice/bella/keys.json';
import { RECORDED_VOICES, speechSentences, voiceKey } from './voiceLines';
import { _setRecordedKeysForTests, getSpeechState, recordedPlan, recordedRate, setVoiceChoice, speak, stopSpeaking } from './speech';

const scriptKeys = new Set(lines.map((l) => l.key));

describe('sentence keys', () => {
  it('are stable: changing voiceKey() would orphan every recording', () => {
    expect(voiceKey("Let's look again.")).toBe('vckdbv');
    expect(voiceKey('Let’s  look again. ')).toBe('vckdbv'); // curly quote and spaces tidied
  });

  it('split text into sentences the same way for the generator and the app', () => {
    expect(speechSentences('All six done!  AI learns from examples. Good examples help it learn.')).toEqual([
      'All six done!',
      'AI learns from examples.',
      'Good examples help it learn.',
    ]);
  });

  it('a text is recorded only when every sentence is', () => {
    const keys = new Set([voiceKey('All six done!'), voiceKey('Good examples help.')]);
    expect(recordedPlan('All six done! Good examples help.', keys)?.map((p) => p.sentence)).toEqual(['All six done!', 'Good examples help.']);
    expect(recordedPlan('All six done! You got 3 stars.', keys)).toBeNull();
  });

  it('Sprouts hear the recordings a little slower, Labs a little quicker', () => {
    expect(recordedRate('sprouts', 'normal')).toBeLessThan(recordedRate('builders', 'normal'));
    expect(recordedRate('labs', 'normal')).toBeGreaterThan(recordedRate('builders', 'normal'));
    expect(recordedRate('sprouts', 'slow')).toBeLessThan(recordedRate('sprouts', 'normal'));
  });
});

describe('the recording script covers what children hear most', () => {
  const covered = (t: string) => speechSentences(t).every((s) => scriptKeys.has(voiceKey(s)));

  it('every lesson intro, week goal and "why it matters for AI" line', () => {
    const missing: string[] = [];
    for (const w of content.allWeeks) {
      for (const t of [w.goal, w.aiLink, `${w.goal} Start with the word!`, `All six done! ${w.aiLink}`]) if (t && !covered(t)) missing.push(`${w.id}: ${t}`);
      for (const l of w.lessons) if (!covered(l.intro)) missing.push(`${l.id}: ${l.intro}`);
    }
    expect(missing).toEqual([]);
  });

  it('every page of every story, and the titles', () => {
    const all = Object.values(stories).flatMap((s) => [s.title, ...s.pages.map((p) => p.text)]);
    expect(all.filter((t) => !covered(t))).toEqual([]);
  });

  it('lines the lessons build while they run: finish lines, hints and mistake messages', () => {
    const acts = content.allWeeks.flatMap((w) => w.lessons.map((l) => l.activity as { type: string } & Record<string, any>));
    const texts: string[] = [];
    for (const a of acts) {
      if (a.type === 'sort') {
        texts.push(`You sorted them all by ${a.feature}!`, `Let's look again. Look at the ${a.feature}.`);
        for (const bk of a.baskets) texts.push(`This one goes in ${bk.label}.`);
      }
      if (a.type === 'talkCard') texts.push(`${a.activity} Ask a grown-up: ${a.question}`);
      if (a.type === 'sequence') for (const c of a.cards) texts.push(`Let's look again. Tap a glowing card to take it back. First comes ${c.label}.`);
      if (a.type === 'trainModel') for (const it of a.pool) texts.push(`Let's look again. Does the ${it.label} belong in that basket?`);
    }
    texts.push(
      'Oops! Pip bumped the wall at step 3. Which arrow should change?',
      'Oops! Pip bumped a wall at step 12. Which block should change?',
      "Pip is sure: it's an apple! 87% apple.",
      'You found 2 of 3 made-up parts.',
    );
    expect(texts.filter((t) => !covered(t))).toEqual([]);
  });

  it.each(RECORDED_VOICES)('the %s voice has a file for every sentence in the script', (v) => {
    const keys = new Set<string>(v === 'heart' ? heartKeys : bellaKeys);
    expect([...scriptKeys].filter((k) => !keys.has(k))).toEqual([]);
  });
});

describe('speak() with a recorded voice', () => {
  let played: string[];
  let device: string[];
  beforeEach(() => {
    played = [];
    device = [];
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
      played.push(this.src);
      return new Promise(() => {}); // stays "playing"
    });
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(''))));
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(public text: string) {}
    });
    window.speechSynthesis = { speak: (u: { text: string }) => device.push(u.text), cancel() {}, getVoices: () => [] } as unknown as SpeechSynthesis;
    _setRecordedKeysForTests('heart', [voiceKey('All six done!'), voiceKey('Good examples help.')]);
  });
  afterEach(() => {
    stopSpeaking();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    _setRecordedKeysForTests('heart', null);
    void setVoiceChoice('heart');
  });

  it('plays the recording of the first sentence, not the device voice', () => {
    void setVoiceChoice('heart');
    speak('All six done! Good examples help.');
    expect(played).toHaveLength(1);
    expect(played[0]).toMatch(new RegExp(`/voice/heart/${voiceKey('All six done!')}\\.mp3$`));
    expect(device).toEqual([]);
    expect(getSpeechState().text).toBe('All six done! Good examples help.');
  });

  it('reads the whole text with the device voice when one sentence has no recording', () => {
    void setVoiceChoice('heart');
    speak('All six done! You got 3 stars.');
    expect(played).toEqual([]);
    expect(device).toEqual(['All six done! You got 3 stars.']);
  });

  it('uses the device voice when a grown-up picks it', () => {
    void setVoiceChoice('device');
    speak('All six done!');
    expect(played).toEqual([]);
    expect(device).toEqual(['All six done!']);
  });
});
