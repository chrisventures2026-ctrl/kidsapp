import { describe, expect, it } from 'vitest';
import { LESSON_ORDER, type CheckpointQuestion, type Lesson, type LessonResult, type Profile, type Strand, type Week, type WeekKind } from '../contracts';
import { content } from '../content';
import { FIX_HINT_TIMES, graduation, lessonStrand, pathEngine, practicePockets } from './pathEngine';

function mkWeek(n: number, strands: Strand[], kind: WeekKind = 'regular', section: 'S1' | 'S2' = 'S1'): Week {
  const id = `sprouts-w${String(n).padStart(2, '0')}`;
  return {
    id,
    division: 'sprouts',
    section,
    number: n,
    title: `Week ${n}`,
    kind,
    strands,
    bigIdea: '',
    word: null,
    lessons: LESSON_ORDER.map(
      (k): Lesson => ({ id: `${id}-${k}`, kind: k, title: k, host: 'pip', intro: '', activity: { type: 'scene', frames: [] }, celebrate: '' }),
    ),
  };
}

// S1: two Code weeks, one Data week, a checkpoint week; S2: one Code week + graduation.
const all: Week[] = [
  mkWeek(1, ['C']),
  mkWeek(2, ['D']),
  mkWeek(3, ['C']),
  mkWeek(4, ['C', 'D', 'L', 'M'], 'checkpoint'),
  mkWeek(5, ['C'], 'regular', 'S2'),
  mkWeek(6, ['C', 'D', 'L', 'M'], 'graduation', 'S2'),
];
const q = (id: string, strand: Strand, sectionId: 'S1' | 'S2' = 'S1'): CheckpointQuestion => ({
  id,
  sectionId,
  strand,
  activity: { type: 'tapChoice', prompt: '', choices: [], correct: [], explain: '' },
});
const questions = [q('c1', 'C'), q('c2', 'C'), q('c3', 'C'), q('d1', 'D'), q('s2c', 'C', 'S2')];
const ans = (questionId: string, correct: boolean, at = 100) => ({ questionId, answer: 'x', correct, at });
const res = (lessonId: string, finishedAt: number, hintsUsed = 0): LessonResult => ({ lessonId, weekId: lessonId.slice(0, 11), finishedAt, hintsUsed, attempts: 1 });

describe('practicePockets (CURRICULUM §5)', () => {
  it('no answers and no hints: no pockets', () => {
    expect(practicePockets([], [], all, questions)).toEqual([]);
  });

  it('missing most checkpoint questions on one strand adds a pocket next to that section checkpoint', () => {
    const pockets = practicePockets([], [ans('c1', false), ans('c2', false), ans('c3', true), ans('d1', true)], all, questions);
    expect(pockets).toHaveLength(1);
    const p = pockets[0]!;
    expect(p).toMatchObject({ id: 'pocket-S1-C', sectionId: 'S1', strand: 'C', reasons: ['checkpoint'], anchorWeekId: 'sprouts-w04', done: false });
    // earlier try/fix lessons of the Code strand, easiest first, at most 3
    expect(p.lessonIds).toEqual(['sprouts-w01-try', 'sprouts-w01-fix', 'sprouts-w03-try']);
  });

  it('missing only a minority (1 of 3) on a strand is not enough; half is not "most"', () => {
    expect(practicePockets([], [ans('c1', false), ans('c2', true), ans('c3', true)], all, questions)).toEqual([]);
    const two = [q('a', 'D'), q('b', 'D')];
    expect(practicePockets([], [ans('a', false), ans('b', true)], all, two)).toEqual([]);
  });

  it('uses the latest answer to each question (a later right answer clears the need)', () => {
    const a = [ans('d1', false, 100), ans('d1', true, 200)];
    expect(practicePockets([], a, all, questions)).toEqual([]);
    const b = [ans('d1', true, 100), ans('d1', false, 200)];
    expect(practicePockets([], b, all, questions).map((p) => p.id)).toEqual(['pocket-S1-D']);
  });

  it('the S2 checkpoint hangs off the graduation week', () => {
    const p = practicePockets([], [ans('s2c', false)], all, questions);
    expect(p.map((x) => [x.id, x.anchorWeekId])).toEqual([['pocket-S2-C', 'sprouts-w06']]);
  });

  it(`full hint ${FIX_HINT_TIMES} times in one week's Fix it lesson adds a pocket; twice does not`, () => {
    const twice = [res('sprouts-w03-fix', 10, 1), res('sprouts-w03-fix', 20, 1)];
    expect(practicePockets(twice, [], all, questions)).toEqual([]);
    const thrice = [...twice, res('sprouts-w03-fix', 30, 1)];
    const p = practicePockets(thrice, [], all, questions);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ id: 'pocket-S1-C', reasons: ['fixHints'], since: 30 });
  });

  it('hints spread over different Fix it lessons, or on non-fix lessons, do not count', () => {
    const r = [res('sprouts-w01-fix', 10, 1), res('sprouts-w03-fix', 20, 1), res('sprouts-w01-try', 30, 1), res('sprouts-w01-try', 31, 1), res('sprouts-w01-try', 32, 1)];
    expect(practicePockets(r, [], all, questions)).toEqual([]);
  });

  it('both reasons merge into one pocket', () => {
    const r = [1, 2, 3].map((t) => res('sprouts-w01-fix', t, 1));
    const p = practicePockets(r, [ans('c1', false), ans('c2', false)], all, questions);
    expect(p).toHaveLength(1);
    expect(p[0]!.reasons).toEqual(['checkpoint', 'fixHints']);
  });

  it('is done once every pocket lesson was played again after the need appeared', () => {
    const a = [ans('d1', false, 100)];
    // Data strand in S1: w02 try + fix only (2 lessons)
    const before = [res('sprouts-w02-try', 50), res('sprouts-w02-fix', 60)];
    expect(practicePockets(before, a, all, questions)[0]).toMatchObject({ lessonIds: ['sprouts-w02-try', 'sprouts-w02-fix'], done: false });
    const half = [...before, res('sprouts-w02-try', 150)];
    expect(practicePockets(half, a, all, questions)[0]!.done).toBe(false);
    const all2 = [...half, res('sprouts-w02-fix', 160)];
    expect(practicePockets(all2, a, all, questions)[0]!.done).toBe(true);
  });

  it('is exposed on the pathEngine object', () => {
    expect(pathEngine.practicePockets).toBe(practicePockets);
  });

  it('works on the real Sprouts content: every pocket lesson exists and is a try/fix of that strand', () => {
    // Sprouts sections (Builders/Labs checkpoints have several questions per strand; their weeks may still be fog).
    const qs = content.checkpoints.filter((q) => q.sectionId === 'S1' || q.sectionId === 'S2');
    const answers = qs.map((x, i) => ans(x.id, false, i + 1));
    const pockets = practicePockets([], answers, content.allWeeks, qs);
    expect(pockets.length).toBe(new Set(qs.map((q) => `${q.sectionId}|${q.strand}`)).size);
    for (const p of pockets) {
      expect(p.lessonIds.length).toBeGreaterThanOrEqual(2);
      expect(p.lessonIds.length).toBeLessThanOrEqual(3);
      for (const id of p.lessonIds) {
        const found = content.getLesson(id)!;
        expect(found.week.section).toBe(p.sectionId);
        expect(['try', 'fix']).toContain(found.lesson.kind);
        expect(lessonStrand(found.lesson, found.week)).toBe(p.strand);
      }
      const anchor = content.getWeek(p.anchorWeekId)!;
      expect(['checkpoint', 'graduation']).toContain(anchor.kind);
    }
  });
});

describe('graduation (CURRICULUM §7)', () => {
  const profile: Profile = {
    id: 'p',
    animal: 'fox',
    color: 'blue',
    createdAt: 0,
    ageRange: null,
    startWeekId: 'sprouts-w01',
    markedDoneWeekIds: [],
    settings: { oneNewLessonPerDay: false, timerMinutes: 0, autoVoice: true, reducedMotion: false },
  };
  const grad = all[5]!;
  it('is not done until every graduation-week lesson is finished', () => {
    const some = grad.lessons.slice(0, 5).map((l, i) => res(l.id, i + 1));
    expect(graduation('sprouts', profile, some, all)).toEqual({ done: false, at: null, weekId: 'sprouts-w06' });
    const every = [...some, res(grad.lessons[5]!.id, 99), res(grad.lessons[0]!.id, 500)];
    expect(graduation('sprouts', profile, every, all)).toEqual({ done: true, at: 99, weekId: 'sprouts-w06' });
  });
  it('a grown-up marking the week done counts, with no date', () => {
    expect(graduation('sprouts', { ...profile, markedDoneWeekIds: ['sprouts-w06'] }, [], all)).toEqual({ done: true, at: null, weekId: 'sprouts-w06' });
  });
  it('a division without a graduation week is never done', () => {
    expect(graduation('labs', profile, [], all).done).toBe(false);
  });
});
