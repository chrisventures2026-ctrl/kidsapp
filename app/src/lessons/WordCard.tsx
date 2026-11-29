import { useEffect, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Picture } from '../ui/Picture';
import { SpokenText } from '../ui/SpokenText';
import { Sparkles } from '../ui/Sparkles';
import { play } from '../ui/sound';
import { BigButton, HostFace, Screen, SpeakButton, useCompleteOnce, useSpeakOnMount } from './kit';

type A = Extract<Activity, { type: 'wordCard' }>;

/** Lesson 1: big picture + word; speaks "word. sentence"; "Say it with Pip!" completes.
 *  The picture pops in, the word's letters drop in one by one with a small tune, the sentence lights up as it is read. */
export default function WordCard({ activity, host, onComplete, speak, reducedMotion, division = 'sprouts' }: ActivityProps<A>) {
  const { word, picture, sentence } = activity;
  const [said, setSaid] = useState(false);
  const complete = useCompleteOnce(onComplete);
  const full = `${word}. ${sentence}`;
  useSpeakOnMount(speak, full);
  useEffect(() => {
    play('word');
  }, [word]);

  const letters = [...word];
  return (
    <Screen>
      <div className="relative flex flex-col items-center gap-5 rounded-card border-[2.5px] border-ink bg-sheet p-8 shadow-sketch">
        <span className="font-display text-[20px] font-semibold text-ink-soft">Word of the week</span>
        <span className={reducedMotion ? '' : 'pip-pop'}>
          <Picture id={picture} size={200} label={word} />
        </span>
        <div className="flex items-center gap-3">
          <h2 className="m-0 font-display text-[64px] font-semibold leading-none" aria-label={word}>
            {reducedMotion ? (
              word
            ) : (
              <span aria-hidden="true">
                {letters.map((ch, i) => (
                  <span key={i} className="pip-letter" style={{ animationDelay: `${250 + i * 70}ms` }}>
                    {ch === ' ' ? ' ' : ch}
                  </span>
                ))}
              </span>
            )}
          </h2>
          <SpeakButton text={full} speak={speak} />
        </div>
        <p className="m-0 max-w-[720px] text-center font-display text-[26px] font-semibold leading-snug text-ink-soft">
          <SpokenText text={sentence} />
        </p>
        <div className="relative">
          {said && <Sparkles division={division} reducedMotion={reducedMotion} />}
          <BigButton
            tone="go"
            label="Say it with Pip!"
            onClick={() => {
              if (said) return;
              setSaid(true);
              speak(`${word}!`);
              play('success');
              complete({ hintsUsed: 0, attempts: 1 });
            }}
          >
            <HostFace host={host} size={52} mood={said ? 'cheer' : 'happy'} /> Say it with Pip!
          </BigButton>
        </div>
      </div>
    </Screen>
  );
}
