import { useMemo, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Chip, SandboxBadge, sizesFor, Workshop } from './bkit';
import { DoneButton, Feedback, LOOK_AGAIN, Prompt, Screen, useCompleteOnce, useTries } from './kit';

type A = Extract<Activity, { type: 'promptLab' }>;

export const NEEDS_WORK = 'This answer needs work. Try changing a card.';

/** The answer key for a build: slot choices in slot order, joined by '|'. */
export function answerKey(slots: NonNullable<A['slots']>, picks: Record<string, string>): string | null {
  if (!slots.every((s) => picks[s.id])) return null;
  return slots.map((s) => picks[s.id]).join('|');
}

/**
 * Closed-sandbox prompt lab (CURRICULUM P11): every answer is pre-written and human-reviewed. No live AI.
 *  compare: tap prompts to see Pip's answer; after seeing two, pick "This one is clearer" on a good one.
 *  build:   pick one card per slot, Ask Pip, read the pre-written answer (good or needs work).
 */
export default function PromptLab({ activity, host, onComplete, speak, division, saveWork }: ActivityProps<A>) {
  const { mode, prompt, task, options, slots = [], answers = {}, explain } = activity;
  const sizes = sizesFor(division ?? 'builders');
  const [open, setOpen] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [asked, setAsked] = useState<string | null>(null);
  const [lookId, setLookId] = useState<string | null>(null);
  const [first, setFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const [done, setDone] = useState(false);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const goodKey = useMemo(() => Object.entries(answers).find(([, a]) => a.good)?.[0] ?? null, [answers]);
  const goodParts = goodKey ? goodKey.split('|') : [];
  const key = answerKey(slots, picks);
  const askedAnswer = asked ? answers[asked] : undefined;

  const showOption = (id: string) => {
    if (done) return;
    const o = options.find((x) => x.id === id)!;
    setOpen(id);
    setLookId(null);
    setSeen((s) => (s.includes(id) ? s : [...s, id]));
    speak(o.text);
  };
  const clearer = () => {
    if (!open || done) return;
    const o = options.find((x) => x.id === open)!;
    tries.attempt();
    if (!first) setFirst({ answer: o.id, correct: o.good });
    if (o.good) {
      setDone(true);
      setLookId(null);
    } else {
      tries.miss();
      setLookId(o.id);
    }
  };
  const pickCard = (slotId: string, cardId: string, text: string) => {
    if (done) return;
    speak(text);
    setAsked(null);
    setPicks((p) => ({ ...p, [slotId]: cardId }));
  };
  const ask = () => {
    if (!key || done) return;
    tries.attempt();
    setAsked(key);
    const a = answers[key];
    if (!first) setFirst({ answer: key, correct: !!a?.good });
    if (a?.good) setDone(true);
    else tries.miss();
  };
  const finish = () => {
    if (mode === 'build' && key) saveWork?.({ kind: 'prompt', title: task, data: { picks, answer: answers[key]?.text ?? '' } });
    complete({ hintsUsed: tries.hintsUsed, attempts: Math.max(1, tries.attempts), answer: first?.answer, correct: first?.correct });
  };

  const openOpt = open ? options.find((o) => o.id === open) : null;
  const hint = mode === 'compare' ? 'Which prompt says exactly what you want?' : 'Look at the glowing cards. Say exactly what you want.';

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <SandboxBadge />
      <div className="font-display font-semibold" style={{ fontSize: sizes.body + 2 }}>
        Task: {task}
      </div>

      {mode === 'compare' && (
        <div className="flex flex-wrap items-start gap-5">
          <div className="flex min-w-[280px] flex-1 flex-col gap-3" aria-label="Prompts">
            {options.map((o) => (
              <Chip
                key={o.id}
                sizes={sizes}
                testId={`opt-${o.id}`}
                label={o.text}
                onClick={() => showOption(o.id)}
                className="w-full justify-start text-left"
                state={done && o.good && open === o.id ? 'right' : lookId === o.id ? 'look' : tries.showHint && o.good ? 'hint' : open === o.id ? 'selected' : 'idle'}
              >
                <span aria-hidden="true">💬</span> <span className="flex-1">{o.text}</span>
                {seen.includes(o.id) && <span aria-hidden="true" className="text-[16px] text-ink-soft">✓ seen</span>}
              </Chip>
            ))}
          </div>
          <Workshop label="Pip's answer" className="min-w-[280px] flex-1 pt-6">
            {openOpt ? (
              <div className="flex flex-col gap-3">
                <span className="font-body text-[16px] font-bold text-ink-soft">Pip's practice answer</span>
                <p className="m-0 font-body" style={{ fontSize: sizes.body }} data-testid="answer">
                  {openOpt.answer}
                </p>
                {!done && (
                  <div className="flex flex-wrap gap-2">
                    <Chip sizes={sizes} onClick={() => speak(openOpt.answer)} label="Hear the answer">
                      <span aria-hidden="true">🔊</span>
                    </Chip>
                    <Chip sizes={sizes} tone="go" onClick={clearer} disabled={seen.length < 2} label="This one is clearer">
                      <span aria-hidden="true">●</span> This one is clearer
                    </Chip>
                  </div>
                )}
                {!done && seen.length < 2 && <span className="font-body text-[16px] font-bold text-ink-soft">Look at another prompt too.</span>}
              </div>
            ) : (
              <p className="m-0 font-body font-bold text-ink-soft" style={{ fontSize: sizes.body }}>
                Tap a prompt to see what Pip answers.
              </p>
            )}
          </Workshop>
        </div>
      )}

      {mode === 'build' && (
        <>
          <div className="flex flex-col gap-3">
            {slots.map((s, si) => (
              <div key={s.id} className="flex flex-wrap items-center gap-2">
                <span className="w-[120px] font-display font-semibold" style={{ fontSize: sizes.body }}>
                  {s.label}
                </span>
                {s.cards.map((c) => (
                  <Chip
                    key={c.id}
                    sizes={sizes}
                    testId={`card-${s.id}-${c.id}`}
                    label={c.text}
                    pressed={picks[s.id] === c.id}
                    onClick={() => pickCard(s.id, c.id, c.text)}
                    state={picks[s.id] === c.id ? 'selected' : tries.showHint && goodParts[si] === c.id ? 'hint' : 'idle'}
                  >
                    {c.text}
                  </Chip>
                ))}
              </div>
            ))}
          </div>
          <div className="rounded-[18px] border-[2.5px] border-dashed border-[#CFC8B6] bg-[#FBF9F3] p-3 font-body" style={{ fontSize: sizes.body }} aria-label="Your prompt">
            {slots.map((s) => s.cards.find((c) => c.id === picks[s.id])?.text ?? '…').join(' ')}
          </div>
          {!done && (
            <div>
              <Chip sizes={sizes} tone="blue" onClick={ask} disabled={!key} label="Ask Pip" className="px-6">
                <span aria-hidden="true">▶</span> Ask Pip
              </Chip>
            </div>
          )}
          {asked && (
            <Workshop label="Pip's answer" className="pt-6">
              <span className="font-body text-[16px] font-bold text-ink-soft">Pip's practice answer</span>
              <p className="m-0 mt-1 font-body" style={{ fontSize: sizes.body }} data-testid="answer">
                {askedAnswer?.text ?? 'Pip has no practice answer for these cards. Try another card.'}
              </p>
            </Workshop>
          )}
          {asked && !done && <Feedback key={tries.misses} text={`${NEEDS_WORK}${tries.showHint ? ' ' + hint : ''}`} tone="oops" speak={speak} host={host} />}
        </>
      )}

      {mode === 'compare' && lookId && <Feedback key={tries.misses} text={`${LOOK_AGAIN} ${hint}`} tone="oops" speak={speak} host={host} />}
      {done && (
        <>
          <Feedback text={`${mode === 'build' ? 'That answer works! ' : 'Yes, a clear prompt gets a better answer. '}${explain}`} tone="yay" speak={speak} host={host} />
          <div>
            <DoneButton onClick={finish} />
          </div>
        </>
      )}
    </Screen>
  );
}
