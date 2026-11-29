/**
 * Pip's Python (pylite): a safe, sandboxed interpreter for a teaching subset of Python 3.
 * Written from scratch: tokenizer (INDENT/DEDENT) → parser (AST) → tree-walking evaluator. No eval, no network.
 *
 * Supported: int/float/str/bool/None, lists, tuples, dicts, range; + - * / // % **, comparisons (chained), and/or/not,
 * in/not in/is; f-strings ({x}, {expr}, {x:.2f}); if/elif/else, while, for-in, break/continue, def (defaults, keywords,
 * return, recursion), global, list comprehensions, a if c else b, tuple unpacking; print/len/sum/min/max/sorted/range/
 * str/int/float/abs/round/bool/list/dict/enumerate/zip/reversed/type and common list/str/dict methods. input() is off.
 * Robot API when a Level is given: step(), turn_left(), turn_right(), wall_ahead(), at_goal() (+ step_forward,
 * obstacle_ahead, stop). Calls are recorded as a flat robotEngine Program so run(level, robotProgram, '7-8') replays them.
 */
import { run, type Block, type Level, type Program, type RunResult } from '../../engines/robotEngine';
import { DEFAULT_MAX_STEPS, Interpreter, type StepRecord } from './interp';
import { parseProgram, type Expr, type Stmt } from './parser';
import { PyError } from './tokenizer';
import { pyRepr, pyStr, PyFunc, PyBuiltin, PyMethod, PyType } from './values';

export { PyError } from './tokenizer';
export { DEFAULT_MAX_STEPS } from './interp';

export interface PyErrorInfo {
  line: number;
  /** The calm sentence without the line prefix. */
  message: string;
  /** "Line 3: Python expected ':' at the end of the if line." */
  text: string;
}

export interface PyCallResult {
  call: string;
  /** str() of the returned value. */
  value?: string;
  /** repr() of the returned value. */
  repr?: string;
  output: string[];
  error?: PyErrorInfo;
}

export interface PyRunResult {
  output: string[];
  /** Global variables after the run, as repr strings (strings keep their quotes). Functions are left out. */
  vars: Record<string, string>;
  /** The same globals as str() (strings without quotes). */
  varsStr: Record<string, string>;
  error?: PyErrorInfo;
  /** One entry per executed statement (capped at 2,000) with the variables visible just before it ran. */
  steps: StepRecord[];
  /** Statements executed. */
  stepCount: number;
  /** Robot lessons: every move as a flat Program (STEP_FORWARD / TURN_LEFT / TURN_RIGHT). */
  robotProgram?: Program;
  /** Source line of each robotProgram block. */
  robotLines?: number[];
  robot?: { x: number; y: number; dir: 'N' | 'E' | 'S' | 'W'; atGoal: boolean };
  callResults?: PyCallResult[];
}

export interface RunPythonOptions {
  robot?: Level;
  maxSteps?: number;
  maxDepth?: number;
  /** Expressions evaluated after the program (when it finished without an error), e.g. "double(4)". */
  calls?: string[];
  /** Record per-statement steps (default true). */
  recordSteps?: boolean;
}

const errInfo = (line: number, message: string): PyErrorInfo => ({ line, message, text: line > 0 ? `Line ${line}: ${message}` : message });

function toInfo(e: unknown, fallbackLine: number): PyErrorInfo {
  if (e instanceof PyError) return errInfo(e.line, e.message);
  if (e instanceof RangeError) return errInfo(fallbackLine, 'Your program went too deep (too many functions inside functions), so Pip stopped it.');
  return errInfo(fallbackLine, 'Something went wrong inside Pip\'s Python. Try changing this line.');
}

export function runPython(src: string, opts: RunPythonOptions = {}): PyRunResult {
  const it = new Interpreter({ robot: opts.robot, maxSteps: opts.maxSteps ?? DEFAULT_MAX_STEPS, maxDepth: opts.maxDepth, recordSteps: opts.recordSteps });
  let error: PyErrorInfo | undefined;
  let body: Stmt[] | null = null;
  try {
    body = parseProgram(src);
  } catch (e) {
    error = toInfo(e, 1);
  }
  if (body) {
    try {
      it.runModule(body);
    } catch (e) {
      error = toInfo(e, it.line);
    }
  }
  it.flush();
  let callResults: PyCallResult[] | undefined;
  if (opts.calls?.length) {
    callResults = opts.calls.map((call) => {
      if (error) return { call, output: [], error };
      try {
        const r = it.evalCall(call);
        return { call, value: pyStr(r.value), repr: pyRepr(r.value), output: r.output };
      } catch (e) {
        return { call, output: [], error: toInfo(e, it.line) };
      }
    });
  }
  const vars: Record<string, string> = {};
  const varsStr: Record<string, string> = {};
  for (const [k, v] of it.module.vars) {
    if (v instanceof PyFunc || v instanceof PyBuiltin || v instanceof PyMethod || v instanceof PyType) continue;
    vars[k] = pyRepr(v);
    varsStr[k] = pyStr(v);
  }
  const res: PyRunResult = { output: it.output, vars, varsStr, steps: it.steps, stepCount: it.count };
  if (error) res.error = error;
  if (callResults) res.callResults = callResults;
  if (it.robot) {
    res.robotProgram = it.robot.program;
    res.robotLines = it.robot.lines;
    res.robot = { x: it.robot.x, y: it.robot.y, dir: it.robot.dir, atGoal: it.robot.atGoal() };
  }
  return res;
}

/** Only parse; returns the first syntax problem, if any. */
export function checkSyntax(src: string): PyErrorInfo | null {
  try {
    parseProgram(src);
    return null;
  } catch (e) {
    return toInfo(e, 1);
  }
}

// ───────────────────────── Blocks ↔ Python (robot subset) ─────────────────────────

const LOOP_VARS = ['i', 'j', 'k', 'n', 'm'];

/** Blocks → Python using Pip's robot API. LOOP → for i in range(n):, IF_OBSTACLE → if wall_ahead(): / else:. */
export function pythonFromBlocks(program: Program, indent = '    '): string {
  const out: string[] = [];
  const emit = (blocks: readonly Block[], depth: number) => {
    const pad = indent.repeat(depth);
    if (blocks.length === 0) {
      out.push(`${pad}pass`);
      return;
    }
    for (const b of blocks) {
      switch (b.type) {
        case 'STEP_FORWARD':
          out.push(`${pad}step()`);
          break;
        case 'TURN_LEFT':
          out.push(`${pad}turn_left()`);
          break;
        case 'TURN_RIGHT':
          out.push(`${pad}turn_right()`);
          break;
        case 'STOP':
          out.push(`${pad}stop()`);
          break;
        case 'LOOP':
          out.push(`${pad}for ${LOOP_VARS[depth] ?? `i${depth}`} in range(${b.times}):`);
          emit(b.body, depth + 1);
          break;
        case 'IF_OBSTACLE':
          out.push(`${pad}if wall_ahead():`);
          emit(b.then, depth + 1);
          if (b.else.length) {
            out.push(`${pad}else:`);
            emit(b.else, depth + 1);
          }
          break;
        case 'MOVE':
          out.push(`${pad}pass  # arrow block (${b.dir.toLowerCase()})`);
          break;
      }
    }
  };
  if (program.length) emit(program, 0);
  return out.join('\n');
}

const BLOCKS_HELP = "Blocks know step(), turn_left(), turn_right(), for i in range(n): and if wall_ahead():.";

/** Python → blocks for the robot subset. Anything else returns a calm error naming the line. */
export function blocksFromPython(src: string): { program: Program | null; error?: PyErrorInfo } {
  let body: Stmt[];
  try {
    body = parseProgram(src);
  } catch (e) {
    return { program: null, error: toInfo(e, 1) };
  }
  function nope(line: number, why = `The blocks can't show this line yet. ${BLOCKS_HELP}`): never {
    throw new PyError(line, why);
  }
  const isSensor = (e: Expr): boolean =>
    e.k === 'call' && e.fn.k === 'name' && (e.fn.id === 'wall_ahead' || e.fn.id === 'obstacle_ahead') && e.args.length === 0 && e.kwargs.length === 0;
  const conv = (stmts: Stmt[]): Program => {
    const out: Program = [];
    for (const s of stmts) {
      if (s.k === 'pass') continue;
      if (s.k === 'expr') {
        const e = s.e;
        if (e.k !== 'call' || e.fn.k !== 'name' || e.args.length || e.kwargs.length) nope(s.line);
        const id = e.fn.id;
        if (id === 'step' || id === 'step_forward') out.push({ type: 'STEP_FORWARD' });
        else if (id === 'turn_left') out.push({ type: 'TURN_LEFT' });
        else if (id === 'turn_right') out.push({ type: 'TURN_RIGHT' });
        else if (id === 'stop') out.push({ type: 'STOP' });
        else nope(s.line);
        continue;
      }
      if (s.k === 'for') {
        const it = s.iter;
        if (s.target.k !== 'name' || it.k !== 'call' || it.fn.k !== 'name' || it.fn.id !== 'range' || it.args.length !== 1 || it.kwargs.length) {
          nope(s.line, `Blocks can only repeat with for i in range(n):. ${BLOCKS_HELP}`);
        }
        const n = it.args[0]!;
        if (n.k !== 'num' || n.float) nope(s.line, 'For blocks, the number in range( ) must be a plain whole number, like range(3).');
        if (n.v < 1 || n.v > 5) nope(s.line, 'A repeat block can repeat 1 to 5 times.');
        out.push({ type: 'LOOP', times: n.v, body: conv(s.body) });
        continue;
      }
      if (s.k === 'if') {
        if (s.tests.length > 1) nope(s.tests[1]!.line, `The blocks can't show elif yet. ${BLOCKS_HELP}`);
        const t = s.tests[0]!;
        let negate = false;
        let cond = t.cond;
        if (cond.k === 'unary' && cond.op === 'not') {
          negate = true;
          cond = cond.e;
        }
        if (!isSensor(cond)) nope(s.line, 'For blocks, the if line must be if wall_ahead(): (or if not wall_ahead():).');
        const thenB = conv(t.body);
        const elseB = s.orelse ? conv(s.orelse) : [];
        out.push(negate ? { type: 'IF_OBSTACLE', then: elseB, else: thenB } : { type: 'IF_OBSTACLE', then: thenB, else: elseB });
        continue;
      }
      nope(s.line);
    }
    return out;
  };
  try {
    return { program: conv(body) };
  } catch (e) {
    return { program: null, error: toInfo(e, 1) };
  }
}

// ───────────────────────── Checks (codeLab) ─────────────────────────

export interface CodeCheck {
  call?: string;
  expectOutput?: string;
  expectVar?: { name: string; value: string };
}

export interface CheckResult {
  label: string;
  pass: boolean;
}

export interface CheckRun {
  run: PyRunResult;
  results: CheckResult[];
  allPass: boolean;
  /** Robot lessons: the engine replay of robotProgram (for RobotBoard). */
  robotRun?: RunResult;
}

const GOAL_CALLS = new Set(['reach_goal', 'reach_goal()', 'at_goal', 'at_goal()']);

const norm = (s: string) =>
  s
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .trim();

export function checkLabel(c: CodeCheck): string {
  if (c.call && GOAL_CALLS.has(c.call.trim())) return 'Pip reaches the star';
  if (c.call && c.expectOutput !== undefined) return `${c.call} gives ${c.expectOutput}`;
  if (c.call) return `${c.call} runs without a problem`;
  if (c.expectVar) return `${c.expectVar.name} is ${c.expectVar.value}`;
  if (c.expectOutput !== undefined) {
    const lines = norm(c.expectOutput).split('\n');
    return lines.length === 1 ? `It prints ${lines[0]}` : `It prints the ${lines.length} lines: ${lines.join(' / ')}`;
  }
  return 'It runs without a problem';
}

/**
 * Run `code` and evaluate codeLab checks. Conventions (shared with content authors):
 *  - expectOutput alone: the whole printed output, lines joined by '\n', trailing spaces trimmed, then trimmed.
 *  - call (+ expectOutput): evaluated after the program; passes when expectOutput equals what the call printed,
 *    or str() / repr() of its return value. A call alone passes when it runs without a problem.
 *  - expectVar: passes when str() or repr() of the global equals value.
 *  - robot: "Pip reaches the star" is always checked; { call: 'reach_goal' } is the same check.
 */
export function runChecks(code: string, checks: readonly CodeCheck[], robot?: Level, maxSteps?: number): CheckRun {
  const calls = checks.filter((c) => c.call && !GOAL_CALLS.has(c.call.trim())).map((c) => c.call!);
  const r = runPython(code, { robot, calls, maxSteps });
  const robotRun = robot && r.robotProgram ? run(robot, r.robotProgram, '7-8') : undefined;
  const goal = !!robotRun?.success && !r.error;
  const results: CheckResult[] = [];
  let hasGoal = false;
  let ci = 0;
  for (const c of checks) {
    const label = checkLabel(c);
    if (c.call && GOAL_CALLS.has(c.call.trim())) {
      hasGoal = true;
      results.push({ label, pass: goal });
      continue;
    }
    if (r.error) {
      if (c.call) ci++;
      results.push({ label, pass: false });
      continue;
    }
    let pass = true;
    if (c.call) {
      const cr = r.callResults?.[ci++];
      if (!cr || cr.error) pass = false;
      else if (c.expectOutput !== undefined) {
        const want = norm(c.expectOutput);
        pass = norm(cr.output.join('\n')) === want || (cr.value !== undefined && (norm(cr.value) === want || norm(cr.repr ?? '') === want));
      }
    } else if (c.expectOutput !== undefined) {
      pass = norm(r.output.join('\n')) === norm(c.expectOutput);
    }
    if (c.expectVar) {
      const { name, value } = c.expectVar;
      pass = pass && (r.varsStr[name] === value || r.vars[name] === value || (r.varsStr[name] !== undefined && norm(r.varsStr[name]!) === norm(value)));
    }
    results.push({ label, pass });
  }
  if (robot && !hasGoal) results.push({ label: 'Pip reaches the star', pass: goal });
  return { run: r, results, allPass: results.every((x) => x.pass) && !r.error, robotRun };
}

/** Adapter for src/content/validate.ts (CodeCheckRunner). */
export function contentCheckRunner(code: string, checks: readonly CodeCheck[], robot?: Level): boolean[] {
  return runChecks(code, checks, robot).results.slice(0, checks.length).map((x) => x.pass);
}
