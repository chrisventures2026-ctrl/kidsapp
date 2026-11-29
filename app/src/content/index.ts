/**
 * Content API (contracts.ts → ContentApi). Everything here is static, offline data.
 * In dev builds the whole content set is validated on import and a clear error is thrown.
 */
import type { AgeRange, ContentApi, Lesson, Week } from '../contracts.js';
import { checkpoints } from './checkpoints.js';
import { allWeeks, divisions } from './path.js';
import { placementItems, placementItemsFor } from './placement.js';
import { stories, storyCards } from './stories.js';
import { validateContent } from './validate.js';

const weekById = new Map<string, Week>(allWeeks.map((w) => [w.id, w]));
const lessonById = new Map<string, { week: Week; lesson: Lesson }>(
  allWeeks.flatMap((week) => week.lessons.map((lesson) => [lesson.id, { week, lesson }] as const)),
);

/** CURRICULUM §6 start table. Placement sets per age: `placementItemsFor(age)` (placement.ts). */
const START: Record<AgeRange, { weekId: string; offerPlacement: boolean }> = {
  '3-4': { weekId: 'sprouts-w01', offerPlacement: false },
  '5-6': { weekId: 'sprouts-w13', offerPlacement: true },
  '7-8': { weekId: 'builders-w01', offerPlacement: true },
  '9-10': { weekId: 'builders-w13', offerPlacement: true },
  '11-12': { weekId: 'labs-w01', offerPlacement: true },
  '13-15': { weekId: 'labs-w01', offerPlacement: true },
};

export const getWeek = (id: string): Week | undefined => weekById.get(id);
export const getLesson = (id: string) => lessonById.get(id);
export const suggestedStart = (age: AgeRange) => ({ ...START[age] });

export const content: ContentApi = {
  divisions,
  allWeeks,
  getWeek,
  getLesson,
  suggestedStart,
  placementItems,
  checkpoints,
  stories,
  storyCards,
};

export { allWeeks, checkpoints, divisions, placementItems, placementItemsFor, stories, storyCards };
export { findStory } from './stories.js';
export default content;

if (import.meta.env?.DEV) {
  const problems = validateContent(content);
  if (problems.length > 0) {
    throw new Error(`Pip content is invalid (${problems.length} problem(s)):\n  - ${problems.join('\n  - ')}`);
  }
}
