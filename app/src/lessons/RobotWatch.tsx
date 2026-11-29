import { useMemo, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import type { Cell } from '../engines/robotEngine';
import RobotBoard, { ArrowBlock, PlanStrip } from './RobotBoard';
import { DoneButton, Feedback, LOOK_AGAIN, Prompt, Screen, useCompleteOnce, useTries } from './kit';
import { programToStrip, runStrip } from './robot';

const WATCH_HINT = 'Follow each arrow with your finger, one step at a time.';

type A = Extract<Activity, { type: 'robotWatch' }>;

/** Predict where Pip will stop: tap a "?" square, then watch Pip run the plan. */
export default function RobotWatch({ activity, host, onComplete, speak, reducedMotion }: ActivityProps<A>) {
  const { level, program, question, choices } = activity;
  const strip = useMemo(() => programToStrip(program), [program]);
  const outcome = useMemo(() => runStrip(level, strip, '3-4'), [level, strip]);
  const end = outcome.result.final;
  const [pick, setPick] = useState<Cell | null>(null);
  const [runId, setRunId] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [activeItem, setActiveItem] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<'right' | 'again' | null>(null);
  const [firstAnswer, setFirstAnswer] = useState<{ answer: string; correct: boolean } | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;

  const choose = (c: Cell) => {
    if (playing || verdict === 'right') return;
    setPick(c);
    setVerdict(null);
    tries.attempt();
    if (!firstAnswer) setFirstAnswer({ answer: `${c.x},${c.y}`, correct: same(c, end) });
    setPlaying(true);
    setRunId((n) => n + 1);
  };
  const finished = () => {
    setPlaying(false);
    setActiveItem(null);
    if (!pick) return;
    if (same(pick, end)) setVerdict('right');
    else {
      tries.miss();
      setVerdict('again');
    }
  };

  const marks = [
    ...(pick && verdict !== 'right' ? [{ cell: pick, tone: verdict === 'again' ? ('look' as const) : ('pick' as const) }] : []),
    ...(verdict === 'right' ? [{ cell: end, tone: 'right' as const }] : []),
  ];

  return (
    <Screen>
      <Prompt text={question} speak={speak} host={host} />
      <div className="flex flex-wrap items-start gap-5">
        <div className="rounded-card border-[2.5px] border-ink bg-sheet p-4 shadow-sketch">
          <RobotBoard
            level={level}
            trace={runId > 0 ? outcome.result.trace : null}
            runId={runId}
            reducedMotion={reducedMotion}
            onStep={(i) => setActiveItem(outcome.stepItem[i] ?? null)}
            onFinished={runId > 0 ? finished : undefined}
            tappable={playing || verdict === 'right' ? [] : choices}
            onTapCell={choose}
            marks={marks}
            hideGoal
            maxSize={520}
          />
        </div>
        <div className="flex min-w-[320px] flex-1 flex-col gap-4">
          <PlanStrip>
            {strip.map((s, i) => (
              <ArrowBlock key={i} dir={s.dir} times={s.times} step={i + 1} state={activeItem === i ? 'active' : 'idle'} />
            ))}
          </PlanStrip>
          {verdict === 'right' && (
            <>
              <Feedback text="Yes! You followed the arrows. That's where Pip stopped." tone="yay" speak={speak} host={host} />
              <DoneButton
                onClick={() =>
                  complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, answer: firstAnswer?.answer, correct: firstAnswer?.correct })
                }
              />
            </>
          )}
          {verdict === 'again' && <Feedback text={`${LOOK_AGAIN} Pip stopped somewhere else. Tap a square to try again.${tries.showHint ? ' ' + WATCH_HINT : ''}`} tone="oops" speak={speak} host={host} />}
          {tries.showHint && verdict !== 'right' && (
            <Feedback text={WATCH_HINT} tone="hint" speak={speak} host={host} quiet={verdict === 'again'} />
          )}
        </div>
      </div>
    </Screen>
  );
}
