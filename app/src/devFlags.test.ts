// @vitest-environment jsdom
/** ?unlock=all: the developer/demo switch that opens every week. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LessonResult, Profile } from './contracts';
import { content } from './content';
import { divisionWeekStatus } from './data/division';
import { canStartNewLesson } from './data/pathEngine';
import { _setAllWeeksOpenForTests } from './devFlags';

const all = content.allWeeks;
const profile: Profile = {
  id: 'p1',
  animal: 'fox',
  color: 'blue',
  createdAt: 0,
  ageRange: '3-4',
  startWeekId: all[0]!.id,
  markedDoneWeekIds: [],
  settings: { oneNewLessonPerDay: true, timerMinutes: 30, autoVoice: true, reducedMotion: false },
};

afterEach(() => {
  _setAllWeeksOpenForTests(false);
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.resetModules();
});

async function freshFlag(search: string) {
  window.history.replaceState(null, '', `/${search}`);
  vi.resetModules();
  return (await import('./devFlags')).allWeeksOpen();
}

describe('unlock-all switch', () => {
  it('is off by default: later weeks are fog and pacing applies', () => {
    const later = all.find((w) => w.division === 'sprouts' && w.number === 5)!;
    expect(divisionWeekStatus(later, profile, [], all)).toBe('fog');
    const today: LessonResult = { lessonId: all[0]!.lessons[0]!.id, finishedAt: Date.now(), hintsUsed: 0 } as LessonResult;
    expect(canStartNewLesson(profile, [today], Date.now())).toBe(false);
  });

  it('opens every week in every division and lifts "one new lesson a day"', () => {
    _setAllWeeksOpenForTests(true);
    const statuses = all.map((w) => divisionWeekStatus(w, profile, [], all));
    expect(statuses).not.toContain('fog');
    expect(statuses.filter((s) => s === 'current').length).toBe(3); // the first week of each division still glows
    const today: LessonResult = { lessonId: all[0]!.lessons[0]!.id, finishedAt: Date.now(), hintsUsed: 0 } as LessonResult;
    expect(canStartNewLesson(profile, [today], Date.now())).toBe(true);
  });

  it('turns on with ?unlock=all, is remembered without the parameter, and ?unlock=off turns it off', async () => {
    expect(await freshFlag('')).toBe(false);
    expect(await freshFlag('?unlock=all')).toBe(true);
    expect(await freshFlag('')).toBe(true);
    expect(await freshFlag('?unlock=off')).toBe(false);
    expect(await freshFlag('')).toBe(false);
  });
});
