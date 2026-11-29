import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ContentApi, Lesson, Week } from '../contracts';

// Tiny fake ContentApi: two Sprouts weeks in S1 and one in S2.
vi.mock('../content', () => {
  const kinds = ['word', 'watch', 'try', 'fix', 'project', 'unplugged'] as const;
  const mkWeek = (n: number, section: 'S1' | 'S2'): Week => {
    const id = `sprouts-w${String(n).padStart(2, '0')}`;
    return {
      id, division: 'sprouts', section, number: n, title: `W${n}`, kind: 'regular', strands: ['C'], bigIdea: '',
      word: { text: `word${n}`, picture: 'star', meaning: '' },
      lessons: kinds.map((kind): Lesson => ({
        id: `${id}-${kind}`, kind, title: kind, host: 'pip', intro: '', celebrate: '',
        activity: { type: 'scene', frames: [] },
      })),
    };
  };
  const weeks = [mkWeek(1, 'S1'), mkWeek(2, 'S1'), mkWeek(13, 'S2')];
  const content: ContentApi = {
    divisions: [{
      id: 'sprouts', title: 'Pip Sprouts', ages: '3–6',
      sections: [
        { id: 'S1', division: 'sprouts', title: 'Little Sprouts', suggestedAges: '3–4', weeks: weeks.slice(0, 2) },
        { id: 'S2', division: 'sprouts', title: 'Big Sprouts', suggestedAges: '5–6', weeks: weeks.slice(2) },
      ],
    }],
    allWeeks: weeks,
    getWeek: (id) => weeks.find((w) => w.id === id),
    getLesson: (id) => {
      for (const week of weeks) {
        const lesson = week.lessons.find((l) => l.id === id);
        if (lesson) return { week, lesson };
      }
      return undefined;
    },
    suggestedStart: (age) => ({ weekId: age === '3-4' ? 'sprouts-w01' : 'sprouts-w13', offerPlacement: age !== '3-4' }),
    placementItems: [],
    checkpoints: [],
    stories: {},
    storyCards: { who: [], action: [], place: [], mood: [] },
  };
  return { content };
});

const { useAppStore, MAX_PROFILES } = await import('./store');
const { closeDb } = await import('./db');
const { plantFor } = await import('./pathEngine');

const s = () => useAppStore.getState();
const lesson = (kind: string, week = 'sprouts-w01') => ({
  lessonId: `${week}-${kind}`, weekId: week, hintsUsed: 0, attempts: 1,
});

/** Simulate an app restart: drop in-memory state and the db connection, then init again. */
async function restart() {
  await closeDb();
  useAppStore.setState({ ready: false, profiles: [], activeProfileId: null, results: [], garden: [], wordBook: [], checkpointAnswers: [] });
  await s().init();
}

beforeEach(async () => {
  await s().deleteAllData();
  await s().init();
});

describe('profiles', () => {
  it('init sets ready', () => {
    expect(s().ready).toBe(true);
  });

  it('creates nameless profiles with default settings', async () => {
    const p = await s().createProfile('fox', 'blue');
    expect(Object.keys(p).sort()).toEqual(
      ['ageRange', 'animal', 'color', 'createdAt', 'id', 'markedDoneWeekIds', 'settings', 'startWeekId'],
    );
    expect(p.startWeekId).toBe('sprouts-w01');
    expect(p.settings).toEqual({ oneNewLessonPerDay: false, timerMinutes: 30, autoVoice: true, reducedMotion: false });
    expect(s().profiles).toHaveLength(1);
  });

  it('asks for persistent storage once, after the first profile (Sprint 7)', async () => {
    const persist = vi.fn(async () => true);
    const persisted = vi.fn(async () => false);
    Object.defineProperty(navigator, 'storage', { value: { persist, persisted }, configurable: true });
    try {
      await s().createProfile('fox', 'green');
      await s().createProfile('owl', 'green');
      await new Promise((r) => setTimeout(r, 0));
      expect(persist).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(navigator, 'storage', { value: undefined, configurable: true });
    }
  });

  it(`allows at most ${MAX_PROFILES} profiles`, async () => {
    for (let i = 0; i < MAX_PROFILES; i++) await s().createProfile('owl', 'green');
    await expect(s().createProfile('cat', 'teal')).rejects.toThrow();
    expect(s().profiles).toHaveLength(MAX_PROFILES);
  });

  it('remembers the last active profile across restarts', async () => {
    const a = await s().createProfile('fox', 'blue');
    const b = await s().createProfile('bear', 'amber');
    await s().switchProfile(a.id);
    await s().completeLesson(lesson('word'));
    await s().switchProfile(b.id);
    await s().switchProfile(a.id);
    await restart();
    expect(s().activeProfileId).toBe(a.id);
    expect(s().profiles.map((p) => p.id)).toEqual([a.id, b.id]);
    expect(s().results).toHaveLength(1);
    expect(s().wordBook).toEqual(['word1']);
  });

  it('switching hydrates per-profile data', async () => {
    const a = await s().createProfile('fox', 'blue');
    const b = await s().createProfile('bear', 'amber');
    await s().switchProfile(a.id);
    await s().completeLesson(lesson('try'));
    await s().switchProfile(b.id);
    expect(s().results).toEqual([]);
    expect(s().garden).toEqual([]);
    await s().switchProfile(null);
    expect(s().activeProfileId).toBeNull();
  });

  it('a checkpoint answer that lands after a profile switch stays with the child who gave it', async () => {
    const a = await s().createProfile('fox', 'blue');
    const b = await s().createProfile('owl', 'green');
    await s().switchProfile(a.id);
    const pending = s().recordCheckpointAnswer('q1', 'x', true);
    // The switch to b finishes before a's write lands (state as switchProfile leaves it).
    useAppStore.setState({ activeProfileId: b.id, checkpointAnswers: [] });
    await pending;
    expect(s().checkpointAnswers).toEqual([]);
    await s().switchProfile(a.id);
    expect(s().checkpointAnswers.map((c) => c.questionId)).toEqual(['q1']);
  });

  it('deleteProfile removes the profile and its records', async () => {
    const a = await s().createProfile('fox', 'blue');
    await s().switchProfile(a.id);
    await s().completeLesson(lesson('word'));
    await s().recordCheckpointAnswer('q1', 'x', true);
    await s().deleteProfile(a.id);
    expect(s().activeProfileId).toBeNull();
    expect(s().profiles).toEqual([]);
    await restart();
    expect(s().activeProfileId).toBeNull();
    const { getDb } = await import('./db');
    const db = await getDb();
    expect(await db.count('results')).toBe(0);
    expect(await db.count('garden')).toBe(0);
    expect(await db.count('wordbook')).toBe(0);
    expect(await db.count('checkpointAnswers')).toBe(0);
  });
});

describe('profile settings', () => {
  it('setAgeRange uses content.suggestedStart', async () => {
    const p = await s().createProfile('fox', 'blue');
    await s().setAgeRange(p.id, '5-6');
    expect(s().profiles[0]).toMatchObject({ ageRange: '5-6', startWeekId: 'sprouts-w13' });
  });

  it('setStartWeek, markSectionDone and updateSettings persist', async () => {
    const p = await s().createProfile('fox', 'blue');
    await s().setStartWeek(p.id, 'sprouts-w02');
    await s().markSectionDone(p.id, 'S1');
    await s().markSectionDone(p.id, 'S1'); // idempotent
    await s().updateSettings(p.id, { oneNewLessonPerDay: true, timerMinutes: 15 });
    await restart();
    const q = s().profiles[0];
    expect(q.startWeekId).toBe('sprouts-w02');
    expect(q.markedDoneWeekIds).toEqual(['sprouts-w01', 'sprouts-w02']);
    expect(q.settings).toMatchObject({ oneNewLessonPerDay: true, timerMinutes: 15, autoVoice: true });
  });
});

describe('completeLesson', () => {
  beforeEach(async () => {
    const p = await s().createProfile('fox', 'blue');
    await s().switchProfile(p.id);
  });

  it('adds a plant on first completion only (the garden only grows)', async () => {
    const first = await s().completeLesson(lesson('try'));
    expect(first.newPlant).toMatchObject({ lessonId: 'sprouts-w01-try', plant: plantFor('sprouts-w01-try') });
    const replay = await s().completeLesson(lesson('try'));
    expect(replay.newPlant).toBeNull();
    expect(s().results).toHaveLength(2);
    expect(s().garden).toHaveLength(1);
  });

  it('adds the week word to the Word Book for word lessons only', async () => {
    await s().completeLesson(lesson('watch'));
    expect(s().wordBook).toEqual([]);
    await s().completeLesson(lesson('word', 'sprouts-w02'));
    await s().completeLesson(lesson('word'));
    await s().completeLesson(lesson('word')); // replay: no duplicate
    expect(s().wordBook).toEqual(['word2', 'word1']);
    await restart();
    expect(s().wordBook).toEqual(['word2', 'word1']);
  });

  it('records checkpoint answers', async () => {
    await s().recordCheckpointAnswer('q1', 'apple', false);
    expect(s().checkpointAnswers).toMatchObject([{ questionId: 'q1', answer: 'apple', correct: false }]);
  });

  it('startSession sets sessionStartedAt', () => {
    s().startSession();
    expect(typeof s().sessionStartedAt).toBe('number');
  });
});

describe('completeLesson without a profile', () => {
  it('throws', async () => {
    await expect(s().completeLesson(lesson('try'))).rejects.toThrow();
  });
});

describe('backup', () => {
  it('export → import makes a new profile with the same data', async () => {
    const p = await s().createProfile('frog', 'coral');
    await s().switchProfile(p.id);
    await s().completeLesson(lesson('word'));
    await s().completeLesson(lesson('try'));
    await s().recordCheckpointAnswer('q1', 'a', true);

    const blob = await s().exportBackup(p.id);
    const json = JSON.parse(await blob.text());
    expect(json.version).toBe(2);
    expect(Object.keys(json).sort()).toEqual(['checkpointAnswers', 'garden', 'profile', 'results', 'savedWork', 'version', 'wordBook']);

    const imported = await s().importBackup(blob);
    expect(imported.id).not.toBe(p.id);
    expect(imported).toMatchObject({ animal: 'frog', color: 'coral' });
    expect(s().profiles).toHaveLength(2);

    await s().switchProfile(imported.id);
    expect(s().results).toHaveLength(2);
    expect(s().garden).toHaveLength(2);
    expect(s().wordBook).toEqual(['word1']);
    expect(s().checkpointAnswers).toHaveLength(1);
  });

  it('rejects invalid files and drops unknown fields', async () => {
    await expect(s().importBackup(new Blob(['not json']))).rejects.toThrow();
    await expect(s().importBackup(new Blob([JSON.stringify({ version: 2 })]))).rejects.toThrow();

    const p = await s().createProfile('cat', 'teal');
    const json = JSON.parse(await (await s().exportBackup(p.id)).text());
    json.profile.name = 'Alice'; // must never be stored (D16)
    const imported = await s().importBackup(new Blob([JSON.stringify(json)]));
    expect('name' in imported).toBe(false);
  });
});

describe('deleteAllData', () => {
  it('clears every store and state', async () => {
    const p = await s().createProfile('lion', 'purple');
    await s().switchProfile(p.id);
    await s().completeLesson(lesson('word'));
    await s().deleteAllData();
    expect(s().profiles).toEqual([]);
    expect(s().activeProfileId).toBeNull();
    await restart();
    expect(s().profiles).toEqual([]);
    expect(s().activeProfileId).toBeNull();
  });
});
