import { useEffect } from 'react';
import { useNav } from './nav';
import { useAppStore } from './data/store';
import WhoIsPlaying from './screens/WhoIsPlaying';
import NewProfile from './screens/NewProfile';
import PathMap from './screens/PathMap';
import WeekStop from './screens/WeekStop';
import LessonPlayer from './screens/LessonPlayer';
import WordBook from './screens/WordBook';
import Garden from './screens/Garden';
import Checkpoint from './screens/Checkpoint';
import Placement from './screens/Placement';
import ParentLock from './screens/ParentLock';
import ParentArea from './screens/ParentArea';
import Rest from './screens/Rest';
import PracticePocket from './screens/PracticePocket';
import Graduation from './screens/Graduation';
import Workshop from './screens/Workshop';
import LabLog from './screens/LabLog';
import { useActiveProfile, useDivision, useReducedMotion } from './ui/hooks';
import { play, setSoundDivision, setSoundEnabled, unlockAudio } from './ui/sound';
import { setSpeechDivision, setVoiceChoice, setVoiceSpeed, unlockVoice } from './ui/speech';
import { content } from './content';
import type { DivisionId, Route } from './contracts';

/** Grown-up screens keep the default (Sprouts-size, light) look whatever the child's division. */
const GROWN_UP = new Set(['who', 'newProfile', 'placement', 'parentLock', 'parent']);

/** The division a route's content belongs to, when it has one (a replayed lesson keeps its own division's sizes). */
export function routeDivision(route: Route): DivisionId | null {
  if (route.name === 'lesson') return content.getLesson(route.lessonId)?.week.division ?? null;
  if (route.name === 'checkpoint') return content.divisions.find((d) => d.sections.some((s) => s.id === route.sectionId))?.id ?? null;
  return null;
}

/** Puts the division (text size, targets, colours) and the Labs light/dark theme on <html>: the lesson's or
 *  checkpoint's own division on those screens, otherwise the child's. */
function useDivisionRoot(route: Route) {
  const p = useActiveProfile();
  const childDivision = useDivision();
  const division = routeDivision(route) ?? childDivision;
  const child = !!p && !GROWN_UP.has(route.name);
  const dark = child && division === 'labs' && p?.settings.labsTheme === 'dark';
  const reduced = useReducedMotion();
  // Grown-up area: the quiet Labs sound set and plain-speed voice; child screens: the division's own.
  const quiet = route.name === 'parent' || route.name === 'parentLock';
  const sounds = p?.settings.sounds !== false;
  const voiceSpeed = p?.settings.voiceSpeed ?? 'normal';
  const voice = p?.settings.voice ?? 'heart';
  useEffect(() => {
    const el = document.documentElement;
    if (child) el.dataset.division = division;
    else delete el.dataset.division;
    el.classList.toggle('labs-dark', dark);
    el.classList.toggle('pip-reduce', reduced);
    setSoundDivision(quiet ? 'labs' : child ? division : 'sprouts');
    setSpeechDivision(child ? division : 'sprouts');
    setSoundEnabled(sounds);
    setVoiceSpeed(voiceSpeed);
    void setVoiceChoice(voice);
  }, [child, division, dark, reduced, quiet, sounds, voiceSpeed, voice]);
}

/** One soft tap sound for every button in the app, and the first tap unlocks audio on iPad Safari. */
function useTapSounds() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      unlockAudio();
      unlockVoice();
      const t = e.target instanceof Element ? e.target.closest('button, [role="button"], a[href], label, select, input[type="checkbox"]') : null;
      if (!t || t.closest('[data-sound="off"]')) return;
      if ((t as HTMLButtonElement).disabled || t.getAttribute('aria-disabled') === 'true') return;
      play('tap');
    };
    document.addEventListener('pointerdown', onDown, { capture: true, passive: true });
    return () => document.removeEventListener('pointerdown', onDown, { capture: true });
  }, []);
}

/** A stable key per screen, so each route change plays the enter animation once. */
function routeKey(r: Route): string {
  switch (r.name) {
    case 'week': return `week:${r.weekId}`;
    case 'lesson': return `lesson:${r.lessonId}`;
    case 'checkpoint': return `checkpoint:${r.sectionId}`;
    case 'placement': return `placement:${r.profileId}`;
    case 'pocket': return `pocket:${r.pocketId}`;
    case 'graduation': return `graduation:${r.divisionId}`;
    case 'parent': return 'parent';
    default: return r.name;
  }
}

/** Screen switch. Each screen is a default export in src/screens/ and reads nav + store itself. */
export default function App() {
  const route = useNav((s) => s.route);
  const ready = useAppStore((s) => s.ready);
  const init = useAppStore((s) => s.init);
  useDivisionRoot(route);
  useTapSounds();
  useEffect(() => {
    void init();
  }, [init]);

  if (!ready) return <div className="grid h-full place-items-center font-display text-3xl">Pip is waking up…</div>;

  return (
    <div key={routeKey(route)} className="pip-screen h-full">
      <Screen route={route} />
    </div>
  );
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'who': return <WhoIsPlaying />;
    case 'newProfile': return <NewProfile />;
    case 'path': return <PathMap />;
    case 'week': return <WeekStop weekId={route.weekId} />;
    case 'lesson': return <LessonPlayer key={route.lessonId} lessonId={route.lessonId} returnTo={route.returnTo} />;
    case 'wordbook': return <WordBook />;
    case 'garden': return <Garden />;
    case 'checkpoint': return <Checkpoint sectionId={route.sectionId} />;
    case 'placement': return <Placement profileId={route.profileId} />;
    case 'parentLock': return <ParentLock then={route.then} />;
    case 'parent': return <ParentArea initialTab={route.tab} />;
    case 'rest': return <Rest />;
    case 'pocket': return <PracticePocket pocketId={route.pocketId} />;
    case 'graduation': return <Graduation divisionId={route.divisionId} />;
    case 'workshop': return <Workshop />;
    case 'lablog': return <LabLog />;
  }
}
