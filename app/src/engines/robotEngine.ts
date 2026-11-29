/**
 * Pip execution engine (FR-104..FR-106, corrected by A3/A8).
 *
 * Two instruction sets:
 *  - ages 3–6: absolute arrows (MOVE up/right/down/left), no text code.
 *  - ages 7–8: STEP_FORWARD, TURN_LEFT/RIGHT, LOOP n, IF_OBSTACLE/ELSE, STOP.
 * Coordinates: x → right, y → down. Pure and deterministic: no timers, no DOM.
 */
import type { AgeBand } from './schemas.js';

export type Dir = 'N' | 'E' | 'S' | 'W';
export type Arrow = 'UP' | 'RIGHT' | 'DOWN' | 'LEFT';

export type Block =
  | { type: 'MOVE'; dir: Arrow }
  | { type: 'STEP_FORWARD' }
  | { type: 'TURN_LEFT' }
  | { type: 'TURN_RIGHT' }
  | { type: 'LOOP'; times: number; body: Block[] }
  | { type: 'IF_OBSTACLE'; then: Block[]; else: Block[] }
  | { type: 'STOP' };

export type Program = Block[];

export interface Cell {
  x: number;
  y: number;
}

export interface Level {
  width: number;
  height: number;
  walls: readonly Cell[];
  start: Cell & { dir: Dir };
  goal: Cell;
}

export interface RobotState extends Cell {
  dir: Dir;
}

/** Path into the program tree: [topIndex, childIndex, ...]. LOOP/IF bodies are children. */
export type BlockPath = number[];

export interface TraceStep {
  path: BlockPath;
  block: Block['type'];
  state: RobotState;
  /** For IF_OBSTACLE: which branch was taken. */
  sensed?: boolean;
}

export type FailureReason = 'HIT_WALL' | 'OUT_OF_BOUNDS' | 'MISSED_GOAL' | 'STEP_LIMIT' | 'INVALID_BLOCK';

export interface RunResult {
  success: boolean;
  trace: TraceStep[];
  final: RobotState;
  failure: null | {
    reason: FailureReason;
    /** Path of the block to highlight in the debugger (null when the program just ended short). */
    path: BlockPath | null;
    /** Top-level index of the faulty block (what a flat block strip highlights), or null. */
    index: number | null;
  };
}

export const MAX_STEPS = 200;
export const MAX_LOOP_TIMES = 5;

const ARROW_DIR: Record<Arrow, Dir> = { UP: 'N', RIGHT: 'E', DOWN: 'S', LEFT: 'W' };
const DELTA: Record<Dir, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };
const ORDER: Dir[] = ['N', 'E', 'S', 'W'];
const turn = (d: Dir, by: 1 | -1): Dir => ORDER[(ORDER.indexOf(d) + by + 4) % 4]!;

const ABSOLUTE_BLOCKS = new Set<Block['type']>(['MOVE']);
const RELATIVE_BLOCKS = new Set<Block['type']>(['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE', 'STOP']);

export function allowedBlocks(age: AgeBand): ReadonlySet<Block['type']> {
  return age === '7-8' ? RELATIVE_BLOCKS : ABSOLUTE_BLOCKS;
}

/** Returns the path of the first block not allowed for the age band (or with bad params), else null. */
export function validateProgram(program: Program, age: AgeBand, prefix: BlockPath = []): BlockPath | null {
  const allowed = allowedBlocks(age);
  for (let i = 0; i < program.length; i++) {
    const b = program[i]!;
    const path = [...prefix, i];
    if (!allowed.has(b.type)) return path;
    if (b.type === 'LOOP') {
      if (!Number.isInteger(b.times) || b.times < 1 || b.times > MAX_LOOP_TIMES) return path;
      const bad = validateProgram(b.body, age, path);
      if (bad) return bad;
    }
    if (b.type === 'IF_OBSTACLE') {
      const bad = validateProgram(b.then, age, [...path, 0]) ?? validateProgram(b.else, age, [...path, 1]);
      if (bad) return bad;
    }
  }
  return null;
}

class Halt {
  constructor(
    readonly kind: 'FAIL' | 'GOAL' | 'STOP',
    readonly reason: FailureReason | null = null,
    readonly path: BlockPath | null = null,
  ) {}
}

export function run(level: Level, program: Program, age?: AgeBand): RunResult {
  const walls = new Set(level.walls.map((c) => `${c.x},${c.y}`));
  const state: RobotState = { ...level.start };
  const trace: TraceStep[] = [];
  const atGoal = () => state.x === level.goal.x && state.y === level.goal.y;
  const blocked = (c: Cell): FailureReason | null =>
    c.x < 0 || c.y < 0 || c.x >= level.width || c.y >= level.height ? 'OUT_OF_BOUNDS' : walls.has(`${c.x},${c.y}`) ? 'HIT_WALL' : null;
  const ahead = (): Cell => ({ x: state.x + DELTA[state.dir].x, y: state.y + DELTA[state.dir].y });

  const record = (path: BlockPath, block: Block['type'], sensed?: boolean) => {
    if (trace.length >= MAX_STEPS) throw new Halt('FAIL', 'STEP_LIMIT', path);
    trace.push(sensed === undefined ? { path, block, state: { ...state } } : { path, block, state: { ...state }, sensed });
  };

  const moveForward = (path: BlockPath, type: Block['type']) => {
    const next = ahead();
    const why = blocked(next);
    if (why) {
      record(path, type);
      throw new Halt('FAIL', why, path);
    }
    state.x = next.x;
    state.y = next.y;
    record(path, type);
    if (atGoal()) throw new Halt('GOAL');
  };

  const exec = (blocks: readonly Block[], prefix: BlockPath) => {
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i]!;
      const path = [...prefix, i];
      switch (b.type) {
        case 'MOVE':
          state.dir = ARROW_DIR[b.dir];
          moveForward(path, b.type);
          break;
        case 'STEP_FORWARD':
          moveForward(path, b.type);
          break;
        case 'TURN_LEFT':
          state.dir = turn(state.dir, -1);
          record(path, b.type);
          break;
        case 'TURN_RIGHT':
          state.dir = turn(state.dir, 1);
          record(path, b.type);
          break;
        case 'LOOP':
          for (let k = 0; k < b.times; k++) exec(b.body, path);
          break;
        case 'IF_OBSTACLE': {
          const sensed = blocked(ahead()) !== null;
          record(path, b.type, sensed);
          exec(sensed ? b.then : b.else, [...path, sensed ? 0 : 1]);
          break;
        }
        case 'STOP':
          record(path, b.type);
          throw new Halt('STOP');
      }
    }
  };

  const finish = (success: boolean, reason: FailureReason | null, path: BlockPath | null): RunResult => ({
    success,
    trace,
    final: { ...state },
    failure: success ? null : { reason: reason!, path, index: path ? path[0]! : null },
  });

  if (age) {
    const bad = validateProgram(program, age);
    if (bad) return finish(false, 'INVALID_BLOCK', bad);
  }
  if (atGoal()) return finish(true, null, null);
  try {
    exec(program, []);
  } catch (e) {
    if (!(e instanceof Halt)) throw e;
    if (e.kind === 'GOAL') return finish(true, null, null);
    if (e.kind === 'FAIL') return finish(false, e.reason, e.path);
    // STOP: fall through to the end-of-program check
  }
  return atGoal() ? finish(true, null, null) : finish(false, 'MISSED_GOAL', null);
}

// ---------------------------------------------------------------------------
// Code preview (A3: ages 7–8 only; Python-style default, optional JS tab)
// ---------------------------------------------------------------------------
export type CodeLanguage = 'python' | 'js';

const PY: Record<string, string> = {
  MOVE_UP: 'move_up()',
  MOVE_RIGHT: 'move_right()',
  MOVE_DOWN: 'move_down()',
  MOVE_LEFT: 'move_left()',
  STEP_FORWARD: 'step_forward()',
  TURN_LEFT: 'turn_left()',
  TURN_RIGHT: 'turn_right()',
  STOP: 'stop()',
};
const JS: Record<string, string> = {
  MOVE_UP: 'moveUp();',
  MOVE_RIGHT: 'moveRight();',
  MOVE_DOWN: 'moveDown();',
  MOVE_LEFT: 'moveLeft();',
  STEP_FORWARD: 'stepForward();',
  TURN_LEFT: 'turnLeft();',
  TURN_RIGHT: 'turnRight();',
  STOP: 'stop();',
};

const simpleKey = (b: Block) => (b.type === 'MOVE' ? `MOVE_${b.dir}` : b.type);

function emitPython(blocks: readonly Block[], depth: number, out: string[]) {
  const pad = '    '.repeat(depth);
  if (blocks.length === 0) {
    out.push(`${pad}pass`);
    return;
  }
  for (const b of blocks) {
    if (b.type === 'LOOP') {
      out.push(`${pad}for _ in range(${b.times}):`);
      emitPython(b.body, depth + 1, out);
    } else if (b.type === 'IF_OBSTACLE') {
      out.push(`${pad}if obstacle_ahead():`);
      emitPython(b.then, depth + 1, out);
      if (b.else.length > 0) {
        out.push(`${pad}else:`);
        emitPython(b.else, depth + 1, out);
      }
    } else {
      out.push(pad + PY[simpleKey(b)]!);
    }
  }
}

function emitJs(blocks: readonly Block[], depth: number, out: string[], loopVar = 0) {
  const pad = '  '.repeat(depth);
  for (const b of blocks) {
    if (b.type === 'LOOP') {
      const v = String.fromCharCode(105 + loopVar); // i, j, k, ...
      out.push(`${pad}for (let ${v} = 0; ${v} < ${b.times}; ${v}++) {`);
      emitJs(b.body, depth + 1, out, loopVar + 1);
      out.push(`${pad}}`);
    } else if (b.type === 'IF_OBSTACLE') {
      out.push(`${pad}if (obstacleAhead()) {`);
      emitJs(b.then, depth + 1, out, loopVar);
      if (b.else.length > 0) {
        out.push(`${pad}} else {`);
        emitJs(b.else, depth + 1, out, loopVar);
      }
      out.push(`${pad}}`);
    } else {
      out.push(pad + JS[simpleKey(b)]!);
    }
  }
}

export function toPseudocode(program: Program, lang: CodeLanguage = 'python'): string {
  const out: string[] = [];
  if (lang === 'python') {
    if (program.length > 0) emitPython(program, 0, out);
  } else {
    emitJs(program, 0, out);
  }
  return out.join('\n');
}

/** Code preview is only shown to ages 7–8 (A3). */
export function codePreviewFor(age: AgeBand, program: Program, lang: CodeLanguage = 'python'): string | null {
  return age === '7-8' ? toPseudocode(program, lang) : null;
}
