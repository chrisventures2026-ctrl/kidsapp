/**
 * Rubric (Labs): judge answers against a checklist (prompt evaluation, fairness audits). The child ticks the
 * checklist items each answer meets and marks it judged. A summary table compares the answers. No right or wrong:
 * the activity completes when every answer has been judged.
 */
import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { LabButton, LabFrame, LabNote, LabPrompt, card } from './LabKit';
import { useCompleteOnce } from './kit';

type A = Extract<Activity, { type: 'rubric' }>;

const letter = (i: number) => String.fromCharCode(65 + i);

export default function Rubric({ activity, host, speak, onComplete }: ActivityProps<A>) {
  const complete = useCompleteOnce(onComplete);
  const { item, answers, checklist, explain } = activity;
  const [ticks, setTicks] = useState<Record<string, boolean[]>>(() => Object.fromEntries(answers.map((a) => [a.id, checklist.map(() => false)])));
  const [judged, setJudged] = useState<Set<string>>(new Set());
  const allJudged = answers.every((a) => judged.has(a.id));

  const toggle = (id: string, i: number) =>
    setTicks((t) => {
      const row = [...(t[id] ?? [])];
      row[i] = !row[i];
      return { ...t, [id]: row };
    });
  const score = (id: string) => (ticks[id] ?? []).filter(Boolean).length;

  return (
    <LabFrame label="Rubric">
      <LabPrompt text={activity.prompt} speak={speak} host={host} title="Judge the answers" />
      <div className={`p-4 ${card} bg-[var(--lab-accent-wash)]`}>
        <p className="m-0 text-[14px] font-bold uppercase tracking-wide text-[var(--lab-accent-text)]">The task</p>
        <p className="m-0 text-[19px] leading-snug">{item}</p>
      </div>
      <p className="m-0 text-[17px] text-[var(--lab-soft)]">Tick each checklist item the answer meets. There is no right score. Your judgement is what counts.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {answers.map((a, ai) => {
          const done = judged.has(a.id);
          return (
            <section key={a.id} className={`flex flex-col gap-3 p-4 ${card} ${done ? 'opacity-90' : ''}`} aria-label={`Answer ${letter(ai)}`} data-answer={a.id}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 font-display text-[20px] font-semibold">Answer {letter(ai)}</h3>
                {done && (
                  <span className="text-[16px] font-semibold text-[var(--lab-green-t)]">
                    ● Judged: {score(a.id)} of {checklist.length}
                  </span>
                )}
              </div>
              <blockquote className="m-0 rounded-[12px] border-l-4 border-[var(--lab-accent)] bg-[var(--lab-code-bg)] px-3 py-2 text-[18px] leading-snug">{a.text}</blockquote>
              <fieldset className="m-0 flex flex-col gap-1 border-0 p-0" disabled={done}>
                <legend className="sr-only">Checklist for answer {letter(ai)}</legend>
                {checklist.map((c, i) => {
                  const on = ticks[a.id]?.[i] ?? false;
                  return (
                    <label key={i} className={`flex min-h-[var(--lab-tap)] cursor-pointer items-center gap-3 rounded-[12px] px-2 text-[18px] ${on ? 'bg-[var(--lab-green-wash)]' : ''}`}>
                      <input type="checkbox" checked={on} onChange={() => toggle(a.id, i)} className="h-6 w-6 flex-none accent-[var(--lab-accent)]" />
                      <span>{c}</span>
                    </label>
                  );
                })}
              </fieldset>
              <div>
                {done ? (
                  <LabButton onClick={() => setJudged((s) => new Set([...s].filter((x) => x !== a.id)))} label={`Change answer ${letter(ai)}`}>
                    Change
                  </LabButton>
                ) : (
                  <LabButton tone="primary" onClick={() => setJudged((s) => new Set(s).add(a.id))} label={`Done judging answer ${letter(ai)}`}>
                    <span aria-hidden="true">✓</span> Done judging
                  </LabButton>
                )}
              </div>
            </section>
          );
        })}
      </div>
      <div className={`overflow-x-auto p-4 ${card}`}>
        <table className="w-full border-collapse text-left text-[17px]" data-testid="rubric-summary">
          <caption className="pb-2 text-left text-[14px] font-bold uppercase tracking-wide text-[var(--lab-soft)]">Summary</caption>
          <thead>
            <tr>
              <th className="border-b-2 border-[var(--lab-line)] py-2 pr-3 font-semibold">Checklist</th>
              {answers.map((a, ai) => (
                <th key={a.id} className="border-b-2 border-[var(--lab-line)] px-2 py-2 text-center font-semibold">
                  {letter(ai)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {checklist.map((c, i) => (
              <tr key={i}>
                <td className="border-b border-[var(--lab-line)] py-2 pr-3">{c}</td>
                {answers.map((a) => {
                  const on = ticks[a.id]?.[i];
                  const seen = judged.has(a.id);
                  return (
                    <td key={a.id} className="border-b border-[var(--lab-line)] px-2 py-2 text-center" aria-label={!seen ? 'not judged yet' : on ? 'yes' : 'no'}>
                      {!seen ? <span className="text-[var(--lab-soft)]">·</span> : on ? <span className="text-[var(--lab-green-t)]">✓</span> : <span className="text-[var(--lab-soft)]">–</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr className="font-semibold">
              <td className="py-2 pr-3">Total</td>
              {answers.map((a) => (
                <td key={a.id} className="px-2 py-2 text-center" data-total={a.id}>
                  {judged.has(a.id) ? `${score(a.id)} / ${checklist.length}` : '·'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      {allJudged ? (
        <>
          <LabNote tone="yay" text={explain} speak={speak} title="Every answer judged" />
          <div>
            <LabButton
              tone="go"
              onClick={() => complete({ hintsUsed: 0, attempts: 1, answer: answers.map((a) => `${a.id}:${score(a.id)}`).join(',') })}
            >
              <span aria-hidden="true">●</span> Done
            </LabButton>
          </div>
        </>
      ) : (
        <LabNote tone="info" text={`${judged.size} of ${answers.length} answers judged.`} />
      )}
    </LabFrame>
  );
}
