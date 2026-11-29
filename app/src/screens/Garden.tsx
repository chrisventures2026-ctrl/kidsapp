import { useEffect, useMemo } from 'react';
import type { AppState } from '../contracts';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Picture } from '../ui/Picture';
import { Button } from '../ui/Button';
import { collectionFor } from '../data/collections';
import { useActiveProfile, useAutoSpeak, useDivision, usePipLook, useReducedMotion } from '../ui/hooks';

/** Pip's Garden: one plant per finished lesson. It only grows. Tap a plant to replay that lesson. */
export default function Garden() {
  const p = useActiveProfile();
  const garden = useAppStore((s: AppState) => s.garden);
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const reduced = useReducedMotion();
  const division = useDivision();
  const look = usePipLook();
  /** After graduating from Sprouts the Garden is "the view from the Workshop" (CURRICULUM §7). */
  const view = division !== 'sprouts';

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);

  // The garden holds Sprouts plants; Builders parts and Labs entries live in the Workshop and the Lab Log.
  const items = useMemo(
    () => [...(view ? collectionFor('sprouts', garden, content.allWeeks) : garden.filter((g) => !/^(builders|labs)-/.test(g.lessonId)))].sort((a, b) => a.addedAt - b.addedAt),
    [garden, view],
  );
  const hello = view
    ? items.length
      ? 'The view from the Workshop: your garden from Pip Sprouts. It is just as you left it.'
      : 'The view from the Workshop. A garden grows here for Pip Sprouts lessons.'
    : items.length
      ? "Pip's Garden. It only grows! Tap a plant to play that lesson again."
      : 'Your garden is waiting. Finish a lesson to grow a plant!';
  useAutoSpeak(hello);
  if (!p) return null;

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={() => reset({ name: 'path' })} title={view ? 'The view from the Workshop' : "Pip's Garden"} showGarden={view} />
      <main className="pip-scroll flex-1 overflow-y-auto pb-8">
        <div className="flex items-center gap-3 px-4 pb-5 md:px-8">
          <Character id="pip" size={100} mood="happy" float={!reduced} look={look} talk />
          <Bubble say={hello} className="flex-1">{hello}</Bubble>
        </div>
        {view && (
          <div className="px-4 pb-4 md:px-8">
            <Button size="md" onClick={() => go({ name: 'workshop' })} icon={<Picture id="gear" size={28} label="" />}>
              Back to Pip's Workshop
            </Button>
          </div>
        )}
        <div className="mx-4 rounded-card border-[2.5px] border-ink bg-[linear-gradient(#F2FBF4_0%,#ECFDF3_70%,#E9D8B8_70%)] p-4 shadow-sketch md:mx-8 md:p-6">
          {items.length === 0 ? (
            <div className="grid min-h-[220px] place-items-center">
              <Picture id="seed" size={96} label="A seed waiting to grow" />
            </div>
          ) : (
            <ul className="pip-stagger m-0 grid list-none grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {items.map((g) => {
                const found = content.getLesson(g.lessonId);
                const name = found ? found.lesson.title : 'a lesson';
                return (
                  <li key={g.lessonId}>
                    <button
                      type="button"
                      onClick={() => found && go({ name: 'lesson', lessonId: g.lessonId })}
                      aria-label={`${g.plant.replace(/-/g, ' ')} from ${name}. Tap to play again.`}
                      className="pip-press grid aspect-square w-full min-h-[88px] place-items-center rounded-[22px] border-[2.5px] border-ink bg-sheet/90 shadow-sketch"
                    >
                      <Picture id={g.plant} size={64} label="" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
