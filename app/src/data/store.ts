/**
 * App state (zustand) backed by IndexedDB (db.ts). Implements `AppState` from contracts.ts.
 * Every action persists first, then updates in-memory state.
 *
 * Rules from docs/CURRICULUM.md:
 *  - §9: up to 6 nameless profiles (animal + colour). Each has its own path, garden, Word Book, settings.
 *  - §6: age range → suggested start stop (content.suggestedStart). Sprouts sections can be marked done.
 *  - §8: the garden only grows — one plant per lesson, on first completion only.
 *  - §5: checkpoint answers are stored for grown-ups only.
 */
import { create } from 'zustand';
import { z } from 'zod';
import { content } from '../content';
import type {
  AgeRange,
  Animal,
  AppState,
  AvatarColor,
  DivisionId,
  GardenItem,
  LessonResult,
  Profile,
  ProfileSettings,
  SavedWork,
  SectionId,
} from '../contracts';
import {
  clearAll,
  deleteMeta,
  deleteProfileData,
  getDb,
  getMeta,
  loadProfileData,
  setMeta,
  type CheckpointRecord,
  type GardenRecord,
  type ResultRecord,
  type SavedWorkRecord,
  type WordRecord,
} from './db';
import { plantFor } from './pathEngine';
import { divisionEntryWeek, profileDivision } from './division';
import { computeLabsStreak, streakEnabled } from './streak';
import { labLog, scrubPersonal } from './collections';

export const MAX_PROFILES = 6;
/** v2 (Sprint 6) adds `savedWork` and the Labs settings. v1 files still import. */
export const BACKUP_VERSION = 2;
export const PORTFOLIO_VERSION = 1;
const META_LAST_PROFILE = 'lastProfileId';

/** Voice instructions auto-play for Sprouts (no reading needed); Builders/Labs hear voice on tap (CURRICULUM §1). */
export function autoVoiceDefault(age: AgeRange | null): boolean {
  if (!age) return true;
  const div = content.getWeek(content.suggestedStart(age).weekId)?.division ?? 'sprouts';
  return div === 'sprouts';
}

/** Asks for persistent storage once (after the first profile). Never throws; resolves false where unsupported. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    const st = typeof navigator !== 'undefined' ? navigator.storage : undefined;
    if (!st?.persist) return false;
    if (st.persisted && (await st.persisted())) return true;
    return await st.persist();
  } catch {
    return false;
  }
}

export function defaultSettings(): ProfileSettings {
  return {
    oneNewLessonPerDay: false,
    timerMinutes: 30, // FR-49 default (Sprint 7)
    autoVoice: true,
    // The profile toggle is the grown-up's extra choice. The device setting (prefers-reduced-motion) is read
    // live at runtime by useReducedMotion(), so it is never frozen into the profile at creation.
    reducedMotion: false,
  };
}

/**
 * Strictly increasing Date.now(): two actions in the same millisecond still get distinct, ordered
 * stamps, so results / garden / Word Book keep the order they happened in after a reload.
 */
let lastStamp = 0;
function stamp(): number {
  const t = Date.now();
  lastStamp = t > lastStamp ? t : lastStamp + 1;
  return lastStamp;
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// ───────────── Backup file schema (validated on import) ─────────────

const animals = ['fox', 'owl', 'bear', 'frog', 'cat', 'panda', 'lion', 'rabbit'] as const;
const colors = ['green', 'blue', 'purple', 'amber', 'coral', 'teal'] as const;
const ages = ['3-4', '5-6', '7-8', '9-10', '11-12', '13-15'] as const;

const settingsSchema = z.object({
  oneNewLessonPerDay: z.boolean(),
  timerMinutes: z.union([z.literal(0), z.literal(10), z.literal(15), z.literal(20), z.literal(30), z.literal(45), z.literal(60)]),
  autoVoice: z.boolean(),
  reducedMotion: z.boolean(),
  labsStreak: z.boolean().optional(),
  labsTheme: z.enum(['light', 'dark']).optional(),
  labsExtraFreezes: z.number().int().min(0).max(20).optional(),
  pinnedDivision: z.enum(['sprouts', 'builders', 'labs']).optional(),
  pinnedAt: z.number().optional(),
  sounds: z.boolean().optional(),
  voiceSpeed: z.enum(['slow', 'normal', 'fast']).optional(),
  voice: z.enum(['heart', 'bella', 'device']).optional(),
});

const savedWorkSchema = z.object({
  lessonId: z.string(),
  kind: z.enum(['writeUp', 'model', 'code', 'chart', 'prompt']),
  title: z.string(),
  data: z.unknown(),
  savedAt: z.number(),
});

/** Strict-ish: unknown keys are dropped, so a tampered file can't smuggle personal fields in. */
export const backupSchema = z.object({
  version: z.union([z.literal(1), z.literal(BACKUP_VERSION)]),
  profile: z.object({
    id: z.string(),
    animal: z.enum(animals),
    color: z.enum(colors),
    createdAt: z.number(),
    ageRange: z.enum(ages).nullable(),
    startWeekId: z.string(),
    markedDoneWeekIds: z.array(z.string()),
    settings: settingsSchema,
  }),
  results: z.array(
    z.object({
      lessonId: z.string(),
      weekId: z.string(),
      finishedAt: z.number(),
      hintsUsed: z.number(),
      attempts: z.number(),
    }),
  ),
  garden: z.array(z.object({ lessonId: z.string(), plant: z.string(), addedAt: z.number() })),
  wordBook: z.array(z.string()),
  checkpointAnswers: z.array(
    z.object({ questionId: z.string(), answer: z.string(), correct: z.boolean(), at: z.number() }),
  ),
  savedWork: z.array(savedWorkSchema).optional(),
});
export type Backup = z.infer<typeof backupSchema>;

// ───────────── Store ─────────────

type Data = Pick<AppState, 'results' | 'garden' | 'wordBook' | 'checkpointAnswers' | 'savedWork'>;
const emptyData = (): Data => ({ results: [], garden: [], wordBook: [], checkpointAnswers: [], savedWork: [] });

async function hydrate(profileId: string): Promise<Data> {
  const d = await loadProfileData(profileId);
  return {
    results: d.results.map(({ lessonId, weekId, finishedAt, hintsUsed, attempts }) => ({
      lessonId, weekId, finishedAt, hintsUsed, attempts,
    })),
    garden: d.garden.map(({ lessonId, plant, addedAt }) => ({ lessonId, plant, addedAt })),
    wordBook: d.words.map((w) => w.text),
    checkpointAnswers: d.checkpoints.map(({ questionId, answer, correct, at }) => ({ questionId, answer, correct, at })),
    savedWork: d.saved.map(({ profileId, lessonId, kind, title, data, savedAt }) => ({ profileId, lessonId, kind, title, data, savedAt })),
  };
}

function sameData(a: unknown, b: unknown): boolean {
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

export const useAppStore = create<AppState>((set, get) => {
  /** Read-modify-write one profile in the db and in state. */
  async function patchProfile(id: string, fn: (p: Profile) => Profile): Promise<Profile> {
    const db = await getDb();
    const current = await db.get('profiles', id);
    if (!current) throw new Error(`No profile ${id}`);
    const next = fn(current);
    await db.put('profiles', next);
    set((s) => ({ profiles: s.profiles.map((p) => (p.id === id ? next : p)) }));
    return next;
  }

  function requireActive(): string {
    const id = get().activeProfileId;
    if (!id) throw new Error('No active profile');
    return id;
  }

  return {
    ready: false,
    profiles: [],
    activeProfileId: null,
    ...emptyData(),
    sessionStartedAt: null,

    async init() {
      const db = await getDb();
      const profiles = (await db.getAll('profiles')).sort((a, b) => a.createdAt - b.createdAt);
      const last = await getMeta<string>(META_LAST_PROFILE);
      const active = last && profiles.some((p) => p.id === last) ? last : null;
      const data = active ? await hydrate(active) : emptyData();
      set({ profiles, activeProfileId: active, ...data, ready: true });
    },

    async createProfile(animal: Animal, color: AvatarColor) {
      const db = await getDb();
      if ((await db.count('profiles')) >= MAX_PROFILES) {
        throw new Error(`At most ${MAX_PROFILES} profiles per device`);
      }
      const profile: Profile = {
        id: newId(),
        animal,
        color,
        createdAt: stamp(),
        ageRange: null,
        startWeekId: content.allWeeks[0]?.id ?? '',
        markedDoneWeekIds: [],
        settings: defaultSettings(),
      };
      const first = (await db.count('profiles')) === 0;
      await db.put('profiles', profile);
      set((s) => ({ profiles: [...s.profiles, profile] }));
      // Sprint 7: ask the browser once to keep this device's data (Safari may evict otherwise). Guarded, never blocks.
      if (first) void requestPersistentStorage();
      return profile;
    },

    async deleteProfile(id: string) {
      await deleteProfileData(id);
      if ((await getMeta<string>(META_LAST_PROFILE)) === id) await deleteMeta(META_LAST_PROFILE);
      const wasActive = get().activeProfileId === id;
      set((s) => ({
        profiles: s.profiles.filter((p) => p.id !== id),
        ...(wasActive ? { activeProfileId: null, ...emptyData(), sessionStartedAt: null } : {}),
      }));
    },

    async switchProfile(id: string | null) {
      if (id === null) {
        await deleteMeta(META_LAST_PROFILE);
        set({ activeProfileId: null, ...emptyData(), sessionStartedAt: null });
        return;
      }
      if (!get().profiles.some((p) => p.id === id)) throw new Error(`No profile ${id}`);
      const data = await hydrate(id);
      await setMeta(META_LAST_PROFILE, id);
      set({ activeProfileId: id, ...data });
    },

    async setAgeRange(profileId: string, age: AgeRange) {
      const { weekId } = content.suggestedStart(age); // CURRICULUM §6 table
      // A new start clears any grown-up division move; voice auto-play follows the division (on for Sprouts only).
      await patchProfile(profileId, (p) => ({
        ...p,
        ageRange: age,
        startWeekId: weekId,
        settings: { ...p.settings, autoVoice: autoVoiceDefault(age), pinnedDivision: undefined, pinnedAt: undefined },
      }));
    },

    async setStartWeek(profileId: string, weekId: string) {
      await patchProfile(profileId, (p) => {
        const div = content.getWeek(weekId)?.division;
        // Placement moved the start into another division: that division wins over an earlier grown-up move.
        const keepPin = p.settings.pinnedDivision && p.settings.pinnedDivision === div;
        return {
          ...p,
          startWeekId: weekId,
          settings: keepPin ? p.settings : { ...p.settings, pinnedDivision: undefined, pinnedAt: undefined },
        };
      });
    },

    async moveToDivision(profileId: string, divisionId: DivisionId) {
      const p0 = get().profiles.find((p) => p.id === profileId);
      const suggested = p0?.ageRange ? content.suggestedStart(p0.ageRange).weekId : null;
      const weekId = divisionEntryWeek(divisionId, suggested, content.allWeeks);
      if (!weekId) throw new Error(`No weeks in ${divisionId}`);
      await patchProfile(profileId, (p) => ({
        ...p,
        startWeekId: weekId,
        settings: { ...p.settings, pinnedDivision: divisionId, pinnedAt: stamp(), autoVoice: divisionId === 'sprouts' },
      }));
    },

    async markSectionDone(profileId: string, sectionId: SectionId) {
      // CURRICULUM §6.4: in Sprouts a grown-up can mark a whole section done.
      const section = content.divisions.flatMap((d) => d.sections).find((s) => s.id === sectionId);
      if (!section) throw new Error(`No section ${sectionId}`);
      const ids = section.weeks.map((w) => w.id);
      await patchProfile(profileId, (p) => ({
        ...p,
        markedDoneWeekIds: [...p.markedDoneWeekIds, ...ids.filter((id) => !p.markedDoneWeekIds.includes(id))],
      }));
    },

    async updateSettings(profileId: string, patch: Partial<ProfileSettings>) {
      await patchProfile(profileId, (p) => ({ ...p, settings: { ...p.settings, ...patch } }));
    },

    async completeLesson(r: Omit<LessonResult, 'finishedAt'>) {
      const profileId = requireActive();
      const finishedAt = stamp();
      const result: LessonResult = { ...r, finishedAt };
      const firstTime = !get().results.some((x) => x.lessonId === r.lessonId);

      let newPlant: GardenItem | null = null;
      let newWord: string | null = null;
      if (firstTime) {
        newPlant = { lessonId: r.lessonId, plant: plantFor(r.lessonId), addedAt: finishedAt };
        const found = content.getLesson(r.lessonId);
        const text = found?.lesson.kind === 'word' ? found.week.word?.text : undefined;
        if (text && !get().wordBook.includes(text)) newWord = text;
      }

      const db = await getDb();
      const tx = db.transaction(['results', 'garden', 'wordbook'], 'readwrite');
      const writes: Promise<unknown>[] = [tx.objectStore('results').add({ ...result, profileId } as ResultRecord)];
      if (newPlant) writes.push(tx.objectStore('garden').put({ ...newPlant, profileId } as GardenRecord));
      if (newWord) {
        writes.push(tx.objectStore('wordbook').put({ profileId, text: newWord, addedAt: finishedAt } as WordRecord));
      }
      await Promise.all([...writes, tx.done]);

      // Ignore the write if the child switched profile meanwhile.
      if (get().activeProfileId === profileId) {
        set((s) => ({
          results: [...s.results, result],
          garden: newPlant ? [...s.garden, newPlant] : s.garden,
          wordBook: newWord ? [...s.wordBook, newWord] : s.wordBook,
        }));
      }
      return { newPlant };
    },

    async recordCheckpointAnswer(questionId: string, answer: string, correct: boolean) {
      const profileId = requireActive();
      const entry = { questionId, answer, correct, at: stamp() };
      await (await getDb()).add('checkpointAnswers', { ...entry, profileId } as CheckpointRecord);
      // Ignore the write if the child switched profile meanwhile (same rule as completeLesson / saveWork).
      if (get().activeProfileId === profileId) set((s) => ({ checkpointAnswers: [...s.checkpointAnswers, entry] }));
    },

    async saveWork(w: Omit<SavedWork, 'savedAt' | 'profileId'>) {
      const profileId = requireActive();
      // Saving the same thing twice (e.g. a "Save" tap after an autosave) keeps one entry; any change is a new entry,
      // so the Lab Log never loses an earlier version (FR-39: only grows).
      const latest = [...get().savedWork].reverse().find((x) => x.lessonId === w.lessonId && x.kind === w.kind && x.title === w.title);
      if (latest && sameData(latest.data, w.data)) return;
      let data: unknown;
      try {
        data = JSON.parse(JSON.stringify(w.data ?? null)); // plain, cloneable data only
      } catch {
        data = null;
      }
      const entry: SavedWork = { profileId, lessonId: w.lessonId, kind: w.kind, title: w.title, data, savedAt: stamp() };
      await (await getDb()).add('savedWork', { ...entry } as SavedWorkRecord);
      if (get().activeProfileId === profileId) set((s) => ({ savedWork: [...s.savedWork, entry] }));
    },

    labsStreak() {
      const st = get();
      const p = st.profiles.find((x) => x.id === st.activeProfileId);
      if (!p || !streakEnabled(p)) return null;
      if (profileDivision(p, st.results, content.allWeeks) !== 'labs') return null;
      return computeLabsStreak(st.results, content.allWeeks, Date.now(), p.settings.labsExtraFreezes ?? 0);
    },

    async exportPortfolio() {
      const st = get();
      requireActive();
      // No profile id, animal, colour, age or settings: projects only (FR-46).
      const portfolio = {
        app: 'Pip & Logic',
        kind: 'portfolio',
        version: PORTFOLIO_VERSION,
        exportedAt: new Date().toISOString().slice(0, 10),
        labLog: labLog(st.results, st.savedWork, content.allWeeks).map((e) => ({
          kind: e.kind,
          lessonId: e.lessonId,
          weekId: e.weekId,
          title: e.title,
          at: e.at,
          ...(e.saved ? { work: { kind: e.saved.kind, data: scrubPersonal(e.saved.data) } } : {}),
        })),
        savedWork: st.savedWork.map(({ lessonId, kind, title, data, savedAt }) => ({ lessonId, kind, title, data: scrubPersonal(data), savedAt })),
        wordBook: [...st.wordBook],
      };
      return new Blob([JSON.stringify(portfolio, null, 2)], { type: 'application/json' });
    },

    startSession() {
      set({ sessionStartedAt: Date.now() });
    },

    async exportBackup(profileId: string) {
      const profile = await (await getDb()).get('profiles', profileId);
      if (!profile) throw new Error(`No profile ${profileId}`);
      const data = await hydrate(profileId);
      const { savedWork, ...rest } = data;
      const backup: Backup = {
        version: BACKUP_VERSION,
        profile,
        ...rest,
        savedWork: savedWork.map(({ lessonId, kind, title, data: d, savedAt }) => ({ lessonId, kind, title, data: d, savedAt })),
      };
      return new Blob([JSON.stringify(backup)], { type: 'application/json' });
    },

    async importBackup(file: Blob) {
      let raw: unknown;
      try {
        raw = JSON.parse(await file.text());
      } catch {
        throw new Error('This is not a Pip & Logic backup file');
      }
      const parsed = backupSchema.safeParse(raw);
      if (!parsed.success) throw new Error('This is not a Pip & Logic backup file');
      const b = parsed.data;

      const db = await getDb();
      if ((await db.count('profiles')) >= MAX_PROFILES) {
        throw new Error(`At most ${MAX_PROFILES} profiles per device`);
      }
      // Always a fresh id, so importing never overwrites a profile already on this device.
      // createdAt is reset so the imported avatar appears last on the picker.
      const profile: Profile = { ...b.profile, id: newId(), createdAt: stamp() };
      const id = profile.id;
      const tx = db.transaction(['profiles', 'results', 'garden', 'wordbook', 'checkpointAnswers', 'savedWork'], 'readwrite');
      const writes: Promise<unknown>[] = [tx.objectStore('profiles').put(profile)];
      for (const r of b.results) writes.push(tx.objectStore('results').add({ ...r, profileId: id }));
      for (const g of b.garden) writes.push(tx.objectStore('garden').put({ ...g, profileId: id }));
      for (const text of b.wordBook) {
        // stamp() is strictly increasing, so the order learned survives the import.
        writes.push(tx.objectStore('wordbook').put({ profileId: id, text, addedAt: stamp() }));
      }
      for (const c of b.checkpointAnswers) writes.push(tx.objectStore('checkpointAnswers').add({ ...c, profileId: id }));
      for (const w of b.savedWork ?? []) {
        writes.push(tx.objectStore('savedWork').add({ lessonId: w.lessonId, kind: w.kind, title: w.title, data: w.data ?? null, savedAt: w.savedAt, profileId: id }));
      }
      await Promise.all([...writes, tx.done]);

      set((s) => ({ profiles: [...s.profiles, profile] }));
      return profile;
    },

    async deleteAllData() {
      await clearAll();
      set({ profiles: [], activeProfileId: null, ...emptyData(), sessionStartedAt: null, ready: true });
    },
  };
});
