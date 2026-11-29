import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { BigButton, DoneButton, Feedback, LOOK_AGAIN, PictureCard, Prompt, Screen, useCompleteOnce, useTries } from './kit';

const TAP_HINT = 'Look at the glowing picture.';

type A = Extract<Activity, { type: 'tapChoice' }>;

/**
 * Tap the right picture. Multi-select (correct.length > 1) toggles cards and adds a Check button.
 * `answer`/`correct` in the result describe the FIRST try (for checkpoints); retries are unlimited.
 */
export default function TapChoice({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { prompt, choices, correct, explain } = activity;
  const multi = correct.length > 1;
  const [picked, setPicked] = useState<string[]>([]);
  const [look, setLook] = useState<string[]>([]);
  const [lookTick, setLookTick] = useState(0);
  const [solved, setSolved] = useState(false);
  const [first, setFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);
  const isRight = (ids: string[]) => ids.length === correct.length && ids.every((id) => correct.includes(id));

  const check = (ids: string[]) => {
    tries.attempt();
    const ok = isRight(ids);
    if (!first) setFirst({ answer: ids.join(','), correct: ok });
    if (ok) {
      setSolved(true);
      setLook([]);
    } else {
      tries.miss();
      setLook(multi ? ids.filter((id) => !correct.includes(id)) : ids);
      setLookTick((t) => t + 1);
    }
  };

  const tap = (id: string) => {
    if (solved) return;
    if (!multi) {
      setPicked([id]);
      check([id]);
      return;
    }
    setLook([]);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  const hintId = tries.showHint && !solved ? correct.find((id) => !picked.includes(id) || look.includes(id)) ?? correct[0] : null;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap justify-center gap-5">
        {choices.map((c) => (
          <PictureCard
            key={c.id}
            choice={c}
            size={120}
            speak={speak}
            onClick={() => tap(c.id)}
            state={
              solved && correct.includes(c.id)
                ? 'right'
                : look.includes(c.id)
                  ? 'look'
                  : hintId === c.id
                    ? 'hint'
                    : picked.includes(c.id)
                      ? 'selected'
                      : 'idle'
            }
          />
        ))}
      </div>
      {multi && !solved && (
        <div>
          <BigButton tone="go" onClick={() => check(picked)} disabled={picked.length === 0} label="Check">
            <span aria-hidden="true">●</span> Check
          </BigButton>
        </div>
      )}
      {look.length > 0 && !solved && <Feedback key={lookTick} text={hintId ? `${LOOK_AGAIN} ${TAP_HINT}` : LOOK_AGAIN} tone="oops" speak={speak} host={host} />}
      {hintId && <Feedback text={TAP_HINT} tone="hint" speak={speak} host={host} quiet={look.length > 0} />}
      {solved && (
        <>
          <Feedback text={explain} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton
              onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, answer: first?.answer, correct: first?.correct })}
            />
          </div>
        </>
      )}
    </Screen>
  );
}
