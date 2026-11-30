/**
 * Collects every sentence the app can read aloud and writes the recording script: scripts/voice/lines.json.
 * Run: npx tsx scripts/voice/collect-lines.ts   (then scripts/voice/render.py makes the audio files)
 *
 * Sources:
 *  1. All content (weeks, lessons, stories, placement, checkpoints), skipping ids, enums and code.
 *  2. String literals, template-literal text and JSX text in the UI code (screens, lessons, ui, App).
 *  3. A few sentences that are built at run time from known lists (avatar greetings, "Repeat 3 times", …).
 *
 * Every string is split into sentences with the same function the app uses (ui/voiceLines.ts), so a sentence that
 * appears anywhere gets one recording. Sentences with run-time parts we cannot know (numbers, a child's answer) are
 * not recorded; the app reads those texts with the device voice instead.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { content } from '../../src/content/index';
import * as placement from '../../src/content/placement';
import * as stories from '../../src/content/stories';
import { ANIMALS, COLORS, COLOR_STYLE, animalName } from '../../src/ui/Avatar';
import { KIND_META } from '../../src/ui/lessonKinds';
import { runtimeLines } from './runtime-lines';
import { VOICE_SAMPLE, speechSentences, voiceKey } from '../../src/ui/voiceLines';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, '..', '..');
const { parse } = createRequire(join(APP, 'package.json'))('@babel/parser') as typeof import('@babel/parser');

const found = new Map<string, { text: string; from: Set<string> }>();
function add(text: string, from: string) {
  for (const s of speechSentences(text)) {
    if (s.includes('{') || s.length > 400) continue; // template holes, code
    const key = voiceKey(s);
    const prev = found.get(key);
    if (prev && prev.text !== s) throw new Error(`Key clash: "${prev.text}" and "${s}" both hash to ${key}`);
    (prev ?? found.set(key, { text: s, from: new Set() }).get(key)!).from.add(from);
  }
}

// ── 1. Content ──
const NOT_COPY = new Set(['id', 'type', 'mode', 'picture', 'basket', 'classId', 'trick', 'unit', 'slots', 'days', 'call', 'expectOutput', 'value', 'starter', 'code', 'lessonId', 'weekId', 'kind', 'glyph', 'color', 'tone']);
const seen = new WeakSet<object>();
function walk(v: unknown, from: string, key?: string) {
  if (key && NOT_COPY.has(key)) return;
  if (typeof v === 'string') {
    if (/[A-Za-z]/.test(v)) add(v, from);
    return;
  }
  if (!v || typeof v !== 'object' || seen.has(v)) return;
  seen.add(v);
  if (Array.isArray(v)) v.forEach((x) => walk(x, from));
  else for (const [k, x] of Object.entries(v)) walk(x, from, k);
}
for (const w of content.allWeeks) walk(w, `content:${w.id}`);
walk(content.divisions, 'content:divisions');
walk(content.checkpoints, 'content:checkpoints');
walk(placement, 'content:placement');
walk(stories, 'content:stories');

// ── 2. UI code ──
// Code that is never read aloud: content and engines (handled above / no copy), the Python interpreter's messages,
// the grown-ups' screens and the certificate. The Parent area only speaks the voice sample, added below.
const NOT_SPOKEN_DIRS = ['content', 'engines', 'pylite'];
const NOT_SPOKEN_FILES = ['ParentArea.tsx', 'Certificate.tsx', 'voiceLines.ts'];
add(VOICE_SAMPLE, 'src/ui/voiceLines.ts');
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return NOT_SPOKEN_DIRS.includes(f) ? [] : files(p);
    return /\.tsx?$/.test(f) && !/\.test\./.test(f) && !NOT_SPOKEN_FILES.includes(f) ? [p] : [];
  });
}
const SKIP_ATTR = /^(className|data-|style|d$|viewBox|fill|stroke|transform|points|id$|key$|type$|role$|href|src$|width|height|x$|y$|cx|cy|r$|rx|ry|font|text[A-Z]|strokeLine|strokeDash|preserveAspectRatio|xmlns|inputMode|autoComplete|mode$|tone$|variant$|size$|kind$|division$|mood$|look$|testId$|lang$)/;
const SKIP_CALL = /^(querySelector|querySelectorAll|getElementById|toggle|add|remove|contains|addEventListener|removeEventListener|matchMedia|setAttribute|getAttribute|getItem|setItem|removeItem|Error|test|match|replace|split|startsWith|endsWith|includes|padStart|join|get|set|has|delete|createElement|dispatchEvent|play|log|warn|error)$/;
/** Prose (two words) or one capitalised word, which buttons and labels read aloud ("Apple", "Removed"). */
const speakable = (t: string) => /[A-Za-z]{2,}/.test(t) && (/[a-z]\s+[A-Za-z]/.test(t) || /^[A-Z][a-z']+[.!?]?$/.test(t.trim()));

for (const file of files(join(APP, 'src'))) {
  const rel = relative(APP, file);
  const ast = parse(readFileSync(file, 'utf8'), { sourceType: 'module', plugins: ['typescript', 'jsx'] });
  const push = (t: string) => {
    if (speakable(t)) add(t, rel);
  };
  const visit = (n: any) => {
    if (!n || typeof n.type !== 'string') return;
    if (/^(Import|Export(All|Named)?Declaration$|TS)/.test(n.type) && n.type !== 'ExportNamedDeclaration' && n.type !== 'TSAsExpression' && n.type !== 'TSSatisfiesExpression') return;
    if (n.type === 'JSXAttribute' && SKIP_ATTR.test(typeof n.name?.name === 'string' ? n.name.name : '')) return;
    if ((n.type === 'CallExpression' || n.type === 'NewExpression') && SKIP_CALL.test(n.callee?.property?.name ?? n.callee?.name ?? '')) return;
    if (n.type === 'JSXText') push(n.value.replace(/\s+/g, ' ').trim());
    else if (n.type === 'StringLiteral') push(n.value);
    else if (n.type === 'TemplateLiteral') for (const q of n.quasis) push(q.value.cooked ?? '');
    for (const k of Object.keys(n)) {
      if (k === 'loc' || k.endsWith('Comments')) continue;
      const c = n[k];
      if (Array.isArray(c)) c.forEach(visit);
      else if (c && typeof c === 'object') visit(c);
    }
  };
  visit(ast.program);
}

// ── 3. Sentences built at run time from known lists ──
for (const c of COLORS) for (const a of ANIMALS) add(`Hi, ${COLOR_STYLE[c].name} ${animalName(a)}!`, 'runtime:hello');
for (let n = 2; n <= 10; n++) add(`Repeat ${n} times.`, 'runtime:repeat'), add(`Repeat ${n} times`, 'runtime:repeat');
for (const say of ['Step forward', 'Turn left', 'Turn right', 'Repeat', 'If there is a wall'])
  add(`Changed to ${say}`, 'runtime:block'), add(`${say}.`, 'runtime:block');
for (const w of ['Sunny', 'Rainy', 'Cloudy']) add(`${w}.`, 'runtime:spinner');
for (const k of Object.values(KIND_META)) add(`Next: ${k.name}.`, 'runtime:weekStop');
add('Next: any one you like.', 'runtime:weekStop');
for (const dv of content.divisions)
  for (const tail of ['demo mode, tap to open this part of the path.', 'further along the path.', 'where you have been.', 'earlier on the path.'])
    add(`${dv.title}, ages ${dv.ages}: ${tail}`, 'runtime:pathMap');
for (const wk of content.allWeeks) {
  if (wk.word) add(`${wk.word.text}.`, 'runtime:wordBook');
  for (const l of wk.lessons) {
    const a = l.activity as { type: string; word?: string; sentenceStart?: string; candidates?: { word: string }[] };
    if (a.type === 'wordCard' && a.word) add(`${a.word}!`, 'runtime:wordCard');
    if (a.type === 'sillinessDial' && a.sentenceStart) for (const c of a.candidates ?? []) add(`${a.sentenceStart} ${c.word}!`, 'runtime:sillinessDial');
  }
}

// lesson templates filled at run time (scripts/voice/runtime-lines.ts)
runtimeLines(add);
for (let n = 1; n <= 10; n++) add(`Repeat ${n} ${n === 1 ? 'time' : 'times'}.`, 'runtime:repeat');

// lines the voice sweep heard with no recording (src/ui/voiceCapture.test.tsx writes captured-lines.json)
try {
  const captured = JSON.parse(readFileSync(join(HERE, 'captured-lines.json'), 'utf8')) as { text: string; from: string[] }[];
  for (const c of captured) add(c.text, `sweep:${c.from[0] ?? ''}`);
} catch {
  /* no sweep run yet */
}

const lines = [...found.entries()]
  .map(([key, v]) => ({ key, text: v.text, from: [...v.from].sort() }))
  .sort((a, b) => a.text.localeCompare(b.text));
writeFileSync(join(HERE, 'lines.json'), JSON.stringify(lines, null, 1) + '\n');
const words = lines.reduce((n, l) => n + l.text.split(/\s+/).length, 0);
console.log(`${lines.length} sentences, ${words} words → scripts/voice/lines.json`);
