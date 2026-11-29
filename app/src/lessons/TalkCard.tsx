import type { Activity, ActivityProps } from '../contracts';
import { Picture } from '../ui/Picture';
import { BigButton, Screen, SpeakButton, useCompleteOnce, useSpeakOnMount } from './kit';

type A = Extract<Activity, { type: 'talkCard' }>;

/** Lesson 6: a real-world activity plus one question for a grown-up. "We talked!" completes it. */
export default function TalkCard({ activity, onComplete, speak }: ActivityProps<A>) {
  const { activity: doThis, picture, question, tip } = activity;
  const complete = useCompleteOnce(onComplete);
  useSpeakOnMount(speak, `${doThis} Ask a grown-up: ${question}`);

  return (
    <Screen>
      <div className="flex flex-col items-center gap-5 rounded-card border-[2.5px] border-ink bg-sheet p-8 shadow-sketch">
        <Picture id={picture} size={170} />
        <div className="flex items-center gap-3">
          <p className="m-0 max-w-[760px] text-center font-display text-[30px] font-semibold leading-snug">{doThis}</p>
          <SpeakButton text={doThis} speak={speak} />
        </div>
        <div className="w-full max-w-[760px] rounded-[22px] border-[2.5px] border-ink bg-amber-wash p-5">
          <div className="flex items-center gap-3">
            <span className="font-display text-[20px] font-semibold text-amber-t">Ask a grown-up</span>
            <span className="flex-1" />
            <SpeakButton text={question} speak={speak} label="Hear the question" />
          </div>
          <p className="m-0 mt-2 font-display text-[26px] font-semibold leading-snug">{question}</p>
          <p className="m-0 mt-3 font-body text-[18px] text-ink-soft">
            <b className="text-ink">Tip for grown-ups:</b> {tip}
          </p>
        </div>
        <BigButton tone="go" onClick={() => complete({ hintsUsed: 0, attempts: 1 })} label="We talked!">
          <span aria-hidden="true">💬</span> We talked!
        </BigButton>
      </div>
    </Screen>
  );
}
