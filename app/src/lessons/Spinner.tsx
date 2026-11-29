import { useRef, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { seededRng } from '../engines/rng';
import { mode as modeOf, spin, totalCount, WEATHER_TYPES, type WeatherCounts } from '../engines/stats';
import type { WeatherObservation } from '../engines/schemas';
import { Picture } from '../ui/Picture';
import { Chip, sizesFor, Workshop } from './bkit';
import { DoneButton, Feedback, Prompt, Screen, useCompleteOnce } from './kit';
import { play } from '../ui/sound';

type A = Extract<Activity, { type: 'spinner' }>;

const PIC: Record<WeatherObservation, string> = { SUNNY: 'sunny', RAINY: 'rainy', CLOUDY: 'cloudy' };
const WORD: Record<WeatherObservation, string> = { SUNNY: 'Sunny', RAINY: 'Rainy', CLOUDY: 'Cloudy' };
const FILL: Record<WeatherObservation, string> = { SUNNY: 'var(--color-amber)', RAINY: 'var(--color-blue)', CLOUDY: '#A1A1AA' };
const SPIN_MS = 900;

const pct = (n: number, d: number) => (d === 0 ? 0 : Math.round((n / d) * 100));

/** Wedge start/end angles (degrees, clockwise from the top) for each weather. */
function wedges(counts: WeatherCounts) {
  const n = totalCount(counts);
  let a = 0;
  return WEATHER_TYPES.filter((w) => counts[w] > 0).map((w) => {
    const span = (counts[w] / n) * 360;
    const out = { w, from: a, to: a + span };
    a += span;
    return out;
  });
}

const polar = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: 100 + r * Math.cos(rad), y: 100 + r * Math.sin(rad) };
};

/**
 * Probability spinner (engines/stats spin): guess the weather, spin, watch the tally bars.
 * After `spins` spins the tally settles near the wheel's shares (law of large numbers, simple % for Builders).
 */
export default function Spinner({ activity, host, onComplete, speak, reducedMotion, division }: ActivityProps<A>) {
  const { prompt, counts, spins, explain } = activity;
  const sizes = sizesFor(division ?? 'builders');
  const rng = useRef(seededRng(Date.now() & 0x7fffffff));
  const [guess, setGuess] = useState<WeatherObservation | null>(null);
  const [tally, setTally] = useState<WeatherCounts>({ SUNNY: 0, RAINY: 0, CLOUDY: 0 });
  const [angle, setAngle] = useState(0);
  const [last, setLast] = useState<WeatherObservation | null>(null);
  const [firstMatch, setFirstMatch] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const complete = useCompleteOnce(onComplete);

  const n = totalCount(counts);
  const done = totalCount(tally);
  const finished = done >= spins;
  const wd = wedges(counts);
  const top = modeOf(counts);
  const likely = top.kind === 'single' ? top.value : null;

  const spinOnce = (): WeatherObservation | null => {
    if (!guess) return null;
    const r = spin(counts, guess, rng.current);
    if (!r) return null;
    return r.drawn;
  };

  const doSpin = (times: number) => {
    if (!guess || busy || finished) return;
    const k = Math.min(times, spins - done);
    const drawn: WeatherObservation[] = [];
    for (let i = 0; i < k; i++) {
      const d = spinOnce();
      if (d) drawn.push(d);
    }
    if (drawn.length === 0) return;
    play('whoosh');
    const lastDrawn = drawn[drawn.length - 1]!;
    if (firstMatch === null) setFirstMatch(drawn[0] === guess);
    // Point the wheel so the arrow (at the top) lands inside the drawn wedge.
    const w = wd.find((x) => x.w === lastDrawn)!;
    const inside = w.from + (w.to - w.from) * (0.2 + 0.6 * rng.current());
    setAngle((a) => a - (a % 360) + 360 * 3 + (360 - inside));
    const apply = () => {
      setTally((t) => {
        const next = { ...t };
        for (const d of drawn) next[d] += 1;
        return next;
      });
      setLast(lastDrawn);
      setBusy(false);
      if (k === 1) speak(WORD[lastDrawn]);
    };
    if (reducedMotion) apply();
    else {
      setBusy(true);
      window.setTimeout(apply, SPIN_MS);
    }
  };

  const pickGuess = (w: WeatherObservation) => {
    if (done > 0) return;
    setGuess(w);
    speak(`${WORD[w]}. Now spin!`);
  };

  const maxBar = Math.max(1, ...WEATHER_TYPES.map((w) => tally[w]));
  const settle = WEATHER_TYPES.filter((w) => counts[w] > 0)
    .map((w) => `${WORD[w]}: ${pct(tally[w], done)}% of spins, ${pct(counts[w], n)}% of the wheel`)
    .join('. ');
  const guessCopy =
    guess && likely
      ? guess === likely
        ? `You guessed ${WORD[guess]}. It has the biggest part of the wheel, so it comes up most.`
        : `You guessed ${WORD[guess]}. ${WORD[likely]} has the biggest part of the wheel, so it comes up most.`
      : '';

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap items-start gap-5">
        <Workshop label="Weather spinner" className="flex flex-col items-center gap-3">
          <div className="relative pt-3">
            <svg width={260} height={270} viewBox="0 -10 200 210" role="img" aria-label="Weather spinner" data-testid="wheel">
              <path d="M100 -6 L110 12 L90 12 Z" fill="var(--color-ink)" />
              <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '100px 100px', transition: reducedMotion ? 'none' : `transform ${SPIN_MS}ms cubic-bezier(.2,.8,.3,1)` }}>
                {wd.length === 1 ? (
                  <circle cx={100} cy={100} r={88} fill={FILL[wd[0]!.w]} stroke="var(--color-ink)" strokeWidth={3} />
                ) : (
                  wd.map(({ w, from, to }) => {
                    const a = polar(from, 88);
                    const b = polar(to, 88);
                    const large = to - from > 180 ? 1 : 0;
                    return <path key={w} d={`M100 100 L${a.x} ${a.y} A88 88 0 ${large} 1 ${b.x} ${b.y} Z`} fill={FILL[w]} stroke="var(--color-ink)" strokeWidth={3} />;
                  })
                )}
                {wd.map(({ w, from, to }) => {
                  const c = polar((from + to) / 2, 56);
                  return (
                    <text fill="var(--color-ink)" key={w} x={c.x} y={c.y + 9} textAnchor="middle" fontSize={26}>
                      {w === 'SUNNY' ? '☀️' : w === 'RAINY' ? '🌧️' : '☁️'}
                    </text>
                  );
                })}
              </g>
              <circle cx={100} cy={100} r={9} fill="var(--color-sheet)" stroke="var(--color-ink)" strokeWidth={3} />
            </svg>
          </div>
          <div className="font-body font-bold text-ink-soft" style={{ fontSize: sizes.body - 2 }}>
            Wheel: {WEATHER_TYPES.filter((w) => counts[w] > 0).map((w) => `${counts[w]} ${WORD[w].toLowerCase()}`).join(', ')}
          </div>
        </Workshop>

        <div className="flex min-w-[320px] flex-1 flex-col gap-4">
          <div>
            <p className="m-0 mb-2 font-display font-semibold" style={{ fontSize: sizes.body + 2 }}>
              {guess ? 'Your guess' : 'Which comes up most? Guess!'}
            </p>
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Your guess">
              {WEATHER_TYPES.map((w) => (
                <Chip key={w} sizes={sizes} label={WORD[w]} pressed={guess === w} state={guess === w ? 'selected' : 'idle'} disabled={done > 0 && guess !== w} onClick={() => pickGuess(w)} testId={`guess-${w}`}>
                  <Picture id={PIC[w]} size={Math.round(sizes.pic * 0.8)} label={WORD[w]} /> {WORD[w]}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Chip sizes={sizes} tone="blue" onClick={() => doSpin(1)} disabled={!guess || busy || finished} label="Spin">
              <span aria-hidden="true">↻</span> Spin
            </Chip>
            <Chip sizes={sizes} tone="purple" onClick={() => doSpin(10)} disabled={!guess || busy || finished} label="Spin 10 times">
              <span aria-hidden="true">↻</span> ×10
            </Chip>
            <span className="font-body font-bold" style={{ fontSize: sizes.body }} data-testid="spin-count">
              {done} / {spins} spins
            </span>
          </div>

          <div className="flex items-end gap-5 rounded-card border-[2.5px] border-ink bg-sheet p-4 shadow-sketch" aria-label="Tally">
            {WEATHER_TYPES.map((w) => (
              <div key={w} className="flex flex-col items-center gap-1" aria-label={`${WORD[w]}: ${tally[w]}`} data-testid={`tally-${w}`} data-count={tally[w]}>
                <span className="font-display text-[20px] font-semibold">{tally[w]}</span>
                <div className="flex h-[150px] w-[64px] items-end rounded-[14px] border-2 border-line bg-paper">
                  <div
                    className={`w-full rounded-[12px] border-[2.5px] border-ink ${last === w ? 'opacity-100' : 'opacity-80'}`}
                    style={{ height: `${(tally[w] / maxBar) * 100}%`, background: FILL[w], minHeight: tally[w] ? 6 : 0 }}
                  />
                </div>
                <Picture id={PIC[w]} size={40} label={WORD[w]} />
                {done > 0 && <span className="font-body text-[16px] font-bold text-ink-soft">{pct(tally[w], done)}%</span>}
              </div>
            ))}
          </div>

          {last && !finished && done === 1 && guessCopy && <Feedback text={guessCopy} tone="info" speak={speak} host={host} />}
          {finished && (
            <>
              <Feedback text={`Look! After ${done} spins the tally is close to the wheel. ${settle}. ${explain}`} tone="yay" speak={speak} host={host} />
              <div>
                <DoneButton
                  onClick={() => complete({ hintsUsed: 0, attempts: done, answer: guess ?? undefined, correct: likely ? guess === likely : firstMatch ?? undefined })}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </Screen>
  );
}
