/** "Why it matters for AI": every week links its lessons to AI, at the start of the week and again at the end. */
import 'fake-indexeddb/auto';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { AI_LINKS } from '../content/aiLinks';
import WeekStop from '../screens/WeekStop';

afterEach(cleanup);
beforeEach(() => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
  window.matchMedia = globalThis.matchMedia;
  window.speechSynthesis = undefined as unknown as SpeechSynthesis;
});

const s = () => useAppStore.getState();
async function child() {
  await act(async () => {
    await s().deleteAllData();
    const p = await s().createProfile('fox', 'blue');
    await s().setAgeRange(p.id, '3-4');
    await s().switchProfile(p.id);
  });
}

describe('why it matters for AI', () => {
  it('every one of the 96 weeks has its own line, and no line is used twice', () => {
    expect(content.allWeeks).toHaveLength(96);
    for (const w of content.allWeeks) expect(w.aiLink, w.id).toBeTruthy();
    const lines = Object.values(AI_LINKS);
    expect(new Set(lines).size).toBe(lines.length);
    // only real week ids
    const ids = new Set(content.allWeeks.map((w) => w.id));
    expect(Object.keys(AI_LINKS).filter((k) => !ids.has(k))).toEqual([]);
  });

  it('shows on the week screen from the start of the week', async () => {
    await child();
    render(<WeekStop weekId="sprouts-w07" />);
    const card = screen.getByTestId('ai-link');
    expect(card.textContent).toContain('Why it matters for AI');
    expect(card.textContent).toContain(AI_LINKS['sprouts-w07']);
    expect(screen.getByRole('button', { name: 'Hear why it matters for AI' })).toBeTruthy();
  });

  it('Pip says it again when all six lessons are done', async () => {
    await child();
    const week = content.getWeek('sprouts-w07')!;
    act(() => {
      useAppStore.setState({
        results: week.lessons.map((l, i) => ({ lessonId: l.id, weekId: week.id, hintsUsed: 0, attempts: 1, finishedAt: Date.now() - i })),
      });
    });
    render(<WeekStop weekId="sprouts-w07" />);
    expect(screen.getAllByText(`All six done! ${AI_LINKS['sprouts-w07']}`).length).toBeGreaterThan(0);
  });
});
