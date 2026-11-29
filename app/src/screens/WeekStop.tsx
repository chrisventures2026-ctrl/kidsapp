import { useEffect, useMemo, useState } from 'react';
import type { AppState, LessonStatus } from '../contracts';
import { useAppStore } from '../data/store';
import { pathEngine } from '../data/pathEngine';
import { content } from '../content';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { Picture } from '../ui/Picture';
import { SpeakButton } from '../ui/SpeakButton';
import { KIND_META } from '../ui/lessonKinds';
import { useActiveProfile, useAutoSpeak, usePipLook, usePracticePockets, useWindDown } from '../ui/hooks';
import { POCKET_ASK, STRAND_CHILD } from './PracticePocket';
import { GRADUATION_COPY } from './Graduation';
import { speak } from '../ui/speech';
import { divisionWeekStatus } from '../data/division';
import { useIdle } from '../ui/motion';
import { play } from '../ui/sound';
import { useReducedMotion } from '../ui/hooks';

const PACING = "That's today's new lesson. See you tomorrow! You can replay any lesson.";
const FOG = "Let's do the glowing stop on the path first.";

/** One week: title, word of the week, six lesson bubbles in order (done / next / open). */
export default function WeekStop({ weekId }: { weekId: string }) {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const wind = useWindDown();
  const [note, setNote] = useState<string | null>(null);
  const pockets = usePracticePockets().filter((x) => x.anchorWeekId === weekId && !x.done);
  const look = usePipLook();
  const reduced = useReducedMotion();

  const week = content.getWeek(weekId);
  const all = content.allWeeks;

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);
  useEffect(() => {
    if (wind.timeUp) reset({ name: 'rest' });
  }, [wind.timeUp, reset]);

  // Status inside the week's own division, so a child who graduated (start stop still in Sprouts) gets the right glow.
  const wStatus = week && p ? divisionWeekStatus(week, p, results, all) : 'fog';
  const division = week?.division ?? 'sprouts';
  const cpCount = week ? content.checkpoints.filter((q) => q.sectionId === week.section).length : 0;
  const statuses = useMemo(() => {
    const m = new Map<string, LessonStatus>();
    if (!week || !p) return m;
    for (const l of week.lessons) {
      m.set(l.id, wStatus === 'fog' || wStatus === 'unbuilt' ? 'fog' : pathEngine.lessonStatus(l, week, p, results));
    }
    return m;
  }, [week, p, results, wStatus]);
  const doneCount = week ? week.lessons.filter((l) => statuses.get(l.id) === 'done').length : 0;
  const next = week?.lessons.find((l) => statuses.get(l.id) === 'next');
  const canNew = p ? pathEngine.canStartNewLesson(p, results, Date.now()) : true;
  /** Pre-readers who sit still get a "tap here" hand on the Next lesson (Sprouts and Builders). */
  const idle = useIdle(division === 'labs' ? Infinity : 7000);

  let hello: string;
  if (!week || week.lessons.length === 0) hello = 'Pip is still building this stop. Let’s play another one!';
  else if (doneCount >= week.lessons.length) hello = week.aiLink ? `All six done! ${week.aiLink}` : 'All six done! You can replay any lesson.';
  else if (!canNew) hello = PACING;
  // The week's learning objective leads, so the child knows what the week is for; then what to do next.
  else if (doneCount === 0)
    hello = `${week.goal ?? (division === 'labs' ? 'Six lessons this week.' : 'Six little lessons this week.')} ${division === 'labs' ? 'Start with the word of the week.' : 'Start with the word!'}`;
  else hello = `${week.goal ?? (division === 'labs' ? 'Six lessons this week.' : 'Six little lessons this week.')} Next: ${next ? KIND_META[next.kind].name : 'any one you like'}.`;
  useAutoSpeak(hello, [weekId]);

  if (!p) return null;
  const back = () => reset({ name: 'path' });

  if (!week || week.lessons.length === 0) {
    return (
      <div className="paperlines flex h-full flex-col">
        <TopBar back={back} title={week ? `Week ${week.number} · ${week.title}` : 'Coming soon'} />
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
          <div className="flex items-center gap-4">
            <Character id="pip" size={150} mood="think" talk />
            <Bubble size="lg" say={hello} className="max-w-[520px]">{hello}</Bubble>
          </div>
          <Button variant="go" size="xl" onClick={back}>Back to the path</Button>
        </main>
      </div>
    );
  }

  const open = (lessonId: string) => {
    const st = statuses.get(lessonId);
    if (st === 'fog') {
      play('fog');
      setNote(FOG);
      speak(FOG);
      return;
    }
    if (st !== 'done' && !canNew) {
      setNote(PACING);
      speak(PACING);
      return;
    }
    go({ name: 'lesson', lessonId });
  };

  const word = week.word;
  // The S1 gate sits in its checkpoint week; the last section's (final) checkpoint sits in the graduation week (CURRICULUM §7).
  const hasCheckpoint = (week.kind === 'checkpoint' || week.kind === 'graduation') && content.checkpoints.some((q) => q.sectionId === week.section);
  const graduated = week.kind === 'graduation' && wStatus === 'done';
  const shown = note ?? hello;

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={back} title={`Week ${week.number} · ${week.title}`} />
      <main className="pip-scroll flex-1 overflow-y-auto pb-8">
        <div className="flex flex-col gap-4 px-4 pb-4 md:flex-row md:items-center md:px-8">
          <div className="flex flex-1 items-center gap-3">
            <Character id={week.lessons[0]?.host ?? 'pip'} size={division === 'labs' ? 90 : 110} mood="happy" look={look} talk />
            <Bubble say={shown} className="flex-1">{shown}</Bubble>
          </div>
          {word && (
            <div
              className={`flex items-center gap-3 rounded-card border-[2.5px] border-ink p-3 pr-4 shadow-sketch md:w-[330px] ${division === 'builders' ? 'bg-blue-wash' : division === 'labs' ? 'bg-teal-wash' : 'bg-green-wash'}`}
            >
              <span className="grid h-[84px] w-[84px] shrink-0 place-items-center rounded-[20px] border-[2.5px] border-ink bg-sheet">
                <Picture id={word.picture} size={64} label={word.text} />
              </span>
              <div className="min-w-0 flex-1">
                <div className={`text-[15px] font-extrabold tracking-wide uppercase ${division === 'builders' ? 'text-blue-t' : division === 'labs' ? 'text-teal-t' : 'text-green-t'}`}>Word of the week</div>
                <div className="font-display text-[30px] leading-tight font-semibold">{word.text}</div>
              </div>
              <SpeakButton text={`${word.text}. ${word.meaning}`} label={`Hear the word ${word.text}`} />
            </div>
          )}
        </div>

        {week.aiLink && (
          <section
            data-testid="ai-link"
            aria-label="Why it matters for AI"
            className="mx-4 mb-4 flex items-center gap-3 rounded-card border-[2.5px] border-ink bg-amber-wash p-3 pr-4 shadow-sketch md:mx-8"
          >
            <span className="grid h-[56px] w-[56px] shrink-0 place-items-center rounded-[16px] border-[2.5px] border-ink bg-sheet" aria-hidden="true">
              <Picture id="robot" size={40} label="" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-extrabold tracking-wide text-amber-t uppercase">Why it matters for AI</div>
              <p className="m-0 text-[18px] leading-snug font-bold">{week.aiLink}</p>
            </div>
            <SpeakButton text={week.aiLink} label="Hear why it matters for AI" />
          </section>
        )}

        <ol className="pip-stagger m-0 grid list-none grid-cols-1 gap-4 px-4 sm:grid-cols-2 md:px-8 lg:grid-cols-3">
          {week.lessons.map((l, i) => {
            const st = statuses.get(l.id) ?? 'open';
            const meta = KIND_META[l.kind];
            const tomorrow = st !== 'done' && !canNew;
            const stateText =
              st === 'done' ? '✓ Done · play again any time' : tomorrow ? '🌙 Tomorrow' : st === 'next' ? '◆ Next' : st === 'fog' ? 'Soon' : 'Open';
            return (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => open(l.id)}
                  aria-label={`${i + 1}. ${meta.name}: ${l.title}. ${stateText.replace(/[✓◆🌙]/gu, '').trim()}`}
                  className={`pip-press relative flex h-full ${division === 'labs' ? 'min-h-[140px]' : 'min-h-[170px]'} w-full flex-col gap-2 rounded-card border-[2.5px] p-5 text-left ${
                    st === 'fog' ? 'border-dashed border-[#A8A29E] bg-[#F4F1E9] text-ink-soft' : 'border-ink'
                  } ${st === 'done' ? 'bg-green-wash' : st === 'fog' ? '' : 'bg-sheet'} ${
                    st === 'next' && !tomorrow ? 'shadow-[0_0_0_5px_var(--color-amber),0_4px_0_rgba(24,24,27,.1)]' : 'shadow-sketch'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`grid h-12 w-12 place-items-center rounded-full border-[2.5px] border-ink font-display text-[22px] font-semibold ${st === 'done' ? 'bg-green' : 'bg-sheet'}`}
                      aria-hidden="true"
                    >
                      {st === 'done' ? '✓' : i + 1}
                    </span>
                    <span className={`grid h-12 w-12 place-items-center rounded-[14px] border-2 border-ink ${meta.wash}`} aria-hidden="true">
                      <Picture id={meta.picture} size={34} label="" />
                    </span>
                  </span>
                  <span className="font-display text-[length:calc(var(--pip-text,20px)+5px)] leading-tight font-semibold">{meta.name}</span>
                  <span className="text-[length:calc(var(--pip-text,20px)-2px)] leading-snug font-bold text-ink-soft">{l.kind === 'word' && word ? `This week: “${word.text}”` : l.title}</span>
                  <span className="mt-auto text-[16px] font-extrabold text-ink-soft">{stateText}</span>
                  {st === 'next' && !tomorrow && idle && !reduced && (
                    <span className="pip-hand pointer-events-none absolute top-1/2 -right-4 -translate-y-1/2 text-[44px]" aria-hidden="true" data-testid="tap-hint">
                      👈
                    </span>
                  )}
                </button>
              </li>
            );
          })}
          {hasCheckpoint && (
            <li className="sm:col-span-2 lg:col-span-3">
              <button
                type="button"
                onClick={() => go({ name: 'checkpoint', sectionId: week.section })}
                className="pip-press flex min-h-[110px] w-full items-center gap-4 rounded-card border-[2.5px] border-ink bg-amber-wash p-5 text-left shadow-sketch"
              >
                <Character id="duck" size={70} />
                <span className="flex-1">
                  <span className="block font-display text-[26px] font-semibold">Checkpoint gate</span>
                  <span className="block text-[18px] font-bold text-ink-soft">
                    {division === 'sprouts' ? `${cpCount === 3 ? 'Three' : cpCount} picture questions with Data Duck.` : `${cpCount} questions with Data Duck. No score, no timer.`}
                  </span>
                </span>
                <span className="font-display text-[30px]" aria-hidden="true">▶</span>
              </button>
            </li>
          )}
          {pockets.map((pk) => (
            <li key={pk.id} className="sm:col-span-2 lg:col-span-3">
              <button
                type="button"
                onClick={() => go({ name: 'pocket', pocketId: pk.id })}
                className="pip-press flex min-h-[96px] w-full items-center gap-4 rounded-card border-[2.5px] border-dashed border-ink bg-sheet p-4 text-left shadow-sketch"
              >
                <Picture id="backpack" size={56} label="" />
                <span className="flex-1">
                  <span className="block font-display text-[24px] font-semibold">{POCKET_ASK}</span>
                  <span className="block text-[17px] font-bold text-ink-soft">Optional: {STRAND_CHILD[pk.strand]}, in small steps.</span>
                </span>
                <span className="font-display text-[28px]" aria-hidden="true">▶</span>
              </button>
            </li>
          ))}
          {graduated && (
            <li className="sm:col-span-2 lg:col-span-3">
              <button
                type="button"
                onClick={() => go({ name: 'graduation', divisionId: week.division })}
                className="pip-press flex min-h-[110px] w-full items-center gap-4 rounded-card border-[2.5px] border-ink bg-green-wash p-5 text-left shadow-sketch"
              >
                <Character id="pip" size={70} look={GRADUATION_COPY[week.division].look} />
                <span className="flex-1">
                  <span className="block font-display text-[26px] font-semibold">Pip's new look</span>
                  <span className="block text-[18px] font-bold text-ink-soft">See your graduation again.</span>
                </span>
                <span className="font-display text-[30px]" aria-hidden="true">▶</span>
              </button>
            </li>
          )}
        </ol>
      </main>
    </div>
  );
}
