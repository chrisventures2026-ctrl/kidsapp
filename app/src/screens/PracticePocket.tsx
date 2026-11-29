import { useEffect } from 'react';
import type { AppState, Strand } from '../contracts';
import { useAppStore } from '../data/store';
import { pathEngine } from '../data/pathEngine';
import { content } from '../content';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { Picture } from '../ui/Picture';
import { KIND_META } from '../ui/lessonKinds';
import { useActiveProfile, useAutoSpeak, usePipLook, usePracticePockets, useWindDown } from '../ui/hooks';

export const POCKET_ASK = 'Want to practise this with Pip?';
/** What the pocket practises, in child words (Sprouts). */
export const STRAND_CHILD: Record<Strand, string> = {
  C: 'Pip’s arrows',
  D: 'sorting and teaching Pip',
  L: 'words and stories',
  M: 'Pip and me',
};

/**
 * Practice pocket side stop (CURRICULUM §5, design §4.3): optional, never blocks the path.
 * Lists 2–3 earlier lessons of one strand to play again; each returns here when finished.
 */
export default function PracticePocket({ pocketId }: { pocketId: string }) {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const wind = useWindDown();
  const look = usePipLook();
  const pocket = usePracticePockets().find((x) => x.id === pocketId);

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);
  useEffect(() => {
    if (wind.timeUp) reset({ name: 'rest' });
  }, [wind.timeUp, reset]);

  const hello = pocket ? `${POCKET_ASK} Let’s play ${STRAND_CHILD[pocket.strand]} again, in small steps.` : 'This practice stop is all done!';
  useAutoSpeak(hello, [pocketId]);
  if (!p) return null;
  const back = () => reset({ name: 'path' });
  const canNew = pathEngine.canStartNewLesson(p, results, Date.now());

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={back} title="Practice with Pip" />
      <main className="pip-scroll flex-1 overflow-y-auto px-4 pb-8 md:px-8">
        <div className="flex items-center gap-3 pb-5">
          <Character id="pip" size={110} mood="happy" look={look} talk />
          <Bubble say={hello} className="flex-1">{hello}</Bubble>
        </div>
        {pocket ? (
          <ol className="pip-stagger m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {pocket.lessonIds.map((id, i) => {
              const found = content.getLesson(id);
              if (!found) return null;
              const { lesson, week } = found;
              const meta = KIND_META[lesson.kind];
              const practised = results.some((r) => r.lessonId === id && r.finishedAt > pocket.since);
              const isNew = !results.some((r) => r.lessonId === id);
              const tomorrow = isNew && !canNew;
              return (
                <li key={id}>
                  <button
                    type="button"
                    disabled={tomorrow}
                    onClick={() => go({ name: 'lesson', lessonId: id, returnTo: { name: 'pocket', pocketId } })}
                    aria-label={`${i + 1}. ${lesson.title}, from week ${week.number}.${practised ? ' Played again.' : ''}`}
                    className={`pip-press flex h-full min-h-[150px] w-full flex-col gap-2 rounded-card border-[2.5px] border-ink p-5 text-left shadow-sketch disabled:opacity-50 ${practised ? 'bg-green-wash' : 'bg-sheet'}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className={`grid h-12 w-12 place-items-center rounded-full border-[2.5px] border-ink font-display text-[22px] font-semibold ${practised ? 'bg-green' : 'bg-sheet'}`} aria-hidden="true">
                        {practised ? '✓' : i + 1}
                      </span>
                      <span className={`grid h-12 w-12 place-items-center rounded-[14px] border-2 border-ink ${meta.wash}`} aria-hidden="true">
                        <Picture id={meta.picture} size={34} label="" />
                      </span>
                    </span>
                    <span className="font-display text-[25px] leading-tight font-semibold">{lesson.title}</span>
                    <span className="text-[17px] font-bold text-ink-soft">
                      Week {week.number} · {meta.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : null}
        <div className="mt-6 flex justify-center">
          <Button variant="go" size="lg" onClick={back}>
            Back to the path
          </Button>
        </div>
      </main>
    </div>
  );
}
