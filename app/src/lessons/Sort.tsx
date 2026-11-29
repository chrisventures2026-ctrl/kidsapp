import { useEffect, useRef, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Picture } from '../ui/Picture';
import { DoneButton, Feedback, LOOK_AGAIN, PictureCard, Prompt, Screen, SpeakButton, useCompleteOnce, useTries } from './kit';
import { play } from '../ui/sound';

type A = Extract<Activity, { type: 'sort' }>;

/** Tap an item, then tap a basket. Dragging an item onto a basket works too (pointer events). */
export default function Sort({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { prompt, items, baskets, feature } = activity;
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [look, setLook] = useState<string | null>(null);
  const [lookTick, setLookTick] = useState(0);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const dragStart = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const remaining = items.filter((it) => !placed[it.id]);
  const allDone = remaining.length === 0;
  const current = items.find((it) => it.id === (selected ?? look));
  const hintBasket = tries.showHint && current ? current.basket : null;

  const drop = (itemId: string, basketId: string) => {
    const it = items.find((i) => i.id === itemId);
    if (!it || placed[it.id]) return;
    tries.attempt();
    if (it.basket === basketId) {
      setPlaced((p) => ({ ...p, [it.id]: basketId }));
      play('place');
      setSelected(null);
      setLook(null);
      const b = baskets.find((x) => x.id === basketId);
      if (b) speak(b.label);
    } else {
      tries.miss();
      setLook(it.id);
      setSelected(it.id);
      setLookTick((t) => t + 1);
    }
  };

  const tapBasket = (basketId: string) => {
    if (!selected) {
      const b = baskets.find((x) => x.id === basketId);
      if (b) speak(b.label);
      return;
    }
    drop(selected, basketId);
  };

  // Pointer drag (cheap): track movement on window, drop on the basket under the finger.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const s = dragStart.current;
      if (!s) return;
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12) s.moved = true;
      if (s.moved) setDrag({ id: s.id, x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      const s = dragStart.current;
      dragStart.current = null;
      if (!s?.moved) return;
      // A drag ends with no click on the item when the finger lifts elsewhere; clear the guard after this tick.
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 0);
      setDrag(null);
      const el = document.elementFromPoint?.(e.clientX, e.clientY) as HTMLElement | null;
      const basket = el?.closest?.('[data-basket]')?.getAttribute('data-basket');
      if (basket) drop(s.id, basket);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  });

  const dragged = drag ? items.find((i) => i.id === drag.id) : null;
  const sortHint = `This one goes in ${baskets.find((b) => b.id === hintBasket)?.label ?? 'the glowing basket'}.`;
  const lookText = look ? `${LOOK_AGAIN} Look at the ${feature}.` : null;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap justify-center gap-4" aria-label="Things to sort">
        {remaining.map((it) => (
          <div
            key={it.id}
            className="touch-none"
            onPointerDown={(e) => {
              dragStart.current = { id: it.id, x: e.clientX, y: e.clientY, moved: false };
            }}
          >
            <PictureCard
              choice={it}
              speak={speak}
              state={look === it.id ? 'look' : selected === it.id ? 'selected' : 'idle'}
              onClick={() => {
                if (suppressClick.current) {
                  suppressClick.current = false;
                  return;
                }
                setSelected((s) => (s === it.id ? null : it.id));
                setLook(null);
              }}
            />
          </div>
        ))}
        {allDone && <p className="m-0 font-display text-[26px] font-semibold text-green-t">All sorted!</p>}
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${baskets.length}, minmax(0, 1fr))` }}>
        {baskets.map((b) => {
          const inside = items.filter((it) => placed[it.id] === b.id);
          return (
            <div
              key={b.id}
              data-basket={b.id}
              className={`flex min-h-[220px] flex-col gap-3 rounded-card border-[2.5px] border-ink p-4 shadow-sketch ${
                hintBasket === b.id ? 'bg-amber-wash outline outline-4 outline-dashed outline-offset-2 outline-amber-t' : 'bg-sheet'
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => tapBasket(b.id)}
                  aria-label={`Put it in ${b.label}`}
                  data-basket={b.id}
                  className="flex min-h-[88px] flex-1 items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-paper px-4 active:translate-y-[2px]"
                >
                  <Picture id={b.picture} size={64} label={b.label} />
                  <span className="font-display text-[28px] font-semibold">{b.label}</span>
                </button>
                <SpeakButton text={b.label} speak={speak} />
              </div>
              <div className="flex flex-wrap gap-2" aria-label={`In ${b.label}`}>
                {inside.map((it) => (
                  <Picture key={it.id} id={it.picture} size={52} label={it.label} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {lookText && !allDone && <Feedback key={lookTick} text={tries.showHint && hintBasket ? `${lookText} ${sortHint}` : lookText} tone="oops" speak={speak} host={host} />}
      {tries.showHint && hintBasket && !allDone && (
        <Feedback text={sortHint} tone="hint" speak={speak} host={host} quiet={!!lookText} />
      )}
      {allDone && (
        <>
          <Feedback text={`You sorted them all by ${feature}!`} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, correct: tries.misses === 0 })} />
          </div>
        </>
      )}
      {dragged && drag && (
        <div className="pointer-events-none fixed z-50" style={{ left: drag.x - 40, top: drag.y - 40 }} aria-hidden="true">
          <Picture id={dragged.picture} size={80} />
        </div>
      )}
    </Screen>
  );
}
