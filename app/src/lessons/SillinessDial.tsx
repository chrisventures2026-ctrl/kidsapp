import { useMemo, useRef, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { seededRng } from '../engines/rng';
import { nextWordDistribution, sampleIndex, SILLINESS_STOPS } from '../engines/temperature';
import { Picture } from '../ui/Picture';
import { BigButton, DoneButton, Feedback, Prompt, Screen, SpeakButton, useCompleteOnce } from './kit';
import { play } from '../ui/sound';

type A = Extract<Activity, { type: 'sillinessDial' }>;

/** Faces for the 5 stops: calm → very silly. The raw τ is never shown below age 7. */
const STOP_FACE = ['😐', '🙂', '😄', '😜', '🤪'] as const;
const STOP_WORD = ['not silly', 'a little silly', 'silly', 'very silly', 'super silly'] as const;
/** Builders 'named' stops. */
export const NAMED_STOPS = ['Careful', 'Steady', 'Mixed', 'Playful', 'Wild'] as const;
const SEED = 21;
const TRIES_TO_FINISH = 3;

/**
 * Turn the silliness dial (engines/temperature SILLINESS_STOPS), see the picture bars change, and press Next
 * to let Pip pick what comes after the sentence start. Low = usual picture, high = surprising picture.
 * Done appears after a few Nexts on at least two dial stops.
 */
export default function SillinessDial({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { prompt, sentenceStart, candidates, explain, dialLabels = 'faces' } = activity;
  /** Spoken / aria name for a stop in the current label style. */
  const stopName = (s: number) =>
    dialLabels === 'named' ? NAMED_STOPS[s]! : dialLabels === 'value' ? `temperature ${SILLINESS_STOPS[s]}` : STOP_WORD[s]!;
  const [stop, setStop] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [nexts, setNexts] = useState(0);
  const [stopsTried, setStopsTried] = useState<Set<number>>(() => new Set());
  const rng = useRef(seededRng(SEED));
  const complete = useCompleteOnce(onComplete);

  const tau = SILLINESS_STOPS[stop]!;
  const dist = useMemo(() => nextWordDistribution(candidates, tau), [candidates, tau]);
  const byWord = useMemo(() => new Map(candidates.map((c) => [c.word, c])), [candidates]);
  const maxP = Math.max(...dist.map((d) => d.probability), 0.0001);
  const picked = pick ? byWord.get(pick) : undefined;
  const canFinish = nexts >= TRIES_TO_FINISH && stopsTried.size >= 2;

  const turn = (s: number) => {
    setStop(s);
    play('turn');
    setPick(null);
    speak(stopName(s));
  };
  const next = () => {
    const i = sampleIndex(
      dist.map((d) => d.probability),
      rng.current,
    );
    const w = dist[i]!.word;
    setPick(w);
    setNexts((n) => n + 1);
    setStopsTried((s) => new Set(s).add(stop));
    speak(`${sentenceStart} ${w}!`);
  };

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-card border-[2.5px] border-ink bg-sheet p-5 shadow-sketch">
        <p className="m-0 font-display text-[34px] font-semibold">{sentenceStart}</p>
        <span
          className={`flex h-[120px] w-[120px] items-center justify-center rounded-card border-[2.5px] ${picked ? 'border-ink bg-teal-wash' : 'border-dashed border-[#CFC8B6] bg-[#FBF9F3]'}`}
          aria-label={picked ? picked.word : 'what comes next?'}
          data-testid="next-slot"
          data-word={picked?.word ?? ''}
        >
          {picked ? <Picture id={picked.picture} size={88} label={picked.word} /> : <span className="font-display text-[48px] text-ink-soft">?</span>}
        </span>
        <SpeakButton text={picked ? `${sentenceStart} ${picked.word}` : sentenceStart} speak={speak} />
      </div>

      <div className="flex items-end justify-center gap-5 rounded-card border-[2.5px] border-ink bg-sheet p-5 shadow-sketch" aria-label="How likely each picture is">
        {dist.map((d) => {
          const c = byWord.get(d.word)!;
          return (
            <div key={d.word} className="flex flex-col items-center gap-2" aria-label={`${d.word}`}>
              <div className="flex h-[180px] w-[64px] items-end rounded-[14px] border-2 border-line bg-paper">
                <div
                  className={`w-full rounded-[12px] border-[2.5px] border-ink ${pick === d.word ? 'bg-teal' : 'bg-teal-wash'}`}
                  style={{ height: `${Math.max(4, (d.probability / maxP) * 100)}%` }}
                />
              </div>
              <Picture id={c.picture} size={56} label={d.word} />
            </div>
          );
        })}
      </div>

      {dialLabels === 'value' && (
        <p className="m-0 text-center font-display text-[24px] font-semibold" data-testid="tau">
          Temperature τ = {tau}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3" role="radiogroup" aria-label={dialLabels === 'value' ? 'Temperature' : 'Silliness dial'}>
        {SILLINESS_STOPS.map((_, s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={stop === s}
            aria-label={stopName(s)}
            onClick={() => turn(s)}
            className={`flex items-center justify-center border-[2.5px] border-ink shadow-[0_3px_0_var(--color-ink)] ${
              dialLabels === 'faces' ? 'h-[80px] w-[80px] rounded-full text-[40px]' : 'min-h-[56px] min-w-[96px] rounded-[18px] px-3 font-display text-[22px] font-semibold'
            } ${stop === s ? 'bg-purple-wash outline outline-4 outline-offset-2 outline-purple' : 'bg-sheet'}`}
          >
            {dialLabels === 'faces' ? (
              <span aria-hidden="true">{STOP_FACE[s]}</span>
            ) : dialLabels === 'named' ? (
              NAMED_STOPS[s]
            ) : (
              `τ ${SILLINESS_STOPS[s]}`
            )}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <BigButton tone="blue" onClick={next} label="Next">
          Next <span aria-hidden="true">▶</span>
        </BigButton>
        {canFinish && <DoneButton onClick={() => complete({ hintsUsed: 0, attempts: nexts })} />}
      </div>
      {canFinish && <Feedback text={explain} tone="yay" speak={speak} host={host} quiet />}
    </Screen>
  );
}
