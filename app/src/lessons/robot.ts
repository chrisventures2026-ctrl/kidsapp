/**
 * Arrow-strip model for Sprouts robot lessons, on top of the pure engine.
 *
 * The engine only allows MOVE blocks for ages 3–6 (allowedBlocks('3-4')), so Repeat wrappers are
 * expanded into a flat MOVE program before calling run(level, program, '3-4'). Each flat step keeps
 * the index of the strip item it came from, so "step N" and the highlighted block refer to the strip.
 */
import { run, type Arrow, type Block, type Cell, type Level, type Program, type RunResult } from '../engines/robotEngine';

export interface StripItem {
  dir: Arrow;
  /** 1 = plain arrow; 2 or 3 = wrapped in Repeat ×n. */
  times: 1 | 2 | 3;
}

export const ARROW_GLYPH: Record<Arrow, string> = { UP: '↑', RIGHT: '→', DOWN: '↓', LEFT: '←' };
export const ARROW_WORD: Record<Arrow, string> = { UP: 'up', RIGHT: 'right', DOWN: 'down', LEFT: 'left' };

/** Program → strip. MOVE → arrow; LOOP whose body is one MOVE → repeat item; anything else is skipped. */
export function programToStrip(program: Program): StripItem[] {
  const out: StripItem[] = [];
  for (const b of program) {
    if (b.type === 'MOVE') out.push({ dir: b.dir, times: 1 });
    else if (b.type === 'LOOP' && b.body.length === 1 && b.body[0]!.type === 'MOVE') {
      const t = Math.min(3, Math.max(1, b.times)) as 1 | 2 | 3;
      out.push({ dir: b.body[0]!.dir, times: t });
    }
  }
  return out;
}

export function stripToProgram(strip: readonly StripItem[]): Program {
  return strip.map((s): Block => (s.times === 1 ? { type: 'MOVE', dir: s.dir } : { type: 'LOOP', times: s.times, body: [{ type: 'MOVE', dir: s.dir }] }));
}

export interface StripRun {
  result: RunResult;
  /** For each trace step, the strip index that produced it. */
  stepItem: number[];
  /** Strip index of the failing block (null when the plan just ended short or succeeded). */
  failItem: number | null;
  /** 1-based step number the child can count on the strip. */
  failStep: number | null;
  /** The cell Pip bumped into (wall or edge), if any. */
  bumped: Cell | null;
}

const DELTA: Record<string, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };

export function runStrip(level: Level, strip: readonly StripItem[], age: '3-4' | '5-6' = '3-4'): StripRun {
  const flat: Program = [];
  const owner: number[] = [];
  strip.forEach((s, i) => {
    for (let k = 0; k < s.times; k++) {
      flat.push({ type: 'MOVE', dir: s.dir });
      owner.push(i);
    }
  });
  const result = run(level, flat, age);
  const stepItem = result.trace.map((t) => owner[t.path[0]!] ?? 0);
  const failIdx = result.failure?.index ?? null;
  const failItem = failIdx === null ? null : (owner[failIdx] ?? null);
  let bumped: Cell | null = null;
  if (result.failure && (result.failure.reason === 'HIT_WALL' || result.failure.reason === 'OUT_OF_BOUNDS')) {
    const last = result.trace[result.trace.length - 1];
    if (last) bumped = { x: last.state.x + DELTA[last.state.dir]!.x, y: last.state.y + DELTA[last.state.dir]!.y };
  }
  return { result, stepItem, failItem, failStep: failItem === null ? null : failItem + 1, bumped };
}

/** Calm copy for a run outcome (design §4.3). */
export function runMessage(r: StripRun): { text: string; tone: 'yay' | 'oops' } {
  if (r.result.success) return { text: 'Pip reached the star! You made a plan that works.', tone: 'yay' };
  const f = r.result.failure!;
  if (f.reason === 'HIT_WALL') return { text: `Oops! Pip bumped the wall at step ${r.failStep}. Which arrow should change?`, tone: 'oops' };
  if (f.reason === 'OUT_OF_BOUNDS') return { text: `Oops! Pip reached the edge at step ${r.failStep}. Which arrow should change?`, tone: 'oops' };
  if (f.reason === 'MISSED_GOAL') return { text: 'Pip stopped before the star. What should Pip do next?', tone: 'oops' };
  return { text: "Hmm, Pip got muddled. Let's look again.", tone: 'oops' };
}
