import { useEffect, useMemo, useState } from 'react';
import type { AppState, PlacementItem, Profile, Week } from '../contracts';
import { useAppStore } from '../data/store';
import { content, placementItemsFor } from '../content';
import { ActivityView } from '../lessons/registry';
import { useNav } from '../nav';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { Avatar, avatarName } from '../ui/Avatar';
import { startLabel } from '../ui/format';
import { usePrefersReducedMotion } from '../ui/hooks';
import { speak } from '../ui/speech';
import { play } from '../ui/sound';

/** A target stop counts as "ready" when at least 3 of every 4 of its items were right on the first try. */
const PASS_RATIO = 0.75;

/**
 * Suggest a start stop from placement answers. Items are grouped by target stop in path order; each passed group
 * moves the suggestion forward to its target; the first missed group stops the walk. It never moves the child
 * below their age suggestion unless they missed an item at or below it (CURRICULUM §6: it only suggests).
 */
export function suggestFromPlacement(items: PlacementItem[], passed: Map<string, boolean>, base: string, all: Week[]): string {
  const idx = (id: string) => all.findIndex((w) => w.id === id);
  const groups = new Map<string, PlacementItem[]>();
  for (const it of [...items].sort((a, b) => idx(a.targetWeekId) - idx(b.targetWeekId))) {
    const g = groups.get(it.targetWeekId) ?? [];
    g.push(it);
    groups.set(it.targetWeekId, g);
  }
  const first = [...groups.keys()][0];
  const firstDiv = first ? all[idx(first)]?.division : undefined;
  let s = all.find((w) => w.division === firstDiv)?.id ?? all[0]?.id ?? base;
  const baseIdx = Math.max(0, idx(base));
  let missedLow = false;
  for (const [target, g] of groups) {
    const ok = g.filter((it) => passed.get(it.id) !== false).length;
    if (ok >= Math.ceil(g.length * PASS_RATIO)) s = target;
    else {
      if (idx(target) <= baseIdx) missedLow = true;
      break;
    }
  }
  if (missedLow) return idx(s) < baseIdx ? s : base;
  return idx(s) > baseIdx ? s : base;
}

/** Placement check: 6–10 short voiced items; then a grown-up confirms the suggested start stop. */
export default function Placement({ profileId }: { profileId: string }) {
  const profiles = useAppStore((s: AppState) => s.profiles);
  const activeId = useAppStore((s: AppState) => s.activeProfileId);
  const setStartWeek = useAppStore((s: AppState) => s.setStartWeek);
  const switchProfile = useAppStore((s: AppState) => s.switchProfile);
  const startSession = useAppStore((s: AppState) => s.startSession);
  const reset = useNav((s) => s.reset);
  const sysReduced = usePrefersReducedMotion();
  const profile: Profile | undefined = profiles.find((p) => p.id === profileId);

  // CURRICULUM §6: each age range gets its own short set (who is offered a check and where it can move).
  const items = useMemo(() => (profile?.ageRange ? placementItemsFor(profile.ageRange) : []), [profile?.ageRange]);
  const [stage, setStage] = useState<'intro' | 'play' | 'confirm'>('intro');
  const [i, setI] = useState(0);
  const [passed, setPassed] = useState<Map<string, boolean>>(() => new Map());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!profile) reset({ name: 'who' });
  }, [profile, reset]);

  const base = profile?.startWeekId ?? content.allWeeks[0]?.id ?? '';
  const division = content.getWeek(base)?.division ?? 'sprouts';
  const suggested = useMemo(
    () => (stage === 'confirm' ? suggestFromPlacement(items, passed, base, content.allWeeks) : base),
    [stage, items, passed, base],
  );

  const introSay =
    division === 'labs'
      ? 'A short check with Pip: a few questions about code, data and AI. Do your best; it only suggests where to start.'
      : division === 'builders'
        ? "Let's play a few games with Pip! Do your best. There's no hurry."
        : "Let's play a little game with Pip! Do your best. There's no hurry.";
  const voiced = profile?.settings.autoVoice ?? true;
  useEffect(() => {
    if (stage !== 'intro' || !voiced) return;
    const t = window.setTimeout(() => speak(introSay), 400);
    return () => window.clearTimeout(t);
  }, [stage, voiced, introSay]);

  if (!profile) return null;
  const reduced = sysReduced || profile.settings.reducedMotion;

  const finish = async (weekId: string) => {
    setBusy(true);
    try {
      if (weekId !== profile.startWeekId) await setStartWeek(profile.id, weekId);
      if (activeId !== profile.id) await switchProfile(profile.id);
      startSession();
      reset({ name: 'path' });
    } finally {
      setBusy(false);
    }
  };

  const header = (
    <header className="flex min-h-[88px] flex-wrap items-center gap-3 px-4 py-3 md:px-7">
      <Avatar animal={profile.animal} color={profile.color} size={56} />
      <h1 className="m-0 flex-1 font-display text-[26px] font-semibold md:text-[30px]">
        Placement check <small className="font-body text-[16px] font-bold text-ink-soft">· {avatarName(profile)} · about 5 minutes</small>
      </h1>
      {stage === 'play' && (
        <div className="flex gap-1.5" aria-label={`Game ${i + 1} of ${items.length}`}>
          {items.map((it, k) => (
            <span key={it.id} className={`h-4 w-4 rounded-full border-2 border-ink ${k < i ? 'bg-ink-soft' : k === i ? 'bg-amber' : 'bg-sheet'}`} />
          ))}
        </div>
      )}
      {stage !== 'confirm' && (
        <Button size="md" onClick={() => void finish(base)} disabled={busy}>
          Skip the check
        </Button>
      )}
    </header>
  );

  if (stage === 'intro' || !items.length) {
    return (
      <div className="paperlines flex h-full flex-col">
        {header}
        <main className="pip-scroll flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 pb-8">
          <div className="flex flex-col items-center gap-5 md:flex-row">
            <Character id="pip" size={160} look={division} talk />
            <Bubble size="lg" say={introSay} className="max-w-[560px]">{introSay}</Bubble>
          </div>
          <p className="m-0 max-w-[620px] rounded-[20px] border-2 border-line bg-sheet px-5 py-3 text-center text-[18px] font-bold text-ink-soft">
            {items.length
              ? 'For grown-ups: sit with your child and let them answer on their own. It only suggests a start stop; you confirm it at the end.'
              : 'There is no placement check for this age range. Use "Skip the check" to start at the suggested stop; you can change it any time in the grown-up area.'}
          </p>
          <Button variant="go" size="xl" disabled={!items.length} onClick={() => setStage('play')}>{division === 'labs' ? '▶ Start' : "▶ Let's play"}</Button>
        </main>
      </div>
    );
  }

  const item = items[i];
  if (stage === 'play' && item) {
    return (
      <div className="paperlines flex h-full flex-col">
        {header}
        <main className="pip-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4 md:px-6">
          <ActivityView
            key={item.id}
            activity={item.activity}
            host="pip"
            speak={speak}
            reducedMotion={reduced}
            division={division}
            onComplete={(r) => {
              setPassed((m) => new Map(m).set(item.id, r.correct !== false));
              if (i + 1 >= items.length) {
                setStage('confirm');
                play('celebrate');
              } else setI(i + 1);
            }}
          />
        </main>
      </div>
    );
  }

  const thanks = 'All done! Thank you for playing with Pip.';
  const changed = suggested !== base;
  return (
    <div className="paperlines flex h-full flex-col">
      {header}
      <main className="pip-scroll flex flex-1 flex-col items-center gap-6 overflow-y-auto px-4 pb-8">
        <div className="flex items-center gap-4">
          <Character id="pip" size={120} mood="cheer" look={division} talk />
          <Bubble say={thanks}>{thanks}</Bubble>
        </div>
        <section className="w-full max-w-[720px] rounded-card border-[2.5px] border-ink bg-sheet p-6 shadow-sketch">
          <h2 className="m-0 font-display text-[24px] font-semibold">Grown-up: confirm the start</h2>
          <p className="mt-2 mb-4 text-[18px] font-bold text-ink-soft">
            Suggested start: <span className="text-green-t">{startLabel(suggested)}</span>
            {changed ? <> (the age range suggested {startLabel(base)}).</> : <> — the same as the age range suggestion.</>}
            {' '}Skipped weeks stay open, so your child can always go back.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="go" size="lg" disabled={busy} onClick={() => void finish(suggested)}>
              Start here
            </Button>
            {changed && (
              <Button size="md" disabled={busy} onClick={() => void finish(base)}>
                Keep {startLabel(base)}
              </Button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
