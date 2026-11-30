/**
 * Voice sweep (opt-in): loads every lesson, taps every button a few rounds (right and wrong answers, hints, speaker
 * buttons) and records every line the app tries to say. Lines with no recording are written to
 * scripts/voice/captured-lines.json, which collect-lines.ts adds to the recording script.
 *
 *   VOICE_CAPTURE=1 npx vitest run src/ui/voiceCapture.test.tsx
 */
import 'fake-indexeddb/auto';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createElement, type ComponentType } from 'react';
import type { ActivityProps } from '../contracts';
import { content } from '../content';
import { activityComponents } from '../lessons/registry';
import lines from '../../scripts/voice/lines.json';
import { speechSentences, voiceKey } from './voiceLines';

const spoken = new Set<string>();
vi.mock('./speech', async (orig) => {
  const real = (await orig()) as Record<string, unknown>;
  return { ...real, speak: (t: string) => spoken.add(t) };
});

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const ROUNDS = 6;
const MAX_CLICKS = 80;

describe.skipIf(!env.VOICE_CAPTURE)('voice sweep over every lesson', () => {
  it('records every line the lessons say', async () => {
    vi.useFakeTimers();
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    Element.prototype.scrollIntoView = () => {};
    window.speechSynthesis = undefined as unknown as SpeechSynthesis;
    HTMLMediaElement.prototype.play = () => Promise.resolve();
    HTMLMediaElement.prototype.pause = () => {};

    const known = new Set(lines.map((l) => l.key));
    const missing = new Map<string, Set<string>>();
    let lessons = 0;
    for (const w of content.allWeeks) {
      for (const l of w.lessons) {
        lessons++;
        const Comp = activityComponents[l.activity.type] as unknown as ComponentType<ActivityProps>;
        spoken.clear();
        const say = (t: string) => spoken.add(t);
        spoken.add(l.intro);
        const view = render(createElement(Comp, { activity: l.activity, host: 'pip', onComplete() {}, speak: say, reducedMotion: true, division: w.division, saveWork() {} }));
        let clicks = 0;
        for (let round = 0; round < ROUNDS && clicks < MAX_CLICKS; round++) {
          const buttons = [...view.container.querySelectorAll('button:not([disabled])')];
          for (const b of buttons) {
            if (!b.isConnected || clicks >= MAX_CLICKS) continue;
            clicks++;
            await act(async () => {
              fireEvent.pointerDown(b);
              fireEvent.pointerUp(b);
              fireEvent.click(b);
              vi.advanceTimersByTime(4000);
            });
          }
        }
        for (const t of spoken)
          for (const s of speechSentences(t))
            if (!known.has(voiceKey(s))) (missing.get(s) ?? missing.set(s, new Set()).get(s)!).add(l.id);
        cleanup();
      }
    }
    vi.useRealTimers();
    // Add to the lines earlier sweeps found (they are recorded now, so this sweep no longer reports them).
    const FILE = 'scripts/voice/captured-lines.json';
    const fsName = 'node:fs';
    const fs = (await import(/* @vite-ignore */ fsName)) as { writeFileSync(p: string, d: string): void; readFileSync(p: string, e: string): string; existsSync(p: string): boolean };
    const all = new Map<string, string[]>(fs.existsSync(FILE) ? (JSON.parse(fs.readFileSync(FILE, 'utf8')) as { text: string; from: string[] }[]).map((c) => [c.text, c.from]) : []);
    for (const [text, from] of missing) all.set(text, [...new Set([...(all.get(text) ?? []), ...from])].slice(0, 5));
    const out = [...all.entries()].map(([text, from]) => ({ text, from })).sort((a, b) => a.text.localeCompare(b.text));
    fs.writeFileSync(FILE, JSON.stringify(out, null, 1) + '\n');
    console.log(`voice sweep: ${lessons} lessons, ${missing.size} new sentences without a recording (${out.length} found by sweeps so far)`);
    expect(lessons).toBe(576);
  }, 900_000);
});
