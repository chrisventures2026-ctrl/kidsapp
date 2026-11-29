import type { AppState } from '../contracts';
import { useAppStore } from '../data/store';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Avatar, avatarName } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { useReducedMotion } from '../ui/hooks';

const MAX = 6;

/** "Who's playing?" — up to 6 nameless animal avatars. One tap switches player (no lock). "+" is grown-up only. */
export default function WhoIsPlaying() {
  const profiles = useAppStore((s: AppState) => s.profiles);
  const activeId = useAppStore((s: AppState) => s.activeProfileId);
  const switchProfile = useAppStore((s: AppState) => s.switchProfile);
  const startSession = useAppStore((s: AppState) => s.startSession);
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const reduced = useReducedMotion();

  const addNew = () => go({ name: 'parentLock', then: { name: 'newProfile' } });

  const pick = async (id: string) => {
    if (id !== activeId) await switchProfile(id);
    startSession();
    reset({ name: 'path' });
  };

  if (profiles.length === 0) {
    const hello = "Hi! I'm Pip. Ask a grown-up to set up.";
    return (
      <div className="paperlines flex h-full flex-col">
        <TopBar showBook={false} showGarden={false} />
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 pb-10">
          <div className="flex flex-col items-center gap-6 md:flex-row">
            <Character id="pip" size={200} mood="happy" float={!reduced} />
            <Bubble size="lg" say={hello} sub="A grown-up picks an animal and a colour. No names, no photos." className="max-w-[560px]">
              {hello}
            </Bubble>
          </div>
          <Button variant="go" size="xl" onClick={addNew}>
            Grown-up: set up
          </Button>
        </main>
      </div>
    );
  }

  const hello = "Who's playing? Tap your animal!";
  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar showBook={false} showGarden={false} />
      <main className="pip-scroll flex flex-1 flex-col overflow-y-auto pb-8">
        <div className="flex items-center gap-4 px-4 pt-2 pb-6 md:px-10">
          <Character id="pip" size={120} mood="happy" float={!reduced} />
          <Bubble say={hello} sub="No names, no photos. Just your animal and colour." className="flex-1">
            {hello}
          </Bubble>
        </div>
        <ul className="m-0 grid list-none grid-cols-2 gap-4 px-4 sm:grid-cols-3 md:gap-6 md:px-10 lg:grid-cols-4">
          {profiles.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => void pick(p.id)}
                aria-label={avatarName(p)}
                className="pip-press flex w-full flex-col items-center gap-3 rounded-card border-[2.5px] border-ink bg-sheet px-3 py-6 font-display text-[22px] font-semibold shadow-sketch"
              >
                <Avatar animal={p.animal} color={p.color} size={118} />
                {avatarName(p)}
              </button>
            </li>
          ))}
          {profiles.length < MAX && (
            <li>
              <button
                type="button"
                onClick={addNew}
                aria-label="New player: a grown-up adds one"
                className="pip-press flex h-full w-full flex-col items-center justify-center gap-3 rounded-card border-[2.5px] border-dashed border-ink bg-sheet/70 px-3 py-6 font-display text-[22px] font-semibold"
              >
                <span className="grid h-[118px] w-[118px] place-items-center rounded-full border-[2.5px] border-dashed border-ink bg-sheet text-[64px] text-ink-soft">+</span>
                New player
                <small className="font-body text-[16px] font-bold text-ink-soft">Grown-up</small>
              </button>
            </li>
          )}
        </ul>
      </main>
    </div>
  );
}
