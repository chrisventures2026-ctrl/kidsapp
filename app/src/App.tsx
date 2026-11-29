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
import { useActiveProfile, useDivision } from './ui/hooks';

/** Grown-up screens keep the default (Sprouts-size, light) look whatever the child's division. */
const GROWN_UP = new Set(['who', 'newProfile', 'placement', 'parentLock', 'parent']);

/** Puts the child's division (text size, targets, colours) and the Labs light/dark theme on <html>. */
function useDivisionRoot(routeName: string) {
  const p = useActiveProfile();
  const division = useDivision();
  const child = !!p && !GROWN_UP.has(routeName);
  const dark = child && division === 'labs' && p?.settings.labsTheme === 'dark';
  useEffect(() => {
    const el = document.documentElement;
    if (child) el.dataset.division = division;
    else delete el.dataset.division;
    el.classList.toggle('labs-dark', dark);
  }, [child, division, dark]);
}

/** Screen switch. Each screen is a default export in src/screens/ and reads nav + store itself. */
export default function App() {
  const route = useNav((s) => s.route);
  const ready = useAppStore((s) => s.ready);
  const init = useAppStore((s) => s.init);
  useDivisionRoot(route.name);
  useEffect(() => {
    void init();
  }, [init]);

  if (!ready) return <div className="grid h-full place-items-center font-display text-3xl">Pip is waking up…</div>;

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
