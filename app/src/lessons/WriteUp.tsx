/**
 * Write-up (Labs): reflection, argument, model card or requirements. Labelled text fields, an optional checklist,
 * gentle minChars nudges (never a block), and "Save to Lab Log" → saveWork({kind:'writeUp'}). Stored on the device only.
 * Never asks for names or personal details; email/phone-like text must be removed before saving.
 */
import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { LabButton, LabFrame, LabNote, LabPrompt, PrivacyNote, card, looksPrivate } from './LabKit';
import { useCompleteOnce } from './kit';

type A = Extract<Activity, { type: 'writeUp' }>;

export const MAX_FIELD_CHARS = 2000;

export default function WriteUp({ activity, host, speak, onComplete, saveWork }: ActivityProps<A>) {
  const complete = useCompleteOnce(onComplete);
  const { fields, checklist = [], explain } = activity;
  const [text, setText] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.id, ''])));
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState<boolean[]>(() => checklist.map(() => false));
  const [nudged, setNudged] = useState(false);
  const [saved, setSaved] = useState(false);

  const short = fields.filter((f) => f.minChars && (text[f.id] ?? '').trim().length < f.minChars);
  const empty = fields.filter((f) => (text[f.id] ?? '').trim().length === 0);
  const privateField = fields.find((f) => looksPrivate(text[f.id] ?? ''));
  const canSave = empty.length === 0 && !privateField && !saved;

  const save = (force: boolean) => {
    if (!canSave) return;
    if (short.length && !force && !nudged) {
      setNudged(true);
      return;
    }
    saveWork?.({
      kind: 'writeUp',
      title: activity.prompt.slice(0, 80),
      data: {
        fields: fields.map((f) => ({ id: f.id, label: f.label, text: (text[f.id] ?? '').trim() })),
        checklist: checklist.map((c, i) => ({ item: c, checked: checked[i] ?? false })),
      },
    });
    setSaved(true);
    complete({ hintsUsed: 0, attempts: 1 });
  };

  return (
    <LabFrame label="Write-up">
      <LabPrompt text={activity.prompt} speak={speak} host={host} title="Lab Log · Write-up" />
      <PrivacyNote />
      <div className="flex flex-col gap-4">
        {fields.map((f) => {
          const v = text[f.id] ?? '';
          const n = v.trim().length;
          const isShort = !!f.minChars && n < f.minChars;
          const showNudge = isShort && (touched.has(f.id) || nudged) && n > 0;
          const id = `wu-${f.id}`;
          return (
            <div key={f.id} className={`flex flex-col gap-2 p-4 ${card}`} data-field={f.id}>
              <label htmlFor={id} className="font-display text-[19px] font-semibold">
                {f.label}
              </label>
              <textarea
                id={id}
                value={v}
                readOnly={saved}
                placeholder={f.placeholder}
                maxLength={MAX_FIELD_CHARS}
                rows={4}
                onChange={(e) => setText((t) => ({ ...t, [f.id]: e.target.value }))}
                onBlur={() => setTouched((s) => new Set(s).add(f.id))}
                aria-describedby={`${id}-count`}
                className="min-h-[120px] w-full resize-y rounded-[12px] border-2 border-[var(--lab-edge)] bg-[var(--lab-code-bg)] p-3 text-[18px] leading-snug text-[var(--lab-text)] placeholder:text-[var(--lab-soft)]"
              />
              <p id={`${id}-count`} className="m-0 text-[15px] text-[var(--lab-soft)]">
                {n} characters{f.minChars ? ` · aim for at least ${f.minChars}` : ''}
              </p>
              {showNudge && (
                <p className="m-0 flex items-center gap-2 text-[16px] text-[var(--lab-amber-t)]" role="status">
                  <span aria-hidden="true">◆</span> A little more? Try adding a reason or an example.
                </p>
              )}
              {looksPrivate(v) && <LabNote tone="oops" text="That looks like an email address or phone number. Please take it out. The Lab Log never keeps contact details." />}
            </div>
          );
        })}
      </div>
      {checklist.length > 0 && (
        <fieldset className={`m-0 flex flex-col gap-1 p-4 ${card}`}>
          <legend className="px-1 text-[14px] font-bold uppercase tracking-wide text-[var(--lab-soft)]">Check your write-up</legend>
          {checklist.map((c, i) => (
            <label key={i} className={`flex min-h-[var(--lab-tap)] cursor-pointer items-center gap-3 rounded-[12px] px-2 text-[18px] ${checked[i] ? 'bg-[var(--lab-green-wash)]' : ''}`}>
              <input
                type="checkbox"
                checked={checked[i] ?? false}
                disabled={saved}
                onChange={() => setChecked((cs) => cs.map((x, j) => (j === i ? !x : x)))}
                className="h-6 w-6 flex-none accent-[var(--lab-accent)]"
              />
              <span>{c}</span>
            </label>
          ))}
        </fieldset>
      )}
      {nudged && short.length > 0 && !saved && (
        <LabNote tone="hint" text={`${short.map((f) => `"${f.label}"`).join(' and ')} ${short.length === 1 ? 'is' : 'are'} quite short. You can add a bit more, or save it as it is.`}>
          <div className="mt-2">
            <LabButton onClick={() => save(true)} disabled={!canSave}>
              Save it as it is
            </LabButton>
          </div>
        </LabNote>
      )}
      {!saved ? (
        <div className="flex flex-wrap items-center gap-3">
          <LabButton tone="primary" onClick={() => save(false)} disabled={!canSave}>
            <span aria-hidden="true">✎</span> Save to Lab Log
          </LabButton>
          {empty.length > 0 && <span className="text-[16px] text-[var(--lab-soft)]">Write something in every box to save.</span>}
        </div>
      ) : (
        <LabNote tone="yay" text={explain} speak={speak} title="Saved to your Lab Log" />
      )}
    </LabFrame>
  );
}
