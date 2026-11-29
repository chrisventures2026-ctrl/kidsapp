import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import RobotBoard, { ArrowBlock, PlanStrip } from './RobotBoard';
import { BigButton, DoneButton, Feedback, Prompt, Screen, useCompleteOnce, useTries } from './kit';
import { ARROW_WORD, programToStrip, runMessage, runStrip, type StripItem, type StripRun } from './robot';

type A = Extract<Activity, { type: 'robotFix' }>;

/**
 * Pip's plan has one wrong block. Go shows the bump; the child taps a block, picks a new arrow, then Go.
 * Any edit that reaches the star counts (the engine decides); the hint outlines `bugIndex`.
 */
export default function RobotFix({ activity, host, onComplete, speak, reducedMotion }: ActivityProps<A>) {
  const { level, program, bugIndex, palette, hint } = activity;
  const [strip, setStrip] = useState<StripItem[]>(() => programToStrip(program));
  const [selected, setSelected] = useState<number | null>(null);
  const [run, setRun] = useState<StripRun | null>(null);
  const [runId, setRunId] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [activeItem, setActiveItem] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<ReturnType<typeof runMessage> | null>(null);
  const [edited, setEdited] = useState(false);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);
  const success = outcome?.tone === 'yay';

  const go = () => {
    if (playing) return;
    const r = runStrip(level, strip, '3-4');
    if (edited) tries.attempt();
    setSelected(null);
    setOutcome(null);
    setRun(r);
    setRunId((n) => n + 1);
    setPlaying(true);
  };
  const finished = () => {
    setPlaying(false);
    setActiveItem(null);
    if (!run) return;
    const msg = runMessage(run);
    // The first run shows the bug: not a miss. Later failed runs after an edit are.
    if (msg.tone === 'oops' && edited) tries.miss();
    setOutcome(msg);
  };
  const pick = (i: number) => {
    if (playing || success) return;
    setSelected(i);
    speak('Which arrow should it be?');
  };
  const replace = (dir: StripItem['dir']) => {
    if (selected === null) return;
    speak(ARROW_WORD[dir]);
    setStrip((s) => s.map((b, j) => (j === selected ? { ...b, dir } : b)));
    setSelected(null);
    setEdited(true);
    setRun(null);
    setOutcome(null);
  };

  return (
    <Screen>
      <Prompt text="Pip's plan has a bug. Press Go to watch, then tap the arrow to fix." speak={speak} host={host} />
      <div className="flex flex-wrap items-start gap-5">
        <div className="rounded-card border-[2.5px] border-ink bg-sheet p-4 shadow-sketch">
          <RobotBoard
            level={level}
            trace={run?.result.trace ?? null}
            runId={runId}
            reducedMotion={reducedMotion}
            onStep={(i) => setActiveItem(run?.stepItem[i] ?? null)}
            onFinished={finished}
            bumped={outcome ? run?.bumped : null}
            maxSize={500}
          />
        </div>
        <div className="flex min-w-[320px] flex-1 flex-col gap-4">
          <PlanStrip>
            {strip.map((s, i) => (
              <ArrowBlock
                key={i}
                dir={s.dir}
                times={s.times}
                step={i + 1}
                onClick={success || playing ? undefined : () => pick(i)}
                state={
                  activeItem === i
                    ? 'active'
                    : selected === i
                      ? 'selected'
                      : outcome && !success && run?.failItem === i
                        ? 'look'
                        : tries.showHint && i === bugIndex && !success
                          ? 'hint'
                          : 'idle'
                }
              />
            ))}
          </PlanStrip>
          {selected !== null && (
            <div className="flex flex-wrap gap-3 rounded-card border-[2.5px] border-ink bg-blue-wash p-3" aria-label="Pick a new arrow">
              {palette.map((d) => (
                <ArrowBlock key={d} dir={d} onClick={() => replace(d)} label={`Change to ${ARROW_WORD[d]}`} />
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {success ? (
              <DoneButton onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: Math.max(1, tries.attempts), correct: true })} />
            ) : (
              <BigButton tone="go" onClick={go} disabled={playing} label="Go">
                <span aria-hidden="true">●</span> Go
              </BigButton>
            )}
          </div>
          {outcome && <Feedback text={success ? 'You fixed the bug! Pip reached the star.' : tries.showHint && edited ? `${outcome.text} ${hint}` : outcome.text} tone={outcome.tone} speak={speak} host={host} />}
          {tries.showHint && !success && <Feedback text={hint} tone="hint" speak={speak} host={host} quiet />}
        </div>
      </div>
    </Screen>
  );
}
