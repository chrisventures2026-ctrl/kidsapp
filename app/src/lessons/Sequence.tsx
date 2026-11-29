import { useMemo, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Picture } from '../ui/Picture';
import { DoneButton, Feedback, LOOK_AGAIN, PictureCard, Prompt, Screen, useCompleteOnce, useTries } from './kit';
import { play } from '../ui/sound';

type A = Extract<Activity, { type: 'sequence' }>;

const slotName = (i: number, n: number) => (i === 0 ? 'First' : i === n - 1 ? 'Last' : 'Next');

/** Tap cards in order into First / Next / Last; tap a filled slot to take the card back. */
export default function Sequence({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { prompt, cards, correctOrder, explain } = activity;
  const n = correctOrder.length;
  // If the cards were authored already in order, show them rotated so the task isn't trivial (deterministic).
  const shown = useMemo(() => {
    const inOrder = cards.every((c, i) => c.id === correctOrder[i]);
    return inOrder && cards.length > 1 ? [...cards.slice(1), cards[0]!] : cards;
  }, [cards, correctOrder]);
  const [slots, setSlots] = useState<(string | null)[]>(() => Array(n).fill(null));
  const [look, setLook] = useState<number[]>([]);
  const [lookTick, setLookTick] = useState(0);
  const [solved, setSolved] = useState(false);
  const [first, setFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const evaluate = (next: (string | null)[]) => {
    if (next.some((s) => s === null)) return;
    tries.attempt();
    const ids = next as string[];
    const ok = ids.every((id, i) => id === correctOrder[i]);
    if (!first) setFirst({ answer: ids.join(','), correct: ok });
    if (ok) setSolved(true);
    else {
      tries.miss();
      setLook(ids.map((id, i) => (id === correctOrder[i] ? -1 : i)).filter((i) => i >= 0));
      setLookTick((t) => t + 1);
    }
  };

  const place = (id: string) => {
    if (solved) return;
    const i = slots.indexOf(null);
    if (i < 0) return;
    const next = [...slots];
    next[i] = id;
    setSlots(next);
    play('place');
    setLook([]);
    evaluate(next);
  };
  const undo = (i: number) => {
    if (solved || slots[i] === null) return;
    const next = [...slots];
    next[i] = null;
    setSlots(next);
    setLook((l) => l.filter((x) => x !== i));
  };

  const firstWrong = slots.findIndex((s, i) => s !== correctOrder[i]);
  const hintCard = tries.showHint && !solved && firstWrong >= 0 ? correctOrder[firstWrong] : null;
  const hintText = hintCard ? `${slotName(firstWrong, n)} comes ${cards.find((c) => c.id === hintCard)?.label ?? 'the glowing card'}.` : null;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-label="Order slots">
        {slots.map((id, i) => {
          const card = id ? cards.find((c) => c.id === id) : null;
          const name = slotName(i, n);
          return (
            <button
              key={i}
              type="button"
              onClick={() => (card ? undo(i) : speak(name))}
              aria-label={card ? `${name}: ${card.label}. Tap to take it back.` : `${name}: empty`}
              className={`flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-card border-[2.5px] p-3 ${
                look.includes(i)
                  ? 'border-ink bg-amber-wash outline outline-4 outline-offset-2 outline-amber'
                  : solved
                    ? 'border-ink bg-green-wash'
                    : card
                      ? 'border-ink bg-sheet shadow-sketch'
                      : 'border-dashed border-[#CFC8B6] bg-[#FBF9F3]'
              }`}
            >
              <span className="font-display text-[26px] font-semibold">
                <span className="mr-2 inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-sheet text-[20px]">{i + 1}</span>
                {name}
              </span>
              {card && <Picture id={card.picture} size={96} label={card.label} />}
              {card && <span className="font-display text-[20px] font-semibold">{card.label}</span>}
            </button>
          );
        })}
      </div>
      {!solved && (
        <div className="flex flex-wrap justify-center gap-4" aria-label="Cards">
          {shown.map((c) => {
            const used = slots.includes(c.id);
            return (
              <PictureCard
                key={c.id}
                choice={c}
                speak={speak}
                disabled={used}
                onClick={() => place(c.id)}
                state={used ? 'placed' : hintCard === c.id ? 'hint' : 'idle'}
              />
            );
          })}
        </div>
      )}
      {look.length > 0 && !solved && <Feedback key={lookTick} text={`${LOOK_AGAIN} Tap a glowing card to take it back.${hintText ? ' ' + hintText : ''}`} tone="oops" speak={speak} host={host} />}
      {hintText && <Feedback text={hintText} tone="hint" speak={speak} host={host} quiet={look.length > 0} />}
      {solved && (
        <>
          <Feedback text={explain} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, answer: first?.answer, correct: first?.correct })} />
          </div>
        </>
      )}
    </Screen>
  );
}
