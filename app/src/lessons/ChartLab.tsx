import { useState } from 'react';
import type { Activity, ActivityProps, Choice } from '../contracts';
import { Picture, pictureEmoji } from '../ui/Picture';
import { Chip, Question, sizesFor, Workshop, type Sizes } from './bkit';
import { DoneButton, Feedback, Prompt, Screen, useCompleteOnce, useTries } from './kit';
import { play } from '../ui/sound';
import { mean, meanIsPulled, median, round1 } from './knn';

type A = Extract<Activity, { type: 'chartLab' }>;
type Datum = A['data'][number];

const W = 480;
const H = 280;
const PAD = { l: 44, r: 12, t: 16, b: 48 };
const FILLS = ['var(--color-blue)', 'var(--color-teal)', 'var(--color-purple)', 'var(--color-amber)', 'var(--color-green)', '#A1A1AA'];

/** Default meanMedian question when content gives none. */
export function defaultMeanMedian(values: readonly number[]): { question: string; choices: Choice[]; correct: string[] } {
  return {
    question: 'Which number tells the middle better?',
    choices: [
      { id: 'mean', picture: 'scale', label: 'Mean' },
      { id: 'median', picture: 'magnifier', label: 'Median' },
    ],
    correct: [meanIsPulled(values) ? 'median' : 'mean'],
  };
}

/**
 * Charts lab. build: tap to add picture units to each bar until it matches the tally.
 * spotTrick: a misleading chart (cutAxis from axisFrom, tinySample, cherryPick, pictureSize), then a question; the fair chart is
 * revealed after. meanMedian: work out both, then pick which tells the middle better. scatter: dots, then a question.
 */
export default function ChartLab({ activity, host, onComplete, speak, division }: ActivityProps<A>) {
  const { mode, prompt, title, data, trick, axisFrom = 0, explain } = activity;
  const sizes = sizesFor(division ?? 'builders');
  const [built, setBuilt] = useState<number[]>(() => data.map(() => 0));
  const [over, setOver] = useState<number | null>(null);
  const [shown, setShown] = useState<{ mean: boolean; median: boolean }>({ mean: false, median: false });
  const [answered, setAnswered] = useState<{ answer: string; correct: boolean; attempts: number; hintsUsed: number } | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const values = data.map((d) => d.value);
  const mm = mode === 'meanMedian' && !activity.question ? defaultMeanMedian(values) : null;
  const question = activity.question ?? mm?.question;
  const choices = activity.choices ?? mm?.choices;
  const correct = activity.correct ?? mm?.correct;
  const hasQuestion = !!(question && choices && correct && correct.length);

  const buildDone = mode !== 'build' || built.every((n, i) => n === data[i]!.value);
  const mmReady = mode !== 'meanMedian' || (shown.mean && shown.median);
  const ready = buildDone && mmReady;
  const finished = ready && (!hasQuestion || answered !== null);

  const add = (i: number) => {
    if (buildDone) return;
    tries.attempt();
    const next = built[i]! + 1;
    if (next > data[i]!.value) {
      tries.miss();
      setOver(i);
      return;
    }
    setOver(null);
    play('step', next - 1);
    speak(`${data[i]!.label}, ${next}`);
    setBuilt((b) => b.map((n, j) => (j === i ? next : n)));
  };
  const takeOff = (i: number) => {
    if (buildDone || built[i] === 0) return;
    setOver(null);
    setBuilt((b) => b.map((n, j) => (j === i ? n - 1 : n)));
  };

  const finish = () =>
    complete({
      hintsUsed: tries.hintsUsed + (answered?.hintsUsed ?? 0),
      attempts: Math.max(1, tries.attempts + (answered?.attempts ?? 0)),
      answer: answered?.answer,
      correct: answered?.correct,
    });

  const m = mean(values);
  const md = median(values);
  const sorted = [...values].sort((a, b) => a - b);
  const reveal = mode === 'spotTrick' && answered !== null;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap items-start gap-5">
        <Workshop label={title} className="pt-6">
          <h3 className="m-0 mb-2 font-display font-semibold" style={{ fontSize: sizes.body + 2 }}>
            {title}
          </h3>
          {mode === 'build' && <PictureColumns data={data} built={built} onAdd={add} onTakeOff={takeOff} sizes={sizes} over={over} hintIdx={tries.showHint ? built.findIndex((n, i) => n !== data[i]!.value) : -1} />}
          {mode === 'spotTrick' && (trick === 'pictureSize' && !reveal ? <PictureSizeChart data={data} /> : <Bars data={data} from={trick === 'cutAxis' && !reveal ? axisFrom : 0} />)}
          {mode === 'spotTrick' && trick === 'tinySample' && (
            <p className="m-0 mt-2 font-body font-bold text-ink-soft" style={{ fontSize: sizes.body - 2 }} data-testid="sample-size">
              Answers counted: {values.reduce((a, b) => a + b, 0)}
            </p>
          )}
          {mode === 'meanMedian' && <Bars data={data} from={0} lines={[...(shown.mean && m !== null ? [{ v: m, tone: 'mean' as const }] : []), ...(shown.median && md !== null ? [{ v: md, tone: 'median' as const }] : [])]} />}
          {mode === 'scatter' && <Scatter data={data} />}
          {reveal && trick !== 'tinySample' && trick !== 'cherryPick' && (
            <p className="m-0 mt-2 font-body font-bold text-green-t" style={{ fontSize: sizes.body - 2 }}>
              ✓ The fair chart{trick === 'cutAxis' ? ' starts at 0' : ' uses bars'}.
            </p>
          )}
        </Workshop>

        <div className="flex min-w-[300px] flex-1 flex-col gap-4">
          {mode === 'build' && (
            <div className="flex flex-wrap gap-2 font-body font-bold" style={{ fontSize: sizes.body }} aria-label="Tally">
              {data.map((d, i) => (
                <span key={i} className={`rounded-[14px] border-2 border-ink px-3 py-1 ${built[i] === d.value ? 'bg-green-wash' : 'bg-sheet'}`}>
                  {d.picture && <Picture id={d.picture} size={26} label="" />} {d.label}: {d.value}
                </span>
              ))}
            </div>
          )}
          {mode === 'build' && over !== null && (
            <Feedback key={tries.misses} text={`That is more than the tally. ${data[over]!.label} has ${data[over]!.value}.`} tone="oops" speak={speak} host={host} />
          )}
          {mode === 'build' && !buildDone && <p className="m-0 font-body font-bold text-ink-soft" style={{ fontSize: sizes.body }}>Tap a bar to add one picture. Tap ✕ to take one off.</p>}

          {mode === 'meanMedian' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2" aria-label="Values in order">
                {sorted.map((v, i) => {
                  const mid = sorted.length % 2 ? i === Math.floor(sorted.length / 2) : i === sorted.length / 2 || i === sorted.length / 2 - 1;
                  return (
                    <span key={i} className={`rounded-[12px] border-2 border-ink px-3 py-1 font-display font-semibold ${shown.median && mid ? 'bg-teal-wash outline outline-3 outline-teal' : 'bg-sheet'}`} style={{ fontSize: sizes.body }}>
                      {v}
                    </span>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3">
                <Chip sizes={sizes} tone="purple" onClick={() => { setShown((s) => ({ ...s, mean: true })); speak(`Mean: add them all up and share them out. ${round1(m ?? 0)}`); }} label="Find the mean" testId="find-mean">
                  Mean {shown.mean && m !== null ? `= ${round1(m)}` : '?'}
                </Chip>
                <Chip sizes={sizes} tone="teal" onClick={() => { setShown((s) => ({ ...s, median: true })); speak(`Median: the middle number in order. ${round1(md ?? 0)}`); }} label="Find the median" testId="find-median">
                  Median {shown.median && md !== null ? `= ${round1(md)}` : '?'}
                </Chip>
              </div>
              {shown.mean && m !== null && (
                <p className="m-0 font-body" style={{ fontSize: sizes.body - 2 }} data-testid="mean-work">
                  Mean: {values.join(' + ')} = {values.reduce((a, b) => a + b, 0)}, ÷ {values.length} = <b>{round1(m)}</b>
                </p>
              )}
              {shown.median && md !== null && (
                <p className="m-0 font-body" style={{ fontSize: sizes.body - 2 }} data-testid="median-work">
                  Median: the middle of {sorted.length} numbers in order = <b>{round1(md)}</b>
                </p>
              )}
            </div>
          )}

          {ready && hasQuestion && (
            <Question
              question={question!}
              choices={choices!}
              correct={correct!}
              explain={explain}
              speak={speak}
              host={host}
              sizes={sizes}
              onRight={(r) => setAnswered(r)}
            />
          )}
          {ready && !hasQuestion && <Feedback text={explain} tone="yay" speak={speak} host={host} />}
          {finished && (
            <div>
              <DoneButton onClick={finish} />
            </div>
          )}
        </div>
      </div>
    </Screen>
  );
}

/** Bar chart in SVG. `from` > 0 draws a cut-off y axis (the trick). Optional mean/median lines. */
function Bars({ data, from, lines = [] }: { data: readonly Datum[]; from: number; lines?: { v: number; tone: 'mean' | 'median' }[] }) {
  const max = Math.max(...data.map((d) => d.value), from + 1);
  const top = niceTop(max);
  const lo = Math.min(from, top - 1);
  const sy = (v: number) => H - PAD.b - ((Math.max(lo, v) - lo) / (top - lo)) * (H - PAD.t - PAD.b);
  const bw = (W - PAD.l - PAD.r) / data.length;
  const ticks = Array.from({ length: 5 }, (_, k) => lo + ((top - lo) / 4) * k);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="max-w-full" role="img" aria-label={`Bar chart, axis starts at ${lo}`} data-testid="bars" data-axis-from={lo}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} stroke="var(--color-line)" />
          <text x={PAD.l - 6} y={sy(t) + 5} textAnchor="end" fontSize={14} fill="var(--color-ink-soft)">
            {round1(t)}
          </text>
        </g>
      ))}
      {lo > 0 && <path d={`M${PAD.l - 10} ${H - PAD.b - 4} l8 -6 l-8 -6`} stroke="var(--color-amber-t)" strokeWidth={2.5} fill="none" />}
      {data.map((d, i) => {
        const x = PAD.l + i * bw + bw * 0.15;
        const y = sy(d.value);
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw * 0.7} height={H - PAD.b - y} rx={8} fill={FILLS[i % FILLS.length]} stroke="var(--color-ink)" strokeWidth={2.5} />
            <text fill="var(--color-ink)" x={x + bw * 0.35} y={y - 6} textAnchor="middle" fontSize={15} fontWeight={700}>
              {d.value}
            </text>
            <text fill="var(--color-ink)" x={x + bw * 0.35} y={H - PAD.b + 20} textAnchor="middle" fontSize={d.picture ? 20 : 14}>
              {d.picture ? pictureEmoji(d.picture) : d.label}
            </text>
            {d.picture && (
              <text x={x + bw * 0.35} y={H - PAD.b + 38} textAnchor="middle" fontSize={12} fill="var(--color-ink-soft)">
                {d.label}
              </text>
            )}
          </g>
        );
      })}
      {lines.map((l) => (
        <g key={l.tone} data-testid={`line-${l.tone}`}>
          <line x1={PAD.l} x2={W - PAD.r} y1={sy(l.v)} y2={sy(l.v)} stroke={l.tone === 'mean' ? 'var(--color-purple)' : 'var(--color-teal)'} strokeWidth={3} strokeDasharray={l.tone === 'mean' ? '8 5' : undefined} />
          <text x={W - PAD.r - 4} y={sy(l.v) - 6} textAnchor="end" fontSize={14} fontWeight={700} fill={l.tone === 'mean' ? 'var(--color-purple-t)' : 'var(--color-teal-t)'}>
            {l.tone === 'mean' ? 'mean' : 'median'} {round1(l.v)}
          </text>
        </g>
      ))}
    </svg>
  );
}

function niceTop(max: number) {
  if (max <= 10) return Math.ceil(max);
  const step = Math.pow(10, Math.floor(Math.log10(max))) / 2;
  return Math.ceil(max / step) * step;
}

/** The picture-size trick: each picture is scaled in width AND height by its value, so its area grows like value². */
function PictureSizeChart({ data }: { data: readonly Datum[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-6 px-2" style={{ minHeight: 220 }} data-testid="picture-size-chart" aria-label="Picture chart">
      {data.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <span aria-hidden="true" style={{ fontSize: Math.max(18, (d.value / max) * 150), lineHeight: 1 }}>
            {pictureEmoji(d.picture ?? 'star')}
          </span>
          <span className="font-body text-[16px] font-bold">
            {d.label}: {d.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Builders picture chart you build: one picture per tap. */
function PictureColumns({
  data,
  built,
  onAdd,
  onTakeOff,
  sizes,
  over,
  hintIdx,
}: {
  data: readonly Datum[];
  built: number[];
  onAdd(i: number): void;
  onTakeOff(i: number): void;
  sizes: Sizes;
  over: number | null;
  hintIdx: number;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const unit = Math.min(40, Math.floor(200 / max));
  return (
    <div className="flex items-end gap-4" data-testid="picture-columns">
      {data.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => onAdd(i)}
            aria-label={`Add one ${d.label}`}
            data-testid={`add-${i}`}
            data-count={built[i]}
            className={`flex w-[76px] flex-col-reverse items-center justify-start gap-0.5 rounded-[16px] border-[2.5px] border-dashed p-1 ${
              over === i ? 'border-amber bg-amber-wash' : hintIdx === i ? 'border-amber-t bg-amber-wash' : built[i] === d.value ? 'border-green-t bg-green-wash' : 'border-[#CFC8B6] bg-[#FBF9F3]'
            }`}
            style={{ minHeight: Math.max(sizes.target, max * unit + 12) }}
          >
            {Array.from({ length: built[i]! }, (_, k) => (
              <span key={k} aria-hidden="true" style={{ fontSize: unit * 0.85, lineHeight: 1 }}>
                {pictureEmoji(d.picture ?? 'star')}
              </span>
            ))}
          </button>
          <span className="font-display font-semibold" style={{ fontSize: sizes.body - 2 }}>
            {d.label} · {built[i]}
          </span>
          <button
            type="button"
            onClick={() => onTakeOff(i)}
            aria-label={`Take one ${d.label} off`}
            disabled={built[i] === 0}
            className="rounded-full border-2 border-ink bg-sheet font-bold disabled:opacity-40"
            style={{ minWidth: sizes.target, minHeight: sizes.target }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

/** Scatter: label is the x value (numeric string), value is y. */
function Scatter({ data }: { data: readonly Datum[] }) {
  const xs = data.map((d, i) => (Number.isFinite(Number(d.label)) ? Number(d.label) : i + 1));
  const ys = data.map((d) => d.value);
  const x0 = Math.min(...xs, 0);
  const x1 = Math.max(...xs) * 1.1 || 1;
  const y1 = niceTop(Math.max(...ys, 1));
  const sx = (x: number) => PAD.l + ((x - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
  const sy = (y: number) => H - PAD.b - (y / y1) * (H - PAD.t - PAD.b);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="max-w-full" role="img" aria-label="Scatter chart" data-testid="scatter">
      <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth={2} />
      {Array.from({ length: 5 }, (_, k) => (y1 / 4) * k).map((t) => (
        <text key={t} x={PAD.l - 6} y={sy(t) + 5} textAnchor="end" fontSize={14} fill="var(--color-ink-soft)">
          {round1(t)}
        </text>
      ))}
      {[...new Set(xs)].map((x) => (
        <text key={x} x={sx(x)} y={H - PAD.b + 20} textAnchor="middle" fontSize={14} fill="var(--color-ink-soft)">
          {x}
        </text>
      ))}
      {data.map((d, i) => (
        <circle key={i} cx={sx(xs[i]!)} cy={sy(d.value)} r={10} fill="var(--color-blue)" stroke="var(--color-ink)" strokeWidth={2.5}>
          <title>{`${d.label}: ${d.value}`}</title>
        </circle>
      ))}
    </svg>
  );
}
