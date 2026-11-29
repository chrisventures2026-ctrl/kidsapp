/**
 * Prints docs/CURRICULUM-MAP.md from the live content in src/content.
 * Run from the repo root: npx tsx docs/tools/curriculum-map.ts > docs/CURRICULUM-MAP.md
 */
import { content } from '../../src/content/index.ts';

const esc = (s: string) => s.replace(/\|/g, '\\|');
const out: string[] = [];
const lessons = content.allWeeks.reduce((n, w) => n + w.lessons.length, 0);

out.push('# Curriculum map');
out.push('');
out.push('Generated from `src/content` (do not edit by hand). Regenerate with the script described in');
out.push('[CONTENT-GUIDE.md](CONTENT-GUIDE.md#regenerating-the-curriculum-map).');
out.push('');
out.push(`Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC: ${content.allWeeks.length} weeks, ${lessons} lessons.`);
out.push('');
out.push('Columns L1–L6 are the activity type of each lesson in the fixed weekly order:');
out.push('L1 Word of the week · L2 Watch Pip · L3 Try it · L4 Fix it · L5 Mini project · L6 Unplugged + talk card.');
out.push('Strands: C Code · D Data & learning · L AI language · M AI & me.');
out.push('');

// Activity type totals per division
const types = new Set<string>();
const per: Record<string, Map<string, number>> = {};
for (const w of content.allWeeks) {
  per[w.division] ??= new Map();
  for (const l of w.lessons) {
    types.add(l.activity.type);
    per[w.division]!.set(l.activity.type, (per[w.division]!.get(l.activity.type) ?? 0) + 1);
  }
}
out.push('## Activity types by division');
out.push('');
out.push('| Activity type | Sprouts | Builders | Labs | Total |');
out.push('|---|---:|---:|---:|---:|');
for (const t of [...types].sort()) {
  const s = per.sprouts?.get(t) ?? 0, b = per.builders?.get(t) ?? 0, l = per.labs?.get(t) ?? 0;
  out.push(`| \`${t}\` | ${s || '–'} | ${b || '–'} | ${l || '–'} | ${s + b + l} |`);
}
out.push('');

for (const d of content.divisions) {
  out.push(`## ${d.title} (ages ${d.ages})`);
  out.push('');
  for (const s of d.sections) {
    out.push(`### ${s.id} · ${s.title} (suggested ages ${s.suggestedAges})`);
    out.push('');
    out.push('| Week | Title | Kind | Word | Strands | L1 | L2 | L3 | L4 | L5 | L6 |');
    out.push('|---:|---|---|---|---|---|---|---|---|---|---|');
    for (const w of s.weeks) {
      const ls = w.lessons.length ? w.lessons.map((l) => `\`${l.activity.type}\``) : Array(6).fill('(not built)');
      out.push(
        `| ${w.number} | ${esc(w.title)} | ${w.kind} | ${w.word ? esc(w.word.text) : '–'} | ${w.strands.join(' ')} | ${ls.join(' | ')} |`,
      );
    }
    out.push('');
  }
}
console.log(out.join('\n'));
