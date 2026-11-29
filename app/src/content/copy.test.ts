/** Copy checks found in the 2026-11-29 language audit. */
import { describe, expect, it } from 'vitest';
import { stories } from './stories';
import { content } from './index';

/** Every string inside a value (week, story…), with no ids filtering: a pattern below must never appear anywhere. */
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
  return out;
}

describe('story and lesson copy', () => {
  it('story pages only capitalise "Everyone" at the start of a sentence', () => {
    const pages = Object.values(stories).flatMap((s) => s.pages.map((p) => p.text));
    expect(pages.length).toBeGreaterThan(0);
    for (const t of pages) expect(t, t).not.toMatch(/[^.!?]\s+Everyone\b/);
  });

  it('uses British spelling for ladybird, like the rest of the copy', () => {
    const all = strings(content.allWeeks);
    expect(all.filter((t) => /\bLadybug\b/.test(t))).toEqual([]);
  });
});
