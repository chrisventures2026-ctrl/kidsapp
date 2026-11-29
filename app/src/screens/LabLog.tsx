import { useEffect, useMemo, useState } from 'react';
import type { AppState, SavedWork } from '../contracts';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { labLog, workshopParts, type LabLogEntry } from '../data/collections';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button, LockIcon } from '../ui/Button';
import { Picture } from '../ui/Picture';
import { useActiveProfile, useAutoSpeak, usePipLook } from '../ui/hooks';

const KIND_LABEL: Record<SavedWork['kind'], { label: string; picture: string }> = {
  writeUp: { label: 'Write-up', picture: 'pencil' },
  model: { label: 'Model', picture: 'brain' },
  code: { label: 'Code', picture: 'laptop' },
  chart: { label: 'Chart', picture: 'chart' },
  prompt: { label: 'Prompt', picture: 'clipboard' },
};

function fmtDate(t: number) {
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Renders saved data readably: strings as text, code as monospace, objects as labelled fields. */
export function SavedData({ work }: { work: SavedWork }) {
  const d = work.data;
  if (d == null) return <p className="m-0 text-ink-soft">Nothing was written down.</p>;
  if (typeof d === 'string') {
    return work.kind === 'code' ? (
      <pre className="m-0 overflow-x-auto rounded-[12px] border-2 border-line bg-paper p-3 font-mono text-[15px] whitespace-pre-wrap">{d}</pre>
    ) : (
      <p className="m-0 whitespace-pre-wrap">{d}</p>
    );
  }
  if (typeof d !== 'object') return <p className="m-0">{String(d)}</p>;
  // writeUp (lessons/WriteUp.tsx): { fields: [{ id, label, text }], checklist: [{ item, checked }] }
  const wu = d as { fields?: { id?: string; label?: string; text?: string }[]; checklist?: { item?: string; checked?: boolean }[] };
  if (Array.isArray(wu.fields)) {
    return (
      <div className="flex flex-col gap-2">
        {wu.fields.map((f, i) => (
          <div key={f.id ?? i}>
            <div className="text-[14px] font-extrabold tracking-wide text-ink-soft uppercase">{f.label ?? f.id}</div>
            <p className="m-0 whitespace-pre-wrap">{f.text || '—'}</p>
          </div>
        ))}
        {Array.isArray(wu.checklist) && wu.checklist.length > 0 && (
          <ul className="m-0 list-none p-0 text-[15px] font-semibold">
            {wu.checklist.map((c, i) => (
              <li key={i}>{c.checked ? '✓' : '○'} {c.item}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }
  const entries = Array.isArray(d) ? d.map((v, i) => [String(i + 1), v] as const) : Object.entries(d as Record<string, unknown>);
  return (
    <dl className="m-0 flex flex-col gap-2">
      {entries.map(([k, v]) => {
        const isCode = work.kind === 'code' || /code|src|source|program/i.test(k);
        const text = typeof v === 'string' ? v : JSON.stringify(v, null, 2);
        return (
          <div key={k}>
            <dt className="text-[14px] font-extrabold tracking-wide text-ink-soft uppercase">{k.replace(/([a-z])([A-Z])/g, '$1 $2')}</dt>
            <dd className="m-0">
              {isCode || typeof v !== 'string' ? (
                <pre className="m-0 overflow-x-auto rounded-[12px] border-2 border-line bg-paper p-3 font-mono text-[15px] whitespace-pre-wrap">{text}</pre>
              ) : (
                <p className="m-0 whitespace-pre-wrap">{text}</p>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** Lab Log (Labs, FR-39): every finished project and piece of saved work, newest first. Never shrinks. */
export default function LabLog() {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  const saved = useAppStore((s: AppState) => s.savedWork);
  const garden = useAppStore((s: AppState) => s.garden);
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const look = usePipLook();
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);

  const entries = useMemo(() => labLog(results, saved, content.allWeeks), [results, saved]);
  const hasWorkshop = useMemo(() => workshopParts(garden, content.allWeeks).length > 0, [garden]);
  const projects = entries.filter((e) => e.kind === 'project').length;
  const hello = entries.length
    ? `Your Lab Log: ${projects} ${projects === 1 ? 'project' : 'projects'} and ${saved.length} saved ${saved.length === 1 ? 'piece' : 'pieces'} of work. It only grows.`
    : 'Your Lab Log is empty for now. Finished projects and saved work go here.';
  useAutoSpeak(hello);
  if (!p) return null;

  const key = (e: LabLogEntry) => `${e.kind}-${e.lessonId}-${e.at}`;

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={() => reset({ name: 'path' })} title="Lab Log" />
      <main className="pip-scroll flex-1 overflow-y-auto pb-8">
        <div className="flex flex-col gap-3 px-4 pb-5 md:flex-row md:items-center md:px-8">
          <div className="flex flex-1 items-center gap-3">
            <Character id="pip" size={90} mood="happy" look={look} talk />
            <Bubble say={hello} className="flex-1">{hello}</Bubble>
          </div>
          <div className="flex flex-wrap gap-2 md:flex-col">
            <Button
              size="md"
              onClick={() => go({ name: 'parentLock', then: { name: 'parent', tab: 'lab' } })}
              icon={<LockIcon />}
              aria-label="Export portfolio: opens a grown-up check"
            >
              Export portfolio
            </Button>
            {hasWorkshop && (
              <Button size="md" onClick={() => go({ name: 'workshop' })} icon={<Picture id="gear" size={28} label="" />}>
                Pip's Workshop
              </Button>
            )}
          </div>
        </div>

        <ol className="pip-stagger mx-4 m-0 flex list-none flex-col gap-3 p-0 md:mx-8" aria-label="Lab Log entries, newest first">
          {entries.length === 0 && (
            <li className="grid min-h-[200px] place-items-center rounded-card border-[2.5px] border-dashed border-ink bg-sheet p-6 text-center shadow-sketch">
              <Picture id="notebook" size={80} label="An empty lab notebook" />
            </li>
          )}
          {entries.map((e) => {
            const k = key(e);
            const isOpen = open === k;
            const meta = e.saved ? KIND_LABEL[e.saved.kind] : { label: 'Project', picture: 'flask' };
            const week = e.weekId ? content.getWeek(e.weekId) : undefined;
            return (
              <li key={k} className="rounded-card border-[2.5px] border-ink bg-sheet shadow-sketch">
                <button
                  type="button"
                  aria-expanded={e.saved ? isOpen : undefined}
                  onClick={() => (e.saved ? setOpen(isOpen ? null : k) : content.getLesson(e.lessonId) && go({ name: 'lesson', lessonId: e.lessonId }))}
                  className="flex min-h-[var(--pip-tap,64px)] w-full items-center gap-3 p-4 text-left"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border-2 border-ink bg-teal-wash" aria-hidden="true">
                    <Picture id={meta.picture} size={32} label="" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[20px] leading-tight font-semibold">{e.title}</span>
                    <span className="block text-[15px] font-bold text-ink-soft">
                      {meta.label}
                      {week ? ` · Week ${week.number} · ${week.title}` : ''} · {fmtDate(e.at)}
                    </span>
                  </span>
                  <span className="shrink-0 text-[15px] font-extrabold text-teal-t">{e.saved ? (isOpen ? 'Close' : 'Open') : 'Play again ▶'}</span>
                </button>
                {e.saved && isOpen && (
                  <div className="border-t-2 border-line px-4 py-3 text-[17px]">
                    <SavedData work={e.saved} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <p className="mx-4 mt-4 mb-0 text-[15px] font-bold text-ink-soft md:mx-8">
          Everything here stays on this iPad. A grown-up can export it as one file for a portfolio; it holds your projects only, no name.
        </p>
      </main>
    </div>
  );
}
