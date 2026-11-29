/** Sprint 6 platform data: Labs streak, division awareness, collections, savedWork store + db upgrade, portfolio, backup v2. */
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ContentApi, DivisionId, Lesson, LessonResult, Profile, SectionId, Week, WeekKind } from '../contracts';

const kinds = ['word', 'watch', 'try', 'fix', 'project', 'unplugged'] as const;
function mkWeek(division: DivisionId, n: number, section: SectionId, kind: WeekKind = 'regular', built = true): Week {
  const id = `${division}-w${String(n).padStart(2, '0')}`;
  return {
    id, division, section, number: n, title: `W${n}`, kind, strands: ['C'], bigIdea: '',
    word: { text: `${division}word${n}`, picture: 'star', meaning: '' },
    lessons: built
      ? kinds.map((k): Lesson => ({ id: `${id}-${k}`, kind: k, title: k, host: 'pip', intro: '', celebrate: '', activity: { type: 'scene', frames: [] } }))
      : [],
  };
}
// Sprouts w1 + graduation w24; Builders w1, w2 (unbuilt), w36 graduation; Labs L1 w1, w2, L2 w13.
const WEEKS: Week[] = [
  mkWeek('sprouts', 1, 'S1'),
  mkWeek('sprouts', 24, 'S2', 'graduation'),
  mkWeek('builders', 1, 'B1'),
  mkWeek('builders', 2, 'B1', 'regular', false),
  mkWeek('builders', 36, 'B3', 'graduation'),
  mkWeek('labs', 1, 'L1'),
  mkWeek('labs', 2, 'L1'),
  mkWeek('labs', 13, 'L2'),
];

vi.mock('../content', () => {
  const weeks = WEEKS;
  const sec = (id: SectionId, d: DivisionId) => ({ id, division: d, title: id, suggestedAges: '', weeks: weeks.filter((w) => w.section === id) });
  const content: ContentApi = {
    divisions: [
      { id: 'sprouts', title: 'Pip Sprouts', ages: '3–6', sections: [sec('S1', 'sprouts'), sec('S2', 'sprouts')] },
      { id: 'builders', title: 'Pip Builders', ages: '6–10', sections: [sec('B1', 'builders'), sec('B3', 'builders')] },
      { id: 'labs', title: 'Pip Labs', ages: '11–15', sections: [sec('L1', 'labs'), sec('L2', 'labs')] },
    ],
    allWeeks: weeks,
    getWeek: (id) => weeks.find((w) => w.id === id),
    getLesson: (id) => {
      for (const week of weeks) {
        const lesson = week.lessons.find((l) => l.id === id);
        if (lesson) return { week, lesson };
      }
      return undefined;
    },
    suggestedStart: (age) => ({
      weekId: age === '3-4' || age === '5-6' ? 'sprouts-w01' : age === '7-8' || age === '9-10' ? 'builders-w01' : 'labs-w01',
      offerPlacement: true,
    }),
    placementItems: [],
    checkpoints: [],
    stories: {},
    storyCards: { who: [], action: [], place: [], mood: [] },
  };
  return { content };
});

const { computeLabsStreak, streakEnabled, STREAK_COPY } = await import('./streak');
const { profileDivision, divisionCurrentWeekId, divisionWeekStatus } = await import('./division');
const { partFor, PARTS, workshopParts, labLog, scrubPersonal, machineProgress } = await import('./collections');
const { useAppStore } = await import('./store');
const { closeDb, getDb, DB_NAME } = await import('./db');
const { openDB } = await import('idb');

const DAY = 24 * 3600_000;
/** Local Monday 2026-11-02 10:00 + n weeks + d days. */
const at = (week: number, day = 0, hour = 10) => new Date(2026, 10, 2 + week * 7 + day, hour).getTime();
const r = (lessonId: string, finishedAt: number): LessonResult => ({ lessonId, weekId: lessonId.slice(0, lessonId.lastIndexOf('-')), finishedAt, hintsUsed: 0, attempts: 1 });
const L1 = 'labs-w01-try';
const L2 = 'labs-w13-try';

function mkProfile(over: Partial<Profile> = {}, settings: Partial<Profile['settings']> = {}): Profile {
  return {
    id: 'p', animal: 'fox', color: 'blue', createdAt: 0, ageRange: '13-15', startWeekId: 'labs-w01', markedDoneWeekIds: [],
    settings: { oneNewLessonPerDay: false, timerMinutes: 0, autoVoice: false, reducedMotion: false, ...settings },
    ...over,
  };
}

describe('Labs weekly streak (CURRICULUM §8, FR-34–36)', () => {
  it('counts weeks, not lessons: 3 weeks with lessons = 3, several in a week count once', () => {
    const res = [r(L1, at(0)), r(L1, at(0, 2)), r('labs-w01-fix', at(0, 3)), r(L1, at(1, 6, 22)), r(L1, at(2, 1))];
    const s = computeLabsStreak(res, WEEKS, at(2, 2));
    expect(s).toMatchObject({ current: 3, best: 3, thisWeekDone: true, freezesLeft: 2, freezesTotal: 2, restarted: false });
  });

  it('weeks are local Monday–Sunday: Sunday 23:00 and Monday 00:30 are two weeks', () => {
    const sun = new Date(2026, 10, 8, 23).getTime();
    const mon = new Date(2026, 10, 9, 0, 30).getTime();
    expect(computeLabsStreak([r(L1, sun), r(L1, mon)], WEEKS, mon).current).toBe(2);
  });

  it('the week in progress never breaks the streak', () => {
    const s = computeLabsStreak([r(L1, at(0)), r(L1, at(1))], WEEKS, at(2, 5));
    expect(s).toMatchObject({ current: 2, thisWeekDone: false, freezesLeft: 2, restarted: false });
  });

  it('a missed week uses a freeze automatically and keeps the number', () => {
    const s = computeLabsStreak([r(L1, at(0)), r(L1, at(1)), r(L1, at(3))], WEEKS, at(3, 1));
    expect(s).toMatchObject({ current: 3, best: 3, freezesLeft: 1 });
  });

  it('2 freezes per section: a third missed week restarts calmly (current 0, restarted, best kept)', () => {
    const s = computeLabsStreak([r(L1, at(0)), r(L1, at(1))], WEEKS, at(5, 1));
    expect(s).toMatchObject({ current: 0, best: 2, restarted: true, freezesLeft: 0, thisWeekDone: false });
    // The next lesson restarts at 1.
    const s2 = computeLabsStreak([r(L1, at(0)), r(L1, at(1)), r(L1, at(5, 2))], WEEKS, at(5, 3));
    expect(s2).toMatchObject({ current: 1, best: 2, restarted: false, thisWeekDone: true });
  });

  it('a new section starts with fresh freezes', () => {
    const res = [r(L1, at(0)), r(L1, at(2)), r(L1, at(4)), r(L2, at(5)), r(L2, at(7))];
    // L1 used 2 freezes (weeks 1, 3); L2 used 1 (week 6)
    expect(computeLabsStreak(res, WEEKS, at(7, 1))).toMatchObject({ current: 5, freezesLeft: 1 });
  });

  it('grown-up extra freezes add to every section', () => {
    const s = computeLabsStreak([r(L1, at(0))], WEEKS, at(4, 1), 1);
    expect(s).toMatchObject({ current: 1, freezesLeft: 0, freezesTotal: 3, restarted: false });
  });

  it('only Labs lessons count', () => {
    expect(computeLabsStreak([r('builders-w01-try', at(0))], WEEKS, at(0)).current).toBe(0);
  });

  it('defaults: OFF for 11–12 (pending counsel C1), ON for 13–15; the grown-up switch wins', () => {
    expect(streakEnabled(mkProfile({ ageRange: '11-12' }))).toBe(false);
    expect(streakEnabled(mkProfile({ ageRange: '13-15' }))).toBe(true);
    expect(streakEnabled(mkProfile({ ageRange: '9-10' }))).toBe(false);
    expect(streakEnabled(mkProfile({ ageRange: '11-12' }, { labsStreak: true }))).toBe(true);
    expect(streakEnabled(mkProfile({ ageRange: '13-15' }, { labsStreak: false }))).toBe(false);
  });

  it('broken copy is calm', () => {
    expect(STREAK_COPY.restarted).toBe('A new streak starts this week. Your Lab Log keeps everything.');
  });
});

describe('division awareness', () => {
  const finish = (weekId: string, t = 1000) => WEEKS.find((w) => w.id === weekId)!.lessons.map((l) => r(l.id, t));

  it('starts in the start stop division', () => {
    expect(profileDivision(mkProfile({ startWeekId: 'builders-w01' }), [], WEEKS)).toBe('builders');
    expect(profileDivision(mkProfile({ startWeekId: 'sprouts-w01' }), [], WEEKS)).toBe('sprouts');
  });

  it('graduating moves the child up a division', () => {
    const p = mkProfile({ startWeekId: 'sprouts-w01' });
    expect(profileDivision(p, finish('sprouts-w24'), WEEKS)).toBe('builders');
    expect(profileDivision(p, [...finish('sprouts-w24'), ...finish('builders-w36')], WEEKS)).toBe('labs');
  });

  it('a grown-up move back wins over an earlier graduation; graduating again after the move moves up', () => {
    const p = mkProfile({ startWeekId: 'sprouts-w01' }, { pinnedDivision: 'sprouts', pinnedAt: 5000 });
    expect(profileDivision(p, finish('sprouts-w24', 1000), WEEKS)).toBe('sprouts');
    const later = mkProfile({ startWeekId: 'builders-w01' }, { pinnedDivision: 'builders', pinnedAt: 500 });
    expect(profileDivision(later, finish('builders-w36', 1000), WEEKS)).toBe('labs');
  });

  it('the glowing stop stays inside the division and skips unbuilt weeks', () => {
    const p = mkProfile({ startWeekId: 'sprouts-w01' });
    const res = [...finish('sprouts-w01'), ...finish('sprouts-w24')];
    expect(divisionCurrentWeekId(p, 'builders', res, WEEKS)).toBe('builders-w01');
    const b = WEEKS.find((w) => w.id === 'builders-w01')!;
    expect(divisionWeekStatus(b, p, res, WEEKS)).toBe('current');
    expect(divisionWeekStatus(WEEKS.find((w) => w.id === 'builders-w02')!, p, res, WEEKS)).toBe('unbuilt');
    expect(divisionWeekStatus(WEEKS.find((w) => w.id === 'labs-w01')!, p, res, WEEKS)).toBe('current');
  });
});

describe('collections', () => {
  it('one deterministic machine part per lesson, from the twelve parts', () => {
    expect(PARTS).toHaveLength(12);
    expect(partFor('builders-w01-try')).toBe(partFor('builders-w01-try'));
    const seen = new Set(WEEKS.flatMap((w) => w.lessons.map((l) => partFor(l.id))));
    expect(seen.size).toBeGreaterThan(4);
  });

  it('workshop holds Builders lessons only, in order earned; machine modules of 12', () => {
    const garden = [
      { lessonId: 'sprouts-w01-try', plant: 'tulip', addedAt: 1 },
      { lessonId: 'builders-w01-fix', plant: 'tulip', addedAt: 3 },
      { lessonId: 'builders-w01-try', plant: 'tulip', addedAt: 2 },
    ];
    expect(workshopParts(garden, WEEKS).map((x) => x.lessonId)).toEqual(['builders-w01-try', 'builders-w01-fix']);
    expect(machineProgress(25)).toEqual({ modulesDone: 2, inModule: 1 });
  });

  it('Lab Log: finished Labs projects (first finish) + saved work, newest first', () => {
    const res = [r('labs-w01-project', 10), r('labs-w01-project', 50), r('labs-w01-try', 20), r('builders-w01-project', 30)];
    const saved = [{ profileId: 'p', lessonId: 'labs-w01-try', kind: 'writeUp' as const, title: 'My rules', data: {}, savedAt: 40 }];
    const log = labLog(res, saved, WEEKS);
    expect(log.map((e) => [e.kind, e.lessonId, e.at])).toEqual([['saved', 'labs-w01-try', 40], ['project', 'labs-w01-project', 10]]);
  });

  it('scrubs personal-looking keys', () => {
    expect(scrubPersonal({ a: 1, name: 'x', nested: [{ Email: 'e', text: 't' }] })).toEqual({ a: 1, nested: [{ text: 't' }] });
  });
});

describe('store: savedWork, streak, portfolio, backup v2, db upgrade', () => {
  const s = () => useAppStore.getState();
  beforeEach(async () => {
    await s().init();
    await s().deleteAllData();
  });

  it('upgrades a v1 database without losing data and adds savedWork', async () => {
    await closeDb();
    indexedDB.deleteDatabase(DB_NAME);
    const v1 = await openDB(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore('profiles', { keyPath: 'id' });
        db.createObjectStore('results', { keyPath: 'id', autoIncrement: true }).createIndex('profileId', 'profileId');
        db.createObjectStore('garden', { keyPath: ['profileId', 'lessonId'] }).createIndex('profileId', 'profileId');
        db.createObjectStore('wordbook', { keyPath: ['profileId', 'text'] }).createIndex('profileId', 'profileId');
        db.createObjectStore('checkpointAnswers', { keyPath: 'id', autoIncrement: true }).createIndex('profileId', 'profileId');
        db.createObjectStore('meta');
      },
    });
    await v1.put('profiles', mkProfile({ id: 'old', startWeekId: 'sprouts-w01', ageRange: '3-4' }));
    await v1.add('results', { ...r('sprouts-w01-word', 5), profileId: 'old' });
    v1.close();

    const db = await getDb();
    expect(db.version).toBe(2);
    expect([...db.objectStoreNames]).toContain('savedWork');
    expect((await db.get('profiles', 'old'))?.ageRange).toBe('3-4');
    expect(await db.countFromIndex('results', 'profileId', 'old')).toBe(1);
    await s().init();
    await s().switchProfile('old');
    expect(s().results).toHaveLength(1);
    expect(s().savedWork).toEqual([]);
  });

  it('saveWork persists, skips identical repeats, and survives a restart', async () => {
    const p = await s().createProfile('owl', 'teal');
    await s().switchProfile(p.id);
    await s().saveWork({ lessonId: 'labs-w01-try', kind: 'writeUp', title: 'Rules', data: { a: 'one' } });
    await s().saveWork({ lessonId: 'labs-w01-try', kind: 'writeUp', title: 'Rules', data: { a: 'one' } });
    await s().saveWork({ lessonId: 'labs-w01-try', kind: 'writeUp', title: 'Rules', data: { a: 'two' } });
    expect(s().savedWork.map((w) => (w.data as { a: string }).a)).toEqual(['one', 'two']);
    await closeDb();
    useAppStore.setState({ ready: false, profiles: [], activeProfileId: null, savedWork: [] });
    await s().init();
    expect(s().savedWork).toHaveLength(2);
    expect(s().savedWork[0]!.profileId).toBe(p.id);
  });

  it('labsStreak(): null outside Labs or when off; a state in Labs for 13–15', async () => {
    const p = await s().createProfile('owl', 'teal');
    await s().switchProfile(p.id);
    await s().setAgeRange(p.id, '7-8');
    expect(s().labsStreak()).toBeNull();
    await s().setAgeRange(p.id, '11-12');
    expect(s().labsStreak()).toBeNull();
    await s().setAgeRange(p.id, '13-15');
    await s().completeLesson({ lessonId: 'labs-w01-word', weekId: 'labs-w01', hintsUsed: 0, attempts: 1 });
    expect(s().labsStreak()).toMatchObject({ current: 1, thisWeekDone: true });
    await s().updateSettings(p.id, { labsStreak: false });
    expect(s().labsStreak()).toBeNull();
  });

  it('autoVoice follows the division: on for Sprouts, off for Builders/Labs', async () => {
    const p = await s().createProfile('owl', 'teal');
    await s().setAgeRange(p.id, '7-8');
    expect(s().profiles[0]!.settings.autoVoice).toBe(false);
    await s().setAgeRange(p.id, '3-4');
    expect(s().profiles[0]!.settings.autoVoice).toBe(true);
  });

  it('moveToDivision pins the division and lands on its entry week', async () => {
    const p = await s().createProfile('owl', 'teal');
    await s().setAgeRange(p.id, '13-15');
    await s().moveToDivision(p.id, 'builders');
    const q = s().profiles[0]!;
    expect(q.startWeekId).toBe('builders-w01');
    expect(q.settings.pinnedDivision).toBe('builders');
    expect(profileDivision(q, [], WEEKS)).toBe('builders');
  });

  it('portfolio export has Lab Log + saved work + Word Book and no personal data', async () => {
    const p = await s().createProfile('owl', 'teal');
    await s().switchProfile(p.id);
    await s().completeLesson({ lessonId: 'labs-w01-word', weekId: 'labs-w01', hintsUsed: 0, attempts: 1 });
    await s().completeLesson({ lessonId: 'labs-w01-project', weekId: 'labs-w01', hintsUsed: 0, attempts: 1 });
    await s().saveWork({ lessonId: 'labs-w01-project', kind: 'writeUp', title: 'Model card', data: { what: 'sorts fruit', name: 'Ann' } });
    const json = JSON.parse(await (await s().exportPortfolio()).text());
    expect(json.kind).toBe('portfolio');
    expect(json.labLog.map((e: { kind: string }) => e.kind).sort()).toEqual(['project', 'saved']);
    expect(json.savedWork[0].data).toEqual({ what: 'sorts fruit' });
    expect(json.wordBook).toEqual(['labsword1']);
    const text = JSON.stringify(json);
    for (const bad of [p.id, 'owl', 'teal', 'Ann', 'ageRange', 'profileId']) expect(text).not.toContain(bad);
  });

  it('backup v2 carries savedWork; v1 files still import', async () => {
    const p = await s().createProfile('owl', 'teal');
    await s().switchProfile(p.id);
    await s().updateSettings(p.id, { labsTheme: 'dark', labsStreak: true });
    await s().saveWork({ lessonId: 'labs-w01-try', kind: 'code', title: 'Loop', data: { src: 'for i in range(3): print(i)' } });
    const blob = await s().exportBackup(p.id);
    const raw = JSON.parse(await blob.text());
    expect(raw.version).toBe(2);
    expect(raw.savedWork).toHaveLength(1);
    const q = await s().importBackup(new Blob([JSON.stringify(raw)]));
    expect(q.settings.labsTheme).toBe('dark');
    await s().switchProfile(q.id);
    expect(s().savedWork.map((w) => w.title)).toEqual(['Loop']);
    const { savedWork: _drop, ...v1 } = { ...raw, version: 1 };
    void _drop;
    const q1 = await s().importBackup(new Blob([JSON.stringify(v1)]));
    await s().switchProfile(q1.id);
    expect(s().savedWork).toEqual([]);
  });

  it('removing a child removes their saved work', async () => {
    const p = await s().createProfile('owl', 'teal');
    await s().switchProfile(p.id);
    await s().saveWork({ lessonId: 'labs-w01-try', kind: 'code', title: 'x', data: 1 });
    await s().deleteProfile(p.id);
    expect(await (await getDb()).count('savedWork')).toBe(0);
  });
});

void DAY;
