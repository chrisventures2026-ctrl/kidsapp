/**
 * Pip's Python: tree-walking evaluator. No eval, no network, no DOM. Every run is bounded by a step limit,
 * a recursion limit and an output limit, and every problem becomes a calm PyError with a line number.
 */
import type { Cell, Dir, Level, Program } from '../../engines/robotEngine';
import { MAX_STEPS as ROBOT_MAX_MOVES } from '../../engines/robotEngine';
import { parseExpression, type Expr, type Stmt, type Target } from './parser';
import { PyError } from './tokenizer';
import {
  cap, fmtFloat, hashKey, isInt, isNum, kindWord, numVal, pyCompare, pyEq, pyRepr, pyStr, truthy, typeName,
  PyBuiltin, PyDict, PyFloat, PyFunc, PyList, PyMethod, PyRange, PyTuple, PyType, type BuiltinFn, type PyVal,
} from './values';

export const DEFAULT_MAX_STEPS = 10_000;
export const MAX_DEPTH = 100;
export const MAX_OUTPUT_LINES = 2000;
export const MAX_RECORDED_STEPS = 2000;
const MAX_SEQ = 100_000;

export const ROBOT_NAMES = ['step', 'step_forward', 'turn_left', 'turn_right', 'wall_ahead', 'obstacle_ahead', 'at_goal', 'stop'];

class BreakSig {
  constructor(readonly line: number) {}
}
class ContinueSig {
  constructor(readonly line: number) {}
}
class ReturnSig {
  constructor(
    readonly value: PyVal,
    readonly line: number,
  ) {}
}
class StopSig {}

class Scope {
  readonly vars = new Map<string, PyVal>();
  constructor(
    readonly parent: Scope | null,
    /** null = module scope. */
    readonly localNames: Set<string> | null,
    readonly globalNames: Set<string> = new Set(),
  ) {}
}

export interface StepRecord {
  line: number;
  vars: Record<string, string>;
  /** Output lines printed before this statement ran. */
  out: number;
  /** Robot moves made before this statement ran. */
  moves: number;
}

const DELTA: Record<Dir, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };
const ORDER: Dir[] = ['N', 'E', 'S', 'W'];

export class RobotSim {
  x: number;
  y: number;
  dir: Dir;
  readonly program: Program = [];
  readonly lines: number[] = [];
  private readonly walls: Set<string>;
  constructor(readonly level: Level) {
    this.x = level.start.x;
    this.y = level.start.y;
    this.dir = level.start.dir;
    this.walls = new Set(level.walls.map((c) => `${c.x},${c.y}`));
  }
  private ahead(): Cell {
    return { x: this.x + DELTA[this.dir].x, y: this.y + DELTA[this.dir].y };
  }
  blocked(c: Cell): 'edge' | 'wall' | null {
    const L = this.level;
    if (c.x < 0 || c.y < 0 || c.x >= L.width || c.y >= L.height) return 'edge';
    return this.walls.has(`${c.x},${c.y}`) ? 'wall' : null;
  }
  private add(type: 'STEP_FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT', line: number) {
    if (this.program.length >= ROBOT_MAX_MOVES) {
      throw new PyError(line, `Pip has made ${ROBOT_MAX_MOVES} moves, so Pip stopped. Is there a loop that never ends?`);
    }
    this.program.push({ type });
    this.lines.push(line);
  }
  step(line: number) {
    this.add('STEP_FORWARD', line);
    const next = this.ahead();
    const why = this.blocked(next);
    if (why === 'wall') throw new PyError(line, 'Pip bumped into a wall. Check the turns before this step.');
    if (why === 'edge') throw new PyError(line, 'Pip tried to step off the edge of the board.');
    this.x = next.x;
    this.y = next.y;
  }
  turn(by: 1 | -1, line: number) {
    this.add(by === 1 ? 'TURN_RIGHT' : 'TURN_LEFT', line);
    this.dir = ORDER[(ORDER.indexOf(this.dir) + by + 4) % 4]!;
  }
  wallAhead() {
    return this.blocked(this.ahead()) !== null;
  }
  atGoal() {
    return this.x === this.level.goal.x && this.y === this.level.goal.y;
  }
}

const LIST_METHODS = ['append', 'pop', 'insert', 'remove', 'index', 'count', 'reverse', 'sort', 'clear', 'extend', 'copy'];
const STR_METHODS = ['upper', 'lower', 'strip', 'lstrip', 'rstrip', 'split', 'join', 'replace', 'startswith', 'endswith', 'find', 'count', 'title', 'capitalize', 'isdigit', 'isalpha', 'isupper', 'islower', 'index'];
const DICT_METHODS = ['get', 'keys', 'values', 'items', 'pop', 'update', 'copy', 'clear'];
const METHOD_TIPS: Record<string, string> = {
  push: 'Did you mean .append(...)?',
  add: 'Did you mean .append(...)?',
  length: 'Use len(...) to get the length.',
  size: 'Use len(...) to get the length.',
  len: 'Use len(...) to get the length.',
  toUpperCase: 'Did you mean .upper()?',
  toLowerCase: 'Did you mean .lower()?',
  trim: 'Did you mean .strip()?',
  contains: "Use the word 'in', like: 'a' in word",
  includes: "Use the word 'in', like: 3 in nums",
};
const NAME_TIPS: Record<string, string> = { true: 'True', false: 'False', null: 'None', none: 'None', nil: 'None', println: 'print', echo: 'print', length: 'len' };

function editDistance(a: string, b: string): number {
  const d: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]!;
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j]!;
      d[j] = Math.min(d[j]! + 1, d[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length]!;
}

/** Names a function body assigns (its locals), minus `global` names. Nested defs are not entered. */
function collectLocals(body: Stmt[], locals: Set<string>, globals: Set<string>) {
  const target = (t: Target) => {
    if (t.k === 'name') locals.add(t.id);
    else if (t.k === 'tuple') t.items.forEach(target);
  };
  for (const s of body) {
    switch (s.k) {
      case 'assign':
        s.targets.forEach(target);
        break;
      case 'aug':
        target(s.target);
        break;
      case 'for':
        target(s.target);
        collectLocals(s.body, locals, globals);
        break;
      case 'while':
        collectLocals(s.body, locals, globals);
        break;
      case 'if':
        s.tests.forEach((t) => collectLocals(t.body, locals, globals));
        if (s.orelse) collectLocals(s.orelse, locals, globals);
        break;
      case 'def':
        locals.add(s.name);
        break;
      case 'global':
        s.names.forEach((n) => globals.add(n));
        break;
    }
  }
  for (const g of globals) locals.delete(g);
}

function targetNames(t: Target, out: Set<string>) {
  if (t.k === 'name') out.add(t.id);
  else if (t.k === 'tuple') t.items.forEach((x) => targetNames(x, out));
}

export interface InterpOptions {
  robot?: Level;
  maxSteps?: number;
  maxDepth?: number;
  recordSteps?: boolean;
}

export class Interpreter {
  readonly module = new Scope(null, null);
  readonly builtins = new Map<string, PyVal>();
  output: string[] = [];
  partial: string | null = null;
  steps: StepRecord[] = [];
  count = 0;
  depth = 0;
  line = 0;
  recording: boolean;
  readonly robot: RobotSim | null;
  private readonly maxSteps: number;
  private readonly maxDepth: number;

  constructor(opts: InterpOptions = {}) {
    this.maxSteps = opts.maxSteps ?? DEFAULT_MAX_STEPS;
    this.maxDepth = opts.maxDepth ?? MAX_DEPTH;
    this.recording = opts.recordSteps ?? true;
    this.robot = opts.robot ? new RobotSim(opts.robot) : null;
    this.installBuiltins();
  }

  // ── running ──

  runModule(body: Stmt[]) {
    try {
      this.execBlock(body, this.module);
    } catch (e) {
      if (e instanceof StopSig) return;
      if (e instanceof BreakSig || e instanceof ContinueSig) {
        throw new PyError(e.line, `'${e instanceof BreakSig ? 'break' : 'continue'}' can only be used inside a loop.`);
      }
      if (e instanceof ReturnSig) throw new PyError(e.line, "'return' can only be used inside a def (a function).");
      throw e;
    }
  }

  evalCall(src: string): { value: PyVal; output: string[] } {
    const saved = { output: this.output, partial: this.partial, rec: this.recording };
    this.output = [];
    this.partial = null;
    this.recording = false;
    try {
      const value = this.eval(parseExpression(src), this.module);
      this.flush();
      return { value, output: this.output };
    } finally {
      this.output = saved.output;
      this.partial = saved.partial;
      this.recording = saved.rec;
    }
  }

  flush() {
    if (this.partial !== null) {
      this.output.push(this.partial);
      this.partial = null;
    }
  }

  private tick(line: number, scope: Scope) {
    this.line = line;
    this.count++;
    if (this.count > this.maxSteps) {
      throw new PyError(line, `Pip stopped your program after ${this.maxSteps.toLocaleString('en-US')} steps. Is there a loop that never ends?`);
    }
    if (this.recording && this.steps.length < MAX_RECORDED_STEPS) this.steps.push({ line, vars: this.snapshot(scope), out: this.output.length + (this.partial !== null ? 1 : 0), moves: this.robot?.program.length ?? 0 });
  }

  /** Every user variable visible from `scope` (inner names win), as repr strings. Functions are left out. */
  snapshot(scope: Scope): Record<string, string> {
    const chain: Scope[] = [];
    for (let s: Scope | null = scope; s; s = s.parent) chain.unshift(s);
    if (chain[0] !== this.module) chain.unshift(this.module);
    const out: Record<string, string> = {};
    for (const s of chain) {
      for (const [k, v] of s.vars) {
        if (v instanceof PyFunc || v instanceof PyBuiltin || v instanceof PyMethod || v instanceof PyType) continue;
        out[k] = pyRepr(v);
      }
    }
    return out;
  }

  private write(text: string) {
    const parts = text.split('\n');
    let cur = (this.partial ?? '') + parts[0]!;
    for (let i = 1; i < parts.length; i++) {
      this.output.push(cur);
      if (this.output.length > MAX_OUTPUT_LINES) {
        throw new PyError(this.line, `Your program printed more than ${MAX_OUTPUT_LINES.toLocaleString('en-US')} lines, so Pip stopped it.`);
      }
      cur = parts[i]!;
    }
    this.partial = cur === '' ? null : cur;
  }

  // ── statements ──

  private execBlock(body: Stmt[], scope: Scope) {
    for (const s of body) this.exec(s, scope);
  }

  private exec(s: Stmt, scope: Scope): void {
    this.tick(s.line, scope);
    switch (s.k) {
      case 'expr':
        this.eval(s.e, scope);
        return;
      case 'assign': {
        const v = this.eval(s.value, scope);
        for (const t of s.targets) this.assign(t, v, scope);
        return;
      }
      case 'aug': {
        const cur = this.evalTarget(s.target, scope);
        const v = this.eval(s.value, scope);
        let res: PyVal;
        if (s.op === '+' && cur instanceof PyList) {
          cur.items.push(...this.toArray(v, s.line));
          res = cur;
        } else res = this.binop(s.op, cur, v, s.line);
        this.assign(s.target, res, scope);
        return;
      }
      case 'if': {
        for (let i = 0; i < s.tests.length; i++) {
          const t = s.tests[i]!;
          if (i > 0) this.tick(t.line, scope);
          if (truthy(this.eval(t.cond, scope))) {
            this.execBlock(t.body, scope);
            return;
          }
        }
        if (s.orelse) this.execBlock(s.orelse, scope);
        return;
      }
      case 'while': {
        let first = true;
        for (;;) {
          if (!first) this.tick(s.line, scope);
          first = false;
          if (!truthy(this.eval(s.cond, scope))) return;
          try {
            this.execBlock(s.body, scope);
          } catch (e) {
            if (e instanceof BreakSig) return;
            if (e instanceof ContinueSig) continue;
            throw e;
          }
        }
      }
      case 'for': {
        const it = this.eval(s.iter, scope);
        let first = true;
        for (const v of this.iterate(it, s.line)) {
          if (!first) this.tick(s.line, scope);
          first = false;
          this.assign(s.target, v, scope);
          try {
            this.execBlock(s.body, scope);
          } catch (e) {
            if (e instanceof BreakSig) return;
            if (e instanceof ContinueSig) continue;
            throw e;
          }
        }
        return;
      }
      case 'def': {
        const locals = new Set<string>(s.params.map((p) => p.name));
        const globals = new Set<string>();
        collectLocals(s.body, locals, globals);
        s.params.forEach((p) => locals.add(p.name));
        const params = s.params.map((p) => ({ name: p.name, dflt: p.dflt ? this.eval(p.dflt, scope) : undefined }));
        this.setName(s.name, new PyFunc(s.name, params, s.body, scope, locals, globals), scope);
        return;
      }
      case 'return':
        throw new ReturnSig(s.value ? this.eval(s.value, scope) : null, s.line);
      case 'break':
        throw new BreakSig(s.line);
      case 'continue':
        throw new ContinueSig(s.line);
      case 'pass':
        return;
      case 'global':
        if (!scope.localNames) return;
        return;
    }
  }

  private setName(name: string, v: PyVal, scope: Scope) {
    if (scope.localNames && !scope.globalNames.has(name)) scope.vars.set(name, v);
    else this.module.vars.set(name, v);
  }

  private assign(t: Target, v: PyVal, scope: Scope) {
    if (t.k === 'name') {
      if (this.robot && ROBOT_NAMES.includes(t.id) && scope === this.module) {
        throw new PyError(t.line, `'${t.id}' is the name of one of Pip's moves. Pick a different name.`);
      }
      this.setName(t.id, v, scope);
      return;
    }
    if (t.k === 'tuple') {
      const items = this.toArray(v, t.line);
      if (items.length !== t.items.length) {
        throw new PyError(t.line, `There are ${t.items.length} names on the left but ${items.length} values on the right.`);
      }
      t.items.forEach((x, i) => this.assign(x, items[i]!, scope));
      return;
    }
    const obj = this.eval(t.obj, scope);
    const idx = this.eval(t.idx, scope);
    if (obj instanceof PyList) {
      obj.items[this.normIndex(obj.items.length, idx, t.line, 'list')] = v;
    } else if (obj instanceof PyDict) {
      obj.map.set(hashKey(idx, t.line), [idx, v]);
    } else if (typeof obj === 'string') {
      throw new PyError(t.line, "Strings can't be changed one letter at a time. Make a new string instead.");
    } else if (obj instanceof PyTuple) {
      throw new PyError(t.line, "A tuple can't be changed after it is made. Use a list [ ] instead.");
    } else {
      throw new PyError(t.line, `${cap(kindWord(obj))} can't hold items with [ ].`);
    }
  }

  private evalTarget(t: Target, scope: Scope): PyVal {
    if (t.k === 'name') return this.lookup(t.id, scope, t.line);
    if (t.k === 'index') return this.eval(t, scope);
    throw new PyError(t.line, "You can't use += with more than one name at once.");
  }

  // ── names ──

  private lookup(name: string, scope: Scope, line: number): PyVal {
    for (let s: Scope | null = scope; s; s = s.parent) {
      if (s.localNames) {
        if (s.globalNames.has(name)) break;
        if (s.localNames.has(name)) {
          if (s.vars.has(name)) return s.vars.get(name)!;
          throw new PyError(
            line,
            `'${name}' is used in this function before it gets a value. If you meant the '${name}' from outside the function, add 'global ${name}' as the first line of the function.`,
          );
        }
      } else if (s.vars.has(name)) return s.vars.get(name)!;
    }
    if (this.module.vars.has(name)) return this.module.vars.get(name)!;
    if (this.builtins.has(name)) return this.builtins.get(name)!;
    throw new PyError(line, this.nameError(name, scope));
  }

  private nameError(name: string, scope: Scope): string {
    if (ROBOT_NAMES.includes(name)) return `${name}() only works in lessons with Pip's board.`;
    const known = new Set<string>([...this.builtins.keys(), ...this.module.vars.keys()]);
    for (let s: Scope | null = scope; s; s = s.parent) for (const k of s.vars.keys()) known.add(k);
    let guess: string | null = null;
    const tip = NAME_TIPS[name] ?? NAME_TIPS[name.toLowerCase()];
    if (tip) guess = tip;
    if (!guess) for (const k of known) if (k.toLowerCase() === name.toLowerCase()) guess = k;
    if (!guess && name.length >= 3) {
      let best = 3;
      for (const k of known) {
        const d = editDistance(name, k);
        if (d < best && d <= (name.length > 4 ? 2 : 1)) {
          best = d;
          guess = k;
        }
      }
    }
    if (guess) {
      const caps = guess.toLowerCase() === name.toLowerCase() ? ' Python cares about capital letters.' : '';
      return `Python doesn't know the name '${name}'. Did you mean '${guess}'?${caps}`;
    }
    return `Python doesn't know the name '${name}' yet. Check the spelling, or give it a value first (like ${name} = 0).`;
  }

  // ── expressions ──

  eval(e: Expr, scope: Scope): PyVal {
    switch (e.k) {
      case 'num':
        return e.float ? new PyFloat(e.v) : e.v;
      case 'str':
        return e.v;
      case 'const':
        return e.v;
      case 'fstr': {
        let s = '';
        for (const p of e.parts) {
          if (typeof p === 'string') s += p;
          else {
            const v = this.eval(p.expr, scope);
            s += p.spec ? formatSpec(v, p.spec, e.line) : p.conv === 'r' ? pyRepr(v) : pyStr(v);
          }
        }
        return s;
      }
      case 'name':
        return this.lookup(e.id, scope, e.line);
      case 'list':
        return new PyList(e.items.map((x) => this.eval(x, scope)));
      case 'tuple':
        return new PyTuple(e.items.map((x) => this.eval(x, scope)));
      case 'dict': {
        const d = new PyDict();
        e.keys.forEach((k, i) => {
          const kv = this.eval(k, scope);
          d.map.set(hashKey(kv, e.line), [kv, this.eval(e.vals[i]!, scope)]);
        });
        return d;
      }
      case 'listcomp': {
        const names = new Set<string>();
        targetNames(e.target, names);
        const inner = new Scope(scope, names);
        const out: PyVal[] = [];
        for (const v of this.iterate(this.eval(e.iter, scope), e.line)) {
          this.bump(e.line);
          this.assign(e.target, v, inner);
          if (e.cond && !truthy(this.eval(e.cond, inner))) continue;
          out.push(this.eval(e.elt, inner));
        }
        return new PyList(out);
      }
      case 'bin':
        return this.binop(e.op, this.eval(e.l, scope), this.eval(e.r, scope), e.line);
      case 'unary': {
        const v = this.eval(e.e, scope);
        if (e.op === 'not') return !truthy(v);
        if (!isNum(v)) throw new PyError(e.line, `Python can't put '${e.op}' in front of ${kindWord(v)}.`);
        if (v instanceof PyFloat) return new PyFloat(e.op === '-' ? -v.v : v.v);
        return e.op === '-' ? -Number(v) : Number(v);
      }
      case 'bool': {
        const l = this.eval(e.l, scope);
        if (e.op === 'and') return truthy(l) ? this.eval(e.r, scope) : l;
        return truthy(l) ? l : this.eval(e.r, scope);
      }
      case 'cmp': {
        let left = this.eval(e.items[0]!, scope);
        for (let i = 0; i < e.ops.length; i++) {
          const right = this.eval(e.items[i + 1]!, scope);
          if (!this.compare(e.ops[i]!, left, right, e.line)) return false;
          left = right;
        }
        return true;
      }
      case 'ifexp':
        return truthy(this.eval(e.cond, scope)) ? this.eval(e.a, scope) : this.eval(e.b, scope);
      case 'call': {
        if (e.fn.k === 'attr') {
          const self = this.eval(e.fn.obj, scope);
          this.checkMethod(self, e.fn.name, e.fn.line);
          const args = e.args.map((a) => this.eval(a, scope));
          const kw = new Map(e.kwargs.map((k) => [k.name, this.eval(k.value, scope)] as const));
          return this.callMethod(self, e.fn.name, args, kw, e.line);
        }
        const fn = this.eval(e.fn, scope);
        const args = e.args.map((a) => this.eval(a, scope));
        const kw = new Map(e.kwargs.map((k) => [k.name, this.eval(k.value, scope)] as const));
        return this.call(fn, args, kw, e.line);
      }
      case 'attr': {
        const self = this.eval(e.obj, scope);
        this.checkMethod(self, e.name, e.line);
        return new PyMethod(self, e.name);
      }
      case 'index': {
        const obj = this.eval(e.obj, scope);
        const idx = this.eval(e.idx, scope);
        return this.getItem(obj, idx, e.line);
      }
      case 'slice': {
        const obj = this.eval(e.obj, scope);
        const num = (x: Expr | null) => {
          if (!x) return null;
          const v = this.eval(x, scope);
          if (v === null) return null;
          if (!isInt(v)) throw new PyError(e.line, 'The numbers in a slice [a:b] must be whole numbers.');
          return Number(v);
        };
        const lo = num(e.lo);
        const hi = num(e.hi);
        const st = num(e.step);
        if (typeof obj === 'string') return sliceIdx(obj.length, lo, hi, st, e.line).map((i) => obj[i]).join('');
        if (obj instanceof PyList) return new PyList(sliceIdx(obj.items.length, lo, hi, st, e.line).map((i) => obj.items[i]!));
        if (obj instanceof PyTuple) return new PyTuple(sliceIdx(obj.items.length, lo, hi, st, e.line).map((i) => obj.items[i]!));
        throw new PyError(e.line, `${cap(kindWord(obj))} can't be sliced with [a:b].`);
      }
    }
  }

  /** Count work done inside expressions (comprehensions, builtins over big ranges). */
  private bump(line: number) {
    this.count++;
    if (this.count > this.maxSteps) {
      throw new PyError(line, `Pip stopped your program after ${this.maxSteps.toLocaleString('en-US')} steps. Is there a loop that never ends?`);
    }
  }

  private getItem(obj: PyVal, idx: PyVal, line: number): PyVal {
    if (obj instanceof PyList || obj instanceof PyTuple) return obj.items[this.normIndex(obj.items.length, idx, line, obj instanceof PyList ? 'list' : 'tuple')]!;
    if (typeof obj === 'string') return obj[this.normIndex(obj.length, idx, line, 'string')]!;
    if (obj instanceof PyRange) return obj.at(this.normIndex(obj.length, idx, line, 'range'));
    if (obj instanceof PyDict) {
      const hit = obj.map.get(hashKey(idx, line));
      if (!hit) throw new PyError(line, `The dictionary has no key ${pyRepr(idx)}. Use .get(${pyRepr(idx)}) if it might be missing.`);
      return hit[1];
    }
    throw new PyError(line, `${cap(kindWord(obj))} doesn't have items to get with [ ].`);
  }

  private normIndex(len: number, idx: PyVal, line: number, what: string): number {
    if (!isInt(idx)) throw new PyError(line, `A ${what} index must be a whole number, not ${kindWord(idx)}.`);
    const i = Number(idx);
    const j = i < 0 ? i + len : i;
    if (j < 0 || j >= len) {
      const things = what === 'string' ? 'letters' : 'items';
      if (len === 0) throw new PyError(line, `The ${what} is empty, so there is no item [${i}].`);
      throw new PyError(line, `The ${what} has ${len} ${len === 1 ? things.slice(0, -1) : things}, so [${i}] is outside it. Indexes go from 0 to ${len - 1}.`);
    }
    return j;
  }

  private compare(op: string, a: PyVal, b: PyVal, line: number): boolean {
    switch (op) {
      case '==':
        return pyEq(a, b);
      case '!=':
        return !pyEq(a, b);
      case '<':
        return pyCompare(a, b, line) < 0;
      case '>':
        return pyCompare(a, b, line) > 0;
      case '<=':
        return pyCompare(a, b, line) <= 0;
      case '>=':
        return pyCompare(a, b, line) >= 0;
      case 'is':
        return a === b || (isNum(a) && isNum(b) && typeof a === typeof b && numVal(a) === numVal(b));
      case 'is not':
        return !this.compare('is', a, b, line);
      case 'in':
        return this.contains(b, a, line);
      case 'not in':
        return !this.contains(b, a, line);
    }
    throw new PyError(line, `Python doesn't know '${op}'.`);
  }

  private contains(container: PyVal, item: PyVal, line: number): boolean {
    if (typeof container === 'string') {
      if (typeof item !== 'string') throw new PyError(line, `To check 'in' a string, the left side must be a string too, not ${kindWord(item)}.`);
      return container.includes(item);
    }
    if (container instanceof PyList || container instanceof PyTuple) return container.items.some((x) => pyEq(x, item));
    if (container instanceof PyDict) return container.map.has(hashKey(item, line));
    if (container instanceof PyRange) {
      if (!isNum(item)) return false;
      const v = numVal(item);
      const { start, step } = container;
      if (!Number.isInteger(v)) return false;
      const k = (v - start) / step;
      return Number.isInteger(k) && k >= 0 && k < container.length;
    }
    throw new PyError(line, `Python can't look 'in' ${kindWord(container)}.`);
  }

  binop(op: string, a: PyVal, b: PyVal, line: number): PyVal {
    if (isNum(a) && isNum(b)) return arith(op, a, b, line);
    if (op === '+') {
      if (typeof a === 'string' && typeof b === 'string') return this.checkLen(a + b, line);
      if (a instanceof PyList && b instanceof PyList) return new PyList([...a.items, ...b.items]);
      if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple([...a.items, ...b.items]);
      if (typeof a === 'string' && isNum(b)) {
        throw new PyError(line, "Python can't add a string and a number. Use str(...) to turn the number into a string first, or use an f-string.");
      }
      if (isNum(a) && typeof b === 'string') {
        throw new PyError(line, "Python can't add a number and a string. Use int(...) to turn the string into a number, or str(...) to turn the number into a string.");
      }
      throw new PyError(line, `Python can't add ${kindWord(a)} and ${kindWord(b)}.`);
    }
    if (op === '*') {
      const rep = (seq: PyVal, n: PyVal): PyVal | undefined => {
        if (!isInt(n)) return undefined;
        const k = Math.max(0, Number(n));
        if (typeof seq === 'string') return this.checkLen(seq.repeat(Math.min(k, MAX_SEQ + 1)), line);
        if (seq instanceof PyList || seq instanceof PyTuple) {
          if (seq.items.length * k > MAX_SEQ) throw new PyError(line, 'That list would be too long for Pip\'s Python.');
          const items: PyVal[] = [];
          for (let i = 0; i < k; i++) items.push(...seq.items);
          return seq instanceof PyList ? new PyList(items) : new PyTuple(items);
        }
        return undefined;
      };
      const r = rep(a, b) ?? rep(b, a);
      if (r !== undefined) return r;
    }
    if (op === '%' && typeof a === 'string') throw new PyError(line, "Formatting with % is not in Pip's Python yet. Try an f-string, like f\"Score: {score}\".");
    const sym: Record<string, string> = { '-': 'subtract', '*': 'multiply', '/': 'divide', '//': 'divide', '%': 'use %', '**': 'use **' };
    throw new PyError(line, `Python can't ${sym[op] ?? `use ${op}`} with ${kindWord(a)} and ${kindWord(b)}.`);
  }

  private checkLen(s: string, line: number): string {
    if (s.length > MAX_SEQ) throw new PyError(line, "That string would be too long for Pip's Python.");
    return s;
  }

  // ── iteration ──

  *iterate(v: PyVal, line: number): Generator<PyVal> {
    if (v instanceof PyList) {
      for (let i = 0; i < v.items.length; i++) yield v.items[i]!;
    } else if (v instanceof PyTuple) yield* v.items;
    else if (typeof v === 'string') yield* [...v];
    else if (v instanceof PyDict) yield* [...v.map.values()].map(([k]) => k);
    else if (v instanceof PyRange) {
      const n = v.length;
      for (let i = 0; i < n; i++) yield v.at(i);
    } else if (isNum(v)) {
      throw new PyError(line, `Python can't loop over a number. Did you mean range(${pyStr(v)})?`);
    } else throw new PyError(line, `Python can't loop over ${kindWord(v)}.`);
  }

  toArray(v: PyVal, line: number): PyVal[] {
    const out: PyVal[] = [];
    for (const x of this.iterate(v, line)) {
      this.bump(line);
      out.push(x);
    }
    return out;
  }

  // ── calls ──

  call(fn: PyVal, args: PyVal[], kw: Map<string, PyVal>, line: number): PyVal {
    if (fn instanceof PyBuiltin) return fn.fn(args, kw, line);
    if (fn instanceof PyMethod) return this.callMethod(fn.self, fn.name, args, kw, line);
    if (fn instanceof PyFunc) return this.callFunc(fn, args, kw, line);
    if (fn instanceof PyType) return this.call(this.builtins.get(fn.name) ?? null, args, kw, line);
    throw new PyError(line, `${cap(kindWord(fn))} can't be called with ( ). Only functions can.`);
  }

  private callFunc(fn: PyFunc, args: PyVal[], kw: Map<string, PyVal>, line: number): PyVal {
    if (this.depth >= this.maxDepth) {
      throw new PyError(line, `The function '${fn.name}' called itself too many times (more than ${this.maxDepth}), so Pip stopped it. Does it have a stopping case?`);
    }
    const p = fn.params;
    if (args.length > p.length) {
      throw new PyError(line, `${fn.name}() takes ${p.length} ${p.length === 1 ? 'input' : 'inputs'} but got ${args.length}.`);
    }
    const scope = new Scope(fn.closure as Scope, fn.localNames, fn.globalNames);
    p.forEach((param, i) => {
      if (i < args.length) {
        if (kw.has(param.name)) throw new PyError(line, `${fn.name}() got two values for '${param.name}'.`);
        scope.vars.set(param.name, args[i]!);
      } else if (kw.has(param.name)) scope.vars.set(param.name, kw.get(param.name)!);
      else if (param.dflt !== undefined) scope.vars.set(param.name, param.dflt);
      else {
        const missing = p.filter((q, j) => j >= args.length && !kw.has(q.name) && q.dflt === undefined).map((q) => q.name);
        throw new PyError(line, `${fn.name}() needs a value for ${missing.map((m) => `'${m}'`).join(' and ')}.`);
      }
    });
    for (const k of kw.keys()) {
      if (!p.some((q) => q.name === k)) throw new PyError(line, `${fn.name}() doesn't have an input called '${k}'.`);
    }
    this.depth++;
    try {
      this.execBlock(fn.body, scope);
      return null;
    } catch (e) {
      if (e instanceof ReturnSig) return e.value;
      if (e instanceof BreakSig || e instanceof ContinueSig) {
        throw new PyError(e.line, `'${e instanceof BreakSig ? 'break' : 'continue'}' can only be used inside a loop.`);
      }
      throw e;
    } finally {
      this.depth--;
    }
  }

  private checkMethod(self: PyVal, name: string, line: number) {
    const list = self instanceof PyList ? LIST_METHODS : typeof self === 'string' ? STR_METHODS : self instanceof PyDict ? DICT_METHODS : null;
    if (list && list.includes(name)) return;
    const tip = METHOD_TIPS[name] ? ` ${METHOD_TIPS[name]}` : '';
    throw new PyError(line, `${cap(kindWord(self))} doesn't have '.${name}'.${tip}`);
  }

  private callMethod(self: PyVal, name: string, args: PyVal[], kw: Map<string, PyVal>, line: number): PyVal {
    const need = (n: number, m = n) => {
      if (args.length < n || args.length > m) {
        const want = n === m ? `${n}` : `${n} to ${m}`;
        throw new PyError(line, `.${name}() takes ${want} ${m === 1 ? 'value' : 'values'} but got ${args.length}.`);
      }
    };
    const str = (v: PyVal, what: string) => {
      if (typeof v !== 'string') throw new PyError(line, `.${name}() needs ${what} to be a string, not ${kindWord(v)}.`);
      return v;
    };
    if (self instanceof PyList) {
      const items = self.items;
      switch (name) {
        case 'append':
          need(1);
          if (items.length >= MAX_SEQ) throw new PyError(line, "That list is too long for Pip's Python.");
          items.push(args[0]!);
          return null;
        case 'extend':
          need(1);
          items.push(...this.toArray(args[0]!, line));
          return null;
        case 'insert': {
          need(2);
          if (!isInt(args[0]!)) throw new PyError(line, '.insert() needs a whole number position first.');
          let i = Number(args[0]);
          if (i < 0) i = Math.max(0, i + items.length);
          items.splice(Math.min(i, items.length), 0, args[1]!);
          return null;
        }
        case 'pop': {
          need(0, 1);
          if (items.length === 0) throw new PyError(line, "The list is empty, so there's nothing to pop.");
          const i = args.length ? this.normIndex(items.length, args[0]!, line, 'list') : items.length - 1;
          return items.splice(i, 1)[0]!;
        }
        case 'remove': {
          need(1);
          const i = items.findIndex((x) => pyEq(x, args[0]!));
          if (i < 0) throw new PyError(line, `${pyRepr(args[0]!)} isn't in the list, so it can't be removed.`);
          items.splice(i, 1);
          return null;
        }
        case 'index': {
          need(1);
          const i = items.findIndex((x) => pyEq(x, args[0]!));
          if (i < 0) throw new PyError(line, `${pyRepr(args[0]!)} isn't in the list.`);
          return i;
        }
        case 'count':
          need(1);
          return items.filter((x) => pyEq(x, args[0]!)).length;
        case 'reverse':
          need(0);
          items.reverse();
          return null;
        case 'sort':
          need(0);
          self.items = this.sortValues(items, truthy(kw.get('reverse') ?? false), line);
          return null;
        case 'clear':
          need(0);
          items.length = 0;
          return null;
        case 'copy':
          need(0);
          return new PyList([...items]);
      }
    }
    if (typeof self === 'string') {
      switch (name) {
        case 'upper':
          need(0);
          return self.toUpperCase();
        case 'lower':
          need(0);
          return self.toLowerCase();
        case 'strip':
        case 'lstrip':
        case 'rstrip': {
          need(0, 1);
          const chars = args.length && args[0] !== null ? str(args[0]!, 'the letters') : ' \t\n\r';
          let a = 0;
          let b = self.length;
          if (name !== 'rstrip') while (a < b && chars.includes(self[a]!)) a++;
          if (name !== 'lstrip') while (b > a && chars.includes(self[b - 1]!)) b--;
          return self.slice(a, b);
        }
        case 'split': {
          need(0, 1);
          if (!args.length || args[0] === null) return new PyList(self.split(/\s+/).filter((x) => x !== ''));
          const sep = str(args[0]!, 'the separator');
          if (sep === '') throw new PyError(line, ".split('') needs a separator that isn't empty. Try list(word) to get the letters.");
          return new PyList(self.split(sep));
        }
        case 'join': {
          need(1);
          const parts = this.toArray(args[0]!, line);
          return this.checkLen(
            parts
              .map((p) => {
                if (typeof p !== 'string') throw new PyError(line, `.join() needs a list of strings, but it found ${kindWord(p)} (${pyRepr(p)}). Use str(...) first.`);
                return p;
              })
              .join(self),
            line,
          );
        }
        case 'replace':
          need(2);
          return this.checkLen(self.split(str(args[0]!, 'the old text')).join(str(args[1]!, 'the new text')), line);
        case 'startswith':
          need(1);
          return self.startsWith(str(args[0]!, 'the start'));
        case 'endswith':
          need(1);
          return self.endsWith(str(args[0]!, 'the end'));
        case 'find':
          need(1);
          return self.indexOf(str(args[0]!, 'the text'));
        case 'index': {
          need(1);
          const i = self.indexOf(str(args[0]!, 'the text'));
          if (i < 0) throw new PyError(line, `${pyRepr(args[0]!)} isn't in the string.`);
          return i;
        }
        case 'count': {
          need(1);
          const sub = str(args[0]!, 'the text');
          return sub === '' ? self.length + 1 : self.split(sub).length - 1;
        }
        case 'title':
          need(0);
          return self.toLowerCase().replace(/(^|[^A-Za-z])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
        case 'capitalize':
          need(0);
          return self.charAt(0).toUpperCase() + self.slice(1).toLowerCase();
        case 'isdigit':
          need(0);
          return /^\d+$/.test(self);
        case 'isalpha':
          need(0);
          return /^[A-Za-z]+$/.test(self);
        case 'isupper':
          need(0);
          return /[A-Z]/.test(self) && self === self.toUpperCase();
        case 'islower':
          need(0);
          return /[a-z]/.test(self) && self === self.toLowerCase();
      }
    }
    if (self instanceof PyDict) {
      const m = self.map;
      switch (name) {
        case 'get': {
          need(1, 2);
          const hit = m.get(hashKey(args[0]!, line));
          return hit ? hit[1] : (args[1] ?? null);
        }
        case 'keys':
          need(0);
          return new PyList([...m.values()].map(([k]) => k), 'dict_keys');
        case 'values':
          need(0);
          return new PyList([...m.values()].map(([, v]) => v), 'dict_values');
        case 'items':
          need(0);
          return new PyList([...m.values()].map(([k, v]) => new PyTuple([k, v])), 'dict_items');
        case 'pop': {
          need(1, 2);
          const key = hashKey(args[0]!, line);
          const hit = m.get(key);
          if (!hit) {
            if (args.length === 2) return args[1]!;
            throw new PyError(line, `The dictionary has no key ${pyRepr(args[0]!)}.`);
          }
          m.delete(key);
          return hit[1];
        }
        case 'update': {
          need(1);
          const o = args[0]!;
          if (!(o instanceof PyDict)) throw new PyError(line, '.update() needs another dictionary.');
          for (const [k, v] of o.map) m.set(k, v);
          return null;
        }
        case 'copy': {
          need(0);
          const d = new PyDict();
          for (const [k, v] of m) d.map.set(k, v);
          return d;
        }
        case 'clear':
          need(0);
          m.clear();
          return null;
      }
    }
    throw new PyError(line, `${cap(kindWord(self))} doesn't have '.${name}'.`);
  }

  private sortValues(items: PyVal[], reverse: boolean, line: number): PyVal[] {
    const out = [...items].sort((a, b) => pyCompare(a, b, line));
    if (reverse) out.reverse();
    return out;
  }

  // ── builtins ──

  private installBuiltins() {
    const b = (name: string, fn: BuiltinFn) => this.builtins.set(name, new PyBuiltin(name, fn));
    const argc = (name: string, args: PyVal[], lo: number, hi: number, line: number) => {
      if (args.length < lo || args.length > hi) {
        const want = lo === hi ? `${lo}` : `${lo} to ${hi}`;
        throw new PyError(line, `${name}() takes ${want} ${hi === 1 ? 'value' : 'values'} but got ${args.length}.`);
      }
    };
    const numArg = (name: string, v: PyVal, line: number) => {
      if (!isNum(v)) throw new PyError(line, `${name}() needs a number, not ${kindWord(v)}.`);
      return v;
    };
    const intArg = (name: string, v: PyVal, line: number) => {
      if (!isInt(v)) throw new PyError(line, `${name}() needs whole numbers, not ${kindWord(v)}${v instanceof PyFloat ? ` (${pyStr(v)})` : ''}.`);
      return Number(v);
    };

    b('print', (args, kw, line) => {
      const sep = kw.has('sep') ? pyStr(kw.get('sep')!) : ' ';
      const end = kw.has('end') ? pyStr(kw.get('end')!) : '\n';
      for (const k of kw.keys()) if (k !== 'sep' && k !== 'end') throw new PyError(line, `print() doesn't have an option called '${k}'.`);
      this.write(args.map(pyStr).join(sep) + end);
      return null;
    });
    b('input', (_a, _k, line) => {
      throw new PyError(line, 'input() is turned off in Pip\'s Python. Give the variable a value in the code instead, like answer = "yes".');
    });
    b('len', (args, _k, line) => {
      argc('len', args, 1, 1, line);
      const v = args[0]!;
      if (typeof v === 'string') return v.length;
      if (v instanceof PyList || v instanceof PyTuple) return v.items.length;
      if (v instanceof PyDict) return v.map.size;
      if (v instanceof PyRange) return v.length;
      throw new PyError(line, `${cap(kindWord(v))} doesn't have a length.`);
    });
    b('str', (args, _k, line) => {
      argc('str', args, 0, 1, line);
      return args.length ? pyStr(args[0]!) : '';
    });
    b('repr', (args, _k, line) => {
      argc('repr', args, 1, 1, line);
      return pyRepr(args[0]!);
    });
    b('int', (args, _k, line) => {
      argc('int', args, 0, 1, line);
      if (!args.length) return 0;
      const v = args[0]!;
      if (typeof v === 'boolean') return Number(v);
      if (typeof v === 'number') return v;
      if (v instanceof PyFloat) {
        if (!Number.isFinite(v.v)) throw new PyError(line, `int() can't turn ${pyStr(v)} into a whole number.`);
        return Math.trunc(v.v) || 0;
      }
      if (typeof v === 'string' && /^\s*[+-]?\d+\s*$/.test(v.replace(/_/g, ''))) return parseInt(v.replace(/_/g, ''), 10);
      if (typeof v === 'string') throw new PyError(line, `int() can't turn ${pyRepr(v)} into a whole number.`);
      throw new PyError(line, `int() can't turn ${kindWord(v)} into a whole number.`);
    });
    b('float', (args, _k, line) => {
      argc('float', args, 0, 1, line);
      if (!args.length) return new PyFloat(0);
      const v = args[0]!;
      if (isNum(v)) return new PyFloat(numVal(v));
      if (typeof v === 'string') {
        const s = v.trim().toLowerCase();
        if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s)) return new PyFloat(Number(s));
        if (/^[+-]?(inf|infinity)$/.test(s)) return new PyFloat(s.startsWith('-') ? -Infinity : Infinity);
        if (s === 'nan') return new PyFloat(NaN);
        throw new PyError(line, `float() can't turn ${pyRepr(v)} into a number.`);
      }
      throw new PyError(line, `float() can't turn ${kindWord(v)} into a number.`);
    });
    b('bool', (args, _k, line) => {
      argc('bool', args, 0, 1, line);
      return args.length ? truthy(args[0]!) : false;
    });
    b('abs', (args, _k, line) => {
      argc('abs', args, 1, 1, line);
      const v = numArg('abs', args[0]!, line);
      return v instanceof PyFloat ? new PyFloat(Math.abs(v.v)) : Math.abs(Number(v));
    });
    b('round', (args, _k, line) => {
      argc('round', args, 1, 2, line);
      const v = numArg('round', args[0]!, line);
      const x = numVal(v);
      if (args.length === 1 || args[1] === null) {
        if (!Number.isFinite(x)) throw new PyError(line, `round() can't round ${pyStr(v)}.`);
        let r = Math.round(x);
        if (Math.abs(x % 1) === 0.5) r = 2 * Math.round(x / 2);
        return r || 0;
      }
      const nd = intArg('round', args[1]!, line);
      if (isInt(v)) return nd >= 0 ? Number(v) : Math.round(x / 10 ** -nd) * 10 ** -nd;
      if (nd >= 0 && nd <= 20) return new PyFloat(Number(x.toFixed(nd)));
      return new PyFloat(Math.round(x * 10 ** nd) / 10 ** nd);
    });
    b('range', (args, _k, line) => {
      argc('range', args, 1, 3, line);
      const n = args.map((a) => intArg('range', a, line));
      const [start, stop, step] = n.length === 1 ? [0, n[0]!, 1] : [n[0]!, n[1]!, n[2] ?? 1];
      if (step === 0) throw new PyError(line, "range() can't have a step of 0.");
      return new PyRange(start, stop, step);
    });
    b('list', (args, _k, line) => {
      argc('list', args, 0, 1, line);
      return new PyList(args.length ? this.toArray(args[0]!, line) : []);
    });
    b('tuple', (args, _k, line) => {
      argc('tuple', args, 0, 1, line);
      return new PyTuple(args.length ? this.toArray(args[0]!, line) : []);
    });
    b('dict', (args, kw, line) => {
      argc('dict', args, 0, 1, line);
      const d = new PyDict();
      if (args.length) {
        const src = args[0]!;
        if (src instanceof PyDict) for (const [k, v] of src.map) d.map.set(k, v);
        else
          for (const pair of this.toArray(src, line)) {
            const kv = this.toArray(pair, line);
            if (kv.length !== 2) throw new PyError(line, 'dict() needs pairs, like [("a", 1), ("b", 2)].');
            d.map.set(hashKey(kv[0]!, line), [kv[0]!, kv[1]!]);
          }
      }
      for (const [k, v] of kw) d.map.set(hashKey(k, line), [k, v]);
      return d;
    });
    b('sum', (args, _k, line) => {
      argc('sum', args, 1, 2, line);
      let total: PyVal = args[1] ?? 0;
      for (const x of this.toArray(args[0]!, line)) {
        if (!isNum(x)) throw new PyError(line, `sum() can only add numbers, but the list has ${kindWord(x)} (${pyRepr(x)}).`);
        total = this.binop('+', total, x, line);
      }
      return total;
    });
    const minmax = (name: 'min' | 'max', sign: 1 | -1): BuiltinFn => (args, kw, line) => {
      if (args.length === 0) throw new PyError(line, `${name}() needs at least one value.`);
      const items = args.length === 1 ? this.toArray(args[0]!, line) : args;
      if (items.length === 0) {
        if (kw.has('default')) return kw.get('default')!;
        throw new PyError(line, `${name}() got an empty list, so there is no ${name === 'min' ? 'smallest' : 'biggest'} value.`);
      }
      let best: PyVal = items[0]!;
      for (const x of items.slice(1)) if (pyCompare(x, best, line) * sign > 0) best = x;
      return best;
    };
    b('min', minmax('min', -1));
    b('max', minmax('max', 1));
    b('sorted', (args, kw, line) => {
      argc('sorted', args, 1, 1, line);
      if (kw.has('key')) throw new PyError(line, "sorted(key=...) is not in Pip's Python yet.");
      return new PyList(this.sortValues(this.toArray(args[0]!, line), truthy(kw.get('reverse') ?? false), line));
    });
    b('reversed', (args, _k, line) => {
      argc('reversed', args, 1, 1, line);
      return new PyList(this.toArray(args[0]!, line).reverse());
    });
    b('enumerate', (args, kw, line) => {
      argc('enumerate', args, 1, 2, line);
      const start = intArg('enumerate', args[1] ?? kw.get('start') ?? 0, line);
      return new PyList(this.toArray(args[0]!, line).map((v, i) => new PyTuple([i + start, v])));
    });
    b('zip', (args, _k, line) => {
      const lists = args.map((a) => this.toArray(a, line));
      const n = lists.length ? Math.min(...lists.map((l) => l.length)) : 0;
      return new PyList(Array.from({ length: n }, (_, i) => new PyTuple(lists.map((l) => l[i]!))));
    });
    b('type', (args, _k, line) => {
      argc('type', args, 1, 1, line);
      return new PyType(typeName(args[0]!));
    });
    b('isinstance', (args, _k, line) => {
      argc('isinstance', args, 2, 2, line);
      const t = args[1]!;
      const names = t instanceof PyTuple ? t.items : [t];
      return names.some((n) => (n instanceof PyBuiltin || n instanceof PyType) && n.name === typeName(args[0]!));
    });
    b('chr', (args, _k, line) => {
      argc('chr', args, 1, 1, line);
      return String.fromCodePoint(intArg('chr', args[0]!, line));
    });
    b('ord', (args, _k, line) => {
      argc('ord', args, 1, 1, line);
      const s = args[0]!;
      if (typeof s !== 'string' || [...s].length !== 1) throw new PyError(line, 'ord() needs one letter, like ord("a").');
      return s.codePointAt(0)!;
    });

    const r = this.robot;
    if (r) {
      const noArgs = (name: string, args: PyVal[], line: number) => {
        if (args.length) throw new PyError(line, `${name}() doesn't take any values. Write ${name}() with empty brackets.`);
      };
      b('step', (args, _k, line) => (noArgs('step', args, line), r.step(line), null));
      b('step_forward', (args, _k, line) => (noArgs('step_forward', args, line), r.step(line), null));
      b('turn_left', (args, _k, line) => (noArgs('turn_left', args, line), r.turn(-1, line), null));
      b('turn_right', (args, _k, line) => (noArgs('turn_right', args, line), r.turn(1, line), null));
      b('wall_ahead', (args, _k, line) => (noArgs('wall_ahead', args, line), r.wallAhead()));
      b('obstacle_ahead', (args, _k, line) => (noArgs('obstacle_ahead', args, line), r.wallAhead()));
      b('at_goal', (args, _k, line) => (noArgs('at_goal', args, line), r.atGoal()));
      b('stop', () => {
        throw new StopSig();
      });
    }
  }
}

function arith(op: string, a: number | boolean | PyFloat, b: number | boolean | PyFloat, line: number): PyVal {
  const float = a instanceof PyFloat || b instanceof PyFloat;
  const x = numVal(a);
  const y = numVal(b);
  const mk = (v: number, asFloat = float): PyVal => {
    if (!asFloat && !Number.isFinite(v)) throw new PyError(line, "That number is too big for Pip's Python.");
    return asFloat ? new PyFloat(v) : v === 0 ? 0 : v;
  };
  const zero = () => {
    throw new PyError(line, "Python can't divide by zero.");
  };
  switch (op) {
    case '+':
      return mk(x + y);
    case '-':
      return mk(x - y);
    case '*':
      return mk(x * y);
    case '/':
      if (y === 0) zero();
      return new PyFloat(x / y);
    case '//':
      if (y === 0) zero();
      return mk(Math.floor(x / y));
    case '%':
      if (y === 0) zero();
      return mk(x - y * Math.floor(x / y));
    case '**': {
      if (x === 0 && y < 0) zero();
      const v = x ** y;
      if (Number.isNaN(v) && !Number.isNaN(x) && !Number.isNaN(y)) throw new PyError(line, "Pip's Python can't take that power of a negative number.");
      return mk(v, float || y < 0);
    }
  }
  throw new PyError(line, `Python doesn't know '${op}'.`);
}

function sliceIdx(len: number, lo: number | null, hi: number | null, step: number | null, line: number): number[] {
  const st = step ?? 1;
  if (st === 0) throw new PyError(line, "A slice can't have a step of 0.");
  const out: number[] = [];
  if (st > 0) {
    const a = lo === null ? 0 : lo < 0 ? Math.max(0, lo + len) : Math.min(lo, len);
    const b = hi === null ? len : hi < 0 ? Math.max(0, hi + len) : Math.min(hi, len);
    for (let i = a; i < b; i += st) out.push(i);
  } else {
    const a = lo === null ? len - 1 : lo < 0 ? Math.max(-1, lo + len) : Math.min(lo, len - 1);
    const b = hi === null ? -1 : hi < 0 ? Math.max(-1, hi + len) : Math.min(hi, len - 1);
    for (let i = a; i > b; i += st) out.push(i);
  }
  return out;
}

/** f-string format spec: [[fill]align][sign][0][width][,][.precision][type] with types f d e % s. */
export function formatSpec(v: PyVal, spec: string, line: number): string {
  const m = /^(?:(.)?([<>^]))?([+-]?)(0?)(\d*)(,?)(?:\.(\d+))?([fdeg%s]?)$/.exec(spec);
  if (!m) throw new PyError(line, `Pip's Python doesn't know the format ':${spec}' yet. Try :.2f for 2 decimal places.`);
  const [, fillCh, align, sign, zero, width, comma, prec, type] = m;
  let s: string;
  const numeric = isNum(v);
  if (type === 's' || (!type && !numeric && prec === undefined)) {
    if (type === 's' && numeric) throw new PyError(line, `The format ':s' is for strings, but this is ${kindWord(v)}.`);
    s = pyStr(v);
  } else {
    if (!isNum(v)) throw new PyError(line, `The format ':${spec}' is for numbers, but this is ${kindWord(v)}.`);
    const x = numVal(v);
    if (type === 'd') {
      if (!isInt(v)) throw new PyError(line, `The format ':d' is for whole numbers, but this is ${pyStr(v)}. Try :.0f instead.`);
      s = String(Math.abs(x));
    } else if (type === 'f') s = Math.abs(x).toFixed(prec === undefined ? 6 : Number(prec));
    else if (type === '%') s = `${(Math.abs(x) * 100).toFixed(prec === undefined ? 6 : Number(prec))}%`;
    else if (type === 'e') s = Math.abs(x).toExponential(prec === undefined ? 6 : Number(prec)).replace(/e([+-])(\d)$/, 'e$10$2');
    else if (prec !== undefined) s = String(Number(Math.abs(x).toPrecision(Math.max(1, Number(prec)))));
    else s = isInt(v) ? String(Math.abs(x)) : fmtFloat(Math.abs(x));
    if (comma) {
      const [intPart, rest] = s.split(/(?=[.%e])/, 2) as [string, string | undefined];
      s = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (s.slice(intPart.length) || (rest ?? ''));
    }
    const neg = x < 0 || Object.is(x, -0);
    const signStr = neg ? '-' : sign === '+' ? '+' : '';
    const w = Number(width || 0);
    if (zero && !align && signStr.length + s.length < w) s = '0'.repeat(w - signStr.length - s.length) + s;
    s = signStr + s;
  }
  const w = Number(width || 0);
  if (s.length < w) {
    const fill = fillCh ?? ' ';
    const a = align || (numeric ? '>' : '<');
    const pad = w - s.length;
    if (a === '<') s += fill.repeat(pad);
    else if (a === '>') s = fill.repeat(pad) + s;
    else s = fill.repeat(Math.floor(pad / 2)) + s + fill.repeat(Math.ceil(pad / 2));
  }
  return s;
}
