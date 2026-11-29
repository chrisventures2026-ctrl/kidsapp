import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppState, PictureId, Route } from '../contracts';
import { useAppStore } from '../data/store';
import { graduation, pathEngine } from '../data/pathEngine';
import { content } from '../content';
import { ActivityView } from '../lessons/registry';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { Celebration } from '../ui/Celebration';
import { useActiveProfile, usePipLook, useReducedMotion, useWindDown } from '../ui/hooks';
import { partFor, type PartId } from '../data/collections';
import type { DivisionId, SavedWork } from '../contracts';
import { speak, stopSpeaking } from '../ui/speech';

const PACING = "That's today's new lesson. See you tomorrow! You can replay any lesson.";

type Phase = { name: 'play' } | { name: 'saving' } | { name: 'done'; plant: PictureId; grew: boolean; part: PartId };

/** Plays one lesson: speaks the intro, renders the activity, then a calm celebration and back to the week. */
export default function LessonPlayer({ lessonId, returnTo }: { lessonId: string; returnTo?: Route }) {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  const completeLesson = useAppStore((s: AppState) => s.completeLesson);
  const saveWorkAction = useAppStore((s: AppState) => s.saveWork);
  const look = usePipLook();
  const reset = useNav((s) => s.reset);
  const reduced = useReducedMotion();
  const wind = useWindDown();
  const [phase, setPhase] = useState<Phase>({ name: 'play' });
  /** Set when this finish completed a graduation week for the first time: show the graduation moment next. */
  const graduated = useRef<Route | null>(null);

  const found = content.getLesson(lessonId);
  /** The lesson's own division drives text size, targets and engine age band (replaying a Sprouts lesson stays Sprouts-size). */
  const division: DivisionId = found?.week.division ?? 'sprouts';
  const saveWork = useCallback(
    (w: { kind: SavedWork['kind']; title: string; data: unknown }) => {
      void saveWorkAction({ ...w, lessonId }).catch(() => {
        /* storage full or blocked: the lesson still goes on; nothing scary on screen */
      });
    },
    [saveWorkAction, lessonId],
  );
  // Decide pacing once, when the lesson opens (finishing it must not flip the screen to "tomorrow").
  const gate = useRef<{ isNew: boolean; allowed: boolean } | null>(null);
  if (gate.current === null && p) {
    const isNew = !results.some((r) => r.lessonId === lessonId);
    gate.current = { isNew, allowed: !isNew || pathEngine.canStartNewLesson(p, results, Date.now()) };
  }
  // Time already up when opening a lesson → rest now. Mid-lesson we let the child finish first.
  const timeUpAtOpen = useRef(wind.timeUp);

  useEffect(() => {
    if (!p) reset({ name: 'who' });
    else if (timeUpAtOpen.current) reset({ name: 'rest' });
  }, [p, reset]);

  const autoVoice = p?.settings.autoVoice ?? true;
  const allowed = gate.current?.allowed ?? true;

  useEffect(() => {
    if (!found || !autoVoice) return;
    const t = window.setTimeout(() => speak(allowed ? found.lesson.intro : PACING), 400);
    return () => {
      window.clearTimeout(t);
    };
  }, [found, autoVoice, allowed]);
  useEffect(() => () => stopSpeaking(), []);

  const toWeek = useCallback(() => {
    if (wind.timeUp) {
      reset({ name: 'rest' });
      return;
    }
    const nav = useNav.getState();
    nav.reset({ name: 'path' });
    if (graduated.current) nav.go(graduated.current);
    else if (returnTo) nav.go(returnTo);
    else if (found) nav.go({ name: 'week', weekId: found.week.id });
  }, [found, reset, wind.timeUp, returnTo]);

  const onComplete = useCallback(
    async (r: { hintsUsed: number; attempts: number; answer?: string; correct?: boolean }) => {
      if (!found || phase.name !== 'play') return;
      setPhase({ name: 'saving' });
      let plant: PictureId = pathEngine.plantFor(found.lesson.id);
      let grew = false;
      const part = partFor(found.lesson.id);
      try {
        const before = p && found.week.kind === 'graduation' ? graduation(found.week.division, p, results, content.allWeeks).done : true;
        const res = await completeLesson({ lessonId: found.lesson.id, weekId: found.week.id, hintsUsed: r.hintsUsed, attempts: r.attempts });
        if (res.newPlant) {
          plant = res.newPlant.plant;
          // Labs: the Lab Log grows with finished projects (and saved work); other lessons just finish calmly.
          grew = found.week.division !== 'labs' || found.lesson.kind === 'project';
        }
        if (!before && p) {
          const after = useAppStore.getState().results;
          if (graduation(found.week.division, p, after, content.allWeeks).done) graduated.current = { name: 'graduation', divisionId: found.week.division };
        }
      } catch {
        /* saving failed: still celebrate the effort; nothing scary on screen */
      }
      setPhase({ name: 'done', plant, grew, part });
    },
    [found, phase.name, completeLesson, p, results],
  );

  if (!p) return null;

  if (!found) {
    const msg = 'Pip is still building this lesson.';
    return (
      <div className="paperlines flex h-full flex-col">
        <TopBar back={() => reset({ name: 'path' })} />
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
          <div className="flex items-center gap-4">
            <Character id="pip" size={150} mood="think" talk />
            <Bubble size="lg" say={msg}>{msg}</Bubble>
          </div>
          <Button variant="go" size="xl" onClick={() => reset({ name: 'path' })}>Back to the path</Button>
        </main>
      </div>
    );
  }

  const { lesson } = found;

  if (!allowed) {
    return (
      <div className="paperlines flex h-full flex-col">
        <TopBar back={toWeek} backLabel="Week" />
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
          <div className="flex flex-col items-center gap-5 md:flex-row">
            <Character id={lesson.host} size={160} mood="sleepy" talk />
            <Bubble size="lg" say={PACING} className="max-w-[600px]">{PACING}</Bubble>
          </div>
          <Button variant="go" size="xl" onClick={toWeek}>Back to the week</Button>
        </main>
      </div>
    );
  }

  if (phase.name === 'done') {
    return (
      <Celebration
        plant={phase.plant}
        grew={phase.grew}
        praise={lesson.celebrate}
        host={lesson.host}
        division={division}
        part={phase.part}
        look={lesson.host === 'pip' ? look : undefined}
        reducedMotion={reduced}
        autoVoice={autoVoice}
        onDone={toWeek}
        doneLabel={wind.timeUp ? 'Time to rest' : graduated.current ? 'Next' : returnTo?.name === 'pocket' ? 'Back to practice' : returnTo ? 'Back' : 'Back to the week'}
      />
    );
  }

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={toWeek} backLabel={returnTo ? 'Back' : 'Week'} title={lesson.title} showBook={false} showGarden={false} />
      <div className="flex shrink-0 items-center gap-3 px-4 pb-3 md:px-7">
        <Character id={lesson.host} size={division === 'labs' ? 60 : 72} mood="happy" look={look} talk />
        <Bubble say={lesson.intro} className="flex-1">{lesson.intro}</Bubble>
      </div>
      <main className="pip-scroll relative min-h-0 flex-1 overflow-y-auto px-3 pb-4 md:px-6">
        <ActivityView
          key={lesson.id}
          activity={lesson.activity}
          host={lesson.host}
          onComplete={(r) => void onComplete(r)}
          speak={speak}
          reducedMotion={reduced}
          division={division}
          saveWork={saveWork}
        />
        {phase.name === 'saving' && <div className="absolute inset-0" aria-hidden="true" />}
      </main>
    </div>
  );
}
