import type { Week } from '../contracts';
import { content } from '../content';

export function weekLabel(w: Week | undefined): string {
  if (!w) return 'Week 1';
  return `Week ${w.number} · ${w.title}`;
}

export function divisionTitle(id: string): string {
  return content.divisions.find((d) => d.id === id)?.title ?? id;
}

/** e.g. "Pip Sprouts · Week 13 · Code with arrows" (grown-up wording). */
export function startLabel(weekId: string | null | undefined): string {
  const w = weekId ? content.getWeek(weekId) : undefined;
  if (!w) return 'Pip Sprouts · Week 1';
  return `${divisionTitle(w.division)} · ${weekLabel(w)}`;
}

export function ageLabel(a: string | null | undefined): string {
  return a ? `ages ${a.replace('-', '–')}` : 'age not set';
}
