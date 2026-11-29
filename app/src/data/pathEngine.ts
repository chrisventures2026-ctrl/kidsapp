/**
 * Pure path rules (no IndexedDB, no React). Screens call these with store state + content.
 *
 * Sources:
 *  - CURRICULUM §2: one stop = one week of six lessons; stops not reached yet are fog, never a padlock;
 *    free pace (a child may do one lesson or the whole week); optional "one new lesson a day".
 *  - CURRICULUM §6.4–6.5: a grown-up can mark a Sprouts section done; skipped weeks stay open.
 *  - CURRICULUM §8: weekly summary for grown-ups (weeks done, words learned, checkpoint answers).
 *    No streaks, scores or XP are computed here.
 */
import type {
  AppState,
  CheckpointQuestion,
  DivisionId,
  Lesson,
  LessonResult,
  LessonStatus,
  PathEngine,
  PictureId,
  PracticePocket,
  SectionId,
  Strand,
  Profile,
  Week,
  WeeklySummary,
  WeekStatus,
} from '../contracts';
import { allWeeksOpen } from '../devFlags';

/** The plants that can grow in Pip's Garden (picture registry keys). */
export const PLANTS: readonly PictureId[] = [
  'sunflower', 'tulip', 'daisy', 'cactus', 'fern', 'rose',
  'mushroom', 'clover', 'tree', 'blossom', 'herb', 'bamboo',
];

// ───────────── helpers ─────────────

function doneLessonIds(results: LessonResult[]): Set<string> {
  return new Set(results.map((r) => r.lessonId));
}

/** A built week the child finished (every lesson has a result) or a grown-up marked done. */
function isWeekCompleted(week: Week, profile: Profile, done: Set<string>): boolean {
  if (profile.markedDoneWeekIds.includes(week.id)) return true;
  return week.lessons.length > 0 && week.lessons.every((l) => done.has(l.id));
}

function startIndex(profile: Profile, all: Week[]): number {
  const i = all.findIndex((w) => w.id === profile.startWeekId);
  return i < 0 ? 0 : i;
}

function currentIndex(profile: Profile, results: LessonResult[], all: Week[]): number {
  const done = doneLessonIds(results);
  for (let i = startIndex(profile, all); i < all.length; i++) {
    const w = all[i];
    if (w.lessons.length === 0) continue; // unbuilt weeks are skipped over, never "current"
    if (!isWeekCompleted(w, profile, done)) return i;
  }
  return -1;
}

/** Local midnight of the day containing `t`. */
function startOfLocalDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Local Monday 00:00 of the week containing `t`. */
export function startOfLocalWeek(t: number): number {
  const d = new Date(startOfLocalDay(t));
  const daysSinceMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - daysSinceMonday);
  return d.getTime();
}

/** First finish time per lesson (replays don't count as "new"). */
function firstFinishes(results: LessonResult[]): Map<string, LessonResult> {
  const first = new Map<string, LessonResult>();
  for (const r of results) {
    const prev = first.get(r.lessonId);
    if (!prev || r.finishedAt < prev.finishedAt) first.set(r.lessonId, r);
  }
  return first;
}

// ───────────── PathEngine ─────────────

/**
 * Status of one stop on the path map.
 * - 'unbuilt': no lessons authored yet (drawn as fog by the screen).
 * - 'done': all six lessons finished, or a grown-up marked it done.
 * - 'open': a week before the start stop (skipped by placement) — stays open, CURRICULUM §6.5;
 *   also any not-done week between start and the current one (can't normally happen).
 * - 'current': the first not-done built week at/after the start stop.
 * - 'fog': later weeks. Display only; never a padlock (CURRICULUM §2).
 */
export function weekStatus(week: Week, profile: Profile, results: LessonResult[], all: Week[]): WeekStatus {
  if (week.lessons.length === 0) return 'unbuilt';
  const done = doneLessonIds(results);
  if (isWeekCompleted(week, profile, done)) return 'done';
  const idx = all.findIndex((w) => w.id === week.id);
  if (idx < startIndex(profile, all)) return 'open';
  const cur = currentIndex(profile, results, all);
  if (idx === cur) return 'current';
  if (cur >= 0 && idx < cur) return 'open';
  return 'fog';
}

/**
 * Status of one lesson inside a week. Lessons are listed in LESSON_ORDER: finished ones are 'done',
 * the first not-done one glows as 'next', the rest are 'open' (free pace: any may be tapped).
 *
 * The contract signature has no `all`, so it can't know if the week itself is in fog. Pass the
 * optional `all` to get 'fog' for every lesson in a fog/unbuilt week; otherwise check weekStatus first.
 */
export function lessonStatus(
  lesson: Lesson,
  week: Week,
  profile: Profile,
  results: LessonResult[],
  all?: Week[],
): LessonStatus {
  if (all) {
    const ws = weekStatus(week, profile, results, all);
    if (ws === 'fog' || ws === 'unbuilt') return 'fog';
  }
  const done = doneLessonIds(results);
  if (done.has(lesson.id)) return 'done';
  const firstNotDone = week.lessons.find((l) => !done.has(l.id));
  return firstNotDone?.id === lesson.id ? 'next' : 'open';
}

/** The glowing "next" stop, or null when every built week from the start on is done. */
export function currentWeekId(profile: Profile, results: LessonResult[], all: Week[]): string | null {
  const i = currentIndex(profile, results, all);
  return i < 0 ? null : all[i].id;
}

/**
 * D14 pacing (CURRICULUM §2): with "one new lesson a day" on, only one lesson may be finished for the
 * FIRST time per local day. Replays are always allowed — the caller skips this check for lessons
 * whose status is already 'done'.
 */
export function canStartNewLesson(profile: Profile, results: LessonResult[], now: number): boolean {
  if (!profile.settings.oneNewLessonPerDay || allWeeksOpen()) return true; // ?unlock=all: no pacing in demos
  const today = startOfLocalDay(now);
  // Next local midnight via setDate, so 23- and 25-hour DST days are handled.
  const end = new Date(today);
  end.setDate(end.getDate() + 1);
  const endMs = end.getTime();
  for (const r of firstFinishes(results).values()) {
    if (r.finishedAt >= today && r.finishedAt < endMs) return false;
  }
  return true;
}

/**
 * Grown-up weekly summary (CURRICULUM §8) for the local calendar week (Monday start) containing `now`.
 * - lessonsDone: distinct lessons finished for the first time this week.
 * - weeksDone: weeks whose last lesson was first-finished this week.
 * - wordsLearned: the Word of the Week of 'word' lessons first-finished this week.
 * - talkCardsDone: distinct 'unplugged' (talk card) lessons finished this week, replays included once.
 * - checkpointAnswers: answers recorded this week (grown-ups only, never shown to the child — §5).
 */
export function weeklySummary(
  results: LessonResult[],
  all: Week[],
  now: number,
  checkpointAnswers: AppState['checkpointAnswers'],
): WeeklySummary {
  const weekStart = startOfLocalWeek(now);
  const endDate = new Date(weekStart);
  endDate.setDate(endDate.getDate() + 7);
  const weekEnd = endDate.getTime();
  const inWeek = (t: number) => t >= weekStart && t < weekEnd;

  const lessonInfo = new Map<string, { week: Week; lesson: Lesson }>();
  for (const w of all) for (const l of w.lessons) lessonInfo.set(l.id, { week: w, lesson: l });

  const first = firstFinishes(results);
  const newThisWeek = [...first.values()].filter((r) => inWeek(r.finishedAt));

  const wordsLearned: string[] = [];
  for (const r of newThisWeek.sort((a, b) => a.finishedAt - b.finishedAt)) {
    const info = lessonInfo.get(r.lessonId);
    if (info?.lesson.kind === 'word' && info.week.word && !wordsLearned.includes(info.week.word.text)) {
      wordsLearned.push(info.week.word.text);
    }
  }

  const weeksDone: string[] = [];
  for (const w of all) {
    if (w.lessons.length === 0) continue;
    const times = w.lessons.map((l) => first.get(l.id)?.finishedAt);
    if (times.some((t) => t === undefined)) continue;
    if (inWeek(Math.max(...(times as number[])))) weeksDone.push(w.id);
  }

  const talkCards = new Set(
    results
      .filter((r) => inWeek(r.finishedAt) && lessonInfo.get(r.lessonId)?.lesson.kind === 'unplugged')
      .map((r) => r.lessonId),
  );

  return {
    weekStart,
    lessonsDone: newThisWeek.length,
    weeksDone,
    wordsLearned,
    talkCardsDone: talkCards.size,
    checkpointAnswers: checkpointAnswers
      .filter((a) => inWeek(a.at))
      .map(({ questionId, answer, correct }) => ({ questionId, answer, correct })),
  };
}

/** Deterministic plant for a lesson id (FNV-1a hash → PLANTS). Same lesson, same plant, every device. */
export function plantFor(lessonId: string): PictureId {
  let h = 0x811c9dc5;
  for (let i = 0; i < lessonId.length; i++) {
    h ^= lessonId.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return PLANTS[(h >>> 0) % PLANTS.length];
}

// ───────────── Practice pockets (CURRICULUM §5) ─────────────

/** A Fix it lesson needs the full hint this many times (replays count) before a pocket is offered. */
export const FIX_HINT_TIMES = 3;
/** How many earlier lessons a pocket replays (2–3). */
export const POCKET_SIZE = 3;

/**
 * The strand one lesson practises. Single-strand weeks give it directly; in mixed weeks (projects,
 * checkpoint, graduation) the activity type tells: robot puzzles are Code, sorting/teaching is Data,
 * story/silliness cards are AI language.
 */
export function lessonStrand(lesson: Lesson, week: Week): Strand {
  if (week.strands.length === 1) return week.strands[0]!;
  switch (lesson.activity.type) {
    case 'robotWatch':
    case 'robotBuild':
    case 'robotFix':
    case 'sequence':
      return 'C';
    case 'sort':
    case 'teachPip':
    case 'weatherCount':
      return 'D';
    case 'storyCards':
    case 'sillinessDial':
      return 'L';
    default:
      return week.strands[0] ?? 'M';
  }
}

/** The week a section's side stops hang off: its checkpoint (or graduation) week, else its last week. */
function anchorWeek(sectionId: SectionId, all: Week[]): Week | undefined {
  const inSection = all.filter((w) => w.section === sectionId);
  return [...inSection].reverse().find((w) => w.kind === 'checkpoint' || w.kind === 'graduation') ?? inSection[inSection.length - 1];
}

/**
 * Practice pockets (CURRICULUM §5): small optional side stops, never a block.
 * A pocket for (section, strand) appears when
 *  - the child missed most (> half) of that section's checkpoint questions on that strand (latest answer per question), or
 *  - one week's Fix it lesson in that section was finished with the full hint (hintsUsed > 0) FIX_HINT_TIMES times.
 * It replays up to POCKET_SIZE earlier try/fix lessons of that strand in the section, easiest (earliest) first,
 * and is `done` once each of them was played again after the need was seen.
 */
export function practicePockets(
  results: LessonResult[],
  checkpointAnswers: AppState['checkpointAnswers'],
  all: Week[],
  questions: CheckpointQuestion[],
): PracticePocket[] {
  const needs = new Map<string, { sectionId: SectionId; strand: Strand; reasons: Set<'checkpoint' | 'fixHints'>; since: number }>();
  const need = (sectionId: SectionId, strand: Strand, reason: 'checkpoint' | 'fixHints', at: number) => {
    const k = `${sectionId}|${strand}`;
    const n = needs.get(k) ?? { sectionId, strand, reasons: new Set(), since: at };
    n.reasons.add(reason);
    n.since = Math.min(n.since, at);
    needs.set(k, n);
  };

  // 1. Checkpoint misses, per section + strand, on the latest answer to each question.
  const qById = new Map(questions.map((q) => [q.id, q]));
  const latest = new Map<string, AppState['checkpointAnswers'][number]>();
  for (const a of checkpointAnswers) {
    const prev = latest.get(a.questionId);
    if (!prev || a.at >= prev.at) latest.set(a.questionId, a);
  }
  const groups = new Map<string, { sectionId: SectionId; strand: Strand; asked: number; missed: number; at: number }>();
  for (const a of latest.values()) {
    const q = qById.get(a.questionId);
    if (!q) continue;
    const k = `${q.sectionId}|${q.strand}`;
    const g = groups.get(k) ?? { sectionId: q.sectionId, strand: q.strand, asked: 0, missed: 0, at: 0 };
    g.asked += 1;
    if (!a.correct) g.missed += 1;
    g.at = Math.max(g.at, a.at);
    groups.set(k, g);
  }
  for (const g of groups.values()) if (g.missed * 2 > g.asked) need(g.sectionId, g.strand, 'checkpoint', g.at);

  // 2. Full hint FIX_HINT_TIMES times in one week's Fix it lesson.
  const info = new Map<string, { week: Week; lesson: Lesson }>();
  for (const w of all) for (const l of w.lessons) info.set(l.id, { week: w, lesson: l });
  const hinted = new Map<string, number[]>();
  for (const r of results) {
    if (r.hintsUsed <= 0 || info.get(r.lessonId)?.lesson.kind !== 'fix') continue;
    hinted.set(r.lessonId, [...(hinted.get(r.lessonId) ?? []), r.finishedAt]);
  }
  for (const [lessonId, times] of hinted) {
    if (times.length < FIX_HINT_TIMES) continue;
    const { week, lesson } = info.get(lessonId)!;
    need(week.section, lessonStrand(lesson, week), 'fixHints', [...times].sort((a, b) => a - b)[FIX_HINT_TIMES - 1]!);
  }

  // 3. Build each pocket from earlier try/fix lessons of that strand in the section.
  const out: PracticePocket[] = [];
  for (const n of needs.values()) {
    const anchor = anchorWeek(n.sectionId, all);
    if (!anchor) continue;
    const lessons: string[] = [];
    for (const w of all) {
      if (w.section !== n.sectionId) continue;
      for (const l of w.lessons) {
        if ((l.kind === 'try' || l.kind === 'fix') && lessonStrand(l, w) === n.strand) lessons.push(l.id);
      }
    }
    const lessonIds = lessons.slice(0, POCKET_SIZE);
    if (lessonIds.length === 0) continue;
    const done = lessonIds.every((id) => results.some((r) => r.lessonId === id && r.finishedAt > n.since));
    out.push({
      id: `pocket-${n.sectionId}-${n.strand}`,
      sectionId: n.sectionId,
      strand: n.strand,
      reasons: (['checkpoint', 'fixHints'] as const).filter((r) => n.reasons.has(r)),
      anchorWeekId: anchor.id,
      lessonIds,
      since: n.since,
      done,
    });
  }
  const order = new Map(all.map((w, i) => [w.id, i]));
  const strandOrder: Strand[] = ['C', 'D', 'L', 'M'];
  return out.sort(
    (a, b) => (order.get(a.anchorWeekId) ?? 0) - (order.get(b.anchorWeekId) ?? 0) || strandOrder.indexOf(a.strand) - strandOrder.indexOf(b.strand),
  );
}

// ───────────── Graduation (CURRICULUM §7) ─────────────

/**
 * Whether the child finished a division's graduation week (every lesson, or a grown-up marked it done),
 * and when (the last first-finish in that week; null when only marked done).
 */
export function graduation(
  divisionId: DivisionId,
  profile: Profile,
  results: LessonResult[],
  all: Week[],
): { done: boolean; at: number | null; weekId: string | null } {
  const week = all.find((w) => w.division === divisionId && w.kind === 'graduation');
  if (!week) return { done: false, at: null, weekId: null };
  const done = isWeekCompleted(week, profile, doneLessonIds(results));
  if (!done) return { done: false, at: null, weekId: week.id };
  const first = firstFinishes(results);
  const times = week.lessons.map((l) => first.get(l.id)?.finishedAt).filter((t): t is number => t !== undefined);
  return { done: true, at: times.length === week.lessons.length ? Math.max(...times) : null, weekId: week.id };
}

export const pathEngine: PathEngine = {
  weekStatus,
  lessonStatus,
  currentWeekId,
  canStartNewLesson,
  weeklySummary,
  plantFor,
  practicePockets,
};
