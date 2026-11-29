/**
 * Collections that only grow (CURRICULUM §8): Pip's Garden (Sprouts), Pip's Workshop (Builders), Lab Log (Labs).
 * All derived from records already on the device (garden items + results + saved work); nothing is ever removed.
 */
import type { DivisionId, GardenItem, LessonResult, SavedWork, Week } from '../contracts';

/** The twelve machine parts for Pip's Workshop (one per lesson; design §2.1). */
export const PARTS = [
  'gear', 'bolt', 'spring', 'wheel', 'lever', 'magnet',
  'battery', 'bulb', 'wire', 'screw', 'antenna', 'propeller',
] as const;
export type PartId = (typeof PARTS)[number];

export const PART_NAMES: Record<PartId, string> = {
  gear: 'gear', bolt: 'bolt', spring: 'spring', wheel: 'wheel', lever: 'lever', magnet: 'magnet',
  battery: 'battery', bulb: 'light bulb', wire: 'wire', screw: 'screw', antenna: 'antenna', propeller: 'propeller',
};

/** Deterministic part for a lesson (FNV-1a, like plantFor). Same lesson, same part, every device. */
export function partFor(lessonId: string): PartId {
  let h = 0x811c9dc5;
  for (let i = 0; i < lessonId.length; i++) {
    h ^= lessonId.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Different spread from plantFor so neighbouring lessons don't share a pattern.
  return PARTS[((h >>> 0) >>> 3) % PARTS.length]!;
}

function divisionOfWeek(all: Week[]): Map<string, DivisionId> {
  return new Map(all.map((w) => [w.id, w.division]));
}

function divisionOfLesson(all: Week[]): Map<string, DivisionId> {
  const m = new Map<string, DivisionId>();
  for (const w of all) for (const l of w.lessons) m.set(l.id, w.division);
  return m;
}

/** Garden items that belong to one division's lessons (garden records exist for every first finish). */
export function collectionFor(divisionId: DivisionId, garden: GardenItem[], all: Week[]): GardenItem[] {
  const div = divisionOfLesson(all);
  return garden.filter((g) => (div.get(g.lessonId) ?? lessonDivisionFromId(g.lessonId)) === divisionId);
}

/** Fallback for lessons not in content (yet): ids look like 'builders-w03-try'. */
function lessonDivisionFromId(id: string): DivisionId | undefined {
  const head = id.split('-')[0];
  return head === 'sprouts' || head === 'builders' || head === 'labs' ? head : undefined;
}

export interface WorkshopPart {
  lessonId: string;
  part: PartId;
  addedAt: number;
}

/** Pip's Workshop: one part per first-finished Builders lesson, in the order earned. */
export function workshopParts(garden: GardenItem[], all: Week[]): WorkshopPart[] {
  return collectionFor('builders', garden, all)
    .map((g) => ({ lessonId: g.lessonId, part: partFor(g.lessonId), addedAt: g.addedAt }))
    .sort((a, b) => a.addedAt - b.addedAt);
}

/** Pip's machine is built in modules of 12 parts; each finished module is one more working part of the machine. */
export const MACHINE_MODULES = ['Base', 'Wheels', 'Engine', 'Lights', 'Arm', 'Radio', 'Wings', 'Brain', 'Tool rack'] as const;

export function machineProgress(count: number): { modulesDone: number; inModule: number } {
  return { modulesDone: Math.floor(count / PARTS.length), inModule: count % PARTS.length };
}

export interface LabLogEntry {
  kind: 'project' | 'saved';
  lessonId: string;
  weekId: string | null;
  title: string;
  at: number;
  saved?: SavedWork;
}

/**
 * Lab Log (FR-39): every finished Labs project (Mini project lessons, first finish) plus every piece of saved
 * work, newest first. Never shrinks; only "delete all data" / removing the child clears it.
 */
export function labLog(results: LessonResult[], savedWork: SavedWork[], all: Week[]): LabLogEntry[] {
  const lessons = new Map<string, { week: Week; title: string; kind: string }>();
  for (const w of all) for (const l of w.lessons) lessons.set(l.id, { week: w, title: l.title, kind: l.kind });
  const div = divisionOfWeek(all);

  const first = new Map<string, LessonResult>();
  for (const r of results) {
    const prev = first.get(r.lessonId);
    if (!prev || r.finishedAt < prev.finishedAt) first.set(r.lessonId, r);
  }
  const out: LabLogEntry[] = [];
  for (const r of first.values()) {
    const info = lessons.get(r.lessonId);
    if (div.get(r.weekId) !== 'labs' || info?.kind !== 'project') continue;
    out.push({ kind: 'project', lessonId: r.lessonId, weekId: r.weekId, title: `${info.week.title} · ${info.title}`, at: r.finishedAt });
  }
  for (const s of savedWork) {
    const info = lessons.get(s.lessonId);
    out.push({ kind: 'saved', lessonId: s.lessonId, weekId: info?.week.id ?? null, title: s.title, at: s.savedAt, saved: s });
  }
  return out.sort((a, b) => b.at - a.at);
}

const PERSONAL_KEY = /^(name|full_?name|first_?name|last_?name|surname|e-?mail|email_?address|phone|address|birthday|birth_?date|dob|photo)$/i;

/** Removes personal-looking keys anywhere in saved data (FR-46: "name and email fields are rejected"). */
export function scrubPersonal(v: unknown, depth = 0): unknown {
  if (depth > 20) return null;
  if (Array.isArray(v)) return v.map((x) => scrubPersonal(x, depth + 1));
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      if (PERSONAL_KEY.test(k)) continue;
      out[k] = scrubPersonal(x, depth + 1);
    }
    return out;
  }
  return v;
}
