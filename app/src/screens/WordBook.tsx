import { useEffect, useMemo } from 'react';
import type { AppState, WordOfWeek } from '../contracts';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Picture } from '../ui/Picture';
import { SpeakerIcon } from '../ui/SpeakButton';
import { useActiveProfile, useAutoSpeak } from '../ui/hooks';
import { speak } from '../ui/speech';

/** The child's Word Book: one picture card per word learned, tap to hear it. */
export default function WordBook() {
  const p = useActiveProfile();
  const words = useAppStore((s: AppState) => s.wordBook);
  const reset = useNav((s) => s.reset);

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);

  const byText = useMemo(() => {
    const m = new Map<string, WordOfWeek>();
    for (const w of content.allWeeks) if (w.word) m.set(w.word.text.toLowerCase(), w.word);
    return m;
  }, []);

  const hello = words.length ? 'Your Word Book. Tap a card to hear the word.' : 'Your Word Book is waiting. Every week has a new word!';
  useAutoSpeak(hello);
  if (!p) return null;

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={() => reset({ name: 'path' })} title="Word Book" showBook={false} />
      <main className="pip-scroll flex-1 overflow-y-auto pb-8">
        <div className="flex items-center gap-3 px-4 pb-5 md:px-8">
          <Character id="logic" size={100} />
          <Bubble say={hello} className="flex-1">{hello}</Bubble>
        </div>
        <ul className="m-0 grid list-none grid-cols-2 gap-4 px-4 sm:grid-cols-3 md:px-8 lg:grid-cols-4">
          {words.map((text, i) => {
            const w = byText.get(text.toLowerCase());
            const say = w ? `${w.text}. ${w.meaning}` : text;
            return (
              <li key={`${text}-${i}`}>
                <button
                  type="button"
                  onClick={() => speak(say)}
                  aria-label={`${text}. Tap to hear it.`}
                  className="pip-press relative flex w-full flex-col items-center gap-2 rounded-card border-[2.5px] border-ink bg-sheet px-3 pt-5 pb-4 shadow-sketch"
                >
                  <span className="grid h-[120px] w-[120px] place-items-center rounded-[22px] bg-green-wash">
                    <Picture id={w?.picture ?? 'book'} size={96} label="" />
                  </span>
                  <span className="font-display text-[28px] leading-tight font-semibold">{text}</span>
                  <span className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-sheet" aria-hidden="true">
                    <SpeakerIcon size={22} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
