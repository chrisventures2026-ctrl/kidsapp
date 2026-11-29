import { useState } from 'react';
import type { Activity, ActivityProps, Choice } from '../contracts';
import { storyCards } from '../content';
import { findStory } from '../content/stories';
import { Picture } from '../ui/Picture';
import { BigButton, DoneButton, PictureCard, Prompt, Screen, SpeakButton, useCompleteOnce, useSpeakOnMount } from './kit';
import { play } from '../ui/sound';
import { SpokenText } from '../ui/SpokenText';

type A = Extract<Activity, { type: 'storyCards' }>;
type Slot = A['slots'][number];

const SLOT_ASK: Record<Slot, string> = {
  who: 'Who is in the story?',
  action: 'What do they do?',
  place: 'Where are they?',
  mood: 'How do they feel?',
};

/**
 * Pick one card per slot, then read a pre-written, human-reviewed story (no AI at runtime).
 * If no story matches every pick, we fall back to stories matching fewer slots (who first), then any story.
 */
export default function StoryCards({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { prompt, slots } = activity;
  const [picks, setPicks] = useState<Partial<Record<Slot, string>>>({});
  const [page, setPage] = useState(0);
  const complete = useCompleteOnce(onComplete);

  const slotIndex = slots.findIndex((s) => !picks[s]);
  const picking = slotIndex >= 0;
  const slot = picking ? slots[slotIndex]! : null;
  const cards: Choice[] = slot ? (storyCards[slot] ?? []) : [];

  const story = picking ? undefined : lookUp(picks, slots);

  return (
    <Screen>
      {picking && slot ? (
        <>
          <Prompt text={slotIndex === 0 ? `${prompt} ${SLOT_ASK[slot]}` : SLOT_ASK[slot]} speak={speak} host={host} />
          <div className="flex items-center gap-3" aria-label="Your cards">
            {slots.map((s) => {
              const id = picks[s];
              const c = id ? storyCards[s]?.find((x: Choice) => x.id === id) : undefined;
              return (
                <span key={s} className={`flex h-20 w-20 items-center justify-center rounded-[18px] border-[2.5px] ${c ? 'border-ink bg-sheet' : 'border-dashed border-[#CFC8B6] bg-[#FBF9F3]'}`}>
                  {c ? <Picture id={c.picture} size={52} label={c.label} /> : null}
                </span>
              );
            })}
          </div>
          <div className="flex flex-wrap justify-center gap-5">
            {cards.map((c) => (
              <PictureCard key={c.id} choice={c} size={110} speak={speak} onClick={() => setPicks((p) => ({ ...p, [slot]: c.id }))} />
            ))}
          </div>
        </>
      ) : story ? (
        <StoryPage
          title={story.title}
          page={story.pages[page]!}
          index={page}
          count={story.pages.length}
          speak={speak}
          onNext={() => {
            play('whoosh');
            setPage((p) => p + 1);
          }}
          onDone={() => complete({ hintsUsed: 0, attempts: 1, answer: slots.map((s) => picks[s]).join('|') })}
        />
      ) : (
        <NoStory speak={speak} onDone={() => complete({ hintsUsed: 0, attempts: 1 })} />
      )}
    </Screen>
  );
}

function lookUp(picks: Partial<Record<Slot, string>>, slots: readonly Slot[]) {
  const tries: Partial<Record<Slot, string>>[] = [picks];
  // Drop slots from the end (mood, then place, ...) so the child's first picks matter most.
  for (let n = slots.length - 1; n >= 0; n--) {
    const sub: Partial<Record<Slot, string>> = {};
    slots.slice(0, n).forEach((s) => (sub[s] = picks[s]));
    tries.push(sub);
  }
  for (const sel of tries) {
    const s = findStory(sel);
    if (s && s.pages.length > 0) return s;
  }
  return undefined;
}

function StoryPage({
  title,
  page,
  index,
  count,
  speak,
  onNext,
  onDone,
}: {
  title: string;
  page: { picture: string; text: string };
  index: number;
  count: number;
  speak: (t: string) => void;
  onNext: () => void;
  onDone: () => void;
}) {
  const said = index === 0 ? `${title}. ${page.text}` : page.text;
  useSpeakOnMount(speak, said);
  const last = index >= count - 1;
  return (
    <div className="flex flex-col items-center gap-5 rounded-card border-[2.5px] border-ink bg-sheet p-6 shadow-sketch">
      <div className="flex w-full items-center gap-3">
        <h2 className="m-0 flex-1 font-display text-[32px] font-semibold">{title}</h2>
        <span className="rounded-full border-2 border-ink bg-teal-wash px-3 py-1 font-body text-[15px] font-bold text-teal-t">✎ Written and checked by people</span>
      </div>
      <span key={`pic-${index}`} className="pip-pop">
        <Picture id={page.picture} size={180} />
      </span>
      <div key={`text-${index}`} className="pip-pop-in flex items-center gap-3">
        <p className="m-0 max-w-[720px] font-display text-[28px] font-semibold leading-snug"><SpokenText text={page.text} /></p>
        <SpeakButton text={page.text} speak={speak} />
      </div>
      <div className="flex items-center gap-2" aria-label={`Page ${index + 1} of ${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <i key={i} className={`block h-4 w-4 rounded-full border-2 border-ink ${i <= index ? 'bg-green' : 'bg-sheet'}`} />
        ))}
      </div>
      {last ? (
        <DoneButton onClick={onDone} label="The end" />
      ) : (
        <BigButton tone="blue" onClick={onNext} label="Next page">
          Next <span aria-hidden="true">▶</span>
        </BigButton>
      )}
    </div>
  );
}

function NoStory({ speak, onDone }: { speak: (t: string) => void; onDone: () => void }) {
  const text = 'Pip is still drawing that story. Tell a grown-up your story instead!';
  useSpeakOnMount(speak, text);
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border-[2.5px] border-ink bg-amber-wash p-6">
      <p className="m-0 font-display text-[28px] font-semibold">{text}</p>
      <DoneButton onClick={onDone} />
    </div>
  );
}
