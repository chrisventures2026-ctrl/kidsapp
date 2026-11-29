/**
 * Pip's Python: recursive-descent parser for the teaching subset. Produces a small AST.
 * Unsupported Python features get a calm "not in Pip's Python yet" message.
 */
import { PyError, tokenize, type Token } from './tokenizer';

export type Expr =
  | { k: 'num'; v: number; float: boolean; line: number }
  | { k: 'str'; v: string; line: number }
  | { k: 'fstr'; parts: (string | { expr: Expr; spec: string; conv: string })[]; line: number }
  | { k: 'name'; id: string; line: number }
  | { k: 'const'; v: boolean | null; line: number }
  | { k: 'list'; items: Expr[]; line: number }
  | { k: 'tuple'; items: Expr[]; line: number }
  | { k: 'dict'; keys: Expr[]; vals: Expr[]; line: number }
  | { k: 'listcomp'; elt: Expr; target: Target; iter: Expr; cond: Expr | null; line: number }
  | { k: 'bin'; op: string; l: Expr; r: Expr; line: number }
  | { k: 'unary'; op: '-' | '+' | 'not'; e: Expr; line: number }
  | { k: 'bool'; op: 'and' | 'or'; l: Expr; r: Expr; line: number }
  | { k: 'cmp'; ops: string[]; items: Expr[]; line: number }
  | { k: 'call'; fn: Expr; args: Expr[]; kwargs: { name: string; value: Expr }[]; line: number }
  | { k: 'index'; obj: Expr; idx: Expr; line: number }
  | { k: 'slice'; obj: Expr; lo: Expr | null; hi: Expr | null; step: Expr | null; line: number }
  | { k: 'attr'; obj: Expr; name: string; line: number }
  | { k: 'ifexp'; cond: Expr; a: Expr; b: Expr; line: number };

export type Target =
  | { k: 'name'; id: string; line: number }
  | { k: 'index'; obj: Expr; idx: Expr; line: number }
  | { k: 'tuple'; items: Target[]; line: number };

export type Stmt =
  | { k: 'expr'; e: Expr; line: number }
  | { k: 'assign'; targets: Target[]; value: Expr; line: number }
  | { k: 'aug'; target: Target; op: string; value: Expr; line: number }
  | { k: 'if'; tests: { cond: Expr; body: Stmt[]; line: number }[]; orelse: Stmt[] | null; line: number }
  | { k: 'while'; cond: Expr; body: Stmt[]; line: number }
  | { k: 'for'; target: Target; iter: Expr; body: Stmt[]; line: number }
  | { k: 'def'; name: string; params: { name: string; dflt: Expr | null }[]; body: Stmt[]; line: number }
  | { k: 'return'; value: Expr | null; line: number }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number }
  | { k: 'pass'; line: number }
  | { k: 'global'; names: string[]; line: number };

const KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else',
  'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise',
  'return', 'try', 'while', 'with', 'yield',
]);
const UNSUPPORTED = new Set(['import', 'from', 'class', 'try', 'except', 'finally', 'with', 'lambda', 'yield', 'raise', 'assert', 'async', 'await', 'nonlocal', 'del', 'as']);
const BLOCK_WORD: Record<string, string> = { if: 'if', elif: 'elif', else: 'else', while: 'while', for: 'for', def: 'def' };
const AUG = new Set(['+=', '-=', '*=', '/=', '//=', '%=', '**=']);

export function parseProgram(src: string): Stmt[] {
  const p = new Parser(tokenize(src));
  return p.program();
}

/** Parse one expression (f-string parts, check calls). */
export function parseExpression(src: string, line = 1): Expr {
  const p = new Parser(tokenize(src, line, true));
  const e = p.exprList();
  p.expectEnd();
  return e;
}

class Parser {
  private i = 0;
  constructor(private readonly toks: Token[]) {}

  private get t(): Token {
    return this.toks[this.i]!;
  }
  private k(): Token['kind'] {
    return this.toks[this.i]!.kind;
  }
  private peek(o = 1): Token {
    return this.toks[Math.min(this.i + o, this.toks.length - 1)]!;
  }
  private next(): Token {
    const t = this.t;
    if (this.i < this.toks.length - 1) this.i++;
    return t;
  }
  private isOp(v: string, t = this.t) {
    return t.kind === 'OP' && t.value === v;
  }
  private isName(v: string, t = this.t) {
    return t.kind === 'NAME' && t.value === v;
  }
  private describe(t: Token): string {
    switch (t.kind) {
      case 'NEWLINE':
      case 'EOF':
        return 'the end of the line';
      case 'INDENT':
        return 'an indent';
      case 'DEDENT':
        return 'the end of the block';
      case 'STRING':
      case 'FSTRING':
        return 'a string';
      case 'NUMBER':
        return `the number ${t.value}`;
      default:
        return `'${t.value}'`;
    }
  }
  private fail(t: Token, msg?: string): never {
    throw new PyError(t.line, msg ?? `Python didn't expect ${this.describe(t)} here.`);
  }
  private expectOp(v: string, msg?: string) {
    if (!this.isOp(v)) this.fail(this.t, msg ?? `Python expected '${v}' here but found ${this.describe(this.t)}.`);
    return this.next();
  }
  expectEnd() {
    if (this.k() !== 'EOF') this.fail(this.t);
  }

  program(): Stmt[] {
    const out: Stmt[] = [];
    while (this.k() !== 'EOF') {
      if (this.k() === 'NEWLINE') {
        this.next();
        continue;
      }
      if (this.k() === 'INDENT') this.fail(this.t, "This line is indented (moved right), but it isn't inside an if, for, while or def. Move it back to the left.");
      out.push(...this.statement());
    }
    return out;
  }

  private statement(): Stmt[] {
    const t = this.t;
    if (t.kind === 'NAME') {
      if (UNSUPPORTED.has(t.value)) this.fail(t, `'${t.value}' is not in Pip's Python yet.`);
      switch (t.value) {
        case 'if':
          return [this.ifStmt()];
        case 'while':
          return [this.whileStmt()];
        case 'for':
          return [this.forStmt()];
        case 'def':
          return [this.defStmt()];
        case 'elif':
        case 'else':
          this.fail(t, `This '${t.value}' needs an 'if' just above it, at the same indent.`);
      }
      const lower = t.value.toLowerCase();
      if (lower !== t.value && BLOCK_WORD[lower] && !this.isOp('=', this.peek()) && !this.isOp('(', this.peek())) {
        this.fail(t, `Python words are lowercase. Try '${lower}' instead of '${t.value}'.`);
      }
    }
    return this.simpleLine();
  }

  /** simple_stmt (';' simple_stmt)* NEWLINE */
  private simpleLine(): Stmt[] {
    const out = [this.simple()];
    while (this.isOp(';')) {
      this.next();
      if (this.k() === 'NEWLINE' || this.k() === 'EOF') break;
      out.push(this.simple());
    }
    if (this.k() === 'NEWLINE') this.next();
    else if (this.k() !== 'EOF' && this.k() !== 'DEDENT') {
      const prev = this.toks[this.i - 1];
      if (prev && prev.kind === 'NAME' && prev.value === 'print' && (this.k() === 'STRING' || this.k() === 'NAME' || this.k() === 'NUMBER')) {
        this.fail(this.t, 'Python expected \'(\' after print. Try print("hello") with brackets.');
      }
      this.fail(this.t, `Python didn't expect ${this.describe(this.t)} here. Is something missing, like a comma, a bracket or an operator?`);
    }
    return out;
  }

  private simple(): Stmt {
    const t = this.t;
    const line = t.line;
    if (t.kind === 'NAME') {
      if (UNSUPPORTED.has(t.value)) this.fail(t, `'${t.value}' is not in Pip's Python yet.`);
      switch (t.value) {
        case 'pass':
          this.next();
          return { k: 'pass', line };
        case 'break':
          this.next();
          return { k: 'break', line };
        case 'continue':
          this.next();
          return { k: 'continue', line };
        case 'return': {
          this.next();
          if (this.k() === 'NEWLINE' || this.k() === 'EOF' || this.isOp(';') || this.k() === 'DEDENT') return { k: 'return', value: null, line };
          return { k: 'return', value: this.exprList(), line };
        }
        case 'global': {
          this.next();
          const names = [this.nameTok().value];
          while (this.isOp(',')) {
            this.next();
            names.push(this.nameTok().value);
          }
          return { k: 'global', names, line };
        }
      }
    }
    const first = this.exprList();
    if (this.isOp('=')) {
      const targets = [this.toTarget(first)];
      let value: Expr = first;
      while (this.isOp('=')) {
        this.next();
        value = this.exprList();
        if (this.isOp('=')) targets.push(this.toTarget(value));
      }
      return { k: 'assign', targets, value, line };
    }
    if (this.k() === 'OP' && AUG.has(this.t.value)) {
      const op = this.next().value.slice(0, -1);
      const target = this.toTarget(first);
      if (target.k === 'tuple') this.fail(this.t, "You can't use += with more than one name at once.");
      return { k: 'aug', target, op, value: this.exprList(), line };
    }
    return { k: 'expr', e: first, line };
  }

  private nameTok(): Token {
    const t = this.t;
    if (t.kind !== 'NAME' || KEYWORDS.has(t.value)) this.fail(t, `Python expected a name here but found ${this.describe(t)}.`);
    return this.next();
  }

  private toTarget(e: Expr): Target {
    switch (e.k) {
      case 'name':
        return e;
      case 'index':
        return e;
      case 'tuple':
      case 'list':
        return { k: 'tuple', items: e.items.map((x) => this.toTarget(x)), line: e.line };
      case 'attr':
        throw new PyError(e.line, "Setting values with a dot (like a.b = 1) is not in Pip's Python yet.");
      case 'call':
        throw new PyError(e.line, "You can't give a value to a function call. Put the name on the left of =, like total = sum(nums).");
      case 'slice':
        throw new PyError(e.line, "Changing a slice is not in Pip's Python yet.");
      default:
        throw new PyError(e.line, 'The left side of = must be a name, like score = 10.');
    }
  }

  /** ':' then either an indented block or simple statements on the same line. */
  private block(word: string, line: number): Stmt[] {
    if (!this.isOp(':')) {
      if (this.isOp('=') && (word === 'if' || word === 'elif' || word === 'while')) {
        this.fail(this.t, 'Use == to compare two things. A single = gives a value to a name.');
      }
      const where = word === 'else' ? "after 'else'" : `at the end of the ${word} line`;
      this.fail(this.k() === 'NEWLINE' || this.k() === 'EOF' ? this.toks[this.i - 1] ?? this.t : this.t, `Python expected ':' ${where}.`);
    }
    this.next();
    if (this.k() !== 'NEWLINE') {
      if (this.k() === 'EOF') this.fail(this.t, `The ${word} line needs at least one line inside it.`);
      return this.simpleLine();
    }
    this.next();
    const after = this.t as Token;
    if (after.kind !== 'INDENT') {
      this.fail(after.kind === 'EOF' ? { ...after, line } : after, `The line after the ${word} line needs to be indented (moved right by 4 spaces).`);
    }
    this.next();
    const body: Stmt[] = [];
    while (this.k() !== 'DEDENT' && this.k() !== 'EOF') {
      if (this.k() === 'NEWLINE') {
        this.next();
        continue;
      }
      if (this.k() === 'INDENT') this.fail(this.t, 'This line is indented more than the line above it. Line it up with the other lines in the block.');
      body.push(...this.statement());
    }
    if (this.k() === 'DEDENT') this.next();
    return body;
  }

  private ifStmt(): Stmt {
    const line = this.next().line;
    const tests: { cond: Expr; body: Stmt[]; line: number }[] = [];
    const cond = this.condition('if');
    tests.push({ cond, body: this.block('if', line), line });
    let orelse: Stmt[] | null = null;
    for (;;) {
      if (this.isName('elif')) {
        const l = this.next().line;
        const c = this.condition('elif');
        tests.push({ cond: c, body: this.block('elif', l), line: l });
        continue;
      }
      if (this.isName('else')) {
        const l = this.next().line;
        orelse = this.block('else', l);
      }
      break;
    }
    return { k: 'if', tests, orelse, line };
  }

  private condition(word: string): Expr {
    if (this.isOp(':')) this.fail(this.t, `The ${word} line needs a question to check, like ${word} score > 10:`);
    return this.expr();
  }

  private whileStmt(): Stmt {
    const line = this.next().line;
    const cond = this.condition('while');
    const body = this.block('while', line);
    if (this.isName('else')) this.fail(this.t, "'while … else' is not in Pip's Python yet.");
    return { k: 'while', cond, body, line };
  }

  private forStmt(): Stmt {
    const line = this.next().line;
    const target = this.forTarget();
    if (!this.isName('in')) this.fail(this.t, "Python expected 'in' here, like: for x in range(5):");
    this.next();
    const iter = this.exprList();
    const body = this.block('for', line);
    if (this.isName('else')) this.fail(this.t, "'for … else' is not in Pip's Python yet.");
    return { k: 'for', target, iter, body, line };
  }

  private forTarget(): Target {
    const line = this.t.line;
    const items: Target[] = [];
    for (;;) {
      if (this.isOp('(')) {
        this.next();
        items.push(this.forTarget());
        this.expectOp(')');
      } else {
        const t = this.nameTok();
        items.push({ k: 'name', id: t.value, line: t.line });
      }
      if (!this.isOp(',')) break;
      this.next();
    }
    return items.length === 1 ? items[0]! : { k: 'tuple', items, line };
  }

  private defStmt(): Stmt {
    const line = this.next().line;
    const name = this.nameTok().value;
    if (!this.isOp('(')) this.fail(this.t, `Python expected '(' after the function name, like: def ${name}():`);
    this.next();
    const params: { name: string; dflt: Expr | null }[] = [];
    while (!this.isOp(')')) {
      if (this.isOp('*') || this.isOp('**')) this.fail(this.t, "*args and **kwargs are not in Pip's Python yet.");
      const p = this.nameTok().value;
      if (params.some((x) => x.name === p)) this.fail(this.t, `The input name '${p}' is used twice.`);
      let dflt: Expr | null = null;
      if (this.isOp('=')) {
        this.next();
        dflt = this.expr();
      } else if (params.some((x) => x.dflt)) {
        this.fail(this.t, 'Inputs with a default value must come after the inputs without one.');
      }
      params.push({ name: p, dflt });
      if (this.isOp(',')) this.next();
      else if (!this.isOp(')')) this.fail(this.t, "Python expected ',' or ')' in the list of inputs.");
    }
    this.next();
    if (this.isOp('->')) {
      this.next();
      this.expr();
    }
    return { k: 'def', name, params, body: this.block('def', line), line };
  }

  // ── expressions ──

  /** expr (',' expr)* → tuple when there is a comma. */
  exprList(): Expr {
    const line = this.t.line;
    const first = this.expr();
    if (!this.isOp(',')) return first;
    const items = [first];
    while (this.isOp(',')) {
      this.next();
      if (this.atExprEnd()) break;
      items.push(this.expr());
    }
    return { k: 'tuple', items, line };
  }

  private atExprEnd() {
    const t = this.t;
    return t.kind === 'NEWLINE' || t.kind === 'EOF' || (t.kind === 'OP' && [')', ']', '}', '=', ':', ';'].includes(t.value));
  }

  expr(): Expr {
    const line = this.t.line;
    if (this.isName('lambda')) this.fail(this.t, "'lambda' is not in Pip's Python yet. Use def to make a function.");
    const a = this.orExpr();
    if (this.isName('if')) {
      this.next();
      const cond = this.orExpr();
      if (!this.isName('else')) this.fail(this.t, "Python expected 'else' here, like: a if test else b");
      this.next();
      const b = this.expr();
      return { k: 'ifexp', cond, a, b, line };
    }
    return a;
  }

  private orExpr(): Expr {
    let l = this.andExpr();
    while (this.isName('or')) {
      const line = this.next().line;
      l = { k: 'bool', op: 'or', l, r: this.andExpr(), line };
    }
    return l;
  }
  private andExpr(): Expr {
    let l = this.notExpr();
    while (this.isName('and')) {
      const line = this.next().line;
      l = { k: 'bool', op: 'and', l, r: this.notExpr(), line };
    }
    return l;
  }
  private notExpr(): Expr {
    if (this.isName('not')) {
      const line = this.next().line;
      return { k: 'unary', op: 'not', e: this.notExpr(), line };
    }
    return this.comparison();
  }
  private comparison(): Expr {
    const line = this.t.line;
    const first = this.arith();
    const ops: string[] = [];
    const items = [first];
    for (;;) {
      const t = this.t;
      let op: string | null = null;
      if (t.kind === 'OP' && ['<', '>', '==', '>=', '<=', '!='].includes(t.value)) {
        op = t.value;
        this.next();
      } else if (this.isName('in')) {
        op = 'in';
        this.next();
      } else if (this.isName('not') && this.isName('in', this.peek())) {
        op = 'not in';
        this.next();
        this.next();
      } else if (this.isName('is')) {
        this.next();
        if (this.isName('not')) {
          this.next();
          op = 'is not';
        } else op = 'is';
      }
      if (!op) break;
      ops.push(op);
      items.push(this.arith());
    }
    return ops.length ? { k: 'cmp', ops, items, line } : first;
  }
  private arith(): Expr {
    let l = this.term();
    while (this.isOp('+') || this.isOp('-')) {
      const t = this.next();
      l = { k: 'bin', op: t.value, l, r: this.term(), line: t.line };
    }
    return l;
  }
  private term(): Expr {
    let l = this.factor();
    while (this.isOp('*') || this.isOp('/') || this.isOp('//') || this.isOp('%')) {
      const t = this.next();
      l = { k: 'bin', op: t.value, l, r: this.factor(), line: t.line };
    }
    return l;
  }
  private factor(): Expr {
    if (this.isOp('-') || this.isOp('+')) {
      const t = this.next();
      return { k: 'unary', op: t.value as '-' | '+', e: this.factor(), line: t.line };
    }
    return this.power();
  }
  private power(): Expr {
    const base = this.postfix();
    if (this.isOp('**')) {
      const t = this.next();
      return { k: 'bin', op: '**', l: base, r: this.factor(), line: t.line };
    }
    return base;
  }
  private postfix(): Expr {
    let e = this.atom();
    for (;;) {
      if (this.isOp('(')) {
        const line = this.next().line;
        const args: Expr[] = [];
        const kwargs: { name: string; value: Expr }[] = [];
        while (!this.isOp(')')) {
          if (this.k() === 'NAME' && this.isOp('=', this.peek())) {
            const name = this.next().value;
            this.next();
            kwargs.push({ name, value: this.expr() });
          } else {
            if (kwargs.length) this.fail(this.t, 'Values with a name (like sep=", ") must come after the other values.');
            if (this.isOp('*') || this.isOp('**')) this.fail(this.t, "*args is not in Pip's Python yet.");
            args.push(this.expr());
          }
          if (this.isOp(',')) this.next();
          else if (!this.isOp(')')) this.fail(this.t, `Python expected ',' or ')' here but found ${this.describe(this.t)}.`);
        }
        this.next();
        e = { k: 'call', fn: e, args, kwargs, line };
      } else if (this.isOp('[')) {
        const line = this.next().line;
        if (this.isOp(']')) this.fail(this.t, 'Put a number or key inside the [ ].');
        let lo: Expr | null = null;
        if (!this.isOp(':')) lo = this.exprList();
        if (this.isOp(':')) {
          this.next();
          let hi: Expr | null = null;
          let step: Expr | null = null;
          if (!this.isOp(']') && !this.isOp(':')) hi = this.expr();
          if (this.isOp(':')) {
            this.next();
            if (!this.isOp(']')) step = this.expr();
          }
          this.expectOp(']');
          e = { k: 'slice', obj: e, lo, hi, step, line };
        } else {
          this.expectOp(']');
          e = { k: 'index', obj: e, idx: lo!, line };
        }
      } else if (this.isOp('.')) {
        this.next();
        const t = this.t;
        if (t.kind !== 'NAME') this.fail(t, 'Python expected a name after the dot.');
        this.next();
        e = { k: 'attr', obj: e, name: t.value, line: t.line };
      } else break;
    }
    return e;
  }

  private atom(): Expr {
    const t = this.t;
    const line = t.line;
    switch (t.kind) {
      case 'NUMBER': {
        this.next();
        const float = /[.eE]/.test(t.value);
        return { k: 'num', v: Number(t.value), float, line };
      }
      case 'STRING':
      case 'FSTRING': {
        const parts: (string | { expr: Expr; spec: string; conv: string })[] = [];
        let fstr = false;
        while (this.k() === 'STRING' || this.k() === 'FSTRING') {
          const s = this.next();
          if (s.kind === 'FSTRING') {
            fstr = true;
            parts.push(...parseFString(s.value, s.line));
          } else parts.push(s.value);
        }
        if (!fstr) return { k: 'str', v: parts.join(''), line };
        return { k: 'fstr', parts, line };
      }
      case 'NAME': {
        if (t.value === 'True' || t.value === 'False') {
          this.next();
          return { k: 'const', v: t.value === 'True', line };
        }
        if (t.value === 'None') {
          this.next();
          return { k: 'const', v: null, line };
        }
        if (UNSUPPORTED.has(t.value)) this.fail(t, `'${t.value}' is not in Pip's Python yet.`);
        if (KEYWORDS.has(t.value)) this.fail(t, `'${t.value}' is a Python word, so it can't be used here.`);
        this.next();
        return { k: 'name', id: t.value, line };
      }
      case 'OP': {
        if (t.value === '(') {
          this.next();
          if (this.isOp(')')) {
            this.next();
            return { k: 'tuple', items: [], line };
          }
          const e = this.exprList();
          if (this.isName('for')) this.fail(this.t, "Generator expressions are not in Pip's Python yet. Use [ ] to make a list.");
          this.expectOp(')', `Python expected ')' here but found ${this.describe(this.t)}.`);
          return e;
        }
        if (t.value === '[') {
          this.next();
          const items: Expr[] = [];
          if (!this.isOp(']')) {
            const first = this.expr();
            if (this.isName('for')) {
              this.next();
              const target = this.forTarget();
              if (!this.isName('in')) this.fail(this.t, "Python expected 'in' here.");
              this.next();
              const iter = this.orExpr();
              let cond: Expr | null = null;
              if (this.isName('if')) {
                this.next();
                cond = this.orExpr();
              }
              this.expectOp(']');
              return { k: 'listcomp', elt: first, target, iter, cond, line };
            }
            items.push(first);
            while (this.isOp(',')) {
              this.next();
              if (this.isOp(']')) break;
              items.push(this.expr());
            }
          }
          this.expectOp(']', `Python expected ',' or ']' in the list but found ${this.describe(this.t)}.`);
          return { k: 'list', items, line };
        }
        if (t.value === '{') {
          this.next();
          const keys: Expr[] = [];
          const vals: Expr[] = [];
          while (!this.isOp('}')) {
            keys.push(this.expr());
            if (!this.isOp(':')) this.fail(this.t, "Sets are not in Pip's Python yet. A dictionary needs key: value pairs.");
            this.next();
            vals.push(this.expr());
            if (this.isOp(',')) this.next();
            else if (!this.isOp('}')) this.fail(this.t, "Python expected ',' or '}' in the dictionary.");
          }
          this.next();
          return { k: 'dict', keys, vals, line };
        }
        break;
      }
    }
    if (t.kind === 'INDENT') this.fail(t, "This line is indented (moved right), but it doesn't need to be.");
    if (t.kind === 'NEWLINE' || t.kind === 'EOF') this.fail(t, 'This line stops too early. Python expected something more at the end.');
    return this.fail(t);
  }
}

/** Split an f-string body into literal text and {expr[:spec]} parts. */
function parseFString(body: string, line: number): (string | { expr: Expr; spec: string; conv: string })[] {
  const out: (string | { expr: Expr; spec: string; conv: string })[] = [];
  let lit = '';
  let i = 0;
  while (i < body.length) {
    const c = body[i]!;
    if (c === '{' && body[i + 1] === '{') {
      lit += '{';
      i += 2;
      continue;
    }
    if (c === '}' && body[i + 1] === '}') {
      lit += '}';
      i += 2;
      continue;
    }
    if (c === '}') throw new PyError(line, "A single '}' in an f-string needs a '{' before it (or write '}}' to show one).");
    if (c === '{') {
      let depth = 0;
      let j = i + 1;
      let quote: string | null = null;
      let split = -1;
      for (; j < body.length; j++) {
        const d = body[j]!;
        if (quote) {
          if (d === quote) quote = null;
          continue;
        }
        if (d === '"' || d === "'") quote = d;
        else if (d === '(' || d === '[' || d === '{') depth++;
        else if (d === ')' || d === ']' || (d === '}' && depth > 0)) depth--;
        else if (d === '}' && depth === 0) break;
        else if (d === ':' && depth === 0 && split < 0) split = j;
      }
      if (j >= body.length) throw new PyError(line, "This f-string has a '{' without a matching '}'.");
      let inner = body.slice(i + 1, split >= 0 ? split : j);
      const spec = split >= 0 ? body.slice(split + 1, j) : '';
      let conv = '';
      const m = /!([rs])\s*$/.exec(inner);
      if (m) {
        conv = m[1]!;
        inner = inner.slice(0, m.index);
      }
      if (inner.trim() === '') throw new PyError(line, 'This f-string has empty { }. Put a name inside, like {score}.');
      if (lit) out.push(lit);
      lit = '';
      out.push({ expr: parseExpression(inner.trim(), line), spec, conv });
      i = j + 1;
      continue;
    }
    lit += c;
    i++;
  }
  if (lit || out.length === 0) out.push(lit);
  return out;
}
