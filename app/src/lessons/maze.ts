/**
 * Builders block-code helpers on top of the pure robot engine (age band '7-8', relative blocks).
 *  - Program tree editing by path (insert into a Repeat / IF body, replace, delete, loop times).
 *  - BFS shortest path for "Pip's helper" (B2 w22) and turning a cell path into relative blocks.
 *  - Python line map so the code view can highlight the running line.
 * Pure functions only: no DOM, no timers.
 */
import type { Block, BlockPath, Cell, Dir, Level, Program, RunResult, TraceStep } from '../engines/robotEngine';

export type BuilderBlockType = 'STEP_FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'LOOP' | 'IF_OBSTACLE';

/** Where a new block goes: top level (null) or the body of a container at `path`. */
export interface Target {
  path: BlockPath;
  /** IF blocks have two bodies. LOOP uses 'body'. */
  branch: 'body' | 'then' | 'else';
}

export const pathKey = (p: readonly number[]) => p.join('.');

export function newBlock(t: BuilderBlockType): Block {
  if (t === 'LOOP') return { type: 'LOOP', times: 2, body: [] };
  if (t === 'IF_OBSTACLE') return { type: 'IF_OBSTACLE', then: [], else: [] };
  return { type: t } as Block;
}

/** Counts every block, nested ones included. */
export function countBlocks(program: readonly Block[]): number {
  let n = 0;
  for (const b of program) {
    n += 1;
    if (b.type === 'LOOP') n += countBlocks(b.body);
    if (b.type === 'IF_OBSTACLE') n += countBlocks(b.then) + countBlocks(b.else);
  }
  return n;
}

/**
 * Paths here are *edit paths*: [top, child, ...] where an IF's children are addressed as
 * [ifIndex, 0 | 1, childIndex] (0 = then, 1 = else), matching the engine's trace paths.
 */
function childList(b: Block, seg: number): Block[] | null {
  if (b.type === 'LOOP') return b.body;
  if (b.type === 'IF_OBSTACLE') return seg === 0 ? b.then : seg === 1 ? b.else : null;
  return null;
}

export function getAt(program: readonly Block[], path: BlockPath): Block | null {
  let list: readonly Block[] = program;
  let i = 0;
  while (i < path.length) {
    const b = list[path[i]!];
    if (!b) return null;
    if (i === path.length - 1) return b;
    if (b.type === 'LOOP') {
      list = b.body;
      i += 1;
    } else if (b.type === 'IF_OBSTACLE') {
      const branch = path[i + 1];
      const l = branch === undefined ? null : childList(b, branch);
      if (!l) return null;
      list = l;
      i += 2;
    } else return null;
  }
  return null;
}

/** Immutable update of the list that contains `path`'s last segment. */
function updateList(program: readonly Block[], parentPath: BlockPath, fn: (list: Block[]) => Block[]): Program {
  if (parentPath.length === 0) return fn([...program]);
  const [head, ...rest] = parentPath;
  return program.map((b, i) => {
    if (i !== head) return b;
    if (b.type === 'LOOP') return { ...b, body: updateList(b.body, rest, fn) };
    if (b.type === 'IF_OBSTACLE') {
      const [branch, ...deeper] = rest;
      if (branch === 0) return { ...b, then: updateList(b.then, deeper, fn) };
      if (branch === 1) return { ...b, else: updateList(b.else, deeper, fn) };
    }
    return b;
  });
}

/** Path prefix that addresses the list a Target writes into. */
export function targetListPath(t: Target | null): BlockPath {
  if (!t) return [];
  if (t.branch === 'then') return [...t.path, 0];
  if (t.branch === 'else') return [...t.path, 1];
  return t.path;
}

/** Appends `block` to the target list; returns the new program and the new block's path. */
export function insertBlock(program: readonly Block[], target: Target | null, block: Block): { program: Program; path: BlockPath } {
  const lp = targetListPath(target);
  let idx = 0;
  const next = updateList(program, lp, (l) => {
    idx = l.length;
    return [...l, block];
  });
  return { program: next, path: [...lp, idx] };
}

export function removeAt(program: readonly Block[], path: BlockPath): Program {
  const parent = path.slice(0, -1);
  const i = path[path.length - 1]!;
  return updateList(program, parent, (l) => l.filter((_, j) => j !== i));
}

export function replaceAt(program: readonly Block[], path: BlockPath, fn: (b: Block) => Block): Program {
  const parent = path.slice(0, -1);
  const i = path[path.length - 1]!;
  return updateList(program, parent, (l) => l.map((b, j) => (j === i ? fn(b) : b)));
}

/** Loop times stay within 2–5 for Builders. */
export function setLoopTimes(program: readonly Block[], path: BlockPath, times: number): Program {
  const t = Math.max(2, Math.min(5, Math.round(times)));
  return replaceAt(program, path, (b) => (b.type === 'LOOP' ? { ...b, times: t } : b));
}

// ───────────────────────── Python line map (matches engines toPseudocode('python')) ─────────────────────────

/** Map from trace/edit path key → 0-based Python line index. */
export function pythonLineMap(program: readonly Block[]): Map<string, number> {
  const map = new Map<string, number>();
  let line = 0;
  const walk = (blocks: readonly Block[], prefix: BlockPath) => {
    if (blocks.length === 0) {
      line += 1; // "pass"
      return;
    }
    blocks.forEach((b, i) => {
      const p = [...prefix, i];
      map.set(pathKey(p), line);
      line += 1;
      if (b.type === 'LOOP') walk(b.body, p);
      else if (b.type === 'IF_OBSTACLE') {
        walk(b.then, [...p, 0]);
        if (b.else.length > 0) {
          line += 1; // "else:"
          walk(b.else, [...p, 1]);
        }
      }
    });
  };
  if (program.length > 0) walk(program, []);
  return map;
}

// ───────────────────────── Maze: BFS helper ─────────────────────────

const DELTA: Record<Dir, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };
const ORDER: Dir[] = ['N', 'E', 'S', 'W'];

/** Shortest start → goal cell path (inclusive), 4-neighbour, avoiding walls and edges. null if unreachable. */
export function bfsPath(level: Level): Cell[] | null {
  const walls = new Set(level.walls.map((c) => `${c.x},${c.y}`));
  const k = (c: Cell) => `${c.x},${c.y}`;
  const start: Cell = { x: level.start.x, y: level.start.y };
  const prev = new Map<string, string | null>([[k(start), null]]);
  const byKey = new Map<string, Cell>([[k(start), start]]);
  const queue: Cell[] = [start];
  while (queue.length) {
    const c = queue.shift()!;
    if (c.x === level.goal.x && c.y === level.goal.y) {
      const out: Cell[] = [];
      let cur: string | null = k(c);
      while (cur) {
        out.push(byKey.get(cur)!);
        cur = prev.get(cur) ?? null;
      }
      return out.reverse();
    }
    for (const d of ORDER) {
      const n = { x: c.x + DELTA[d].x, y: c.y + DELTA[d].y };
      const nk = k(n);
      if (n.x < 0 || n.y < 0 || n.x >= level.width || n.y >= level.height || walls.has(nk) || prev.has(nk)) continue;
      prev.set(nk, k(c));
      byKey.set(nk, n);
      queue.push(n);
    }
  }
  return null;
}

/** A cell path → relative blocks (turns then step), starting facing `dir`. A U-turn is two right turns. */
export function pathToProgram(path: readonly Cell[], dir: Dir): Program {
  const out: Program = [];
  let facing = dir;
  for (let i = 1; i < path.length; i++) {
    const dx = path[i]!.x - path[i - 1]!.x;
    const dy = path[i]!.y - path[i - 1]!.y;
    const want = ORDER.find((d) => DELTA[d].x === dx && DELTA[d].y === dy)!;
    const diff = (ORDER.indexOf(want) - ORDER.indexOf(facing) + 4) % 4;
    if (diff === 1) out.push({ type: 'TURN_RIGHT' });
    else if (diff === 3) out.push({ type: 'TURN_LEFT' });
    else if (diff === 2) out.push({ type: 'TURN_RIGHT' }, { type: 'TURN_RIGHT' });
    out.push({ type: 'STEP_FORWARD' });
    facing = want;
  }
  return out;
}

/** Cells Pip stood on during a run: start, then each cell after a successful step. */
export function traceCells(level: Level, trace: readonly TraceStep[]): Cell[] {
  const out: Cell[] = [{ x: level.start.x, y: level.start.y }];
  for (const t of trace) {
    const last = out[out.length - 1]!;
    if (t.state.x !== last.x || t.state.y !== last.y) out.push({ x: t.state.x, y: t.state.y });
  }
  return out;
}

/** Steps (squares moved) and turns in a run. */
export function runCounts(level: Level, r: RunResult): { steps: number; turns: number } {
  const steps = traceCells(level, r.trace).length - 1;
  const turns = r.trace.filter((t) => t.block === 'TURN_LEFT' || t.block === 'TURN_RIGHT').length;
  return { steps, turns };
}

export function programTurns(program: readonly Block[]): number {
  return program.filter((b) => b.type === 'TURN_LEFT' || b.type === 'TURN_RIGHT').length;
}

/** The cell in front of Pip when a run stopped on a wall or edge (soft amber ring on the board). */
export function bumpedCell(r: RunResult): Cell | null {
  if (!r.failure || (r.failure.reason !== 'HIT_WALL' && r.failure.reason !== 'OUT_OF_BOUNDS')) return null;
  const s = r.trace[r.trace.length - 1]?.state ?? r.final;
  return { x: s.x + DELTA[s.dir].x, y: s.y + DELTA[s.dir].y };
}

/** Calm copy for a Builders run (design §4.3: no "wrong", no alarms). Step N = Pip's Nth action. */
export function blockRunMessage(r: RunResult): { text: string; tone: 'yay' | 'oops' } {
  if (r.success) return { text: 'Pip reached the star! Your code works.', tone: 'yay' };
  const f = r.failure!;
  const n = r.trace.length;
  switch (f.reason) {
    case 'HIT_WALL':
      return { text: `Oops! Pip bumped a wall at step ${n}. Which block should change?`, tone: 'oops' };
    case 'OUT_OF_BOUNDS':
      return { text: `Oops! Pip reached the edge at step ${n}. Which block should change?`, tone: 'oops' };
    case 'MISSED_GOAL':
      return { text: 'Pip stopped before the star. What should Pip do next?', tone: 'oops' };
    case 'STEP_LIMIT':
      return { text: 'Pip kept going and going. Check the Repeat number.', tone: 'oops' };
    default:
      return { text: "Hmm, Pip got muddled. Let's look again.", tone: 'oops' };
  }
}
