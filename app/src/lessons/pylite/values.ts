/**
 * Pip's Python: runtime values and their str()/repr(), equality, ordering and truthiness.
 * int = JS integer number, float = PyFloat wrapper, bool = JS boolean, None = null, str = JS string.
 */
import type { Stmt } from './parser';
import { PyError } from './tokenizer';

export class PyFloat {
  constructor(readonly v: number) {}
}
export class PyList {
  constructor(
    public items: PyVal[],
    readonly view?: 'dict_keys' | 'dict_values' | 'dict_items',
  ) {}
}
export class PyTuple {
  constructor(readonly items: PyVal[]) {}
}
export class PyDict {
  readonly map = new Map<string, [PyVal, PyVal]>();
}
export class PyRange {
  constructor(
    readonly start: number,
    readonly stop: number,
    readonly step: number,
  ) {}
  get length() {
    const { start, stop, step } = this;
    if (step > 0) return Math.max(0, Math.ceil((stop - start) / step));
    return Math.max(0, Math.ceil((start - stop) / -step));
  }
  at(i: number) {
    return this.start + i * this.step;
  }
}
export class PyFunc {
  constructor(
    readonly name: string,
    readonly params: { name: string; dflt: PyVal | undefined }[],
    readonly body: Stmt[],
    readonly closure: unknown,
    readonly localNames: Set<string>,
    readonly globalNames: Set<string>,
  ) {}
}
export type BuiltinFn = (args: PyVal[], kwargs: Map<string, PyVal>, line: number) => PyVal;
export class PyBuiltin {
  constructor(
    readonly name: string,
    readonly fn: BuiltinFn,
  ) {}
}
export class PyMethod {
  constructor(
    readonly self: PyVal,
    readonly name: string,
  ) {}
}
export class PyType {
  constructor(readonly name: string) {}
}

export type PyVal = null | boolean | number | string | PyFloat | PyList | PyTuple | PyDict | PyRange | PyFunc | PyBuiltin | PyMethod | PyType;

export const isNum = (v: PyVal): v is number | boolean | PyFloat => typeof v === 'number' || typeof v === 'boolean' || v instanceof PyFloat;
export const isInt = (v: PyVal): v is number | boolean => typeof v === 'number' || typeof v === 'boolean';
export const numVal = (v: number | boolean | PyFloat): number => (v instanceof PyFloat ? v.v : Number(v));

export function typeName(v: PyVal): string {
  if (v === null) return 'NoneType';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return 'int';
  if (typeof v === 'string') return 'str';
  if (v instanceof PyFloat) return 'float';
  if (v instanceof PyList) return 'list';
  if (v instanceof PyTuple) return 'tuple';
  if (v instanceof PyDict) return 'dict';
  if (v instanceof PyRange) return 'range';
  if (v instanceof PyType) return 'type';
  return 'function';
}

/** Friendly words for error messages: "a number", "a string", ... */
export function kindWord(v: PyVal): string {
  if (v === null) return 'None';
  if (typeof v === 'boolean') return 'True/False';
  if (typeof v === 'number' || v instanceof PyFloat) return 'a number';
  if (typeof v === 'string') return 'a string';
  if (v instanceof PyList) return 'a list';
  if (v instanceof PyTuple) return 'a tuple';
  if (v instanceof PyDict) return 'a dictionary';
  if (v instanceof PyRange) return 'a range';
  return 'a function';
}

export function fmtInt(n: number): string {
  if (Math.abs(n) >= 1e21 && Number.isFinite(n)) return BigInt(n).toString();
  return String(n);
}

export function fmtFloat(v: number): string {
  if (Number.isNaN(v)) return 'nan';
  if (!Number.isFinite(v)) return v > 0 ? 'inf' : '-inf';
  if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0';
  const a = Math.abs(v);
  if (a >= 1e16 || a < 1e-4) {
    return v.toExponential().replace(/e([+-])(\d)$/, 'e$10$2');
  }
  const s = String(v);
  return s.includes('.') ? s : `${s}.0`;
}

export function pyRepr(v: PyVal, seen: Set<unknown> = new Set()): string {
  if (typeof v === 'string') {
    if (v.includes("'") && !v.includes('"')) return `"${escapeStr(v, '"')}"`;
    return `'${escapeStr(v, "'")}'`;
  }
  if (v instanceof PyList || v instanceof PyTuple || v instanceof PyDict) {
    if (seen.has(v)) return v instanceof PyDict ? '{...}' : '[...]';
    seen.add(v);
    let s: string;
    if (v instanceof PyDict) s = `{${[...v.map.values()].map(([k, x]) => `${pyRepr(k, seen)}: ${pyRepr(x, seen)}`).join(', ')}}`;
    else if (v instanceof PyTuple) s = v.items.length === 1 ? `(${pyRepr(v.items[0]!, seen)},)` : `(${v.items.map((x) => pyRepr(x, seen)).join(', ')})`;
    else {
      s = `[${v.items.map((x) => pyRepr(x, seen)).join(', ')}]`;
      if (v.view) s = `${v.view}(${s})`;
    }
    seen.delete(v);
    return s;
  }
  return pyStr(v);
}

function escapeStr(s: string, q: string): string {
  let out = '';
  for (const c of s) {
    if (c === '\\') out += '\\\\';
    else if (c === '\n') out += '\\n';
    else if (c === '\t') out += '\\t';
    else if (c === '\r') out += '\\r';
    else if (c === q) out += `\\${q}`;
    else out += c;
  }
  return out;
}

export function pyStr(v: PyVal): string {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return fmtInt(v);
  if (typeof v === 'string') return v;
  if (v instanceof PyFloat) return fmtFloat(v.v);
  if (v instanceof PyRange) return v.step === 1 ? `range(${v.start}, ${v.stop})` : `range(${v.start}, ${v.stop}, ${v.step})`;
  if (v instanceof PyFunc) return `<function ${v.name}>`;
  if (v instanceof PyBuiltin) return `<built-in function ${v.name}>`;
  if (v instanceof PyMethod) return `<method ${v.name}>`;
  if (v instanceof PyType) return `<class '${v.name}'>`;
  return pyRepr(v);
}

export function truthy(v: PyVal): boolean {
  if (v === null) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (v instanceof PyFloat) return v.v !== 0;
  if (v instanceof PyList || v instanceof PyTuple) return v.items.length > 0;
  if (v instanceof PyDict) return v.map.size > 0;
  if (v instanceof PyRange) return v.length > 0;
  return true;
}

export function pyEq(a: PyVal, b: PyVal): boolean {
  if (isNum(a) && isNum(b)) return numVal(a) === numVal(b);
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  if (a === null || b === null) return a === b;
  if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) {
    return a.items.length === b.items.length && a.items.every((x, i) => pyEq(x, b.items[i]!));
  }
  if (a instanceof PyDict && b instanceof PyDict) {
    if (a.map.size !== b.map.size) return false;
    for (const [k, [, v]] of a.map) {
      const o = b.map.get(k);
      if (!o || !pyEq(v, o[1])) return false;
    }
    return true;
  }
  if (a instanceof PyRange && b instanceof PyRange) return a.start === b.start && a.stop === b.stop && a.step === b.step;
  return a === b;
}

/** -1 / 0 / 1, or a calm TypeError. */
export function pyCompare(a: PyVal, b: PyVal, line: number): number {
  if (isNum(a) && isNum(b)) {
    const x = numVal(a);
    const y = numVal(b);
    return x < y ? -1 : x > y ? 1 : 0;
  }
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) {
    const n = Math.min(a.items.length, b.items.length);
    for (let i = 0; i < n; i++) {
      if (!pyEq(a.items[i]!, b.items[i]!)) return pyCompare(a.items[i]!, b.items[i]!, line);
    }
    return a.items.length - b.items.length < 0 ? -1 : a.items.length > b.items.length ? 1 : 0;
  }
  throw new PyError(line, `Python can't compare ${kindWord(a)} with ${kindWord(b)} using < or >.`);
}

export function hashKey(v: PyVal, line: number): string {
  if (isNum(v)) return `n:${numVal(v)}`;
  if (typeof v === 'string') return `s:${v}`;
  if (v === null) return 'N';
  if (v instanceof PyTuple) return `t:(${v.items.map((x) => hashKey(x, line)).join(',')})`;
  throw new PyError(line, `${cap(kindWord(v))} can't be used as a dictionary key. Use a string or a number.`);
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
