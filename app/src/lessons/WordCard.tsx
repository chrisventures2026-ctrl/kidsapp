import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Picture } from '../ui/Picture';
import { BigButton, HostFace, Screen, SpeakButton, useCompleteOnce, useSpeakOnMount } from './kit';

type A = Extract<Activity, { type: 'wordCard' }>;

/** Lesson 1: big picture + word; speaks "word. sentence"; "Say it with Pip!" completes. */
export default function WordCard({ activity, host, onComplete, speak }: ActivityProps<A>) {
  const { word, picture, sentence } = activity;
  const [said, setSaid] = useState(false);
  const complete = useCompleteOnce(onComplete);
  const full = `${word}. ${sentence}`;
  useSpeakOnMount(speak, full);

  return (
    <Screen>
      <div className="flex flex-col items-center gap-5 rounded-card border-[2.5px] border-ink bg-sheet p-8 shadow-sketch">
        <span className="font-display text-[20px] font-semibold text-ink-soft">Word of the week</span>
        <Picture id={picture} size={200} label={word} />
        <div className="flex items-center gap-3">
          <h2 className="m-0 font-display text-[64px] font-semibold leading-none">{word}</h2>
          <SpeakButton text={full} speak={speak} />
        </div>
        <p className="m-0 max-w-[720px] text-center font-display text-[26px] font-semibold leading-snug text-ink-soft">{sentence}</p>
        <BigButton
          tone="go"
          label="Say it with Pip!"
          onClick={() => {
            if (said) return;
            setSaid(true);
            speak(`${word}!`);
            complete({ hintsUsed: 0, attempts: 1 });
          }}
        >
          <HostFace host={host} size={52} /> Say it with Pip!
        </BigButton>
      </div>
    </Screen>
  );
}
