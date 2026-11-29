/**
 * On-device database (requirements §5, HANDOFF A2): IndexedDB via `idb`. There is no server.
 *
 * Privacy (CURRICULUM §9, D16): profiles are an animal + a colour only. No names, birthdates,
 * photos or voice are ever stored. Everything stays on the device; only a grown-up backup file
 * can move a profile elsewhere.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { GardenItem, LessonResult, Profile, SavedWork } from '../contracts';

export const DB_NAME = 'pip-and-logic';
/** v1 Sprouts (sprints 0–5). v2 (Sprint 6) adds `savedWork`. Upgrades are additive: existing stores are kept as they are. */
export const DB_VERSION = 2;

/** A LessonResult tagged with its owner. `id` is auto-incremented by the store. */
export interface ResultRecord extends LessonResult {
  id?: number;
  profileId: string;
}

/** Key [profileId, lessonId] makes "one plant per lesson" structural: replays can't add a second. */
export interface GardenRecord extends GardenItem {
  profileId: string;
}

/** Key [profileId, text]; `addedAt` keeps the order learned. */
export interface WordRecord {
  profileId: string;
  text: string;
  addedAt: number;
}

export interface CheckpointRecord {
  id?: number;
  profileId: string;
  questionId: string;
  answer: string;
  correct: boolean;
  at: number;
}

/** Saved work for the Lab Log / portfolio (writeUp fields, trained models, code, charts, prompts). */
export interface SavedWorkRecord extends SavedWork {
  id?: number;
}

export interface PipDB extends DBSchema {
  profiles: { key: string; value: Profile };
  results: { key: number; value: ResultRecord; indexes: { profileId: string } };
  garden: { key: [string, string]; value: GardenRecord; indexes: { profileId: string } };
  wordbook: { key: [string, string]; value: WordRecord; indexes: { profileId: string } };
  checkpointAnswers: { key: number; value: CheckpointRecord; indexes: { profileId: string } };
  savedWork: { key: number; value: SavedWorkRecord; indexes: { profileId: string } };
  /** Small key/value settings for the device, e.g. 'lastProfileId'. */
  meta: { key: string; value: unknown };
}

export type StoreName = 'profiles' | 'results' | 'garden' | 'wordbook' | 'checkpointAnswers' | 'savedWork' | 'meta';
export const ALL_STORES: StoreName[] = ['profiles', 'results', 'garden', 'wordbook', 'checkpointAnswers', 'savedWork', 'meta'];
/** Stores holding per-profile records (all indexed by profileId). */
export const PROFILE_STORES = ['results', 'garden', 'wordbook', 'checkpointAnswers', 'savedWork'] as const;

let dbPromise: Promise<IDBPDatabase<PipDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<PipDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PipDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        // Each step only ADDS stores, so a device on an older version keeps every profile, result and word.
        if (oldVersion < 1) {
          db.createObjectStore('profiles', { keyPath: 'id' });
          const results = db.createObjectStore('results', { keyPath: 'id', autoIncrement: true });
          results.createIndex('profileId', 'profileId');
          const garden = db.createObjectStore('garden', { keyPath: ['profileId', 'lessonId'] });
          garden.createIndex('profileId', 'profileId');
          const words = db.createObjectStore('wordbook', { keyPath: ['profileId', 'text'] });
          words.createIndex('profileId', 'profileId');
          const cp = db.createObjectStore('checkpointAnswers', { keyPath: 'id', autoIncrement: true });
          cp.createIndex('profileId', 'profileId');
          db.createObjectStore('meta');
        }
        if (oldVersion < 2) {
          const saved = db.createObjectStore('savedWork', { keyPath: 'id', autoIncrement: true });
          saved.createIndex('profileId', 'profileId');
        }
      },
      // A newer version opened in another tab (after an app update): let it upgrade; we reconnect on next use.
      blocking() {
        const p = dbPromise;
        dbPromise = null;
        void p?.then((d) => d.close());
      },
    });
  }
  return dbPromise;
}

/** Close and forget the connection (tests; also lets a future version upgrade run cleanly). */
export async function closeDb(): Promise<void> {
  if (dbPromise) {
    const db = await dbPromise;
    db.close();
    dbPromise = null;
  }
}

// ───────────── Small typed helpers used by the store ─────────────

export async function getMeta<T>(key: string): Promise<T | undefined> {
  return (await (await getDb()).get('meta', key)) as T | undefined;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  await (await getDb()).put('meta', value, key);
}

export async function deleteMeta(key: string): Promise<void> {
  await (await getDb()).delete('meta', key);
}

/** Everything stored for one profile, in display order. */
export async function loadProfileData(profileId: string) {
  const db = await getDb();
  const [results, garden, words, checkpoints, saved] = await Promise.all([
    db.getAllFromIndex('results', 'profileId', profileId),
    db.getAllFromIndex('garden', 'profileId', profileId),
    db.getAllFromIndex('wordbook', 'profileId', profileId),
    db.getAllFromIndex('checkpointAnswers', 'profileId', profileId),
    db.getAllFromIndex('savedWork', 'profileId', profileId),
  ]);
  results.sort((a, b) => a.finishedAt - b.finishedAt);
  garden.sort((a, b) => a.addedAt - b.addedAt);
  words.sort((a, b) => a.addedAt - b.addedAt);
  checkpoints.sort((a, b) => a.at - b.at);
  saved.sort((a, b) => a.savedAt - b.savedAt);
  return { results, garden, words, checkpoints, saved };
}

/** Delete a profile and every record that belongs to it, in one transaction. */
export async function deleteProfileData(profileId: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['profiles', ...PROFILE_STORES], 'readwrite');
  await tx.objectStore('profiles').delete(profileId);
  for (const name of PROFILE_STORES) {
    const index = tx.objectStore(name).index('profileId');
    let cursor = await index.openCursor(profileId);
    while (cursor) {
      await cursor.delete();
      cursor = await cursor.continue();
    }
  }
  await tx.done;
}

/** Wipe every store (grown-up "delete all data"). */
export async function clearAll(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(ALL_STORES, 'readwrite');
  await Promise.all(ALL_STORES.map((s) => tx.objectStore(s).clear()));
  await tx.done;
}
