import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AgeRange, AppState, CheckpointQuestion, DivisionId, Profile, ProfileSettings } from '../contracts';
import { useAppStore } from '../data/store';
import { graduation, pathEngine } from '../data/pathEngine';
import { content } from '../content';
import { useNav } from '../nav';
import { Avatar, avatarName } from '../ui/Avatar';
import { Button, LockIcon } from '../ui/Button';
import { ageLabel, startLabel, weekLabel } from '../ui/format';
import { setSpeechDivision, setVoiceChoice, setVoiceSpeed, speak, stopSpeaking } from '../ui/speech';
import { VOICE_LABEL, type VoiceChoice } from '../ui/voiceLines';
import { play, setSoundEnabled } from '../ui/sound';

/** What "Hear Pip" says when a grown-up tries the voice speed. */
const VOICE_SAMPLE = "Hi! I'm Pip. Let's find the pattern together.";
import { usePrefersReducedMotion } from '../ui/hooks';
import { STRAND_CHILD } from './PracticePocket';
import { Certificate } from '../ui/Certificate';
import { divisionCurrentWeekId, profileDivision } from '../data/division';
import { computeLabsStreak, FREE_FREEZES_PER_SECTION, streakEnabled } from '../data/streak';
import { labLog } from '../data/collections';
import { SavedData } from './LabLog';

const STRAND_NAME: Record<string, string> = { C: 'Code', D: 'Data & learning', L: 'AI language', M: 'AI & me' };
type Tab = 'summary' | 'children' | 'settings' | 'lab' | 'data';
const TABS: { id: Tab; label: string }[] = [
  { id: 'summary', label: 'This week' },
  { id: 'children', label: 'Children' },
  { id: 'settings', label: 'Settings' },
  { id: 'lab', label: 'Lab (11–15)' },
  { id: 'data', label: 'Data & privacy' },
];
const DIVISIONS: DivisionId[] = ['sprouts', 'builders', 'labs'];
const AGES: AgeRange[] = ['3-4', '5-6', '7-8', '9-10', '11-12', '13-15'];
/** FR-49: Off / 15 / 30 / 45 / 60 (default 30). */
const TIMERS: ProfileSettings['timerMinutes'][] = [0, 15, 30, 45, 60];

function Card({ title, sub, children, className = '' }: { title: ReactNode; sub?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <section className={`rounded-card border-[2.5px] border-ink bg-sheet p-5 shadow-sketch md:p-6 ${className}`}>
      <h3 className="m-0 flex items-center gap-2 font-display text-[23px] leading-tight font-semibold">{title}</h3>
      {sub && <p className="mt-1 mb-3 text-[16px] leading-snug font-semibold text-ink-soft">{sub}</p>}
      {children}
    </section>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; label: string }[]; onChange(v: T): void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          aria-pressed={o.v === value}
          onClick={() => onChange(o.v)}
          className={`pip-press min-h-[52px] rounded-full border-[2.5px] border-ink px-4 font-display text-[18px] font-semibold ${o.v === value ? 'bg-ink text-white' : 'bg-sheet'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Switch({ on, onChange, label, note }: { on: boolean; onChange(v: boolean): void; label: string; note?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-16 w-full items-center gap-4 rounded-[20px] border-[2.5px] border-ink bg-sheet px-4 py-2 text-left text-[18px] font-bold"
    >
      <span className={`relative h-10 w-[72px] shrink-0 rounded-full border-[2.5px] border-ink transition-colors ${on ? 'bg-green' : 'bg-[#E4E0D6]'}`}>
        <span className={`absolute top-[3px] h-[29px] w-[29px] rounded-full border-2 border-ink bg-sheet transition-[left] ${on ? 'left-[34px]' : 'left-[3px]'}`} />
      </span>
      <span className="flex-1">
        {label}
        {note && <small className="block text-[15px] font-semibold text-ink-soft">{note}</small>}
      </span>
      <span className="text-[15px] text-ink-soft">{on ? 'On' : 'Off'}</span>
    </button>
  );
}

function answerText(q: CheckpointQuestion | undefined, answer: string): string {
  if (!q) return answer || '—';
  const a = q.activity;
  const pool = a.type === 'tapChoice' ? a.choices : a.cards;
  const labels = answer
    .split(',')
    .filter(Boolean)
    .map((id) => pool.find((c) => c.id === id)?.label ?? id);
  return labels.length ? labels.join(a.type === 'sequence' ? ' → ' : ', ') : '—';
}

/** Grown-up area (behind the parent lock). Plain language, no child-facing copy, nothing leaves the iPad. */
export default function ParentArea({ initialTab }: { initialTab?: Tab } = {}) {
  const profiles = useAppStore((s: AppState) => s.profiles);
  const activeId = useAppStore((s: AppState) => s.activeProfileId);
  const results = useAppStore((s: AppState) => s.results);
  const checkpointAnswers = useAppStore((s: AppState) => s.checkpointAnswers);
  const savedWork = useAppStore((s: AppState) => s.savedWork);
  const store = useAppStore.getState;
  const reset = useNav((s) => s.reset);
  const go = useNav((s) => s.go);

  const [tab, setTab] = useState<Tab>(initialTab ?? 'summary');
  const [openWork, setOpenWork] = useState<number | null>(null);
  const [msg, setMsg] = useState<string>('');
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [cert, setCert] = useState<{ divisionId: DivisionId; at: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sysReduced = usePrefersReducedMotion();

  useEffect(() => stopSpeaking(), []);

  const sel: Profile | undefined = profiles.find((p) => p.id === activeId) ?? profiles[0];
  // Per-child data (results, checkpoint answers) is hydrated for the active profile only.
  useEffect(() => {
    if (sel && sel.id !== activeId) void store().switchProfile(sel.id);
  }, [sel, activeId, store]);

  const all = content.allWeeks;
  const now = Date.now();
  const summary = useMemo(
    () => (sel && sel.id === activeId ? pathEngine.weeklySummary(results, all, now, checkpointAnswers) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sel, activeId, results, all, checkpointAnswers],
  );
  const pockets = useMemo(
    () => (sel && sel.id === activeId ? pathEngine.practicePockets(results, checkpointAnswers, all, content.checkpoints) : []),
    [sel, activeId, results, all, checkpointAnswers],
  );
  /** Divisions this child graduated from (CURRICULUM §7), for the printable certificate. */
  const grads = useMemo(
    () =>
      sel && sel.id === activeId
        ? content.divisions
            .map((d) => ({ division: d, g: graduation(d.id, sel, results, all) }))
            .filter((x) => x.g.done)
        : [],
    [sel, activeId, results, all],
  );

  /** Division of a child; graduations are known for the child whose data is loaded (the selected one). */
  const divisionOf = (p: Profile): DivisionId => profileDivision(p, p.id === activeId ? results : [], all);
  const selDivision: DivisionId = sel ? divisionOf(sel) : 'sprouts';
  const showLab = selDivision === 'labs' || tab === 'lab' || (sel?.id === activeId && savedWork.length > 0);
  const tabs = TABS.filter((t) => t.id !== 'lab' || showLab);

  const pick = (id: string) => {
    if (id !== activeId) void store().switchProfile(id);
  };

  const leave = () => {
    reset(activeId ? { name: 'path' } : { name: 'who' });
  };

  const childPicker = profiles.length > 1 && (
    <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Which child">
      {profiles.map((p) => (
        <button
          key={p.id}
          type="button"
          aria-pressed={p.id === sel?.id}
          onClick={() => pick(p.id)}
          className={`pip-press inline-flex min-h-[52px] items-center gap-2 rounded-full border-[2.5px] border-ink py-1 pr-4 pl-1 font-display text-[17px] font-semibold ${p.id === sel?.id ? 'bg-ink text-white' : 'bg-sheet'}`}
        >
          <Avatar animal={p.animal} color={p.color} size={40} />
          {avatarName(p)}
        </button>
      ))}
    </div>
  );

  const download = async (p: Profile) => {
    try {
      const blob = await store().exportBackup(p.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pip-logic-backup-${p.color}-${p.animal}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      setMsg(`Backup file for ${avatarName(p)} saved. Keep it somewhere safe; it holds this child's progress only.`);
    } catch {
      setMsg('The backup could not be made. Please try again.');
    }
  };

  const importFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const p = await store().importBackup(f);
      setMsg(`Added ${avatarName(p)} from the backup file.`);
    } catch {
      setMsg('That file could not be read as a Pip & Logic backup. Nothing was changed.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  // ───────── tabs ─────────

  const summaryTab = () => {
    if (!sel) return <Card title="No children yet" sub="Add a child to see a weekly summary." />;
    const cur = divisionCurrentWeekId(sel, selDivision, results, all);
    const streakOn = selDivision === 'labs' && streakEnabled(sel);
    const qById = new Map(content.checkpoints.map((q) => [q.id, q]));
    return (
      <div className="flex flex-col gap-5">
        {childPicker}
        <Card title={<>Weekly summary · {avatarName(sel)}</>} sub="Since Monday. Stored on this iPad only; nothing is sent anywhere.">
          {!summary ? (
            <p className="m-0 text-[18px]">Loading…</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-0 p-0 text-[18px]">
              <li className="border-t-2 border-line py-3 first:border-t-0">
                <b>Now on:</b> {cur ? weekLabel(content.getWeek(cur)) : `start stop ${startLabel(sel.startWeekId)} (nothing glowing yet: later weeks are still being built, earlier weeks are open)`}.
              </li>
              <li className="border-t-2 border-line py-3">
                {summary.lessonsDone === 0 ? (
                  streakOn ? (
                    <>No lessons yet this week. That's fine — a quiet week uses a streak freeze automatically, and nothing is ever lost.</>
                  ) : (
                    <>No lessons yet this week. That's fine — there's no streak to keep.</>
                  )
                ) : (
                  <>
                    <b>{summary.lessonsDone}</b> {summary.lessonsDone === 1 ? 'lesson' : 'lessons'} finished this week.
                  </>
                )}
              </li>
              <li className="border-t-2 border-line py-3">
                <b>Weeks finished:</b>{' '}
                {summary.weeksDone.length ? summary.weeksDone.map((id) => weekLabel(content.getWeek(id))).join('; ') : 'none this week'}.
              </li>
              <li className="border-t-2 border-line py-3">
                <b>New words:</b> {summary.wordsLearned.length ? summary.wordsLearned.join(', ') : 'none this week'}.
                {summary.wordsLearned.length > 0 && <span className="text-ink-soft"> Try using one at dinner.</span>}
              </li>
              <li className="border-t-2 border-line py-3">
                <b>Talk cards:</b>{' '}
                {summary.talkCardsDone ? `${summary.talkCardsDone} grown-up ${summary.talkCardsDone === 1 ? 'conversation' : 'conversations'}. Thank you!` : 'none this week.'}
              </li>
            </ul>
          )}
        </Card>
        <Card title="Checkpoint answers" sub="Shown to grown-ups only. Your child never sees a score. A miss is a hint about what to play together.">
          {summary && summary.checkpointAnswers.length ? (
            <ul className="m-0 list-none p-0 text-[17px]">
              {summary.checkpointAnswers.map((a, k) => {
                const q = qById.get(a.questionId);
                return (
                  <li key={`${a.questionId}-${k}`} className="border-t-2 border-line py-3 first:border-t-0">
                    <div className="font-bold">{q ? q.activity.prompt : a.questionId}</div>
                    <div className="text-ink-soft">
                      Answered: {answerText(q, a.answer)} ·{' '}
                      <span className={a.correct ? 'text-green-t' : 'text-amber-t'}>{a.correct ? 'as expected' : 'worth another look together'}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="m-0 text-[17px] text-ink-soft">No checkpoint this week.</p>
          )}
        </Card>
        <Card
          title="Practice pockets"
          sub="Small optional side stops on the path, next to a checkpoint. They never block the path; your child can skip them."
        >
          {pockets.length ? (
            <ul className="m-0 list-none p-0 text-[17px]" data-testid="pockets">
              {pockets.map((pk) => (
                <li key={pk.id} className="border-t-2 border-line py-3 first:border-t-0">
                  <div className="font-bold">
                    {STRAND_NAME[pk.strand]} ({STRAND_CHILD[pk.strand]}) · next to {weekLabel(content.getWeek(pk.anchorWeekId))}
                  </div>
                  <div className="text-ink-soft">
                    Why:{' '}
                    {pk.reasons
                      .map((r) => (r === 'checkpoint' ? 'most checkpoint questions on this strand were worth another look' : "the full hint was needed 3 times in one week's Fix it lesson"))
                      .join('; ')}
                    . Replays: {pk.lessonIds.map((id) => content.getLesson(id)?.lesson.title ?? id).join(', ')}.{' '}
                    <span className={pk.done ? 'text-green-t' : 'text-amber-t'}>{pk.done ? 'Practised.' : 'Waiting on the path (optional).'}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-[17px] text-ink-soft">None right now.</p>
          )}
        </Card>
        {grads.map(({ division, g }) => (
          <Card
            key={division.id}
            title={<>Certificate · {division.title}</>}
            sub="Print it and write your child's name on the line by hand. The app never asks for a name."
            className="no-print"
          >
            <Button size="sm" variant="go" onClick={() => setCert({ divisionId: division.id, at: g.at ?? Date.now() })}>
              Show certificate
            </Button>
          </Card>
        ))}
      </div>
    );
  };

  const childrenTab = () => (
    <div className="flex flex-col gap-5">
      <Card
        title="Children on this iPad"
        sub="Up to 6. No names, birthdays or photos — just an animal and a colour. Ages are suggestions: you can move a child to another division at any time; nothing already done is lost."
      >
        <ul className="m-0 list-none p-0">
          {profiles.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 border-t-2 border-line py-4 first:border-t-0">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar animal={p.animal} color={p.color} size={56} />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[21px] font-semibold">{avatarName(p)}</div>
                  <div className="text-[16px] font-semibold text-ink-soft">
                    {ageLabel(p.ageRange)} · starts at {startLabel(p.startWeekId)}
                  </div>
                </div>
                <Button size="sm" onClick={() => reset({ name: 'placement', profileId: p.id })}>
                  Placement check
                </Button>
                <Button size="sm" variant="danger" onClick={() => setConfirmDel(p.id)}>
                  Remove
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[16px] font-bold text-ink-soft">Division:</span>
                <Seg<DivisionId>
                  label={`Division for ${avatarName(p)}`}
                  value={divisionOf(p)}
                  options={DIVISIONS.map((d) => ({ v: d, label: content.divisions.find((x) => x.id === d)?.title ?? d }))}
                  onChange={(d) => {
                    if (d === divisionOf(p)) return;
                    void store()
                      .moveToDivision(p.id, d)
                      .then(() => {
                        const np = useAppStore.getState().profiles.find((x) => x.id === p.id);
                        setMsg(`${avatarName(p)} moved to ${content.divisions.find((x) => x.id === d)?.title}. Start: ${startLabel(np?.startWeekId)}. Everything already done is kept.`);
                      });
                  }}
                />
              </div>
              <Seg<AgeRange | ''>
                label={`Age range for ${avatarName(p)}`}
                value={p.ageRange ?? ''}
                options={AGES.map((a) => ({ v: a, label: a.replace('-', '–') }))}
                onChange={(a) => {
                  if (!a) return;
                  void store().setAgeRange(p.id, a).then(() => setMsg(`Age range set. Suggested start: ${startLabel(content.suggestedStart(a).weekId)}.`));
                }}
              />
              {confirmDel === p.id && (
                <div className="rounded-[18px] border-2 border-coral-t bg-coral-wash p-4 text-[17px] font-semibold" role="alertdialog" aria-label="Confirm remove">
                  Remove {avatarName(p)} and all of this child's progress, garden and words from this iPad? This can't be undone.
                  <div className="mt-3 flex gap-3">
                    <Button size="sm" onClick={() => setConfirmDel(null)}>
                      Keep
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        setConfirmDel(null);
                        void store().deleteProfile(p.id).then(() => setMsg(`${avatarName(p)} was removed.`));
                      }}
                    >
                      Yes, remove
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        {profiles.length < 6 && (
          <Button size="sm" variant="go" className="mt-2" onClick={() => go({ name: 'newProfile' })}>
            + Add a child
          </Button>
        )}
      </Card>
    </div>
  );

  const settingsTab = () => {
    if (!sel) return <Card title="No children yet" sub="Add a child first." />;
    const st = sel.settings;
    const upd = (patch: Partial<ProfileSettings>) => void store().updateSettings(sel.id, patch);
    /** Preview the voice as this child hears it (their division's pace and pitch). */
    const hearPip = () => {
      setSpeechDivision(selDivision);
      speak(VOICE_SAMPLE);
    };
    const sections = content.divisions.find((d) => d.id === selDivision)?.sections ?? [];
    const doneSet = new Set(sel.markedDoneWeekIds);
    return (
      <div className="flex flex-col gap-5">
        {childPicker}
        <Card title={<>Pacing · {avatarName(sel)}</>} sub="Free pace by default. Replays are always open.">
          <Switch on={st.oneNewLessonPerDay} onChange={(v) => upd({ oneNewLessonPerDay: v })} label="One new lesson a day" note="Pip says: “That's today's new lesson. See you tomorrow!”" />
          <p className="mt-3 mb-0 text-[15px] font-semibold text-ink-soft">No streaks, points, hearts or reminders for ages 3–10.</p>
        </Card>
        <Card title="Wind-down timer" sub="Minutes per session. When time is up Pip says “Time to rest. Let's colour on paper!” No countdown numbers.">
          <Seg
            label="Session length"
            value={st.timerMinutes}
            options={(TIMERS.includes(st.timerMinutes) ? TIMERS : [...TIMERS, st.timerMinutes].sort((a, b) => a - b)).map((m) => ({ v: m, label: m === 0 ? 'Off' : `${m} min` }))}
            onChange={(m) => upd({ timerMinutes: m })}
          />
        </Card>
        <Card title="Voice, sound and motion">
          <div className="flex flex-col gap-3">
            <Switch
              on={st.autoVoice}
              onChange={(v) => upd({ autoVoice: v })}
              label="Read instructions aloud automatically"
              note={selDivision === 'sprouts' ? "Recommended for children who don't read yet. Words light up as they are read." : 'Off by default for Builders and Labs: the speaker button reads anything aloud on tap, and words light up as they are read.'}
            />
            <div className="flex flex-col gap-2" data-testid="voice-choice">
              <Seg<VoiceChoice>
                label="Voice"
                value={st.voice ?? 'heart'}
                options={(['heart', 'bella', 'device'] as const).map((v) => ({ v, label: VOICE_LABEL[v] }))}
                onChange={(v) => {
                  upd({ voice: v });
                  void setVoiceChoice(v).then(hearPip);
                }}
              />
              <p className="m-0 text-[15px] font-semibold text-ink-soft">
                Pip (warm) and Pip (lively) are recorded voices. A line with a number or your child's own answer in it is
                read by the device voice. With no internet, lines not heard before are read by the device voice too.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Seg<'slow' | 'normal' | 'fast'>
                label="Voice speed"
                value={st.voiceSpeed ?? 'normal'}
                options={[
                  { v: 'slow', label: 'Slower' },
                  { v: 'normal', label: 'Normal' },
                  { v: 'fast', label: 'Faster' },
                ]}
                onChange={(v) => {
                  upd({ voiceSpeed: v });
                  setVoiceSpeed(v);
                  hearPip();
                }}
              />
              <Button size="sm" onClick={hearPip} icon={<span>🔊</span>}>
                Hear Pip
              </Button>
            </div>
            <Switch
              on={st.sounds !== false}
              onChange={(v) => {
                upd({ sounds: v });
                setSoundEnabled(v);
                if (v) play('success');
              }}
              label="Sound effects"
              note="Soft taps, chimes and Pip's footsteps. Never a buzzer or an alarm. Pip's voice is controlled separately above."
            />
            <Switch
              on={st.reducedMotion || sysReduced}
              onChange={(v) => upd({ reducedMotion: v })}
              label="Reduce motion"
              note={
                sysReduced
                  ? "On because this iPad's Reduce Motion setting is on (Settings › Accessibility › Motion)."
                  : 'Still pictures instead of gentle animation. Also follows the iPad’s own Reduce Motion setting.'
              }
            />
          </div>
        </Card>
        {sections.length > 0 && (
          <Card title={<>Mark a section done · {content.divisions.find((d) => d.id === selDivision)?.title}</>} sub="If your child already knows a section, you can skip it. Skipped weeks stay open to replay.">
            <ul className="m-0 list-none p-0">
              {sections.map((s) => {
                const done = s.weeks.length > 0 && s.weeks.every((w) => doneSet.has(w.id));
                return (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 border-t-2 border-line py-3 first:border-t-0">
                    <span className="flex-1 text-[18px] font-bold">
                      {s.title} <small className="font-semibold text-ink-soft">· ages {s.suggestedAges} · {s.weeks.length} weeks</small>
                    </span>
                    {done ? (
                      <span className="text-[16px] font-bold text-green-t">Marked done</span>
                    ) : (
                      <Button size="sm" onClick={() => void store().markSectionDone(sel.id, s.id).then(() => setMsg(`${s.title} marked done for ${avatarName(sel)}.`))}>
                        Mark done
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </div>
    );
  };

  const downloadBlob = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const labTab = () => {
    if (!sel) return <Card title="No children yet" sub="Add a child first." />;
    const st = sel.settings;
    const upd = (patch: Partial<ProfileSettings>) => void store().updateSettings(sel.id, patch);
    const loaded = sel.id === activeId;
    const on = streakEnabled(sel);
    const streak = loaded ? computeLabsStreak(results, all, Date.now(), st.labsExtraFreezes ?? 0) : null;
    const extra = st.labsExtraFreezes ?? 0;
    const log = loaded ? labLog(results, savedWork, all) : [];
    const projects = log.filter((e) => e.kind === 'project').length;
    const inLabs = selDivision === 'labs';
    return (
      <div className="flex flex-col gap-5">
        {childPicker}
        {!inLabs && (
          <Card title={<>{avatarName(sel)} is not in Pip Labs</>} sub="These settings take effect when this child is in Pip Labs (ages 11–15). You can move a child in the Children tab." />
        )}
        <Card
          title={<>Weekly streak · {avatarName(sel)}</>}
          sub="Labs only. Counts weeks (Monday–Sunday) with at least one finished lesson. Shown only on the Labs path screen: never on the home screen, never as a pop-up or notification."
        >
          <Switch
            on={on}
            onChange={(v) => upd({ labsStreak: v })}
            label="Weekly streak"
            note={
              typeof st.labsStreak === 'boolean'
                ? 'Set by you.'
                : sel.ageRange === '13-15'
                  ? 'On by default for ages 13–15.'
                  : 'Off by default for ages 11–12 (and younger) while the legal review is pending.'
            }
          />
          {on && (
            <div className="mt-4 flex flex-col gap-3 text-[17px]">
              {streak && inLabs && (
                <p className="m-0 font-semibold">
                  {streak.restarted
                    ? `A new streak starts this week (longest so far: ${streak.best} ${streak.best === 1 ? 'week' : 'weeks'}).`
                    : streak.current
                      ? `Now: ${streak.current} ${streak.current === 1 ? 'week' : 'weeks'} in a row${streak.thisWeekDone ? ', including this week' : ''}. Longest: ${streak.best}.`
                      : 'No streak yet: it starts with the first finished Labs lesson.'}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold">
                  Freezes per section: {FREE_FREEZES_PER_SECTION} free{extra ? ` + ${extra} added` : ''}
                  {streak && inLabs ? ` · ${streak.freezesLeft} left in this section` : ''}
                </span>
                <Button size="sm" onClick={() => upd({ labsExtraFreezes: Math.min(10, extra + 1) })}>
                  + Add a freeze
                </Button>
                {extra > 0 && (
                  <Button size="sm" variant="ghost" onClick={() => upd({ labsExtraFreezes: extra - 1 })}>
                    Remove an added freeze
                  </Button>
                )}
              </div>
              <p className="m-0 text-[15px] font-semibold text-ink-soft">
                Freezes are used automatically for a week with no lessons. When the streak restarts, your child sees “A new streak starts this week. Your Lab Log keeps everything.” No red, no falling number, no rewards tied to it.
              </p>
            </div>
          )}
        </Card>
        <Card title="Look" sub="The maker-lab look in light or dark. Your child can also switch it from the Labs top bar.">
          <Seg<'light' | 'dark'>
            label="Labs theme"
            value={st.labsTheme ?? 'light'}
            options={[
              { v: 'light', label: 'Light lab' },
              { v: 'dark', label: 'Dark lab' },
            ]}
            onChange={(v) => upd({ labsTheme: v })}
          />
        </Card>
        <Card
          title="Portfolio"
          sub="One file with the Lab Log, saved work and Word Book. No name, avatar, age or settings are in it. Nothing is uploaded: you choose where the file goes."
        >
          <p className="mt-0 mb-3 text-[17px] font-semibold">
            {loaded ? `${projects} finished ${projects === 1 ? 'project' : 'projects'} · ${savedWork.length} saved ${savedWork.length === 1 ? 'piece' : 'pieces'} of work.` : 'Loading…'}
          </p>
          <Button
            size="sm"
            variant="go"
            disabled={!loaded}
            onClick={() =>
              void store()
                .exportPortfolio()
                .then((b) => {
                  downloadBlob(b, `pip-labs-portfolio-${new Date().toISOString().slice(0, 10)}.json`);
                  setMsg('Portfolio file saved. It holds projects only — no name or personal details.');
                })
                .catch(() => setMsg('The portfolio could not be made. Please try again.'))
            }
          >
            Export portfolio
          </Button>
        </Card>
        <Card title="Saved work" sub="Write-ups, models, code and charts your child saved in lessons. Stored on this iPad only; it is never removed unless you delete the child or all data.">
          {loaded && savedWork.length ? (
            <ul className="m-0 list-none p-0 text-[17px]" data-testid="saved-work">
              {[...savedWork].reverse().map((w, i) => {
                const found = content.getLesson(w.lessonId);
                const isOpen = openWork === i;
                return (
                  <li key={`${w.lessonId}-${w.savedAt}`} className="border-t-2 border-line py-3 first:border-t-0">
                    <button type="button" className="flex min-h-[52px] w-full items-center gap-3 text-left" aria-expanded={isOpen} onClick={() => setOpenWork(isOpen ? null : i)}>
                      <span className="flex-1">
                        <span className="block font-bold">{w.title}</span>
                        <span className="block text-[15px] text-ink-soft">
                          {w.kind} · {found ? weekLabel(found.week) : w.lessonId} · {new Date(w.savedAt).toLocaleDateString()}
                        </span>
                      </span>
                      <span className="text-[15px] font-bold text-teal-t">{isOpen ? 'Close' : 'View'}</span>
                    </button>
                    {isOpen && (
                      <div className="mt-2 rounded-[14px] bg-paper p-3">
                        <SavedData work={w} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="m-0 text-[17px] text-ink-soft">Nothing saved yet.</p>
          )}
        </Card>
      </div>
    );
  };

  const dataTab = () => (
    <div className="flex flex-col gap-5">
      <Card title="Privacy" className="bg-teal-wash">
        <p className="m-0 font-display text-[21px] font-semibold">Everything stays on this iPad. No accounts, no ads, no tracking.</p>
        <p className="mt-2 mb-0 text-[16px] font-semibold text-ink-soft">
          No names, birthdays or photos are asked for. There are no third-party analytics and nothing is sent over the internet. Saved Lab work and the portfolio file stay on this iPad until you choose to export them.
        </p>
      </Card>
      <Card title="About AI in this app">
        <p className="m-0 text-[16px] font-semibold text-ink-soft">
          Pip is a robot character drawn by people, not an AI. The “Teach Pip” lessons run a tiny pattern-finder on this iPad only. Stories are pre-written and checked by a person.
        </p>
      </Card>
      <Card title="Backup" sub="Move a child's progress to another iPad. The file holds that child's progress only.">
        <div className="flex flex-wrap gap-3">
          {profiles.map((p) => (
            <Button key={p.id} size="sm" onClick={() => void download(p)} icon={<Avatar animal={p.animal} color={p.color} size={34} />}>
              Save {avatarName(p)}
            </Button>
          ))}
          <Button size="sm" variant="blue" onClick={() => fileRef.current?.click()} disabled={profiles.length >= 6}>
            Load a backup file
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => void importFile(e.target.files?.[0])} />
        </div>
      </Card>
      <Card title="Data on this iPad" sub="Removes every child, all progress, gardens, workshops, Lab Logs, saved work and words from this iPad.">
        {!confirmAll ? (
          <Button size="sm" variant="danger" onClick={() => setConfirmAll(true)}>
            ✕ Delete all data on this iPad
          </Button>
        ) : (
          <div className="rounded-[18px] border-2 border-coral-t bg-coral-wash p-4 text-[17px] font-semibold" role="alertdialog" aria-label="Confirm delete all">
            Delete everything on this iPad? This can't be undone.
            <div className="mt-3 flex gap-3">
              <Button size="sm" onClick={() => setConfirmAll(false)}>
                Keep it
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  void store()
                    .deleteAllData()
                    .then(() => reset({ name: 'who' }));
                }}
              >
                Yes, delete
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );

  if (cert && sel) {
    return (
      <div className="flex h-full flex-col bg-[#F8F6F0]">
        <header className="no-print flex min-h-[88px] flex-wrap items-center gap-3 px-4 py-3 md:px-7">
          <h1 className="m-0 flex-1 font-display text-[28px] font-semibold">Certificate</h1>
          <Button size="sm" onClick={() => setCert(null)}>
            Back
          </Button>
          <Button size="sm" variant="go" onClick={() => window.print()}>
            Print
          </Button>
        </header>
        <main className="pip-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-10 md:px-7">
          <Certificate profile={sel} divisionId={cert.divisionId} at={cert.at} />
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#F8F6F0]">
      <header className="flex min-h-[88px] flex-wrap items-center gap-3 px-4 py-3 md:px-7">
        <h1 className="m-0 flex-1 font-display text-[28px] font-semibold md:text-[32px]">
          Grown-up area <small className="font-body text-[16px] font-bold text-ink-soft">· Pip &amp; Logic</small>
        </h1>
        <Button size="sm" onClick={leave} icon={<LockIcon />}>
          Lock &amp; back to child
        </Button>
      </header>
      <nav className="flex gap-2 overflow-x-auto px-4 pb-3 md:px-7" role="tablist" aria-label="Grown-up sections">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setMsg('');
            }}
            className={`min-h-[56px] shrink-0 rounded-[18px] border-[2.5px] border-ink px-5 font-display text-[19px] font-semibold ${tab === t.id ? 'bg-ink text-white' : 'bg-sheet'}`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      {msg && (
        <div className="mx-4 mb-3 rounded-[18px] bg-ink px-5 py-3 text-[17px] font-semibold text-white md:mx-7" role="status">
          {msg}
        </div>
      )}
      <main className="pip-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-10 md:px-7" role="tabpanel">
        <div className="mx-auto max-w-[900px]">
          {tab === 'summary' && summaryTab()}
          {tab === 'children' && childrenTab()}
          {tab === 'settings' && settingsTab()}
          {tab === 'lab' && labTab()}
          {tab === 'data' && dataTab()}
        </div>
      </main>
    </div>
  );
}
