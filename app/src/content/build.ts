/**
 * Small authoring helpers for content files. Pure data builders — no runtime logic.
 *
 * Sprouts (absolute arrows): c, arrows, rep, strip, grid, cell, sixLessons.
 *
 * Builders & Labs (relative blocks, engine age '7-8'; use in blockCode `program` and `level`):
 *   fwd()                  STEP_FORWARD — one step the way Pip faces
 *   left() / right()       TURN_LEFT / TURN_RIGHT — turn on the spot (no step)
 *   loop(times, ...body)   LOOP, times 1–5 (engine MAX_LOOP_TIMES), e.g. loop(3, fwd())
 *   ifWall(then, else)     IF_OBSTACLE: `then` runs when the cell ahead is a wall or the edge,
 *                          e.g. ifWall([right()], [fwd()]). Each branch is a Block or Block[].
 *   maze(rows)             Level from ASCII, top row first (y = row index, x = column):
 *                            '#' wall   '.' open   'G' goal
 *                            'S' start facing East, or '>' E  '<' W  '^' N  'v' S as the start
 *                          Rows must be the same length; exactly one start and one goal. Throws otherwise.
 *                          e.g. maze(['S..#',
 *                                     '#..G'])
 *   blockCount(program)    blocks as the child places them (a LOOP/IF counts 1 plus its bodies) — compare with maxBlocks.
 *
 * Example: { type: 'blockCode', mode: 'fix', level: maze(['S..G']), program: [fwd(), left(), fwd()], bugPaths: [1], ... }
 */
import { LESSON_ORDER, type Choice, type Lesson, type LessonKind } from '../contracts.js';
import type { Arrow, Block, Dir, Level, Program } from '../engines/robotEngine.js';

/** A picture choice. `picture` defaults to the id (ids are common nouns = picture keys). */
export const c = (id: string, label: string, picture: string = id): Choice => ({ id, picture, label });

/** An arrow-strip program (ages 3–6 absolute arrows). */
export const arrows = (...dirs: Arrow[]): Program => dirs.map((dir) => ({ type: 'MOVE', dir }));

/** A Sprouts S2 "Repeat" item: one arrow done ×2 or ×3 (a LOOP whose body is one MOVE). */
export const rep = (times: 2 | 3, dir: Arrow): Block => ({ type: 'LOOP', times, body: [{ type: 'MOVE', dir }] });

/** A Sprouts strip mixing plain arrows and Repeat items, e.g. strip(rep(3, 'RIGHT'), 'DOWN'). */
export const strip = (...items: (Arrow | Block)[]): Program =>
  items.map((it) => (typeof it === 'string' ? { type: 'MOVE', dir: it } : it));

/** Grid level helper. Pip starts facing east unless told otherwise. */
export const grid = (
  width: number,
  height: number,
  start: [number, number],
  goal: [number, number],
  walls: [number, number][] = [],
): Level => ({
  width,
  height,
  walls: walls.map(([x, y]) => ({ x, y })),
  start: { x: start[0], y: start[1], dir: 'E' },
  goal: { x: goal[0], y: goal[1] },
});

export const cell = (x: number, y: number) => ({ x, y });

export type LessonDef = Omit<Lesson, 'id' | 'kind'>;

/**
 * Builds a week's six lessons in LESSON_ORDER. Taking a Record<LessonKind, …> means the
 * compiler rejects a week with a missing lesson — partial weeks are impossible.
 */
export function sixLessons(weekId: string, defs: Record<LessonKind, LessonDef>): Lesson[] {
  return LESSON_ORDER.map((kind) => ({ id: `${weekId}-${kind}`, kind, ...defs[kind] }));
}

// ── Builders & Labs block helpers (relative moves, engine age '7-8') ──

export const fwd = (): Block => ({ type: 'STEP_FORWARD' });
export const left = (): Block => ({ type: 'TURN_LEFT' });
export const right = (): Block => ({ type: 'TURN_RIGHT' });
export const loop = (times: 1 | 2 | 3 | 4 | 5, ...body: Block[]): Block => ({ type: 'LOOP', times, body });
const blocks = (b: Block | Block[]): Block[] => (Array.isArray(b) ? b : [b]);
export const ifWall = (then: Block | Block[], otherwise: Block | Block[] = []): Block => ({
  type: 'IF_OBSTACLE',
  then: blocks(then),
  else: blocks(otherwise),
});

/** Blocks a child places for this program: LOOP / IF count once plus their bodies. */
export const blockCount = (program: readonly Block[]): number =>
  program.reduce(
    (n, b) => n + 1 + (b.type === 'LOOP' ? blockCount(b.body) : b.type === 'IF_OBSTACLE' ? blockCount(b.then) + blockCount(b.else) : 0),
    0,
  );

const START_DIR: Record<string, Dir> = { S: 'E', '>': 'E', '<': 'W', '^': 'N', v: 'S' };

/** Level from ASCII rows (see the top of this file). */
export function maze(rows: string[]): Level {
  if (rows.length === 0) throw new Error('maze: no rows');
  const width = rows[0]!.length;
  const walls: { x: number; y: number }[] = [];
  let start: Level['start'] | null = null;
  let goal: Level['goal'] | null = null;
  rows.forEach((row, y) => {
    if (row.length !== width) throw new Error(`maze: row ${y} has length ${row.length}, expected ${width}`);
    [...row].forEach((ch, x) => {
      if (ch === '#') walls.push({ x, y });
      else if (ch === 'G') {
        if (goal) throw new Error('maze: more than one goal');
        goal = { x, y };
      } else if (ch in START_DIR) {
        if (start) throw new Error('maze: more than one start');
        start = { x, y, dir: START_DIR[ch]! };
      } else if (ch !== '.') throw new Error(`maze: unknown character '${ch}' at ${x},${y}`);
    });
  });
  if (!start) throw new Error('maze: no start (S > < ^ v)');
  if (!goal) throw new Error('maze: no goal (G)');
  return { width, height: rows.length, walls, start, goal };
}
