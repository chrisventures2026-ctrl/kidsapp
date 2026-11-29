/**
 * Labs weekly streak (CURRICULUM §8, pip-labs-requirements FR-34–FR-38). Pure; no React, no IndexedDB.
 *
 *  - Counts local calendar weeks (Monday 00:00 start, device clock) with at least one finished Labs lesson.
 *    Several lessons in one week count once. Replays count as finished lessons.
 *  - 2 free freezes per Labs section (+ any the grown-up added), used automatically for a missed week while a
 *    streak is running. The section is the one of the child's latest Labs lesson at that time; a new section
 *    starts with fresh freezes.
 *  - When a missed week finds no freeze left, the streak restarts: `current` is 0 and `restarted` is true until
 *    the next Labs lesson is finished (then it shows 1). The UI never shows a number going down.
 *  - The week in progress never breaks anything: it only counts once a lesson is finished in it.
 *  - Default on/off: CURRICULUM §8 [COUNSEL C1]: OFF for 11–12 pending counsel, ON for 13–15. Any other age
 *    (e.g. a younger child who moved up early, or no age set) is OFF. A grown-up switch overrides.
 */
import type { LessonResult, Profile, SectionId, StreakState, Week } from '../contracts';
import { startOfLocalWeek } from './pathEngine';

export const FREE_FREEZES_PER_SECTION = 2;

/** Whether the streak is on for this profile (grown-up switch, else the age default). */
export function streakEnabled(profile: Profile): boolean {
  if (typeof profile.settings.labsStreak === 'boolean') return profile.settings.labsStreak;
  return profile.ageRange === '13-15';
}

function nextWeek(t: number): number {
  const d = new Date(t);
  d.setDate(d.getDate() + 7); // calendar step, so DST weeks (167/169 h) stay aligned to Monday 00:00
  return startOfLocalWeek(d.getTime());
}

export function computeLabsStreak(results: LessonResult[], all: Week[], now: number, extraFreezes = 0): StreakState {
  const total = FREE_FREEZES_PER_SECTION + Math.max(0, Math.floor(extraFreezes));
  const sectionOf = new Map<string, SectionId>();
  for (const w of all) if (w.division === 'labs') sectionOf.set(w.id, w.section);

  const labs = results
    .filter((r) => sectionOf.has(r.weekId))
    .sort((a, b) => a.finishedAt - b.finishedAt);
  if (labs.length === 0) return { current: 0, best: 0, freezesLeft: total, freezesTotal: total, thisWeekDone: false, restarted: false };

  // Latest section per finished week.
  const byWeek = new Map<number, SectionId>();
  for (const r of labs) byWeek.set(startOfLocalWeek(r.finishedAt), sectionOf.get(r.weekId)!);

  const thisWeek = startOfLocalWeek(now);
  const used = new Map<SectionId, number>();
  let section: SectionId = byWeek.values().next().value!;
  let current = 0;
  let best = 0;
  let restarted = false;

  for (let w = startOfLocalWeek(labs[0]!.finishedAt); w <= thisWeek; w = nextWeek(w)) {
    const s = byWeek.get(w);
    if (s) {
      section = s;
      current += 1;
      best = Math.max(best, current);
      restarted = false;
    } else if (w < thisWeek && current > 0) {
      const u = used.get(section) ?? 0;
      if (u < total) used.set(section, u + 1); // freeze: the streak keeps its number
      else {
        current = 0;
        restarted = true;
      }
    }
  }

  return {
    current,
    best,
    freezesLeft: Math.max(0, total - (used.get(section) ?? 0)),
    freezesTotal: total,
    thisWeekDone: byWeek.has(thisWeek),
    restarted,
  };
}

/** Child-facing streak copy. Never a falling number, never guilt (FR-36). */
export const STREAK_COPY = {
  restarted: 'A new streak starts this week. Your Lab Log keeps everything.',
  weeks: (n: number) => `${n} ${n === 1 ? 'week' : 'weeks'}`,
  first: 'Finish a lesson this week to start a weekly streak.',
  explain: 'Weeks with at least one lesson. A freeze covers a missed week. No notifications.',
};
