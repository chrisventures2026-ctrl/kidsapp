/**
 * Validate all content: zod schemas, week shape (0 or 6 lessons in LESSON_ORDER), unique ids,
 * robot levels (watch runs + answer among choices; build solvable; fix fails then succeeds after
 * swapping the bug block's arrow). Sprouts strips are checked the way src/lessons runs them:
 * Repeat ×2/×3 items (LOOP of one arrow) are expanded to plain arrows; Repeat is S2 only; at most
 * 4 strip items in S1 and 5 in S2; an allowRepeat build must actually need Repeat.
 * weatherCount: ≥ 5 days with one most-common weather. sillinessDial: ≥ 3 candidates, the usual
 * word wins at the lowest stop and a surprising word has a real chance at the highest stop.
 * Plus placement/checkpoints and story coverage.
 *
 * Sprint 6 (Builders & Labs) rules, see src/content/validate.ts:
 *  - copy limits by division (COPY_LIMITS): labels ≤5 words (Sprouts, Builders) / ≤12 (Labs); intro ≤2 / ≤3 / ≤4 sentences;
 *    titles ≤5 / ≤5 / ≤8 words. Banned everywhere (deep, all copy strings incl. placement + checkpoints): "genius",
 *    "Pip thinks", "magic(al)", "wrong!"; plus "fail(ed)", "error", "perfect" for Sprouts and Builders.
 *  - weekly pattern: 0 or 6 lessons in LESSON_ORDER, lesson 1 wordCard, lesson 6 talkCard (Labs: talkCard or writeUp).
 *  - blockCode: build = BFS path start→goal, maxBlocks ≥ 3, palette has STEP_FORWARD; fix = program fails as given
 *    (engine age '7-8') and the level has a BFS path; watch = program runs (only MISSED_GOAL allowed) and its end cell
 *    is among ≥2 choices. Programs must be valid 7–8 blocks.
 *  - codeLab: read = question + correct ⊂ choices; edit/debug = ≥1 check (or a `robot` level with a path: success = reaching
 *    the star; checks [] or [{ call: 'reach_goal' }]) and the starter must NOT pass all checks
 *    (needs src/lessons/pylite; skipped with a warning when it is not there yet).
 *  - trainModel: every class has ≥ minPerClass pool items, all feature vectors the same length, known class ids.
 *  - chartLab spotTrick: trick + choices + correct (cutAxis needs axisFrom). promptLab compare: ≥1 good option;
 *    build: an answer for every slot-card combination. factCheck: ≥1 madeUp and ≥1 supported sentence.
 *  - checkpoints per section: 3 (S1, S2), 5 (B1–B3), 6–8 (L1–L3).
 *
 * Run: npx tsx scripts/validate-content.ts
 */
import { content } from '../src/content/index.js';
import { pictureIds, validateContent, type CodeCheckRunner } from '../src/content/validate.js';

/**
 * Optional pylite adapter. Accepts either `runChecks(code, checks, robot?) => boolean[]` or a runner
 * `run(code) => { output: string | string[]; vars?/globals?: Record<string, unknown>; error?: unknown }`.
 */
async function loadPylite(): Promise<CodeCheckRunner | string> {
  let mod: Record<string, unknown> | null = null;
  for (const spec of ['../src/lessons/pylite/index.ts', '../src/lessons/pylite.ts']) {
    try {
      mod = (await import(spec)) as Record<string, unknown>;
      break;
    } catch {
      /* try next */
    }
  }
  if (!mod) return 'src/lessons/pylite not found yet';
  if (typeof mod.runChecks === 'function') {
    const rc = mod.runChecks as (code: string, checks: unknown, robot?: unknown) => unknown;
    return (code, checks, robot) => {
      try {
        const r = rc(code, checks, robot) as unknown;
        if (Array.isArray(r)) return r.map((x) => (typeof x === 'boolean' ? x : !!(x as { pass?: boolean; ok?: boolean }).pass || !!(x as { ok?: boolean }).ok));
        return null;
      } catch {
        return null;
      }
    };
  }
  const runFn = (mod.run ?? mod.runPython ?? mod.execute) as ((code: string) => unknown) | undefined;
  if (typeof runFn !== 'function') return `pylite exports [${Object.keys(mod).join(', ')}], no runChecks/run`;
  const str = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v));
  return (code, checks, robot) =>
    robot ? null : checks.map((ch) => {
      try {
        const r = runFn(ch.call ? `${code}\n${ch.call}` : code) as {
          output?: string | string[];
          vars?: Record<string, unknown>;
          globals?: Record<string, unknown>;
          error?: unknown;
        };
        if (r?.error) return false;
        const output = Array.isArray(r?.output) ? r.output.join('\n') : (r?.output ?? '');
        if (ch.expectOutput !== undefined && output.trim() !== ch.expectOutput.trim()) return false;
        if (ch.expectVar) {
          const vars = r?.vars ?? r?.globals ?? {};
          const v = vars instanceof Map ? vars.get(ch.expectVar.name) : vars[ch.expectVar.name];
          if (str(v) !== ch.expectVar.value) return false;
        }
        return true;
      } catch {
        return false;
      }
    });
}

const pylite = await loadPylite();
if (typeof pylite === 'string') console.log(`WARN codeLab starter checks skipped: ${pylite}`);
const problems = validateContent(content, typeof pylite === 'string' ? {} : { runCode: pylite });

const authored = content.allWeeks.filter((w) => w.lessons.length === 6);
const lessons = authored.reduce((n, w) => n + w.lessons.length, 0);
const allLessons = authored.flatMap((w) => w.lessons);
const robot = allLessons.filter((l) => l.activity.type.startsWith('robot') || l.activity.type === 'blockCode').length;
const byType = new Map<string, number>();
for (const l of allLessons) byType.set(l.activity.type, (byType.get(l.activity.type) ?? 0) + 1);
const perDivision = ['sprouts', 'builders', 'labs'].map((d) => `${d} ${authored.filter((w) => w.division === d).length}`).join(' · ');

console.log(`Weeks: ${content.allWeeks.length} (${authored.length} authored)`);
console.log(`Authored weeks by division: ${perDivision}`);
console.log(`Lessons: ${lessons} (robot/blockCode activities checked: ${robot})`);
console.log(`Activity types: ${[...byType].sort().map(([t, n]) => `${t} ${n}`).join(', ')}`);
console.log(`Placement items: ${content.placementItems.length} · Checkpoint questions: ${content.checkpoints.length}`);
console.log(`Stories: ${Object.keys(content.stories).length}`);

// Picture ids not in the registry render as '❓' — warn only (the registry is owned by screens).
try {
  const { PICTURES } = (await import('../src/ui/Picture.js')) as { PICTURES: Record<string, string> };
  const missing = pictureIds(content).filter((id) => !(id in PICTURES));
  console.log(missing.length ? `WARN picture ids missing from registry: ${missing.join(', ')}` : 'Pictures: all ids are in the registry');
} catch {
  console.log('Pictures: registry not loadable, skipped');
}

if (problems.length) {
  console.error(`\n✗ ${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`);
  (globalThis as unknown as { process: { exit(code: number): never } }).process.exit(1);
}
console.log('\n✓ Content is valid.');
