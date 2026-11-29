import { useMemo, useRef, useState, type PointerEvent } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { displayTemperature, fitLine, fToC, predictCups } from '../engines/regression';
import { Picture } from '../ui/Picture';
import { Chip, sizesFor, Workshop } from './bkit';
import { DoneButton, Feedback, LOOK_AGAIN, Prompt, Screen, useCompleteOnce, useTries } from './kit';

type A = Extract<Activity, { type: 'trendLine' }>;

const W = 460;
const H = 300;
const PAD = { l: 48, r: 16, t: 16, b: 44 };

/** Three distinct answer chips around the line's prediction. */
export function cupChoices(right: number): number[] {
  const lo = Math.max(0, Math.round(right * 0.6));
  const hi = Math.round(right * 1.4) + 2;
  const set = [right, lo === right ? Math.max(0, right - 3) : lo, hi === right ? right + 3 : hi];
  const uniq = [...new Set(set)];
  while (uniq.length < 3) uniq.push(Math.max(...uniq) + 3);
  return uniq.sort((a, b) => a - b);
}

/**
 * Lemonade stand trend line (engines/regression fitLine/predictCups, °F canonical).
 * Tap each day's card to place its point (dots can be dragged up/down to explore), the line appears from 2 points,
 * a temperature slider reads the line, then the child answers "how many cups at predictAtF?".
 */
export default function TrendLine({ activity, host, onComplete, speak, division }: ActivityProps<A>) {
  const { prompt, points, predictAtF, explain } = activity;
  const sizes = sizesFor(division ?? 'builders');
  const [unit, setUnit] = useState<'F' | 'C'>(activity.unit);
  const [placed, setPlaced] = useState<(number | null)[]>(() => points.map(() => null)); // cups per point (dragged value) or null
  const [sliderF, setSliderF] = useState(() => Math.round(points.reduce((a, p) => a + p.tempF, 0) / Math.max(1, points.length)));
  const [pick, setPick] = useState<number | null>(null);
  const [first, setFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const [right, setRight] = useState(false);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<number | null>(null);

  const temps = [...points.map((p) => p.tempF), predictAtF];
  const xMin = Math.floor((Math.min(...temps) - 5) / 5) * 5;
  const xMax = Math.ceil((Math.max(...temps) + 5) / 5) * 5;
  const yMax = Math.max(10, Math.ceil((Math.max(...points.map((p) => p.cups)) * 1.4) / 10) * 10);
  const sx = (f: number) => PAD.l + ((f - xMin) / (xMax - xMin)) * (W - PAD.l - PAD.r);
  const sy = (c: number) => H - PAD.b - (c / yMax) * (H - PAD.t - PAD.b);

  const live = placed.flatMap((c, i) => (c === null ? [] : [{ x: points[i]!.tempF, y: c }]));
  const fit = useMemo(() => fitLine(live), [live.map((p) => `${p.x}:${p.y}`).join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const allPlaced = placed.every((c) => c !== null);
  // The question uses the real data line (dragging dots is for exploring).
  const dataFit = useMemo(() => fitLine(points.map((p) => ({ x: p.tempF, y: p.cups }))), [points]);
  const answer = dataFit ? predictCups(dataFit, predictAtF) : 0;
  const choices = useMemo(() => cupChoices(answer), [answer]);
  const t = (f: number) => displayTemperature(f, unit);

  const place = (i: number) => {
    if (placed[i] !== null) return;
    const p = points[i]!;
    speak(`${t(p.tempF)}, ${p.cups} cups`);
    setPlaced((xs) => xs.map((c, j) => (j === i ? p.cups : c)));
  };
  const resetDots = () => setPlaced(points.map((p) => p.cups));

  const onMove = (e: PointerEvent) => {
    if (drag.current === null || !svg.current) return;
    const r = svg.current.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * H;
    const cups = Math.max(0, Math.min(yMax, Math.round(((H - PAD.b - y) / (H - PAD.t - PAD.b)) * yMax)));
    const i = drag.current;
    setPlaced((xs) => xs.map((c, j) => (j === i ? cups : c)));
  };

  const choose = (n: number) => {
    if (right) return;
    tries.attempt();
    setPick(n);
    const ok = n === answer;
    if (!first) setFirst({ answer: String(n), correct: ok });
    if (ok) setRight(true);
    else tries.miss();
  };

  const moved = placed.some((c, i) => c !== null && c !== points[i]!.cups);
  const sliderCups = fit ? predictCups(fit, sliderF) : null;
  const question = `About how many cups at ${t(predictAtF)}?`;
  const hintText = `Slide to ${t(predictAtF)} and read the line.`;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap items-start gap-5">
        <Workshop label="Lemonade chart" className="pt-6">
          <svg
            ref={svg}
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={fit ? `Trend line: cups go ${fit.slope >= 0 ? 'up' : 'down'} when it is hotter` : 'Chart of cups and temperature'}
            data-testid="trend-chart"
            className="max-w-full touch-none"
            onPointerMove={onMove}
            onPointerUp={() => (drag.current = null)}
            onPointerLeave={() => (drag.current = null)}
          >
            <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth={2} />
            {Array.from({ length: 5 }, (_, k) => (yMax / 4) * k).map((c) => (
              <g key={c}>
                <line x1={PAD.l} x2={W - PAD.r} y1={sy(c)} y2={sy(c)} stroke="var(--color-line)" />
                <text x={PAD.l - 8} y={sy(c) + 5} textAnchor="end" fontSize={14} fill="var(--color-ink-soft)">
                  {Math.round(c)}
                </text>
              </g>
            ))}
            {Array.from({ length: Math.floor((xMax - xMin) / 10) + 1 }, (_, k) => xMin + k * 10).map((f) => (
              <text key={f} x={sx(f)} y={H - PAD.b + 20} textAnchor="middle" fontSize={14} fill="var(--color-ink-soft)">
                {unit === 'F' ? Math.round(f) : Math.round(fToC(f))}°
              </text>
            ))}
            <text x={(W + PAD.l) / 2} y={H - 6} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-ink)">
              Temperature (°{unit})
            </text>
            <text x={14} y={PAD.t + 6} fontSize={15} fontWeight={700} fill="var(--color-ink)">
              🥤
            </text>
            {fit && (
              <line
                data-testid="trend-line"
                x1={sx(xMin)}
                y1={sy(Math.max(0, fit.slope * xMin + fit.intercept))}
                x2={sx(xMax)}
                y2={sy(Math.max(0, fit.slope * xMax + fit.intercept))}
                stroke="var(--color-purple)"
                strokeWidth={4}
                strokeLinecap="round"
              />
            )}
            {fit && sliderCups !== null && (
              <g aria-hidden="true">
                <line x1={sx(sliderF)} x2={sx(sliderF)} y1={sy(0)} y2={sy(sliderCups)} stroke="var(--color-amber-t)" strokeWidth={2.5} strokeDasharray="6 5" />
                <circle cx={sx(sliderF)} cy={sy(sliderCups)} r={9} fill="var(--color-amber)" stroke="var(--color-ink)" strokeWidth={2.5} />
              </g>
            )}
            {placed.map((c, i) =>
              c === null ? null : (
                <circle
                  key={i}
                  data-testid={`dot-${i}`}
                  cx={sx(points[i]!.tempF)}
                  cy={sy(c)}
                  r={13}
                  fill="var(--color-blue)"
                  stroke="var(--color-ink)"
                  strokeWidth={2.5}
                  style={{ cursor: 'ns-resize' }}
                  onPointerDown={(e) => {
                    drag.current = i;
                    (e.target as Element).setPointerCapture?.(e.pointerId);
                  }}
                />
              ),
            )}
          </svg>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-body text-[16px] font-bold text-ink-soft">Unit</span>
            {(['F', 'C'] as const).map((u) => (
              <Chip key={u} sizes={sizes} pressed={unit === u} state={unit === u ? 'selected' : 'idle'} onClick={() => setUnit(u)} label={u === 'F' ? 'Fahrenheit' : 'Celsius'}>
                °{u}
              </Chip>
            ))}
            {moved && (
              <Chip sizes={sizes} onClick={resetDots} label="Put the dots back">
                ⟲ Dots back
              </Chip>
            )}
          </div>
        </Workshop>

        <div className="flex min-w-[300px] flex-1 flex-col gap-4">
          <div className="flex flex-wrap gap-2" aria-label="Days at the stand">
            {points.map((p, i) => (
              <Chip key={i} sizes={sizes} onClick={() => place(i)} state={placed[i] !== null ? 'right' : 'idle'} label={`${t(p.tempF)}, ${p.cups} cups`} testId={`point-${i}`}>
                <Picture id="sun" size={28} label="" /> {t(p.tempF)} · {p.cups} <span aria-hidden="true">🥤</span>
              </Chip>
            ))}
          </div>
          {!allPlaced && <p className="m-0 font-body font-bold text-ink-soft" style={{ fontSize: sizes.body }}>Tap each day to put its dot on the chart.</p>}

          {fit && (
            <div className="rounded-card border-[2.5px] border-ink bg-sheet p-4 shadow-sketch">
              <label className="flex flex-col gap-2 font-display font-semibold" style={{ fontSize: sizes.body + 2 }}>
                <span>
                  At {t(sliderF)}, the line says about <span data-testid="slider-cups">{sliderCups}</span> cups.
                </span>
                <input
                  type="range"
                  aria-label="Temperature"
                  min={xMin}
                  max={xMax}
                  step={1}
                  value={sliderF}
                  onChange={(e) => setSliderF(Number(e.target.value))}
                  className="h-14 w-full accent-[var(--color-amber)]"
                />
              </label>
            </div>
          )}

          {allPlaced && fit && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <p className="m-0 flex-1 font-display font-semibold" style={{ fontSize: sizes.body + 4 }}>
                  {question}
                </p>
                <Chip sizes={sizes} onClick={() => speak(question)} label="Hear the question">
                  <span aria-hidden="true">🔊</span>
                </Chip>
              </div>
              <div className="flex flex-wrap gap-3">
                {choices.map((n) => (
                  <Chip
                    key={n}
                    sizes={sizes}
                    testId={`cups-${n}`}
                    label={`${n} cups`}
                    onClick={() => choose(n)}
                    state={right && n === answer ? 'right' : pick === n && n !== answer ? 'look' : tries.showHint && n === answer ? 'hint' : 'idle'}
                  >
                    {n} 🥤
                  </Chip>
                ))}
              </div>
              {!right && tries.misses > 0 && <Feedback key={tries.misses} text={`${LOOK_AGAIN} ${tries.showHint ? hintText : 'Use the slider to read the line.'}`} tone="oops" speak={speak} host={host} />}
              {right && (
                <>
                  <Feedback text={`Yes! About ${answer} cups. ${explain}`} tone="yay" speak={speak} host={host} />
                  <div>
                    <DoneButton onClick={() => complete({ hintsUsed: tries.hintsUsed, attempts: tries.attempts, answer: first?.answer, correct: first?.correct })} />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Screen>
  );
}
