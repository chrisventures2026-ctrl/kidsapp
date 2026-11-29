/**
 * Pip's Python: tokenizer. Turns source text into tokens with INDENT/DEDENT, like CPython's tokenizer,
 * but every problem is reported as a calm, child-friendly PyError with a 1-based line number.
 */

export class PyError extends Error {
  constructor(
    readonly line: number,
    message: string,
  ) {
    super(message);
  }
}

export type TokKind = 'NAME' | 'NUMBER' | 'STRING' | 'FSTRING' | 'OP' | 'NEWLINE' | 'INDENT' | 'DEDENT' | 'EOF';

export interface Token {
  kind: TokKind;
  value: string;
  line: number;
}

const OPS3 = ['**=', '//=', '!=='];
const OPS2 = ['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '->'];
const OPS1 = '+-*/%<>=()[]{},:.;';
const OPEN: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const CLOSE: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

const isDigit = (c: string | undefined) => c !== undefined && c >= '0' && c <= '9';
const isNameStart = (c: string | undefined) => c !== undefined && /[A-Za-z_]/.test(c);
const isNameChar = (c: string | undefined) => c !== undefined && /[A-Za-z0-9_]/.test(c);

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"', r: '\r', '0': '\0' };

/**
 * @param firstLine line number of the first source line (f-string parts are tokenized with their own line).
 * @param expressionOnly no INDENT/NEWLINE handling (used for f-string parts and check calls).
 */
export function tokenize(source: string, firstLine = 1, expressionOnly = false): Token[] {
  const src = source.replace(/\r\n?/g, '\n');
  const toks: Token[] = [];
  const indents = [0];
  const brackets: { ch: string; line: number }[] = [];
  let i = 0;
  let line = firstLine;
  let atStart = !expressionOnly;
  const n = src.length;
  const push = (kind: TokKind, value: string, ln = line) => toks.push({ kind, value, line: ln });

  while (i < n) {
    if (atStart && brackets.length === 0) {
      let col = 0;
      while (i < n && (src[i] === ' ' || src[i] === '\t')) {
        col += src[i] === '\t' ? 4 - (col % 4) : 1;
        i++;
      }
      if (i >= n) break;
      if (src[i] === '\n' || src[i] === '#') {
        while (i < n && src[i] !== '\n') i++;
        i++;
        line++;
        continue;
      }
      atStart = false;
      const top = indents[indents.length - 1]!;
      if (col > top) {
        indents.push(col);
        push('INDENT', '');
      } else if (col < top) {
        while (col < indents[indents.length - 1]!) {
          indents.pop();
          push('DEDENT', '');
        }
        if (col !== indents[indents.length - 1]) {
          throw new PyError(line, "The spaces at the start of this line don't line up with the lines above. Use the same indent (usually 4 spaces) as the block it belongs to.");
        }
      }
    }
    const c = src[i]!;
    if (c === ' ' || c === '\t') {
      i++;
      continue;
    }
    if (c === '#') {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    if (c === '\\' && src[i + 1] === '\n') {
      i += 2;
      line++;
      continue;
    }
    if (c === '\n') {
      if (brackets.length === 0 && !expressionOnly) {
        const last = toks[toks.length - 1];
        if (last && last.kind !== 'NEWLINE' && last.kind !== 'INDENT' && last.kind !== 'DEDENT') push('NEWLINE', '');
        atStart = true;
      }
      line++;
      i++;
      continue;
    }
    if (c === '“' || c === '”' || c === '‘' || c === '’') {
      throw new PyError(line, 'This line has curly quotes (“ ” or ‘ ’). Python needs straight quotes: " or \'.');
    }
    if (isDigit(c) || (c === '.' && isDigit(src[i + 1]))) {
      const start = i;
      while (isDigit(src[i]) || src[i] === '_') i++;
      if (src[i] === '.' && !isNameStart(src[i + 1])) {
        i++;
        while (isDigit(src[i]) || src[i] === '_') i++;
      }
      if ((src[i] === 'e' || src[i] === 'E') && (isDigit(src[i + 1]) || ((src[i + 1] === '+' || src[i + 1] === '-') && isDigit(src[i + 2])))) {
        i += 2;
        while (isDigit(src[i])) i++;
      }
      if (isNameStart(src[i])) {
        throw new PyError(line, `A name can't start with a number ("${src.slice(start, i + 1)}…"). Start it with a letter instead.`);
      }
      push('NUMBER', src.slice(start, i).replace(/_/g, ''));
      continue;
    }
    if (isNameStart(c)) {
      const start = i;
      while (isNameChar(src[i])) i++;
      const word = src.slice(start, i);
      const q = src[i];
      if ((q === '"' || q === "'") && /^(f|F|r|R|rf|fr|RF|FR|Rf|fR|rF|Fr|b|B)$/.test(word)) {
        const lower = word.toLowerCase();
        if (lower === 'b') throw new PyError(line, 'Byte strings (b"...") are not in Pip\'s Python yet. Use a normal string.');
        const startLine = line;
        const res = readString(src, i, line, lower.includes('r'));
        i = res.end;
        line = res.line;
        push(lower.includes('f') ? 'FSTRING' : 'STRING', res.value, startLine);
        continue;
      }
      push('NAME', word);
      continue;
    }
    if (c === '"' || c === "'") {
      const startLine = line;
      const res = readString(src, i, line, false);
      i = res.end;
      line = res.line;
      push('STRING', res.value, startLine);
      continue;
    }
    const three = src.slice(i, i + 3);
    const two = src.slice(i, i + 2);
    if (OPS3.includes(three)) {
      if (three === '!==') throw new PyError(line, 'Python uses != for "not equal" (not !==).');
      push('OP', three);
      i += 3;
      continue;
    }
    if (OPS2.includes(two)) {
      push('OP', two);
      i += 2;
      continue;
    }
    if (two === '&&' || two === '||') {
      throw new PyError(line, `Python uses the word ${two === '&&' ? "'and'" : "'or'"} instead of ${two}.`);
    }
    if (OPS1.includes(c)) {
      if (OPEN[c]) brackets.push({ ch: c, line });
      if (CLOSE[c]) {
        const open = brackets.pop();
        if (!open) throw new PyError(line, `This '${c}' doesn't have a matching '${CLOSE[c]}' before it.`);
        if (open.ch !== CLOSE[c]) {
          throw new PyError(line, `This '${c}' doesn't match the '${open.ch}' opened${open.line === line ? '' : ` on line ${open.line}`}. Python expected '${OPEN[open.ch]}'.`);
        }
      }
      push('OP', c);
      i++;
      continue;
    }
    if (c === '!') throw new PyError(line, "Python uses the word 'not' instead of '!'. For \"not equal\", use !=.");
    if (c === '&' || c === '|' || c === '^' || c === '~' || c === '@') {
      throw new PyError(line, `The '${c}' symbol is not in Pip's Python yet.`);
    }
    throw new PyError(line, `Python doesn't know the symbol '${c}'.`);
  }
  if (brackets.length > 0) {
    const open = brackets[brackets.length - 1]!;
    throw new PyError(open.line, `A '${open.ch}' was opened here but never closed. Add a '${OPEN[open.ch]}'.`);
  }
  if (!expressionOnly) {
    const last = toks[toks.length - 1];
    if (last && last.kind !== 'NEWLINE' && last.kind !== 'DEDENT') push('NEWLINE', '');
    while (indents.length > 1) {
      indents.pop();
      push('DEDENT', '');
    }
  }
  push('EOF', '');
  return toks;
}

function readString(src: string, i: number, line: number, raw: boolean): { value: string; end: number; line: number } {
  const q = src[i]!;
  const triple = src[i + 1] === q && src[i + 2] === q;
  const startLine = line;
  i += triple ? 3 : 1;
  let out = '';
  for (;;) {
    if (i >= src.length) {
      throw new PyError(startLine, `This string is missing its closing quote (${triple ? q.repeat(3) : q}).`);
    }
    const c = src[i]!;
    if (triple && c === q && src[i + 1] === q && src[i + 2] === q) return { value: out, end: i + 3, line };
    if (!triple && c === q) return { value: out, end: i + 1, line };
    if (c === '\n') {
      if (!triple) throw new PyError(startLine, `This string is missing its closing quote (${q}).`);
      line++;
      out += c;
      i++;
      continue;
    }
    if (c === '\\' && !raw) {
      const nx = src[i + 1];
      if (nx === '\n') {
        i += 2;
        line++;
        continue;
      }
      if (nx !== undefined && ESCAPES[nx] !== undefined) {
        out += ESCAPES[nx];
        i += 2;
        continue;
      }
      out += c;
      i++;
      continue;
    }
    out += c;
    i++;
  }
}
