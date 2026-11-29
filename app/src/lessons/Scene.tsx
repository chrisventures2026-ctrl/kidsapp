import { useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { Picture } from '../ui/Picture';
import { BigButton, DoneButton, Screen, SpeakButton, useCompleteOnce, useSpeakOnMount } from './kit';
import { play } from '../ui/sound';
import { SpokenText } from '../ui/SpokenText';

type A = Extract<Activity, { type: 'scene' }>;

/** A short narrated scene: one frame at a time, auto-spoken, Next to move on. No right answer. */
export default function Scene({ activity, onComplete, speak, reducedMotion }: ActivityProps<A>) {
  const { frames } = activity;
  const [i, setI] = useState(0);
  const complete = useCompleteOnce(onComplete);
  const frame = frames[i];
  useSpeakOnMount(speak, frame?.say);
  const last = i >= frames.length - 1;

  return (
    <Screen>
      <div className="flex flex-col items-center gap-6 rounded-card border-[2.5px] border-ink bg-sheet p-8 shadow-sketch">
        {frame && (
          <span key={i} className={reducedMotion ? '' : 'pip-pop'}>
            <Picture id={frame.picture} size={200} />
          </span>
        )}
        {frame && (
          <div key={`say-${i}`} className={`flex items-center gap-3 ${reducedMotion ? '' : 'pip-pop-in'}`}>
            <p className="m-0 max-w-[760px] text-center font-display text-[30px] font-semibold leading-snug"><SpokenText text={frame.say} /></p>
            <SpeakButton text={frame.say} speak={speak} />
          </div>
        )}
        <div className="flex items-center gap-2" aria-label={`Picture ${i + 1} of ${frames.length}`}>
          {frames.map((_, k) => (
            <i key={`${k}:${k === i}`} className={`block h-4 w-4 rounded-full border-2 border-ink ${k <= i ? 'bg-green' : 'bg-sheet'} ${k === i && !reducedMotion ? 'pip-bounce' : ''}`} />
          ))}
        </div>
        {last ? (
          <DoneButton onClick={() => complete({ hintsUsed: 0, attempts: 1 })} />
        ) : (
          <BigButton tone="blue" onClick={() => { play('whoosh'); setI((n) => n + 1); }} label="Next">
            Next <span aria-hidden="true">▶</span>
          </BigButton>
        )}
      </div>
    </Screen>
  );
}
