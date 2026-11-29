import { describe, expect, it } from 'vitest';
import { LESSON_ORDER, type Lesson, type LessonResult, type Profile, type Week } from '../contracts';
import {
  PLANTS,
  canStartNewLesson,
  currentWeekId,
  lessonStatus,
  pathEngine,
  plantFor,
  startOfLocalWeek,
  weekStatus,
  weeklySummary,
} from './pathEngine';

function mkWeek(n: number, built = true): Week {
  const id = `sprouts-w${String(n).padStart(2, '0')}`;
  return {
    id,
    division: 'sprouts',
    section: n <= 12 ? 'S1' : 'S2',
    number: n,
    title: `Week ${n}`,
    kind: 'regular',
    strands: ['C'],
    bigIdea: '',
    word: { text: `word${n}`, picture: 'star', meaning: '' },
    lessons: built
      ? LESSON_ORDER.map(
          (kind): Lesson => ({
            id: `${id}-${kind}`,
            kind,
            title: kind,
            host: 'pip',
            intro: '',
            activity: { type: 'scene', frames: [] },
            celebrate: '',
          }),
        )
      : [],
  };
}

const all = [mkWeek(1), mkWeek(2), mkWeek(3), mkWeek(4, false), mkWeek(5), mkWeek(6)];

function mkProfile(p: Partial<Profile> = {}): Profile {
  return {
    id: 'p1',
    animal: 'fox',
    color: 'blue',
    createdAt: 0,
    ageRange: null,
    startWeekId: all[0].id,
    markedDoneWeekIds: [],
    settings: { oneNewLessonPerDay: false, timerMinutes: 0, autoVoice: true, reducedMotion: false },
    ...p,
  };
}

const res = (lessonId: string, finishedAt = 1000): LessonResult => ({
  lessonId,
  weekId: lessonId.slice(0, 10),
  finishedAt,
  hintsUsed: 0,
  attempts: 1,
});
const finishWeek = (w: Week, t = 1000) => w.lessons.map((l) => res(l.id, t));

describe('weekStatus / currentWeekId', () => {
  it('first built week is current for a new child; later weeks are fog; unbuilt is unbuilt', () => {
    const p = mkProfile();
    expect(currentWeekId(p, [], all)).toBe('sprouts-w01');
    expect(all.map((w) => weekStatus(w, p, [], all))).toEqual(['current', 'fog', 'fog', 'unbuilt', 'fog', 'fog']);
  });

  it('a fully finished week is done and the next becomes current', () => {
    const p = mkProfile();
    const r = finishWeek(all[0]);
    expect(weekStatus(all[0], p, r, all)).toBe('done');
    expect(currentWeekId(p, r, all)).toBe('sprouts-w02');
  });

  it('a partly finished week stays current', () => {
    const p = mkProfile();
    const r = [res(all[0].lessons[0].id)];
    expect(weekStatus(all[0], p, r, all)).toBe('current');
  });

  it('skips unbuilt weeks when choosing current', () => {
    const p = mkProfile();
    const r = [...finishWeek(all[0]), ...finishWeek(all[1]), ...finishWeek(all[2])];
    expect(currentWeekId(p, r, all)).toBe('sprouts-w05');
    expect(weekStatus(all[3], p, r, all)).toBe('unbuilt');
  });

  it('weeks before the start stop stay open (CURRICULUM §6.5); start is current', () => {
    const p = mkProfile({ startWeekId: 'sprouts-w03' });
    expect(weekStatus(all[0], p, [], all)).toBe('open');
    expect(weekStatus(all[1], p, [], all)).toBe('open');
    expect(weekStatus(all[2], p, [], all)).toBe('current');
    expect(weekStatus(all[4], p, [], all)).toBe('fog');
  });

  it('a skipped week the child later finishes shows as done', () => {
    const p = mkProfile({ startWeekId: 'sprouts-w03' });
    expect(weekStatus(all[0], p, finishWeek(all[0]), all)).toBe('done');
  });

  it('marked-done weeks count as done and are passed over', () => {
    const p = mkProfile({ markedDoneWeekIds: ['sprouts-w01', 'sprouts-w02'] });
    expect(weekStatus(all[0], p, [], all)).toBe('done');
    expect(currentWeekId(p, [], all)).toBe('sprouts-w03');
  });

  it('returns null when everything is done', () => {
    const p = mkProfile();
    const r = all.flatMap((w) => finishWeek(w));
    expect(currentWeekId(p, r, all)).toBeNull();
    expect(weekStatus(all[5], p, r, all)).toBe('done');
  });

  it('unknown start id falls back to the first week', () => {
    expect(currentWeekId(mkProfile({ startWeekId: 'nope' }), [], all)).toBe('sprouts-w01');
  });
});

describe('lessonStatus', () => {
  const w = all[0];
  it('done, then next for the first not-done, then open (free pace)', () => {
    const p = mkProfile();
    const r = [res(w.lessons[0].id), res(w.lessons[2].id)];
    expect(w.lessons.map((l) => lessonStatus(l, w, p, r))).toEqual(['done', 'next', 'done', 'open', 'open', 'open']);
  });
  it('fresh week: first lesson is next', () => {
    expect(lessonStatus(w.lessons[0], w, mkProfile(), [])).toBe('next');
  });
  it('with `all`, lessons in a fog week are fog', () => {
    expect(lessonStatus(all[1].lessons[0], all[1], mkProfile(), [], all)).toBe('fog');
    expect(lessonStatus(all[0].lessons[0], all[0], mkProfile(), [], all)).toBe('next');
  });
});

describe('canStartNewLesson (D14)', () => {
  const now = new Date(2026, 10, 29, 15, 0).getTime();
  const earlierToday = new Date(2026, 10, 29, 9, 0).getTime();
  const yesterday = new Date(2026, 10, 28, 23, 59).getTime();
  const on = mkProfile({ settings: { ...mkProfile().settings, oneNewLessonPerDay: true } });

  it('always true when the setting is off', () => {
    expect(canStartNewLesson(mkProfile(), [res('a', earlierToday)], now)).toBe(true);
  });
  it('false after a first completion today', () => {
    expect(canStartNewLesson(on, [res('a', earlierToday)], now)).toBe(false);
  });
  it('true when the only new lesson was yesterday', () => {
    expect(canStartNewLesson(on, [res('a', yesterday)], now)).toBe(true);
  });
  it('a replay today does not use up the day', () => {
    expect(canStartNewLesson(on, [res('a', yesterday), res('a', earlierToday)], now)).toBe(true);
  });
});

describe('weeklySummary', () => {
  const now = new Date(2026, 10, 29, 12).getTime(); // Sunday
  const monday = new Date(2026, 10, 23).getTime();
  const thisWeek = new Date(2026, 10, 25, 10).getTime();
  const lastWeek = new Date(2026, 10, 20, 10).getTime();

  it('weekStart is local Monday midnight', () => {
    expect(startOfLocalWeek(now)).toBe(monday);
  });

  it('counts new lessons, finished weeks, words, talk cards and checkpoint answers this week', () => {
    const r = [
      ...finishWeek(all[0], thisWeek),
      res(all[1].lessons[0].id, lastWeek), // word lesson of w02, last week
      res(all[1].lessons[5].id, thisWeek), // unplugged in w02
      res(all[0].lessons[5].id, thisWeek + 1), // replay — not a new lesson
    ];
    const cps = [
      { questionId: 'q1', answer: 'a', correct: true, at: thisWeek },
      { questionId: 'q0', answer: 'b', correct: false, at: lastWeek },
    ];
    const s = weeklySummary(r, all, now, cps);
    expect(s.weekStart).toBe(monday);
    expect(s.lessonsDone).toBe(7);
    expect(s.weeksDone).toEqual(['sprouts-w01']);
    expect(s.wordsLearned).toEqual(['word1']);
    expect(s.talkCardsDone).toBe(2);
    expect(s.checkpointAnswers).toEqual([{ questionId: 'q1', answer: 'a', correct: true }]);
  });
});

describe('plantFor', () => {
  it('is deterministic and from the plant list', () => {
    expect(plantFor('sprouts-w01-word')).toBe(plantFor('sprouts-w01-word'));
    expect(PLANTS).toContain(plantFor('x'));
    expect(PLANTS).toHaveLength(12);
  });
  it('spreads across several plants', () => {
    const got = new Set(all.flatMap((w) => w.lessons.map((l) => plantFor(l.id))));
    expect(got.size).toBeGreaterThan(4);
  });
  it('pathEngine object exposes the same functions', () => {
    expect(pathEngine.plantFor).toBe(plantFor);
  });
});
