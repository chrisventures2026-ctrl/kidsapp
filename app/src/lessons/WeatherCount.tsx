import { useMemo, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { mode, weatherCounts, WEATHER_TYPES } from '../engines/stats';
import type { WeatherObservation } from '../engines/schemas';
import { Picture } from '../ui/Picture';
import { DoneButton, Feedback, LOOK_AGAIN, Prompt, Screen, SpeakButton, useCompleteOnce, useTries } from './kit';
import { play } from '../ui/sound';

type A = Extract<Activity, { type: 'weatherCount' }>;

const PIC: Record<WeatherObservation, string> = { SUNNY: 'sunny', RAINY: 'rainy', CLOUDY: 'cloudy' };
const WORD: Record<WeatherObservation, string> = { SUNNY: 'sunny', RAINY: 'rainy', CLOUDY: 'cloudy' };

const listWords = (ws: WeatherObservation[]) =>
  ws.length <= 1 ? WORD[ws[0]!] : `${ws.slice(0, -1).map((w) => WORD[w]).join(', ')} and ${WORD[ws[ws.length - 1]!]}`;

/**
 * Tally each day's weather into a picture column (one tap per day), then tap the weather we saw most.
 * Counts and the most common come from engines/stats (weatherCounts, mode). A tie accepts any tied answer.
 */
export default function WeatherCount({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { prompt, days, explain } = activity;
  const [i, setI] = useState(0); // next day to tally
  const [look, setLook] = useState<WeatherObservation | null>(null);
  const [lookTick, setLookTick] = useState(0);
  const [picked, setPicked] = useState<WeatherObservation | null>(null);
  const [first, setFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const tallied = days.slice(0, i);
  const counts = weatherCounts(tallied);
  const tallying = i < days.length;
  const result = useMemo(() => mode(weatherCounts(days)), [days]);
  const best: WeatherObservation[] = result.kind === 'single' ? [result.value] : result.kind === 'tie' ? result.values : [];
  const solved = !tallying && (best.length === 0 || (picked !== null && best.includes(picked)));

  const tapColumn = (w: WeatherObservation) => {
    if (solved) return;
    tries.attempt();
    if (tallying) {
      if (days[i] === w) {
        speak(WORD[w]);
        play('place', i);
        setLook(null);
        setI((n) => n + 1);
      } else {
        tries.miss();
        setLook(w);
        setLookTick((t) => t + 1);
      }
      return;
    }
    const ok = best.includes(w);
    if (!first) setFirst({ answer: w, correct: ok });
    if (ok) {
      setPicked(w);
      setLook(null);
    } else {
      tries.miss();
      setLook(w);
      setLookTick((t) => t + 1);
    }
  };

  const hintCol: WeatherObservation | null = tries.showHint && !solved ? (tallying ? days[i]! : best[0] ?? null) : null;
  const hintText = tallying ? `Look at the day with the glowing ring. It is ${WORD[days[i]!]}.` : 'Find the tallest pile of pictures.';
  const askText = tallying ? null : 'Which weather did we see the most? Tap it.';
  const doneText =
    result.kind === 'tie'
      ? `${listWords(best)} are tied! They came the same number of times. ${explain}`
      : best.length
        ? `Yes! We saw ${WORD[best[0]!]} the most. ${explain}`
        : explain;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap justify-center gap-3" aria-label="Days">
        {days.map((d, k) => (
          <span
            key={k}
            aria-label={`Day ${k + 1}: ${WORD[d]}${k < i ? ', counted' : ''}`}
            className={`flex h-[88px] w-[88px] flex-col items-center justify-center rounded-[18px] border-[2.5px] border-ink ${
              k === i ? `bg-blue-wash outline outline-4 outline-offset-2 ${hintCol ? 'outline-amber-t outline-dashed' : 'outline-blue'}` : k < i ? 'bg-paper opacity-45' : 'bg-sheet'
            }`}
          >
            <Picture id={PIC[d]} size={48} label={WORD[d]} />
            <span className="font-body text-[14px] font-bold text-ink-soft">{k + 1}</span>
          </span>
        ))}
      </div>
      {askText && <Prompt text={askText} speak={speak} host={host} mood="think" />}
      <div className="grid grid-cols-3 gap-4">
        {WEATHER_TYPES.map((w) => {
          const n = counts[w];
          const state =
            solved && best.includes(w)
              ? 'bg-green-wash outline outline-4 outline-offset-2 outline-green'
              : look === w
                ? 'bg-amber-wash outline outline-4 outline-offset-2 outline-amber'
                : hintCol === w
                  ? 'bg-amber-wash outline outline-4 outline-dashed outline-offset-2 outline-amber-t'
                  : 'bg-sheet';
          return (
            <button
              key={w}
              type="button"
              onClick={() => tapColumn(w)}
              aria-label={`${WORD[w]}, ${n}`}
              className={`flex min-h-[300px] flex-col-reverse items-center gap-1 rounded-card border-[2.5px] border-ink p-3 shadow-sketch ${state}`}
            >
              <span className="mt-2 flex items-center gap-2 font-display text-[24px] font-semibold">
                <Picture id={PIC[w]} size={56} label={WORD[w]} />
              </span>
              {Array.from({ length: n }, (_, k) => (
                <Picture key={k} id={PIC[w]} size={36} />
              ))}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-4" aria-hidden="true">
        {WEATHER_TYPES.map((w) => (
          <div key={w} className="flex justify-center">
            <SpeakButton text={WORD[w]} speak={speak} />
          </div>
        ))}
      </div>
      {look && !solved && (
        <Feedback key={lookTick} text={hintCol ? `${LOOK_AGAIN} ${hintText}` : LOOK_AGAIN} tone="oops" speak={speak} host={host} />
      )}
      {hintCol && <Feedback text={hintText} tone="hint" speak={speak} host={host} quiet={!!look} />}
      {solved && (
        <>
          <Feedback text={doneText} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, answer: first?.answer, correct: first?.correct })} />
          </div>
        </>
      )}
    </Screen>
  );
}
