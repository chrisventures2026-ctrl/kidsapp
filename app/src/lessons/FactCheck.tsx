import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Chip, SandboxBadge, sizesFor, Workshop } from './bkit';
import { DoneButton, Feedback, Prompt, Screen, useCompleteOnce, useTries } from './kit';

type A = Extract<Activity, { type: 'factCheck' }>;

/** Compares the child's picks with the made-up sentences. */
export function checkPicks(answer: A['answer'], picked: readonly number[]) {
  const madeUp = answer.flatMap((s, i) => (s.madeUp ? [i] : []));
  const found = picked.filter((i) => answer[i]?.madeUp).length;
  const extra = picked.filter((i) => !answer[i]?.madeUp).length;
  return { total: madeUp.length, found, extra, all: found === madeUp.length && extra === 0 };
}

/**
 * Check the answer: Pip's (pre-written) answer is split into sentence chips; tap the ones the fact card does not support,
 * then Check. Reveal marks every sentence against the fact card.
 */
export default function FactCheck({ activity, host, onComplete, speak, division }: ActivityProps<A>) {
  const { prompt, question, answer, factCard, explain } = activity;
  const sizes = sizesFor(division ?? 'builders');
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<ReturnType<typeof checkPicks> | null>(null);
  const [first, setFirst] = useState<boolean | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);
  const solved = !!result?.all;

  const toggle = (i: number) => {
    if (solved) return;
    speak(answer[i]!.text);
    setResult(null);
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  };
  const check = () => {
    if (solved) return;
    tries.attempt();
    const r = checkPicks(answer, picked);
    if (first === null) setFirst(r.all);
    if (!r.all) tries.miss();
    setResult(r);
  };

  const again =
    result && !result.all
      ? `${result.extra > 0 ? 'One sentence you picked is on the fact card. ' : ''}You found ${result.found} of ${result.total} made-up parts. Look at the fact card again.`
      : '';

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <SandboxBadge />
      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-[300px] flex-[3] flex-col gap-3">
          <p className="m-0 font-display font-semibold" style={{ fontSize: sizes.body + 2 }}>
            <span aria-hidden="true">🤔</span> {question}
          </p>
          <div className="flex flex-col gap-2 rounded-card border-[2.5px] border-ink bg-sheet p-3 shadow-sketch" aria-label="Pip's answer">
            <span className="font-body text-[16px] font-bold text-ink-soft">Pip's answer · tap the made-up parts</span>
            <div className="flex flex-wrap gap-2">
              {answer.map((s, i) => {
                const on = picked.includes(i);
                const state = solved
                  ? s.madeUp
                    ? 'look'
                    : 'right'
                  : result && on && !s.madeUp
                    ? 'look'
                    : tries.showHint && s.madeUp && !on
                      ? 'hint'
                      : on
                        ? 'selected'
                        : 'idle';
                return (
                  <Chip key={i} sizes={sizes} testId={`sentence-${i}`} pressed={on} label={s.text} onClick={() => toggle(i)} state={state} className="text-left">
                    {solved && <span aria-hidden="true">{s.madeUp ? '◆' : '✓'}</span>}
                    <span className={on && !solved ? 'underline decoration-wavy decoration-amber-t' : ''}>{s.text}</span>
                  </Chip>
                );
              })}
            </div>
          </div>
          {!solved && (
            <div>
              <Chip sizes={sizes} tone="go" onClick={check} disabled={picked.length === 0} label="Check" className="px-6">
                <span aria-hidden="true">●</span> Check
              </Chip>
            </div>
          )}
        </div>
        <Workshop label="Fact card" className="min-w-[240px] flex-[2] pt-6">
          <h3 className="m-0 mb-2 font-display font-semibold" style={{ fontSize: sizes.body + 2 }}>
            <span aria-hidden="true">📇</span> Fact card
          </h3>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {factCard.map((f, i) =>
              // A line ending in ':' names the source ("Museum page …:"); it is a heading, not a checked fact.
              f.trim().endsWith(':') ? (
                <li key={i} className="font-body font-extrabold" style={{ fontSize: sizes.body }}>
                  {f}
                </li>
              ) : (
                <li key={i} className="flex items-start gap-2 font-body" style={{ fontSize: sizes.body }}>
                  <span aria-hidden="true" className="text-green-t">
                    ✓
                  </span>
                  {f}
                </li>
              ),
            )}
          </ul>
          <button type="button" onClick={() => speak(factCard.join(' '))} aria-label="Hear the fact card" className="mt-2 rounded-full border-2 border-ink bg-sheet px-3 font-bold" style={{ minHeight: sizes.target, minWidth: sizes.target }}>
            <span aria-hidden="true">🔊</span>
          </button>
        </Workshop>
      </div>

      {result && !result.all && <Feedback key={tries.attempts} text={again} tone="oops" speak={speak} host={host} />}
      {tries.showHint && !solved && <Feedback text="The glowing sentences are not on the fact card." tone="hint" speak={speak} host={host} quiet={!!result} />}
      {solved && (
        <>
          <Feedback text={`You checked the answer! ◆ marks the made-up parts. ${explain}`} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, correct: first ?? true })} />
          </div>
        </>
      )}
    </Screen>
  );
}
