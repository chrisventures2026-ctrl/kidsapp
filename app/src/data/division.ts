/**
 * Division awareness (Sprint 6). Pure functions: which division a child is in now, and path statuses scoped to
 * one division, so a Builders child whose start stop is still in Sprouts (they graduated) gets the right glow.
 *
 * Rules (docs/CURRICULUM.md):
 *  - §1/§6: the age range suggests a start stop; that stop's division is where the child starts.
 *  - §7: finishing a division's graduation week moves the child up ("Pip grows up"). A grown-up can move a child
 *    to another division at any time (ProfileSettings.pinnedDivision); graduating from the pinned division after
 *    the move still moves the child up.
 */
import type { DivisionId, LessonResult, Profile, Week, WeekStatus } from '../contracts';
import { currentWeekId, graduation, weekStatus } from './pathEngine';
import { allWeeksOpen } from '../devFlags';

export const DIVISION_ORDER: readonly DivisionId[] = ['sprouts', 'builders', 'labs'];

export function nextDivision(d: DivisionId): DivisionId | null {
  const i = DIVISION_ORDER.indexOf(d);
  return DIVISION_ORDER[i + 1] ?? null;
}

/** The division the child is in now. */
export function profileDivision(profile: Profile, results: LessonResult[], all: Week[]): DivisionId {
  const pinned = profile.settings.pinnedDivision;
  const since = pinned ? profile.settings.pinnedAt ?? 0 : -Infinity;
  let d: DivisionId = pinned ?? all.find((w) => w.id === profile.startWeekId)?.division ?? 'sprouts';
  for (;;) {
    const next = nextDivision(d);
    if (!next) return d;
    const g = graduation(d, profile, results, all);
    // A graduation only counts when it happened after the grown-up's move (a marked-done week has no time).
    if (!g.done || (g.at ?? (pinned ? -Infinity : 0)) <= since) return d;
    d = next;
  }
}

export function divisionWeeks(divisionId: DivisionId, all: Week[]): Week[] {
  return all.filter((w) => w.division === divisionId);
}

/**
 * The profile as seen inside one division: the start stop is the profile's own when it lies in that division,
 * else the division's first week. Weeks of the division before that start stay 'open' (CURRICULUM §6.5).
 */
export function scopedProfile(profile: Profile, divisionId: DivisionId, all: Week[]): Profile {
  const weeks = divisionWeeks(divisionId, all);
  if (weeks.some((w) => w.id === profile.startWeekId)) return profile;
  return { ...profile, startWeekId: weeks[0]?.id ?? profile.startWeekId };
}

/** Week status inside the week's own division (glowing stop never jumps to another division). */
export function divisionWeekStatus(week: Week, profile: Profile, results: LessonResult[], all: Week[]): WeekStatus {
  const weeks = divisionWeeks(week.division, all);
  const s = weekStatus(week, scopedProfile(profile, week.division, all), results, weeks);
  // Demo/testing switch (?unlock=all): weeks ahead are open instead of fog.
  return s === 'fog' && allWeeksOpen() ? 'open' : s;
}

/** The glowing "next" stop inside a division, or null when every built week there is done (or none is built). */
export function divisionCurrentWeekId(profile: Profile, divisionId: DivisionId, results: LessonResult[], all: Week[]): string | null {
  return currentWeekId(scopedProfile(profile, divisionId, all), results, divisionWeeks(divisionId, all));
}

/** The first week of a division a grown-up move lands on: the age-suggested stop if it is in that division. */
export function divisionEntryWeek(divisionId: DivisionId, suggested: string | null, all: Week[]): string | null {
  const weeks = divisionWeeks(divisionId, all);
  if (suggested && weeks.some((w) => w.id === suggested)) return suggested;
  return weeks[0]?.id ?? null;
}

/** Per-division sizes for UI (CURRICULUM §1): body text px and minimum touch target px. */
export const DIVISION_SCALE: Record<DivisionId, { text: number; target: number }> = {
  sprouts: { text: 20, target: 64 },
  builders: { text: 18, target: 56 },
  labs: { text: 17, target: 44 },
};
