import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import RobotBoard, { ArrowBlock, PlanStrip } from './RobotBoard';
import { BigButton, DoneButton, Feedback, Prompt, Screen, useCompleteOnce, useTries } from './kit';
import { ARROW_WORD, runMessage, runStrip, type StripItem, type StripRun } from './robot';

type A = Extract<Activity, { type: 'robotBuild' }>;

export default function RobotBuild({ activity, host, onComplete, speak, reducedMotion }: ActivityProps<A>) {
  const { level, palette, maxBlocks, allowRepeat, hint } = activity;
  const [strip, setStrip] = useState<StripItem[]>([]);
  const [run, setRun] = useState<StripRun | null>(null);
  const [runId, setRunId] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [activeItem, setActiveItem] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<ReturnType<typeof runMessage> | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const editable = !playing && !outcome?.tone.startsWith('yay');
  const reset = () => {
    setRun(null);
    setOutcome(null);
    setActiveItem(null);
  };

  const add = (dir: StripItem['dir']) => {
    if (!editable || strip.length >= maxBlocks) return;
    speak(ARROW_WORD[dir]);
    reset();
    setStrip((s) => [...s, { dir, times: 1 }]);
  };
  const removeAt = (i: number) => {
    if (!editable) return;
    reset();
    setStrip((s) => s.filter((_, j) => j !== i));
  };
  const toggleRepeat = () => {
    if (!editable || strip.length === 0) return;
    reset();
    setStrip((s) => {
      const last = s[s.length - 1]!;
      const times: StripItem['times'] = last.times === 1 ? 2 : last.times === 2 ? 3 : 1;
      speak(times === 1 ? 'No repeat' : `Repeat ${times} times`);
      return [...s.slice(0, -1), { ...last, times }];
    });
  };
  const go = () => {
    if (playing || strip.length === 0) return;
    const r = runStrip(level, strip, '3-4');
    tries.attempt();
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
    if (msg.tone === 'oops') tries.miss();
    setOutcome(msg);
  };

  const success = outcome?.tone === 'yay';
  const instruction = 'Help Pip get to the star. Tap arrows to make a plan, then press Go.';

  return (
    <Screen>
      <Prompt text={instruction} speak={speak} host={host} />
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
          <div className="flex flex-wrap gap-3" aria-label="Arrow blocks">
            {palette.map((d) => (
              <ArrowBlock key={d} dir={d} onClick={() => add(d)} label={`Add ${ARROW_WORD[d]}`} />
            ))}
            {allowRepeat && (
              <BigButton tone="purple" onClick={toggleRepeat} disabled={!editable || strip.length === 0} label="Repeat the last arrow" className="min-h-[82px]">
                <span aria-hidden="true">↻</span> ×2 ×3
              </BigButton>
            )}
          </div>
          <PlanStrip empty={strip.length === 0 ? '…' : undefined}>
            {strip.map((s, i) => (
              <ArrowBlock
                key={i}
                dir={s.dir}
                times={s.times}
                step={i + 1}
                onClick={editable ? () => removeAt(i) : undefined}
                state={activeItem === i ? 'active' : outcome && !success && run?.failItem === i ? 'look' : 'idle'}
              />
            ))}
          </PlanStrip>
          <div className="flex flex-wrap items-center gap-3">
            {success ? (
              <DoneButton onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, correct: true })} />
            ) : (
              <>
                <BigButton tone="go" onClick={go} disabled={playing || strip.length === 0} label="Go">
                  <span aria-hidden="true">●</span> Go
                </BigButton>
                <BigButton onClick={() => strip.length && removeAt(strip.length - 1)} disabled={!editable || strip.length === 0} label="Undo">
                  <span aria-hidden="true">⌫</span>
                </BigButton>
              </>
            )}
          </div>
          {outcome && <Feedback text={outcome.tone === 'oops' && tries.showHint ? `${outcome.text} ${hint}` : outcome.text} tone={outcome.tone} speak={speak} host={host} />}
          {tries.showHint && !success && <Feedback text={hint} tone="hint" speak={speak} host={host} quiet />}
        </div>
      </div>
    </Screen>
  );
}
