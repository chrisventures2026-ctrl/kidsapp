import { useMemo, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { classify, GREEN_APPLE, PENGUIN, RED_APPLE, RED_BALL, TOMATO, type Label } from '../engines/classifier';
import { Picture } from '../ui/Picture';
import { BigButton, DoneButton, Feedback, LOOK_AGAIN, Prompt, Screen, SpeakButton, useCompleteOnce, useTries } from './kit';
import { play } from '../ui/sound';

type A = Extract<Activity, { type: 'teachPip' }>;

interface TrainItem {
  id: string;
  picture: string;
  label: string;
  apple: boolean;
}

const T = (id: string, picture: string, label: string, apple: boolean): TrainItem => ({ id, picture, label, apple });

/** ≥ 3 per basket, 6 items. */
const MIXED: TrainItem[] = [
  T('a1', 'red-apple', 'red apple', true),
  T('n1', 'banana', 'banana', false),
  T('a2', 'green-apple', 'green apple', true),
  T('n2', 'red-ball', 'red ball', false),
  T('a3', 'red-apple', 'red apple', true),
  T('n3', 'leaf', 'leaf', false),
];
/** Bias lab: red apples only. */
const RED_ONLY: TrainItem[] = [
  T('a1', 'red-apple', 'red apple', true),
  T('n1', 'banana', 'banana', false),
  T('a2', 'red-apple', 'red apple', true),
  T('n2', 'leaf', 'leaf', false),
  T('a3', 'red-apple', 'red apple', true),
  T('n3', 'ball', 'ball', false),
];
const GREENS: TrainItem[] = [
  T('g1', 'green-apple', 'green apple', true),
  T('g2', 'green-apple', 'green apple', true),
  T('g3', 'green-apple', 'green apple', true),
];

const trainHint = (it: TrainItem) => (it.apple ? 'It is round with a stem. It is an apple!' : 'It is not an apple. Try the Not apple basket.');

type Phase =
  | { k: 'train'; items: TrainItem[]; i: number; round: 1 | 2 }
  | { k: 'test'; round: 1 | 2 }
  | { k: 'ask' } // tomato: "Is it really an apple?"
  | { k: 'edge'; i: number } // edge: Pip tests the tricky things one by one
  | { k: 'done' };

/**
 * Teach Pip (classifier engine).
 *  apples — sort 6 pictures into Apple / Not apple, then Pip guesses a new apple.
 *  tomato — Pip (trained fairly) is sure a tomato is an apple; the child says no: sure is not right.
 *  bias   — red-apples-only training, green apple test (Pip unsure), add green apples, test again.
 *  edge   — (Builders) fair training, then tricky test items: red ball, tomato, penguin, each with Pip's confidence.
 */
/** Builders edge cases (design §2.4): trained on red + green apples. */
export const EDGE_ITEMS = [
  { item: RED_BALL, picture: 'red-ball', label: 'red ball', note: 'Red and round, but no stem. Pip is not sure.' },
  { item: TOMATO, picture: 'tomato', label: 'tomato', note: 'Pip is very sure, but a tomato is not an apple. Sure is not the same as right.' },
  { item: PENGUIN, picture: 'penguin', label: 'penguin', note: 'Nothing like the apples Pip saw. Easy for Pip.' },
] as const;

export default function TeachPip({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { prompt, mode, explain, showPercent } = activity;
  const [phase, setPhase] = useState<Phase>(() =>
    mode === 'tomato' ? { k: 'test', round: 1 } : { k: 'train', items: mode === 'bias' ? RED_ONLY : MIXED, i: 0, round: 1 },
  );
  const [apples, setApples] = useState<TrainItem[]>([]);
  const [notApples, setNotApples] = useState<TrainItem[]>([]);
  const [look, setLook] = useState(0);
  const [askLook, setAskLook] = useState(false);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const testItem = mode === 'tomato' ? { item: TOMATO, picture: 'tomato', label: 'tomato' } : mode === 'bias' ? { item: GREEN_APPLE, picture: 'green-apple', label: 'green apple' } : { item: RED_APPLE, picture: 'red-apple', label: 'new apple' };
  const guess = useMemo(() => {
    if (phase.k !== 'test' && phase.k !== 'ask' && phase.k !== 'done') return null;
    const withGreen = mode !== 'bias' || (phase.k === 'test' ? phase.round === 2 : true);
    return classify(withGreen, testItem.item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mode]);

  const sortInto = (toApple: boolean) => {
    if (phase.k !== 'train') return;
    const it = phase.items[phase.i]!;
    tries.attempt();
    if (it.apple !== toApple) {
      tries.miss();
      setLook((n) => n + 1);
      return;
    }
    setLook(0);
    play('place');
    speak(toApple ? 'Apple' : 'Not apple');
    (toApple ? setApples : setNotApples)((xs) => [...xs, it]);
    if (phase.i + 1 < phase.items.length) setPhase({ ...phase, i: phase.i + 1 });
    else if (mode === 'edge') setPhase({ k: 'edge', i: 0 });
    else setPhase({ k: 'test', round: phase.round });
  };

  const finish = () => complete({ hintsUsed: tries.hintsUsed, attempts: Math.max(1, tries.attempts), correct: true });

  const said = guess ? SAY[guess.label]() : '';
  const trainingCard = phase.k === 'train' ? phase.items[phase.i]! : null;
  const edgeSpec = phase.k === 'edge' ? EDGE_ITEMS[phase.i]! : null;
  const edge = edgeSpec ? { ...edgeSpec, guess: classify(true, edgeSpec.item) } : null;
  const edgeLast = phase.k === 'edge' && phase.i === EDGE_ITEMS.length - 1;
  const showTomatoBaskets = mode === 'tomato';
  const shownApples = showTomatoBaskets ? [...MIXED.filter((x) => x.apple), ...GREENS.slice(0, 1)] : apples;
  const shownNot = showTomatoBaskets ? MIXED.filter((x) => !x.apple) : notApples;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap items-stretch gap-4">
        <Basket title="Apple" picture="apple" items={shownApples} tone="yes" speak={speak} onTap={trainingCard ? () => sortInto(true) : undefined} hint={tries.showHint && trainingCard?.apple === true} />
        <div className="flex min-w-[240px] flex-1 flex-col items-center justify-center gap-3 rounded-card border-[2.5px] border-ink bg-sheet p-4 shadow-sketch">
          {trainingCard && (
            <>
              <span className="font-display text-[22px] font-semibold text-ink-soft">Where does it go?</span>
              <div className={`rounded-card p-3 ${look ? 'bg-amber-wash outline outline-4 outline-amber' : ''}`}>
                <Picture id={trainingCard.picture} size={140} label={trainingCard.label} />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-display text-[26px] font-semibold">{trainingCard.label}</span>
                <SpeakButton text={trainingCard.label} speak={speak} />
              </div>
            </>
          )}
          {!trainingCard && guess && phase.k !== 'edge' && (
            <TestPanel picture={testItem.picture} label={testItem.label} percent={guess.confidencePercent} verdict={guess.label} speak={speak} showPercent={showPercent} />
          )}
          {edge && (
            <TestPanel picture={edge.picture} label={edge.label} percent={edge.guess.confidencePercent} verdict={edge.guess.label} speak={speak} showPercent={showPercent ?? true} />
          )}
        </div>
        <Basket title="Not apple" picture="basket" items={shownNot} tone="no" speak={speak} onTap={trainingCard ? () => sortInto(false) : undefined} hint={tries.showHint && trainingCard?.apple === false} />
      </div>

      {trainingCard && look > 0 && <Feedback key={look} text={`${LOOK_AGAIN} Is it an apple?${tries.showHint ? ' ' + trainHint(trainingCard) : ''}`} tone="oops" speak={speak} host={host} />}
      {trainingCard && tries.showHint && (
        <Feedback text={trainHint(trainingCard)} tone="hint" speak={speak} host={host} quiet={look > 0} />
      )}

      {/* ---- edge cases (Builders) ---- */}
      {edge && phase.k === 'edge' && (
        <>
          <Feedback key={phase.i} text={`Here is a ${edge.label}. ${edge.note}${edgeLast ? ' ' + explain : ''}`} tone={edgeLast ? 'yay' : 'info'} speak={speak} host={host} />
          <div>
            {edgeLast ? (
              <DoneButton onClick={finish} />
            ) : (
              <BigButton tone="blue" onClick={() => setPhase({ k: 'edge', i: phase.i + 1 })} label="Next thing">
                Next <span aria-hidden="true">▶</span>
              </BigButton>
            )}
          </div>
        </>
      )}

      {/* ---- after the test ---- */}
      {phase.k === 'test' && mode === 'apples' && (
        <>
          <Feedback text={`${said} You taught Pip! ${explain}`} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={finish} />
          </div>
        </>
      )}

      {phase.k === 'test' && mode === 'bias' && phase.round === 1 && (
        <>
          <Feedback text={`${said} Hmm, Pip only saw red apples. Let's show it some green ones!`} tone="oops" speak={speak} host={host} />
          <div>
            <BigButton tone="go" onClick={() => setPhase({ k: 'train', items: GREENS, i: 0, round: 2 })} label="Show Pip green apples">
              <Picture id="green-apple" size={44} /> Show Pip
            </BigButton>
          </div>
        </>
      )}
      {phase.k === 'test' && mode === 'bias' && phase.round === 2 && (
        <>
          <Feedback text={`${said} Now Pip knows apples can be green too! ${explain}`} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={finish} />
          </div>
        </>
      )}

      {mode === 'tomato' && phase.k === 'test' && (
        <Feedback text={`Pip learned from these baskets. Here is a tomato. ${said}`} tone="info" speak={speak} host={host} />
      )}
      {mode === 'tomato' && phase.k === 'test' && (
        <div>
          <BigButton tone="amber" onClick={() => setPhase({ k: 'ask' })} label="Is Pip right?">
            <span aria-hidden="true">◆</span> Is Pip right?
          </BigButton>
        </div>
      )}
      {mode === 'tomato' && phase.k === 'ask' && (
        <>
          <Feedback text="Is a tomato an apple?" tone="info" speak={speak} host={host} />
          <div className="flex flex-wrap gap-4">
            <BigButton
              label="Yes, it is an apple"
              onClick={() => {
                tries.attempt();
                tries.miss();
                setAskLook(true);
              }}
              className={askLook ? 'bg-amber-wash outline outline-4 outline-amber' : ''}
            >
              <span aria-hidden="true">👍</span> Yes
            </BigButton>
            <BigButton
              label="No, it is not an apple"
              onClick={() => {
                tries.attempt();
                setPhase({ k: 'done' });
              }}
              className={tries.showHint ? 'outline outline-4 outline-dashed outline-amber-t' : ''}
            >
              <span aria-hidden="true">👎</span> No
            </BigButton>
          </div>
          {askLook && <Feedback key={tries.misses} text={`${LOOK_AGAIN} A tomato is red and round, but is it an apple?`} tone="oops" speak={speak} host={host} />}
        </>
      )}
      {mode === 'tomato' && phase.k === 'done' && (
        <>
          <Feedback text={`Right! Pip was sure, but Pip was wrong. Sure is not the same as right. ${explain}`} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={finish} />
          </div>
        </>
      )}
    </Screen>
  );
}

function Basket({
  title,
  picture,
  items,
  tone,
  onTap,
  hint,
  speak,
}: {
  title: string;
  picture: string;
  items: TrainItem[];
  tone: 'yes' | 'no';
  onTap?: () => void;
  hint?: boolean;
  speak: (t: string) => void;
}) {
  return (
    <div
      className={`flex w-[280px] flex-col gap-3 rounded-card border-[2.5px] border-ink p-4 shadow-sketch ${
        hint ? 'bg-amber-wash outline outline-4 outline-dashed outline-offset-2 outline-amber-t' : tone === 'yes' ? 'bg-green-wash' : 'bg-[#F4F1EA]'
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!onTap}
          onClick={() => onTap?.()}
          aria-label={`Put it in ${title}`}
          className="flex min-h-[88px] flex-1 items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-sheet px-3 shadow-[0_3px_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none disabled:shadow-none"
        >
          <Picture id={picture} size={52} label={title} />
          <span className={`font-display text-[26px] font-semibold ${tone === 'yes' ? 'text-green-t' : ''}`}>{title}</span>
        </button>
        <SpeakButton text={title} speak={speak} />
      </div>
      <div className="flex min-h-[64px] flex-wrap gap-1.5">
        {items.map((it, i) => (
          <Picture key={`${it.id}-${i}`} id={it.picture} size={44} label={it.label} />
        ))}
      </div>
      <p className="m-0 font-body text-[16px] font-bold text-ink-soft">Pip learns only from what is in the baskets.</p>
    </div>
  );
}

const SAY: Record<Label, () => string> = {
  Apple: () => "Pip is sure: it's an apple!",
  Uncertain: () => "Pip is not sure. Maybe it's an apple?",
  'Not Apple': () => "Pip thinks it's not an apple.",
};

/** Teal confidence meter with three faces (Sprouts read faces, not numbers). */
function TestPanel({
  picture,
  label,
  percent,
  verdict,
  speak,
  showPercent,
}: {
  picture: string;
  label: string;
  percent: number;
  verdict: Label;
  speak: (t: string) => void;
  /** Builders: show the confidence number ("87% apple") as well as the faces. */
  showPercent?: boolean;
}) {
  const said = showPercent ? `${SAY[verdict]()} ${percent}% apple.` : SAY[verdict]();
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <span className="font-display text-[22px] font-semibold text-ink-soft">Pip's guess</span>
      <Picture id={picture} size={130} label={label} />
      <div className="flex items-center gap-2">
        <span className="font-display text-[24px] font-semibold">{said}</span>
        <SpeakButton text={said} speak={speak} />
      </div>
      <div className="w-full" aria-label={`How sure is Pip? ${verdict === 'Apple' ? 'very sure' : verdict === 'Uncertain' ? 'not sure' : 'thinks not'}`} role="meter" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="relative h-10 overflow-hidden rounded-full border-[2.5px] border-ink bg-[#F1EEE6]">
          <div className="h-full border-r-[2.5px] border-ink bg-teal" style={{ width: `${Math.max(3, percent)}%` }} />
          {showPercent && (
            <span className="absolute inset-0 flex items-center justify-center font-display text-[22px] font-semibold" data-testid="confidence-percent">
              {percent}% apple
            </span>
          )}
        </div>
        <div className="mt-1 flex justify-between text-[30px]" aria-hidden="true">
          <span className={verdict === 'Not Apple' ? '' : 'opacity-35'}>🙁</span>
          <span className={verdict === 'Uncertain' ? '' : 'opacity-35'}>🤔</span>
          <span className={verdict === 'Apple' ? '' : 'opacity-35'}>😀</span>
        </div>
      </div>
    </div>
  );
}
