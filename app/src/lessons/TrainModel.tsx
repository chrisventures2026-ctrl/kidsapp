import { useMemo, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Picture } from '../ui/Picture';
import { Chip, ConfidenceBar, sizesFor, Workshop } from './bkit';
import { DoneButton, Feedback, LOOK_AGAIN, Prompt, Screen, useCompleteOnce, useTries } from './kit';
import { play } from '../ui/sound';
import { accuracyPercent, confusionMatrix, isUnbalanced, knnClassify } from './knn';

type A = Extract<Activity, { type: 'trainModel' }>;

export const BALANCE_NUDGE = 'One basket has many more examples. Add more to the small one.';
const K = 3;

/**
 * Train a small k-nearest model (k = 3) from a picture pool: tap a picture, then tap its basket.
 * Train when every basket has minPerClass examples; Test shows each guess with its confidence %.
 * showMatrix (Labs): confusion matrix + accuracy %. balanceGoal: basket counts + the balance nudge.
 */
export default function TrainModel({ activity, host, onComplete, speak, division, saveWork }: ActivityProps<A>) {
  const { prompt, classes, pool, tests, minPerClass, showMatrix, balanceGoal, explain } = activity;
  const sizes = sizesFor(division ?? 'builders');
  const [placed, setPlaced] = useState<Record<string, string>>({}); // pool item id → class id
  const [sel, setSel] = useState<string | null>(null);
  const [look, setLook] = useState<{ item: string; n: number } | null>(null);
  const [phase, setPhase] = useState<'train' | 'test'>('train');
  const [trainings, setTrainings] = useState(0);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const counts = classes.map((c) => Object.values(placed).filter((x) => x === c.id).length);
  const ready = counts.every((n) => n >= minPerClass);
  const unbalanced = isUnbalanced(counts);
  const examples = useMemo(
    () => pool.filter((p) => placed[p.id]).map((p) => ({ classId: placed[p.id]!, features: p.features })),
    [pool, placed],
  );
  const results = useMemo(
    () =>
      phase === 'test'
        ? tests.map((t) => {
            const g = knnClassify(examples, t.features, K);
            return { test: t, guess: g?.classId ?? '', confidence: g?.confidence ?? 0 };
          })
        : [],
    [phase, tests, examples],
  );
  const pairs = results.map((r) => ({ actual: r.test.classId, predicted: r.guess }));
  const acc = accuracyPercent(pairs);
  const rightCount = pairs.filter((p) => p.actual === p.predicted).length;
  const classLabel = (id: string) => classes.find((c) => c.id === id)?.label ?? id;

  const tapItem = (id: string) => {
    if (phase !== 'train') return;
    const it = pool.find((p) => p.id === id)!;
    speak(it.label);
    setSel(id);
    setLook(null);
  };
  const tapBasket = (classId: string) => {
    if (phase !== 'train' || !sel) return;
    const it = pool.find((p) => p.id === sel)!;
    tries.attempt();
    if (it.classId !== classId) {
      tries.miss();
      setLook({ item: sel, n: (look?.n ?? 0) + 1 });
      return;
    }
    speak(classLabel(classId));
    setPlaced((p) => ({ ...p, [sel]: classId }));
    setSel(null);
    setLook(null);
  };
  const unplace = (id: string) => {
    if (phase !== 'train') return;
    setPlaced((p) => {
      const n = { ...p };
      delete n[id];
      return n;
    });
  };
  const train = () => {
    if (!ready) return;
    setPhase('test');
    play('grow');
    setTrainings((n) => n + 1);
    speak('Pip found a pattern in your examples. Let us test it.');
  };
  const finish = () => {
    saveWork?.({
      kind: 'model',
      title: prompt,
      data: { classes: classes.map((c) => ({ id: c.id, label: c.label })), examples: Object.fromEntries(classes.map((c, i) => [c.id, counts[i]])), accuracy: acc, k: K },
    });
    complete({ hintsUsed: tries.hintsUsed, attempts: Math.max(1, trainings), correct: acc === 100 });
  };

  const selItem = sel ? pool.find((p) => p.id === sel) : null;
  const canFinish = phase === 'test' && !(balanceGoal && unbalanced);
  const lookItem = look ? pool.find((p) => p.id === look.item) : null;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />

      {phase === 'train' && (
        <>
          <Workshop label="Pictures to sort" className="pt-6">
            <div className="flex flex-wrap gap-2">
              {pool
                .filter((p) => !placed[p.id])
                .map((p) => (
                  <Chip key={p.id} sizes={sizes} label={p.label} testId={`pool-${p.id}`} onClick={() => tapItem(p.id)} state={sel === p.id ? (look?.item === p.id ? 'look' : 'selected') : 'idle'}>
                    <Picture id={p.picture} size={sizes.pic} label={p.label} />
                    {division === 'labs' && <span>{p.label}</span>}
                  </Chip>
                ))}
              {pool.every((p) => placed[p.id]) && <span className="font-body font-bold text-ink-soft">All pictures are in baskets.</span>}
            </div>
          </Workshop>
          {selItem && <p className="m-0 font-display font-semibold" style={{ fontSize: sizes.body + 2 }}>Which basket for the {selItem.label}?</p>}
        </>
      )}

      <div className="flex flex-wrap gap-3">
        {classes.map((c, i) => (
          <div key={c.id} className="flex min-w-[200px] flex-1 flex-col gap-2 rounded-card border-[2.5px] border-ink bg-sheet p-3 shadow-sketch" data-testid={`basket-${c.id}`}>
            <Chip
              sizes={sizes}
              label={`Put it in ${c.label}`}
              testId={`put-${c.id}`}
              onClick={() => tapBasket(c.id)}
              disabled={phase !== 'train' || !sel}
              state={tries.showHint && selItem?.classId === c.id ? 'hint' : 'idle'}
              className="w-full justify-start"
            >
              <Picture id={c.picture} size={Math.round(sizes.pic * 0.8)} label={c.label} />
              {c.label}
              {(balanceGoal || division === 'labs') && (
                <span className="ml-auto rounded-full border-2 border-ink bg-paper px-2 text-[16px]" data-testid={`count-${c.id}`}>
                  {counts[i]}
                </span>
              )}
            </Chip>
            <div className="flex min-h-[48px] flex-wrap gap-1">
              {pool
                .filter((p) => placed[p.id] === c.id)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`Take out ${p.label}`}
                    disabled={phase !== 'train'}
                    onClick={() => unplace(p.id)}
                    className="rounded-xl"
                    style={{ minWidth: sizes.target, minHeight: sizes.target }}
                  >
                    <Picture id={p.picture} size={40} label={p.label} />
                  </button>
                ))}
            </div>
            {phase === 'train' && counts[i]! < minPerClass && (
              <span className="font-body text-[16px] font-bold text-ink-soft">{minPerClass - counts[i]!} more to go</span>
            )}
          </div>
        ))}
      </div>

      {phase === 'train' && lookItem && (
        <Feedback key={look!.n} text={`${LOOK_AGAIN} Does the ${lookItem.label} belong in that basket?${tries.showHint ? ` Try ${classLabel(lookItem.classId)}.` : ''}`} tone="oops" speak={speak} host={host} />
      )}
      {phase === 'train' && balanceGoal && unbalanced && ready && <Feedback text={BALANCE_NUDGE} tone="hint" speak={speak} host={host} />}
      {phase === 'train' && (
        <div className="flex flex-wrap gap-3">
          <Chip sizes={sizes} tone="go" onClick={train} disabled={!ready} label="Train" className="px-6">
            <span aria-hidden="true">●</span> Train
          </Chip>
        </div>
      )}

      {phase === 'test' && (
        <>
          <Workshop label="Test" className="pt-6">
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
              {results.map((r) => {
                const ok = r.guess === r.test.classId;
                return (
                  <div key={r.test.id} data-testid={`test-${r.test.id}`} data-guess={r.guess} className={`flex flex-col items-center gap-2 rounded-[18px] border-[2.5px] border-ink p-3 ${ok ? 'bg-green-wash' : 'bg-amber-wash'}`}>
                    <Picture id={r.test.picture} size={sizes.pic + 8} label={r.test.label} />
                    <span className="font-display font-semibold" style={{ fontSize: sizes.body }}>
                      Guess: {classLabel(r.guess)} <span aria-hidden="true">{ok ? '✓' : '◆'}</span>
                    </span>
                    <ConfidenceBar percent={r.confidence} label={`How sure: ${r.confidence}%`} />
                    {!ok && <span className="font-body text-[16px] font-bold text-amber-t">It is a {classLabel(r.test.classId)}.</span>}
                  </div>
                );
              })}
            </div>
          </Workshop>

          <p className="m-0 font-display font-semibold" style={{ fontSize: sizes.body + 2 }} data-testid="score">
            {rightCount} of {pairs.length} right{showMatrix && acc !== null ? ` · accuracy ${acc}%` : ''}
          </p>
          {showMatrix && <Matrix classes={classes.map((c) => ({ id: c.id, label: c.label }))} m={confusionMatrix(classes.map((c) => c.id), pairs)} />}

          {balanceGoal && unbalanced ? (
            <Feedback text={BALANCE_NUDGE} tone="hint" speak={speak} host={host} />
          ) : (
            <Feedback text={explain} tone="yay" speak={speak} host={host} />
          )}
          <div className="flex flex-wrap gap-3">
            <Chip sizes={sizes} onClick={() => setPhase('train')} label="Add more examples">
              <span aria-hidden="true">＋</span> Add more examples
            </Chip>
            {canFinish && <DoneButton onClick={finish} />}
          </div>
        </>
      )}
    </Screen>
  );
}

function Matrix({ classes, m }: { classes: { id: string; label: string }[]; m: number[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse font-body text-[17px]" data-testid="confusion-matrix" aria-label="Confusion matrix: rows are the real answer, columns are the model's guess">
        <thead>
          <tr>
            <th className="p-2 text-left text-ink-soft">real ↓ / guess →</th>
            {classes.map((c) => (
              <th key={c.id} scope="col" className="border-2 border-ink bg-paper p-2">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {classes.map((r, i) => (
            <tr key={r.id}>
              <th scope="row" className="border-2 border-ink bg-paper p-2 text-left">
                {r.label}
              </th>
              {classes.map((c, j) => (
                <td key={c.id} className={`border-2 border-ink p-2 text-center font-bold ${i === j ? 'bg-green-wash' : m[i]![j] ? 'bg-amber-wash' : 'bg-sheet'}`}>
                  {m[i]![j]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
