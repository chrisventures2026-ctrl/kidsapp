/**
 * Content validation shared by src/content/index.ts (dev, on import) and
 * scripts/validate-content.ts (CI / authoring). Returns a list of problems; empty = valid.
 */
import { LESSON_ORDER, type Activity, type ContentApi, type DivisionId, type SectionId } from '../contracts.js';
import { run, validateProgram, type Arrow, type Level, type Program } from '../engines/robotEngine.js';
import { mode, weatherCounts } from '../engines/stats.js';
import { SILLINESS_STOPS, softmax } from '../engines/temperature.js';
import { PromptActionEnum, PromptMoodEnum, PromptPlaceEnum, PromptWhoEnum } from '../engines/schemas.js';
import {
  CheckpointQuestionSchema,
  DivisionSchema,
  PlacementItemSchema,
  StoriesSchema,
  StoryCardsSchema,
} from './schema.js';
import { PLACEMENT_PREFIX } from './placement.js';
import { findStoryKey } from './stories.js';

const EXPECTED_WEEKS: Record<string, number> = { sprouts: 24, builders: 36, labs: 36 };
const EXPECTED_SECTIONS = ['S1', 'S2', 'B1', 'B2', 'B3', 'L1', 'L2', 'L3'];

const words = (s: string) => s.trim().split(/\s+/).length;

/**
 * Division-aware copy limits (Sprint 6). Labels = Choice labels, promptLab slot labels, writeUp field labels.
 * Lesson titles stay ≤ 5 words in Sprouts and Builders, ≤ 8 in Labs.
 */
/** "Why it matters for AI" line per week: short enough to be read aloud on the week screen. */
export const AI_LINK_LIMITS: Record<DivisionId, { sentences: number; words: number }> = {
  sprouts: { sentences: 2, words: 20 },
  builders: { sentences: 2, words: 30 },
  labs: { sentences: 3, words: 45 },
};

/** Week learning objective ("You will …"): one sentence, at most this many words. */
export const GOAL_LIMITS: Record<DivisionId, number> = { sprouts: 16, builders: 20, labs: 24 };

export const COPY_LIMITS: Record<DivisionId, { labelWords: number; introSentences: number; titleWords: number }> = {
  sprouts: { labelWords: 5, introSentences: 2, titleWords: 5 },
  builders: { labelWords: 5, introSentences: 3, titleWords: 5 },
  labs: { labelWords: 12, introSentences: 4, titleWords: 8 },
};

/** Optional Python runner for codeLab checks (src/lessons/pylite). Returns, per check, whether it passes; null = could not run. */
export type CodeCheckRunner = (
  code: string,
  checks: Extract<Activity, { type: 'codeLab' }>['checks'],
  robot?: Level,
) => boolean[] | null;

export interface ValidateOptions {
  /** When absent, codeLab checks that need Python are skipped (the script prints a warning). */
  runCode?: CodeCheckRunner;
}

/** Grid path from start to goal through open cells (4-neighbour BFS), ignoring which way Pip faces. */
export function mazeSolvable(level: Level): boolean {
  const walls = new Set(level.walls.map((w) => `${w.x},${w.y}`));
  const seen = new Set([`${level.start.x},${level.start.y}`]);
  const queue = [{ x: level.start.x, y: level.start.y }];
  while (queue.length) {
    const c = queue.shift()!;
    if (c.x === level.goal.x && c.y === level.goal.y) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const n = { x: c.x + dx, y: c.y + dy };
      const k = `${n.x},${n.y}`;
      if (n.x < 0 || n.y < 0 || n.x >= level.width || n.y >= level.height || walls.has(k) || seen.has(k)) continue;
      seen.add(k);
      queue.push(n);
    }
  }
  return false;
}
const sentences = (s: string) => (s.match(/[.!?…](\s|$)/g) ?? []).length || 1;
const sameCell = (a: { x: number; y: number }, b: { x: number; y: number }) => a.x === b.x && a.y === b.y;

/**
 * Sprouts arrow strips (mirrors src/lessons/robot.ts): each item is one arrow, optionally wrapped in
 * Repeat ×2/×3 (S2). The engine only allows MOVE for ages 3–6, so Repeat items are expanded to
 * plain MOVEs before running — exactly what the lesson components do.
 */
export interface StripItem {
  dir: Arrow;
  times: 1 | 2 | 3;
}

/** Program → strip, or a reason it cannot be shown as a Sprouts strip. */
export function toStrip(program: Program): StripItem[] | string {
  const out: StripItem[] = [];
  for (const [i, b] of program.entries()) {
    if (b.type === 'MOVE') out.push({ dir: b.dir, times: 1 });
    else if (b.type === 'LOOP' && b.body.length === 1 && b.body[0]!.type === 'MOVE' && (b.times === 2 || b.times === 3))
      out.push({ dir: b.body[0]!.dir, times: b.times });
    else return `block ${i} (${b.type}) is not an arrow or a Repeat ×2/×3 of one arrow`;
  }
  return out;
}

export const runStrip = (level: Level, items: readonly StripItem[]) =>
  run(
    level,
    items.flatMap((it) => Array.from({ length: it.times }, () => ({ type: 'MOVE', dir: it.dir }) as const)),
    '5-6',
  );

/** Shortest strip (≤ maxBlocks items; Repeat ×2/×3 allowed when `repeat`) that solves the level, or null. Brute force: tiny grids. */
export function solveStrip(level: Level, palette: readonly Arrow[], maxBlocks: number, repeat = false): StripItem[] | null {
  const timesOptions: StripItem['times'][] = repeat ? [1, 2, 3] : [1];
  let frontier: StripItem[][] = [[]];
  for (let len = 1; len <= maxBlocks; len++) {
    const next: StripItem[][] = [];
    for (const p of frontier) {
      for (const dir of palette) {
        for (const times of timesOptions) {
          const q = [...p, { dir, times }];
          const r = runStrip(level, q);
          if (r.success) return q;
          if (!r.failure || r.failure.reason === 'MISSED_GOAL') next.push(q);
        }
      }
    }
    frontier = next;
  }
  return null;
}

/** Shortest plain arrow program (≤ maxBlocks) that solves the level, or null. */
export function solveArrows(level: Level, palette: readonly Arrow[], maxBlocks: number): Program | null {
  const s = solveStrip(level, palette, maxBlocks, false);
  return s && s.map((it) => ({ type: 'MOVE', dir: it.dir }));
}

/** Most strip items a Sprouts robot activity may show, by section. */
const SPROUTS_MAX_ITEMS: Partial<Record<SectionId, number>> = { S1: 4, S2: 5 };

function levelProblems(level: Level, where: string): string[] {
  const out: string[] = [];
  const inside = (c: { x: number; y: number }) => c.x < level.width && c.y < level.height;
  if (!inside(level.start)) out.push(`${where}: start is outside the grid`);
  if (!inside(level.goal)) out.push(`${where}: goal is outside the grid`);
  for (const w of level.walls) {
    if (!inside(w)) out.push(`${where}: wall ${w.x},${w.y} is outside the grid`);
    if (sameCell(w, level.start) || sameCell(w, level.goal)) out.push(`${where}: wall on start or goal`);
  }
  if (sameCell(level.start, level.goal)) out.push(`${where}: start equals goal`);
  return out;
}

/**
 * Checks one activity's internal consistency, including that robot levels really work.
 * `section` (Sprouts) sets the strip-length limit and whether Repeat items are allowed.
 */
export function activityProblems(
  a: Activity,
  where: string,
  division: DivisionId,
  section?: SectionId,
  opts: ValidateOptions = {},
): string[] {
  const out: string[] = [];
  const sprouts = division === 'sprouts';
  const maxLabel = COPY_LIMITS[division].labelWords;
  const label = (l: string, w: string) => {
    if (words(l) > maxLabel) out.push(`${w}: label "${l}" has more than ${maxLabel} words (${division})`);
  };
  /** Optional tapChoice-style question inside a lab activity: correct ⊂ choices, not every choice correct. */
  const choiceQuestion = (choices: { id: string; label: string }[] | undefined, correct: string[] | undefined, required: boolean, what: string) => {
    if (!choices && !correct) {
      if (required) out.push(`${where}: ${what} needs choices and correct`);
      return;
    }
    if (!choices || choices.length < 2) out.push(`${where}: ${what} needs at least 2 choices`);
    if (!correct || correct.length === 0) out.push(`${where}: ${what} needs at least 1 correct id`);
    if (!choices || !correct) return;
    const ids = new Set(choices.map((c) => c.id));
    if (ids.size !== choices.length) out.push(`${where}: duplicate choice ids`);
    for (const k of correct) if (!ids.has(k)) out.push(`${where}: correct id ${k} is not a choice`);
    if (correct.length >= choices.length) out.push(`${where}: every choice is correct`);
    choices.forEach((c) => label(c.label, where));
  };
  const uniqueIds = (xs: { id: string }[], what: string) => {
    if (new Set(xs.map((x) => x.id)).size !== xs.length) out.push(`${where}: duplicate ${what} ids`);
  };
  const maxItems = (section && SPROUTS_MAX_ITEMS[section]) ?? 5;
  const repeatOk = section !== 'S1';
  /** Sprouts strip for a robot program, pushing problems; null when it cannot be a strip. */
  const sproutsStrip = (program: Program): StripItem[] | null => {
    const st = toStrip(program);
    if (typeof st === 'string') {
      out.push(`${where}: Sprouts ${st}`);
      return null;
    }
    if (!repeatOk && st.some((it) => it.times > 1)) out.push(`${where}: Repeat blocks are for Sprouts S2, not ${section}`);
    if (st.length > maxItems) out.push(`${where}: ${st.length} strip items, more than ${maxItems} for Sprouts ${section ?? ''}`.trimEnd());
    return st;
  };
  switch (a.type) {
    case 'robotWatch': {
      out.push(...levelProblems(a.level, where));
      let r: ReturnType<typeof run>;
      if (sprouts) {
        const st = sproutsStrip(a.program);
        if (!st) break;
        r = runStrip(a.level, st);
      } else r = run(a.level, a.program);
      if (r.failure && r.failure.reason !== 'MISSED_GOAL') out.push(`${where}: watch program fails (${r.failure.reason})`);
      if (!a.choices.some((c) => sameCell(c, r.final))) out.push(`${where}: Pip stops at ${r.final.x},${r.final.y}, which is not among the choices`);
      const keys = new Set(a.choices.map((c) => `${c.x},${c.y}`));
      if (keys.size !== a.choices.length) out.push(`${where}: duplicate choices`);
      for (const c of a.choices) if (c.x >= a.level.width || c.y >= a.level.height) out.push(`${where}: choice ${c.x},${c.y} off grid`);
      break;
    }
    case 'robotBuild': {
      out.push(...levelProblems(a.level, where));
      const repeat = !!a.allowRepeat;
      if (sprouts && repeat && !repeatOk) out.push(`${where}: allowRepeat is for Sprouts S2, not ${section}`);
      if (sprouts && a.maxBlocks > maxItems) out.push(`${where}: maxBlocks ${a.maxBlocks} is more than ${maxItems} for Sprouts ${section ?? ''}`.trimEnd());
      if (!solveStrip(a.level, a.palette, a.maxBlocks, repeat))
        out.push(`${where}: level is not solvable with ${a.maxBlocks} blocks from [${a.palette}]${repeat ? ' (with Repeat)' : ''}`);
      else if (repeat && solveStrip(a.level, a.palette, a.maxBlocks, false))
        out.push(`${where}: allowRepeat is set but the level is solvable without Repeat in ${a.maxBlocks} blocks`);
      break;
    }
    case 'robotFix': {
      out.push(...levelProblems(a.level, where));
      if (a.bugIndex >= a.program.length) {
        out.push(`${where}: bugIndex out of range`);
        break;
      }
      if (sprouts) {
        // The fix UI swaps the arrow of one strip item and keeps its Repeat count.
        const st = sproutsStrip(a.program);
        if (!st) break;
        if (runStrip(a.level, st).success) out.push(`${where}: the buggy program already succeeds`);
        const bug = st[a.bugIndex]!;
        const fixes = a.palette.filter(
          (dir) => dir !== bug.dir && runStrip(a.level, st.map((it, i) => (i === a.bugIndex ? { ...it, dir } : it))).success,
        );
        if (fixes.length === 0) out.push(`${where}: no palette arrow at bugIndex ${a.bugIndex} fixes the program`);
        break;
      }
      if (run(a.level, a.program).success) out.push(`${where}: the buggy program already succeeds`);
      const bug = a.program[a.bugIndex]!;
      const fixes = a.palette.filter((dir) => {
        if (bug.type === 'MOVE' && bug.dir === dir) return false;
        const p = a.program.map((b, i) => (i === a.bugIndex ? ({ type: 'MOVE', dir } as const) : b));
        return run(a.level, p).success;
      });
      if (fixes.length === 0) out.push(`${where}: no palette arrow at bugIndex ${a.bugIndex} fixes the program`);
      break;
    }
    case 'weatherCount': {
      if (a.days.length < 5) out.push(`${where}: weatherCount needs at least 5 days, found ${a.days.length}`);
      if (a.days.length > 10) out.push(`${where}: weatherCount has ${a.days.length} days (at most 10 for little hands)`);
      const m = mode(weatherCounts(a.days));
      if (m.kind !== 'single') out.push(`${where}: weatherCount needs one most-common weather (found ${m.kind === 'tie' ? `a tie: ${m.values.join(', ')}` : 'none'})`);
      if (new Set(a.days).size < 2) out.push(`${where}: weatherCount uses only one kind of weather`);
      break;
    }
    case 'sillinessDial': {
      const cs = a.candidates;
      if (cs.length < 3) out.push(`${where}: sillinessDial needs at least 3 candidates, found ${cs.length}`);
      if (cs.length > 5) out.push(`${where}: sillinessDial has more than 5 candidates`);
      if (new Set(cs.map((x) => x.word.toLowerCase())).size !== cs.length) out.push(`${where}: duplicate candidate words`);
      cs.forEach((x) => label(x.word, where));
      if (cs.length < 3) break;
      const logits = cs.map((x) => x.logit);
      const top = Math.max(...logits);
      const low = Math.min(...logits);
      if (logits.filter((l) => l === top).length > 1) out.push(`${where}: two candidates share the most usual logit`);
      // Low stop: the usual word clearly wins. High stop: a surprising word has a real chance.
      const pLow = softmax(logits, SILLINESS_STOPS[0]);
      const pHigh = softmax(logits, SILLINESS_STOPS[SILLINESS_STOPS.length - 1]!);
      const iTop = logits.indexOf(top);
      const iLow = logits.indexOf(low);
      if (pLow[iTop]! < 0.8) out.push(`${where}: at the lowest dial stop the usual word has only ${Math.round(pLow[iTop]! * 100)}% (want ≥ 80%)`);
      if (pHigh[iLow]! < 0.05) out.push(`${where}: at the highest dial stop the silliest word has only ${Math.round(pHigh[iLow]! * 100)}% (want ≥ 5%)`);
      if (pHigh[iTop]! > 0.7) out.push(`${where}: at the highest dial stop the usual word still has ${Math.round(pHigh[iTop]! * 100)}% (want ≤ 70%)`);
      break;
    }
    case 'sort': {
      const baskets = new Set(a.baskets.map((b) => b.id));
      for (const it of a.items) {
        if (!baskets.has(it.basket)) out.push(`${where}: item ${it.id} uses unknown basket ${it.basket}`);
        label(it.label, where);
      }
      for (const b of a.baskets) {
        label(b.label, where);
        if (!a.items.some((it) => it.basket === b.id)) out.push(`${where}: basket ${b.id} is empty`);
      }
      if (new Set(a.items.map((i) => i.id)).size !== a.items.length) out.push(`${where}: duplicate item ids`);
      break;
    }
    case 'tapChoice': {
      const ids = new Set(a.choices.map((c) => c.id));
      if (ids.size !== a.choices.length) out.push(`${where}: duplicate choice ids`);
      for (const k of a.correct) if (!ids.has(k)) out.push(`${where}: correct id ${k} is not a choice`);
      if (a.correct.length >= a.choices.length) out.push(`${where}: every choice is correct`);
      a.choices.forEach((c) => label(c.label, where));
      break;
    }
    case 'sequence': {
      const ids = a.cards.map((c) => c.id).sort().join();
      if (ids !== [...a.correctOrder].sort().join()) out.push(`${where}: correctOrder must use each card once`);
      if (a.cards.every((c, i) => c.id === a.correctOrder[i])) out.push(`${where}: cards are already in the correct order`);
      a.cards.forEach((c) => label(c.label, where));
      break;
    }
    case 'storyCards':
      if (new Set(a.slots).size !== a.slots.length) out.push(`${where}: duplicate slots`);
      break;
    // ── Builders & Labs (Sprint 6) ──
    case 'blockCode': {
      out.push(...levelProblems(a.level, where));
      const solvable = mazeSolvable(a.level);
      if (a.program) {
        const bad = validateProgram(a.program, '7-8');
        if (bad) out.push(`${where}: program block at ${bad.join('.')} is not a 7–8 block (or LOOP times not 1–5)`);
      }
      if (a.mode === 'build') {
        if (!solvable) out.push(`${where}: build level has no path from start to goal`);
        if (a.maxBlocks < 3) out.push(`${where}: build maxBlocks ${a.maxBlocks} is less than 3`);
        if (!a.palette.includes('STEP_FORWARD')) out.push(`${where}: build palette has no STEP_FORWARD`);
      } else if (a.mode === 'fix') {
        if (!a.program?.length) {
          out.push(`${where}: fix mode needs a program`);
          break;
        }
        if (!a.bugPaths?.length) out.push(`${where}: fix mode needs bugPaths`);
        for (const b of a.bugPaths ?? []) if (b >= a.program.length) out.push(`${where}: bugPath ${b} is out of range`);
        if (run(a.level, a.program, '7-8').success) out.push(`${where}: the buggy program already succeeds`);
        if (!solvable) out.push(`${where}: fix level has no path from start to goal`);
      } else {
        if (!a.program?.length) {
          out.push(`${where}: watch mode needs a program`);
          break;
        }
        const r = run(a.level, a.program, '7-8');
        if (r.failure && r.failure.reason !== 'MISSED_GOAL') out.push(`${where}: watch program fails (${r.failure.reason})`);
        if (!a.choices || a.choices.length < 2) {
          out.push(`${where}: watch mode needs at least 2 choices`);
          break;
        }
        if (!a.choices.some((c) => sameCell(c, r.final))) out.push(`${where}: Pip stops at ${r.final.x},${r.final.y}, which is not among the choices`);
        if (new Set(a.choices.map((c) => `${c.x},${c.y}`)).size !== a.choices.length) out.push(`${where}: duplicate choices`);
        for (const c of a.choices) if (c.x >= a.level.width || c.y >= a.level.height) out.push(`${where}: choice ${c.x},${c.y} off grid`);
      }
      break;
    }
    case 'spinner': {
      const total = a.counts.SUNNY + a.counts.RAINY + a.counts.CLOUDY;
      if (total === 0) out.push(`${where}: spinner has no sections`);
      if (Object.values(a.counts).filter((n) => n > 0).length < 2) out.push(`${where}: spinner needs at least 2 kinds of weather`);
      break;
    }
    case 'trendLine': {
      if (a.points.length < 3) out.push(`${where}: trendLine needs at least 3 points`);
      if (new Set(a.points.map((p) => p.tempF)).size < 2) out.push(`${where}: trendLine points need at least 2 different temperatures`);
      // Sprint 7: values are always °F (unit only changes the display); Celsius numbers here showed as -9 °C lemonade days.
      if ([...a.points.map((p) => p.tempF), a.predictAtF].some((f) => f < 32 || f > 115)) out.push(`${where}: trendLine tempF/predictAtF must be in °F (32–115); unit 'C' only changes the display`);
      break;
    }
    case 'trainModel': {
      uniqueIds(a.classes, 'class');
      uniqueIds([...a.pool, ...a.tests], 'pool/test item');
      const classIds = new Set(a.classes.map((c) => c.id));
      a.classes.forEach((c) => label(c.label, where));
      for (const it of [...a.pool, ...a.tests]) {
        if (!classIds.has(it.classId)) out.push(`${where}: item ${it.id} uses unknown class ${it.classId}`);
        label(it.label, where);
      }
      for (const c of a.classes) {
        const n = a.pool.filter((it) => it.classId === c.id).length;
        if (n < a.minPerClass) out.push(`${where}: class ${c.id} has ${n} pool items, fewer than minPerClass ${a.minPerClass}`);
      }
      const lens = new Set([...a.pool, ...a.tests].map((it) => it.features.length));
      if (lens.size > 1) out.push(`${where}: feature vectors have different lengths (${[...lens].join(', ')})`);
      break;
    }
    case 'chartLab': {
      a.data.forEach((d) => label(d.label, where));
      if (a.mode === 'spotTrick' && !a.trick) out.push(`${where}: spotTrick needs a trick`);
      if (a.trick === 'cutAxis' && a.axisFrom === undefined) out.push(`${where}: cutAxis trick needs axisFrom`);
      choiceQuestion(a.choices, a.correct, a.mode === 'spotTrick', `chartLab ${a.mode}`);
      break;
    }
    case 'promptLab': {
      uniqueIds(a.options, 'option');
      if (a.mode === 'compare') {
        if (a.options.length < 2) out.push(`${where}: compare needs at least 2 options`);
        if (!a.options.some((o) => o.good)) out.push(`${where}: compare needs at least 1 good option`);
      } else {
        const slots = a.slots ?? [];
        if (slots.length === 0) out.push(`${where}: build mode needs slots`);
        slots.forEach((sl) => {
          label(sl.label, where);
          uniqueIds(sl.cards, `slot ${sl.id} card`);
        });
        const answers = a.answers ?? {};
        let keys: string[] = [''];
        for (const sl of slots) keys = keys.flatMap((k) => sl.cards.map((c) => (k ? `${k}|${c.id}` : c.id)));
        if (slots.length && keys.length <= 256) {
          const missing = keys.filter((k) => !(k in answers));
          if (missing.length) out.push(`${where}: build mode has no answer for ${missing.length} card combination(s), e.g. ${missing[0]}`);
        }
        if (!Object.values(answers).some((x) => x.good)) out.push(`${where}: build mode needs at least 1 good answer`);
      }
      break;
    }
    case 'factCheck': {
      if (!a.answer.some((x) => x.madeUp)) out.push(`${where}: factCheck needs at least 1 madeUp sentence`);
      if (!a.answer.some((x) => !x.madeUp)) out.push(`${where}: factCheck needs at least 1 supported sentence`);
      break;
    }
    case 'codeLab': {
      if (a.mode === 'read') {
        if (!a.question) out.push(`${where}: read mode needs a question`);
        choiceQuestion(a.choices, a.correct, true, 'codeLab read');
      } else if (a.mode === 'edit' || a.mode === 'debug') {
        // With `robot`, success = Pip reaches the star, so checks may be empty; the maze must have a path.
        if (a.checks.length === 0 && !a.robot) out.push(`${where}: ${a.mode} mode needs at least 1 check (or a robot level)`);
        if (a.robot && !mazeSolvable(a.robot)) out.push(`${where}: robot level has no path from start to goal`);
        for (const [i, ch] of a.checks.entries())
          if (ch.expectOutput === undefined && !ch.expectVar && !(a.robot && ch.call === 'reach_goal')) out.push(`${where}: check ${i} expects nothing (needs expectOutput or expectVar)`);
        // checks: [{ call: 'reach_goal' }] with `robot` = the robot-runner convention (pylite); the runner judges it.
        if (opts.runCode && (a.checks.length || a.robot)) {
          const r = opts.runCode(a.starter, a.checks.length ? a.checks : [{ call: 'reach_goal' }], a.robot);
          if (r && r.every(Boolean)) out.push(`${where}: ${a.mode} starter already passes every check`);
        }
      } else choiceQuestion(a.choices, a.correct, false, 'codeLab step');
      if (a.robot) out.push(...levelProblems(a.robot, where));
      break;
    }
    case 'tokenLab':
      choiceQuestion(a.choices, a.correct, false, 'tokenLab');
      if (a.choices && !a.question) out.push(`${where}: tokenLab choices need a question`);
      break;
    case 'rubric':
      uniqueIds(a.answers, 'answer');
      break;
    case 'writeUp':
      uniqueIds(a.fields, 'field');
      a.fields.forEach((f) => label(f.label, where));
      break;
    default:
      break;
  }
  return out;
}

/** Banned in every division (DESIGN §4.3, CURRICULUM §3: no "genius", language is not magical, calm words). */
const BANNED = [/\bgenius\b/i, /\bpip thinks\b/i, /\bmagic(al)?\b/i, /\bwrong!/i];
/** Also banned for Sprouts and Builders. Labs teach error messages and failing tests, so these are allowed there. */
const BANNED_YOUNG = [/\bfail(ed)?\b/i, /\berror\b/i, /\bperfect\b/i];

function copyProblems(s: string, where: string, division: DivisionId = 'sprouts'): string[] {
  const res = division === 'labs' ? BANNED : [...BANNED, ...BANNED_YOUNG];
  return res.filter((re) => re.test(s)).map((re) => `${where}: copy "${s}" matches banned ${re}`);
}

/** Keys whose string values are ids, enums or code, not copy. */
const NOT_COPY = new Set(['id', 'type', 'mode', 'picture', 'basket', 'classId', 'trick', 'unit', 'dialLabels', 'slots', 'days', 'call', 'expectOutput', 'value', 'name', 'starter']);

/** Every copy string inside a value (deep), skipping id/enum/code keys. Code (`starter`) is checked for the always-banned words only. */
function allCopy(v: unknown, key?: string, acc: string[] = []): string[] {
  if (key && NOT_COPY.has(key)) return acc;
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => allCopy(x, undefined, acc));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) allCopy(x, k, acc);
  return acc;
}

function itemCopyProblems(v: unknown, where: string, division: DivisionId): string[] {
  const out = allCopy(v).flatMap((s) => copyProblems(s, where, division));
  const starter = (v as { starter?: unknown }).starter;
  if (typeof starter === 'string') out.push(...copyProblems(starter, where, 'labs'));
  return out;
}

const divisionOfWeek = (weekId: string): DivisionId =>
  weekId.startsWith('builders') ? 'builders' : weekId.startsWith('labs') ? 'labs' : 'sprouts';
const divisionOfSection = (s: SectionId): DivisionId => (s.startsWith('B') ? 'builders' : s.startsWith('L') ? 'labs' : 'sprouts');

export function validateContent(content: ContentApi, opts: ValidateOptions = {}): string[] {
  const out: string[] = [];

  // ── zod ──
  for (const d of content.divisions) {
    const r = DivisionSchema.safeParse(d);
    if (!r.success) out.push(...r.error.issues.map((i) => `division ${d.id} ${i.path.join('.')}: ${i.message}`));
  }
  for (const p of content.placementItems) {
    const r = PlacementItemSchema.safeParse(p);
    if (!r.success) out.push(...r.error.issues.map((i) => `placement ${p.id} ${i.path.join('.')}: ${i.message}`));
  }
  for (const q of content.checkpoints) {
    const r = CheckpointQuestionSchema.safeParse(q);
    if (!r.success) out.push(...r.error.issues.map((i) => `checkpoint ${q.id} ${i.path.join('.')}: ${i.message}`));
  }
  for (const [name, schema, value] of [
    ['stories', StoriesSchema, content.stories],
    ['storyCards', StoryCardsSchema, content.storyCards],
  ] as const) {
    const r = schema.safeParse(value);
    if (!r.success) out.push(...r.error.issues.map((i) => `${name} ${i.path.join('.')}: ${i.message}`));
  }

  // ── path shape ──
  if (content.allWeeks.length !== 96) out.push(`expected 96 weeks, found ${content.allWeeks.length}`);
  const sectionIds = content.divisions.flatMap((d) => d.sections.map((s) => s.id));
  if (sectionIds.join() !== EXPECTED_SECTIONS.join()) out.push(`sections out of order: ${sectionIds.join()}`);
  for (const d of content.divisions) {
    const weeks = d.sections.flatMap((s) => s.weeks);
    if (weeks.length !== EXPECTED_WEEKS[d.id]) out.push(`${d.id}: expected ${EXPECTED_WEEKS[d.id]} weeks, found ${weeks.length}`);
    weeks.forEach((w, i) => {
      if (w.number !== i + 1) out.push(`${w.id}: number ${w.number}, expected ${i + 1}`);
      if (w.division !== d.id) out.push(`${w.id}: wrong division`);
    });
    for (const s of d.sections) {
      if (s.weeks.length !== 12) out.push(`${s.id}: expected 12 weeks`);
      for (const w of s.weeks) if (w.section !== s.id) out.push(`${w.id}: section ${w.section} but listed in ${s.id}`);
    }
  }

  // ── unique ids ──
  const seen = new Map<string, string>();
  const unique = (id: string, what: string) => {
    if (seen.has(id)) out.push(`duplicate id ${id} (${what} and ${seen.get(id)})`);
    else seen.set(id, what);
  };
  for (const w of content.allWeeks) {
    unique(w.id, 'week');
    for (const l of w.lessons) unique(l.id, 'lesson');
  }
  content.placementItems.forEach((p) => unique(p.id, 'placement'));
  content.checkpoints.forEach((q) => unique(q.id, 'checkpoint'));

  // ── lessons ──
  for (const w of content.allWeeks) {
    if (w.lessons.length !== 0 && w.lessons.length !== 6) out.push(`${w.id}: has ${w.lessons.length} lessons (must be 0 or 6)`);
    if (w.lessons.length === 0) continue;
    const div = w.division;
    const lim = COPY_LIMITS[div];
    w.lessons.forEach((l, i) => {
      const where = l.id;
      if (l.kind !== LESSON_ORDER[i]) out.push(`${where}: lesson ${i + 1} is '${l.kind}', expected '${LESSON_ORDER[i]}'`);
      if (l.id !== `${w.id}-${l.kind}`) out.push(`${where}: id should be ${w.id}-${l.kind}`);
      if (words(l.title) > lim.titleWords) out.push(`${where}: title "${l.title}" has more than ${lim.titleWords} words (${div})`);
      if (sentences(l.intro) > lim.introSentences) out.push(`${where}: ${div} intro has more than ${lim.introSentences} sentences`);
      if (l.kind === 'word' && l.activity.type !== 'wordCard') out.push(`${where}: lesson 1 must be a wordCard`);
      // Lesson 6: talkCard everywhere; Labs may use a writeUp (reflection in the Lab Log) instead.
      const lesson6Ok = l.activity.type === 'talkCard' || (div === 'labs' && l.activity.type === 'writeUp');
      if (l.kind === 'unplugged' && !lesson6Ok) out.push(`${where}: lesson 6 must be a talkCard${div === 'labs' ? ' or writeUp' : ''}`);
      if (l.kind !== 'unplugged' && l.activity.type === 'talkCard') out.push(`${where}: talkCard only in lesson 6`);
      if (w.kind === 'checkpoint' && l.activity.type === 'storyCards') out.push(`${where}: checkpoint weeks use review activities`);
      if (w.number === 1 && div === 'sprouts' && l.activity.type.startsWith('robot')) out.push(`${where}: warm-up week uses robot activity`);
      out.push(...activityProblems(l.activity, where, div, w.section, opts));
      out.push(...itemCopyProblems({ title: l.title, intro: l.intro, celebrate: l.celebrate, activity: l.activity }, where, div));
    });
    // "Why it matters for AI" (content/aiLinks.ts): every built week has one, short enough to read aloud.
    const ai = AI_LINK_LIMITS[div];
    if (!w.aiLink) out.push(`${w.id}: missing aiLink (content/aiLinks.ts)`);
    else {
      if (sentences(w.aiLink) > ai.sentences) out.push(`${w.id}: aiLink has more than ${ai.sentences} sentences (${div})`);
      if (words(w.aiLink) > ai.words) out.push(`${w.id}: aiLink has more than ${ai.words} words (${div})`);
      out.push(...itemCopyProblems({ aiLink: w.aiLink }, `${w.id} aiLink`, div));
    }
    // Learning objective (content/weekGoals.ts): one sentence Pip says on the week screen.
    const gl = GOAL_LIMITS[div];
    if (!w.goal) out.push(`${w.id}: missing goal (content/weekGoals.ts)`);
    else {
      if (!/^You will /.test(w.goal)) out.push(`${w.id}: goal should start with "You will"`);
      if (sentences(w.goal) > 1) out.push(`${w.id}: goal must be one sentence`);
      if (words(w.goal) > gl) out.push(`${w.id}: goal has more than ${gl} words (${div})`);
      out.push(...itemCopyProblems({ goal: w.goal }, `${w.id} goal`, div));
    }
    if (w.word && w.lessons[0]?.activity.type === 'wordCard' && w.lessons[0].activity.word !== w.word.text)
      out.push(`${w.id}: word lesson teaches "${w.lessons[0].activity.word}" but week word is "${w.word.text}"`);
  }

  // ── placement & checkpoints ──
  const weekIds = new Set(content.allWeeks.map((w) => w.id));
  for (const p of content.placementItems) {
    if (!weekIds.has(p.targetWeekId)) out.push(`placement ${p.id}: unknown targetWeekId ${p.targetWeekId}`);
    const div = divisionOfWeek(p.targetWeekId);
    out.push(...activityProblems(p.activity, `placement ${p.id}`, div));
    out.push(...itemCopyProblems(p.activity, `placement ${p.id}`, div));
  }
  // Placement sets (CURRICULUM §6: 6–10 items; Builders/Labs sets 5–10): every item in exactly one age set.
  for (const p of content.placementItems) {
    const n = Object.values(PLACEMENT_PREFIX).filter((pres) => pres.some((pre) => p.id.startsWith(pre))).length;
    if (n !== 1) out.push(`placement ${p.id}: id matches ${n} age sets (want exactly 1; see PLACEMENT_PREFIX)`);
  }
  for (const [age, pres] of Object.entries(PLACEMENT_PREFIX)) {
    if (pres.length === 0) continue;
    const items = content.placementItems.filter((p) => pres.some((pre) => p.id.startsWith(pre)));
    if (items.length < 5 || items.length > 10) out.push(`placement ${age}: ${items.length} items (want 5–10)`);
    if (new Set(items.map((p) => p.strand)).size < 3) out.push(`placement ${age}: items cover fewer than 3 strands`);
  }
  for (const q of content.checkpoints) {
    const div = divisionOfSection(q.sectionId);
    out.push(...activityProblems(q.activity, `checkpoint ${q.id}`, div));
    out.push(...itemCopyProblems(q.activity, `checkpoint ${q.id}`, div));
  }
  // CURRICULUM §5: 3 questions (Sprouts), 5 (Builders), 6–8 (Labs) per section.
  const CHECKPOINT_COUNT: Record<SectionId, [number, number]> = {
    S1: [3, 3], S2: [3, 3], B1: [5, 5], B2: [5, 5], B3: [5, 5], L1: [6, 8], L2: [6, 8], L3: [6, 8],
  };
  for (const [s, [lo, hi]] of Object.entries(CHECKPOINT_COUNT)) {
    const n = content.checkpoints.filter((q) => q.sectionId === s).length;
    if (n < lo || n > hi) out.push(`checkpoint ${s}: expected ${lo === hi ? lo : `${lo}–${hi}`} questions, found ${n}`);
  }

  // ── stories: every combination resolves; who+place picks keep both cards ──
  const opt = <T>(xs: readonly T[]) => [undefined, ...xs];
  for (const who of opt(PromptWhoEnum.options))
    for (const action of opt(PromptActionEnum.options))
      for (const place of opt(PromptPlaceEnum.options))
        for (const mood of opt(PromptMoodEnum.options)) {
          const k = findStoryKey({ who, action, place, mood });
          if (!k) {
            out.push(`stories: no story for ${who}|${action}|${place}|${mood}`);
            continue;
          }
          const [kw, , kp] = k.split('|');
          if (who && place && (kw !== who || kp !== place)) out.push(`stories: ${who}+${place} resolves to ${k}, dropping a picked card`);
        }
  const cardIds = new Set(Object.values(content.storyCards).flatMap((cs) => cs.map((c) => c.id)));
  for (const k of Object.keys(content.stories))
    for (const part of k.split('|')) if (part !== '*' && !cardIds.has(part)) out.push(`stories: key ${k} uses unknown card ${part}`);

  // ── suggestedStart ──
  for (const age of ['3-4', '5-6', '7-8', '9-10', '11-12', '13-15'] as const) {
    const s = content.suggestedStart(age);
    if (!weekIds.has(s.weekId)) out.push(`suggestedStart(${age}) points to unknown week ${s.weekId}`);
  }

  return out;
}

/** Every picture id used anywhere in the content (for the picture registry owner). */
export function pictureIds(content: ContentApi): string[] {
  const ids = new Set<string>();
  const walk = (v: unknown, key?: string) => {
    if (Array.isArray(v)) v.forEach((x) => walk(x));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
    else if (typeof v === 'string' && key === 'picture') ids.add(v);
  };
  walk(content.divisions);
  walk(content.placementItems);
  walk(content.checkpoints);
  walk(content.stories);
  walk(content.storyCards);
  return [...ids].sort();
}
