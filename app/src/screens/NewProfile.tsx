import { useMemo, useState } from 'react';
import type { AgeRange, Animal, AppState, AvatarColor } from '../contracts';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { useNav } from '../nav';
import { Avatar, ANIMALS, COLORS, COLOR_STYLE, animalName, avatarName } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { startLabel } from '../ui/format';

const AGES: AgeRange[] = ['3-4', '5-6', '7-8', '9-10', '11-12', '13-15'];

/** Grown-up set-up (behind the parent lock): animal + colour, age range, suggested start, optional placement. */
export default function NewProfile() {
  const profiles = useAppStore((s: AppState) => s.profiles);
  const createProfile = useAppStore((s: AppState) => s.createProfile);
  const setAgeRange = useAppStore((s: AppState) => s.setAgeRange);
  const switchProfile = useAppStore((s: AppState) => s.switchProfile);
  const startSession = useAppStore((s: AppState) => s.startSession);
  const reset = useNav((s) => s.reset);

  const taken = useMemo(() => new Set(profiles.map((p) => `${p.color}|${p.animal}`)), [profiles]);
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [color, setColor] = useState<AvatarColor | null>(null);
  const [age, setAge] = useState<AgeRange | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const suggestion = age ? content.suggestedStart(age) : null;
  const isTaken = animal && color ? taken.has(`${color}|${animal}`) : false;
  const ready = !!animal && !!color && !isTaken && !busy;
  const full = profiles.length >= 6;

  const finish = async (placement: boolean) => {
    if (!animal || !color) return;
    setBusy(true);
    setErr('');
    try {
      const p = await createProfile(animal, color);
      if (age) await setAgeRange(p.id, age);
      await switchProfile(p.id);
      if (placement) {
        reset({ name: 'placement', profileId: p.id });
      } else {
        startSession();
        reset({ name: 'path' });
      }
    } catch {
      setErr('Something went wrong saving on this iPad. Please try again.');
      setBusy(false);
    }
  };

  const chip = (on: boolean) =>
    `pip-press min-h-[56px] rounded-full border-[2.5px] border-ink px-5 font-display text-[20px] font-semibold ${on ? 'bg-ink text-white' : 'bg-sheet'}`;

  return (
    <div className="flex h-full flex-col bg-[#F8F6F0]">
      <header className="flex min-h-[88px] flex-wrap items-center gap-3 px-4 py-3 md:px-7">
        <h1 className="m-0 flex-1 font-display text-[28px] font-semibold md:text-[32px]">
          New player <small className="font-body text-[16px] font-bold text-ink-soft">· grown-up set-up, about 1 minute</small>
        </h1>
        <Button size="sm" onClick={() => reset({ name: 'who' })}>
          Cancel
        </Button>
      </header>

      <main className="pip-scroll flex-1 overflow-y-auto px-4 pb-10 md:px-7">
        {full ? (
          <section className="rounded-card border-[2.5px] border-ink bg-sheet p-6 shadow-sketch">
            <p className="m-0 text-[20px] font-bold">This iPad already has 6 players, which is the most it holds.</p>
            <p className="mt-2 text-[18px] text-ink-soft">You can remove a player in the grown-up area to make room.</p>
          </section>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <section className="rounded-card border-[2.5px] border-ink bg-sheet p-5 shadow-sketch md:p-6">
              <h2 className="m-0 font-display text-[24px] font-semibold">1 · Your child picks an animal and a colour</h2>
              <p className="mt-1 mb-4 text-[17px] font-bold text-ink-soft">No names, birthdays or photos. The animal and colour are the player's name.</p>
              <div className="pip-stagger grid grid-cols-4 gap-3" role="group" aria-label="Animal">
                {ANIMALS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={animal === a}
                    onClick={() => setAnimal(a)}
                    className={`pip-press flex flex-col items-center gap-1 rounded-[22px] border-[2.5px] border-ink bg-sheet p-2 font-display text-[18px] font-semibold ${
                      animal === a ? 'shadow-[0_0_0_5px_var(--color-amber)]' : 'shadow-sketch'
                    }`}
                  >
                    <Avatar animal={a} color={color ?? 'green'} size={72} />
                    {animalName(a)}
                  </button>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3" role="group" aria-label="Colour">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={color === c}
                    aria-label={COLOR_STYLE[c].name}
                    onClick={() => setColor(c)}
                    className={`pip-press h-16 w-16 rounded-full border-[2.5px] border-ink shadow-[0_2px_0_var(--color-ink)] ${color === c ? 'outline-4 outline-offset-4 outline-ink' : ''}`}
                    style={{ background: COLOR_STYLE[c].fill }}
                  />
                ))}
              </div>
              <div className="mt-5 flex min-h-[90px] items-center gap-4 rounded-[20px] bg-paper p-3">
                {animal && color ? (
                  <>
                    <Avatar animal={animal} color={color} size={80} />
                    <div>
                      <div className="font-display text-[26px] font-semibold">{avatarName({ animal, color })}</div>
                      {isTaken && <div className="text-[17px] font-bold text-amber-t">This player is already on this iPad. Try another colour.</div>}
                    </div>
                  </>
                ) : (
                  <span className="text-[18px] font-bold text-ink-soft">Pick one animal and one colour.</span>
                )}
              </div>
            </section>

            <section className="flex flex-col gap-4 rounded-card border-[2.5px] border-ink bg-sheet p-5 shadow-sketch md:p-6">
              <h2 className="m-0 font-display text-[24px] font-semibold">2 · Age range (optional)</h2>
              <p className="m-0 text-[17px] font-bold text-ink-soft">Stays on this iPad. It only suggests a start; you can change it any time.</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Age range">
                {AGES.map((a) => (
                  <button key={a} type="button" aria-pressed={age === a} className={chip(age === a)} onClick={() => setAge(a)}>
                    {a.replace('-', '–')}
                  </button>
                ))}
              </div>
              <div className="rounded-[20px] border-2 border-line bg-green-wash p-4 text-[18px] font-bold">
                {suggestion ? (
                  <>
                    Suggested start: <span className="text-green-t">{startLabel(suggestion.weekId)}</span>
                    {suggestion.offerPlacement && (
                      <span className="mt-1 block font-semibold text-ink-soft">A short placement check (about 5 minutes) can move the start forward or back.</span>
                    )}
                  </>
                ) : (
                  <>Without an age range, the path starts at {startLabel(content.allWeeks[0]?.id)}.</>
                )}
              </div>
              <div className="mt-auto flex flex-wrap gap-3">
                <Button variant="go" size="lg" disabled={!ready} onClick={() => void finish(false)}>
                  Start the path
                </Button>
                {suggestion?.offerPlacement && (
                  <Button size="md" disabled={!ready} onClick={() => void finish(true)}>
                    Placement check first
                  </Button>
                )}
              </div>
              {err && <p className="m-0 text-[18px] font-bold text-coral-t" role="alert">{err}</p>}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
