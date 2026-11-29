/** Sprint 6 platform UI: division looks, Labs streak placement and copy, collections, certificate. */
import 'fake-indexeddb/auto';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AgeRange, LessonResult } from '../contracts';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { Celebration } from './Celebration';
import { Certificate } from './Certificate';
import PathMap from '../screens/PathMap';
import WhoIsPlaying from '../screens/WhoIsPlaying';
import Workshop from '../screens/Workshop';
import LabLog from '../screens/LabLog';
import { STREAK_COPY } from '../data/streak';

afterEach(cleanup);
beforeEach(() => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
  window.matchMedia = globalThis.matchMedia;
  Element.prototype.scrollIntoView = () => {};
  window.speechSynthesis = undefined as unknown as SpeechSynthesis;
});

const s = () => useAppStore.getState();
const WEEK = 7 * 24 * 3600_000;

async function child(age: AgeRange, seed: (now: number) => Omit<LessonResult, 'finishedAt'>[] = () => [], weeksAgo: number[] = []) {
  await act(async () => {
    await s().deleteAllData();
    const p = await s().createProfile('fox', 'blue');
    await s().setAgeRange(p.id, age);
    await s().switchProfile(p.id);
  });
  const now = Date.now();
  const rs = seed(now);
  // Write results with explicit times, straight into state (the screens read state).
  act(() => {
    useAppStore.setState({
      results: rs.map((r, i) => ({ ...r, finishedAt: now - (weeksAgo[i] ?? 0) * WEEK })),
      garden: rs.map((r, i) => ({ lessonId: r.lessonId, plant: 'tulip', addedAt: now - (weeksAgo[i] ?? 0) * WEEK + i })),
    });
  });
  return s().profiles[0]!;
}
const lesson = (weekId: string, kind = 'try') => ({ lessonId: `${weekId}-${kind}`, weekId, hintsUsed: 0, attempts: 1 });

describe('Labs weekly streak placement (CURRICULUM §8, FR-37/38)', () => {
  it('shows on the Labs path for 13–15 with the week count and freezes', async () => {
    await child('13-15', () => [lesson('labs-w01'), lesson('labs-w02'), lesson('labs-w03')], [2, 1, 0]);
    render(<PathMap />);
    const chip = screen.getByTestId('labs-streak');
    expect(chip.textContent).toContain('3 weeks');
    expect(chip.getAttribute('aria-label')).toMatch(/2 of 2 freezes left/);
    expect(chip.className).not.toMatch(/coral|red/);
  });

  it('is never on the home (avatar) screen', async () => {
    await child('13-15', () => [lesson('labs-w01')], [0]);
    render(<WhoIsPlaying />);
    expect(screen.queryByTestId('labs-streak')).toBeNull();
    expect(document.body.textContent).not.toMatch(/streak/i);
  });

  it('is off by default for 11–12 and when a grown-up switches it off', async () => {
    const p = await child('11-12', () => [lesson('labs-w01')], [0]);
    const { unmount } = render(<PathMap />);
    expect(screen.queryByTestId('labs-streak')).toBeNull();
    unmount();
    await act(async () => s().updateSettings(p.id, { labsStreak: true }));
    const r2 = render(<PathMap />);
    expect(screen.getByTestId('labs-streak')).toBeTruthy();
    r2.unmount();
    await act(async () => s().updateSettings(p.id, { labsStreak: false }));
    render(<PathMap />);
    expect(screen.queryByTestId('labs-streak')).toBeNull();
  });

  it('a broken streak shows the calm copy and no number', async () => {
    await child('13-15', () => [lesson('labs-w01')], [5]);
    render(<PathMap />);
    expect(screen.getByTestId('streak-restarted').textContent).toBe(STREAK_COPY.restarted);
    expect(screen.getByTestId('labs-streak').textContent).not.toMatch(/\d/);
  });

  it('is not shown on Builders or Sprouts paths', async () => {
    await child('7-8', () => [lesson('builders-w01')], [0]);
    render(<PathMap />);
    expect(screen.queryByTestId('labs-streak')).toBeNull();
  });
});

describe('division looks and collections', () => {
  it('Builders path: Workshop button, Labs path: Lab Log button + theme toggle; Sprouts: Garden', async () => {
    await child('7-8');
    const a = render(<PathMap />);
    expect(screen.getAllByRole('button', { name: "Pip's Workshop" }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /dark lab/ })).toBeNull();
    a.unmount();
    await child('13-15');
    const b = render(<PathMap />);
    expect(screen.getAllByRole('button', { name: 'Lab Log' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Switch to the dark lab' })).toBeTruthy();
    b.unmount();
    await child('3-4');
    render(<PathMap />);
    expect(screen.getAllByRole('button', { name: "Pip's Garden" }).length).toBeGreaterThan(0);
  });

  it('the path shows the child division and a calm strip of the others', async () => {
    await child('7-8');
    const { container } = render(<PathMap />);
    expect(screen.getByRole('group', { name: 'Pip Builders path' })).toBeTruthy();
    expect(container.querySelector('[data-division-strip="labs"]')?.textContent).toMatch(/Coming up/);
    expect(container.querySelector('[data-division-strip="sprouts"]')?.textContent).toMatch(/Earlier on the path/);
  });

  it('fog still covers unreached weeks (never a padlock)', async () => {
    await child('7-8');
    render(<PathMap />);
    expect(screen.getAllByRole('button', { name: /Not reached yet/ }).length).toBeGreaterThan(10);
    expect(document.body.textContent).not.toMatch(/locked|🔒/i);
  });

  it('Workshop: one part per finished Builders lesson; Lab Log lists projects', async () => {
    await child('7-8', () => [lesson('builders-w01', 'word'), lesson('builders-w01', 'try')]);
    const w = render(<Workshop />);
    expect(screen.getAllByRole('button', { name: /Tap to play again/ })).toHaveLength(2);
    w.unmount();
    await child('13-15', () => [lesson('labs-w01', 'project')]);
    render(<LabLog />);
    expect(screen.getByRole('list', { name: /Lab Log entries/ }).textContent).toMatch(content.getWeek('labs-w01')!.title);
  });

  it('Celebration: plant (Sprouts), machine part (Builders), Lab Log (Labs)', () => {
    const base = { plant: 'tulip', grew: true, reducedMotion: true, autoVoice: false, onDone() {} };
    const a = render(<Celebration {...base} />);
    expect(a.container.textContent).toContain('A new flower grew.');
    a.unmount();
    const b = render(<Celebration {...base} division="builders" part="spring" />);
    expect(b.container.textContent).toContain("A new spring for Pip's machine.");
    b.unmount();
    const c = render(<Celebration {...base} division="labs" />);
    expect(c.container.textContent).toContain('Added to your Lab Log.');
  });

  it('Certificate is generalised by division, always with a blank name line', () => {
    for (const d of ['sprouts', 'builders', 'labs'] as const) {
      const r = render(<Certificate profile={{ animal: 'fox', color: 'blue' }} divisionId={d} at={0} />);
      expect(r.container.textContent).toMatch(/for a grown-up to write the name/);
      expect(r.container.textContent).toContain(content.divisions.find((x) => x.id === d)!.title);
      r.unmount();
    }
  });
});

describe('html data-division follows the content on lesson and checkpoint screens', () => {
  it('routeDivision uses the lesson or checkpoint division, else null (the child division)', async () => {
    const { routeDivision } = await import('../App');
    expect(routeDivision({ name: 'lesson', lessonId: 'builders-w03-try' })).toBe('builders');
    expect(routeDivision({ name: 'lesson', lessonId: 'sprouts-w01-word' })).toBe('sprouts');
    expect(routeDivision({ name: 'checkpoint', sectionId: 'L1' })).toBe('labs');
    expect(routeDivision({ name: 'lesson', lessonId: 'no-such-lesson' })).toBeNull();
    expect(routeDivision({ name: 'path' })).toBeNull();
  });
});
