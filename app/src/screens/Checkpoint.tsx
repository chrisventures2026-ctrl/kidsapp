import { useEffect, useMemo, useState } from 'react';
import type { AppState, SectionId } from '../contracts';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { ActivityView } from '../lessons/registry';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { useActiveProfile, useAutoSpeak, useReducedMotion } from '../ui/hooks';
import type { DivisionId } from '../contracts';

const NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

/** Checkpoint copy per division (CURRICULUM §5): 3 picture questions (Sprouts), 5 (Builders), 6–8 (Labs). */
export function checkpointIntro(division: DivisionId, n: number): string {
  const count = NUM[n] ?? String(n);
  if (division === 'sprouts') return `Checkpoint! ${count} picture questions with Data Duck. Take your time.`;
  if (division === 'builders') return `Checkpoint! ${count} questions with Data Duck. Take your time; there is no timer.`;
  return `Section checkpoint: ${n} questions. No score and no timer: your answers help a grown-up see what to explore next.`;
}
import { speak } from '../ui/speech';
import { play } from '../ui/sound';

/**
 * Gentle section check (CURRICULUM §5): 3 picture questions for Sprouts. Answers are stored for grown-ups only.
 * The child never sees a score, stars or a "wrong" sound — a miss just says "Let's look again."
 */
export default function Checkpoint({ sectionId }: { sectionId: SectionId }) {
  const p = useActiveProfile();
  const record = useAppStore((s: AppState) => s.recordCheckpointAnswer);
  const reset = useNav((s) => s.reset);
  const reduced = useReducedMotion();
  const questions = useMemo(() => content.checkpoints.filter((q) => q.sectionId === sectionId), [sectionId]);
  const division: DivisionId = content.divisions.find((d) => d.sections.some((x) => x.id === sectionId))?.id ?? 'sprouts';
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);

  const intro = checkpointIntro(division, questions.length);
  const end = division === 'labs' ? 'Thank you. Your answers are saved for a grown-up; the path stays open.' : 'Thank you! You showed Data Duck what you know.';
  useAutoSpeak(stage === 'intro' ? intro : stage === 'end' ? end : null, [stage]);
  if (!p) return null;
  const back = () => reset({ name: 'path' });

  const q = questions[i];
  if (!questions.length || (stage === 'play' && !q)) {
    const msg = 'Pip is still making this checkpoint.';
    return (
      <div className="paperlines flex h-full flex-col">
        <TopBar back={back} title="Checkpoint" />
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
          <div className="flex items-center gap-4"><Character id="duck" size={140} mood="think" talk /><Bubble size="lg" say={msg}>{msg}</Bubble></div>
          <Button variant="go" size="xl" onClick={back}>Back to the path</Button>
        </main>
      </div>
    );
  }

  const dots = (
    <div className="flex items-center gap-2" aria-label={`${division === 'sprouts' ? 'Picture' : 'Question'} ${Math.min(i + 1, questions.length)} of ${questions.length}`}>
      {questions.map((qq, k) => (
        <span key={`${qq.id}:${k === i ? 'now' : k < i ? 'done' : 'todo'}`} className={`${questions.length > 5 ? 'h-4 w-4' : 'h-5 w-5'} rounded-full border-2 border-ink ${k < i || stage === 'end' ? 'bg-ink-soft' : k === i ? 'bg-amber pip-bounce' : 'bg-sheet'}`} />
      ))}
    </div>
  );

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={back} title="Checkpoint" right={dots} showBook={false} showGarden={false} />
      {stage === 'intro' && (
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
          <div className="flex flex-col items-center gap-5 md:flex-row">
            <Character id="duck" size={170} float={!reduced} talk />
            <Bubble size="lg" say={intro} className="max-w-[560px]">{intro}</Bubble>
          </div>
          <Button variant="go" size="xl" onClick={() => setStage('play')}>▶ Start</Button>
        </main>
      )}
      {stage === 'play' && q && (
        <main className="pip-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4 md:px-6">
          <ActivityView
            key={q.id}
            activity={q.activity}
            host="duck"
            speak={speak}
            reducedMotion={reduced}
            division={division}
            onComplete={(r) => {
              void record(q.id, r.answer ?? '', r.correct ?? false);
              if (i + 1 >= questions.length) {
                setStage('end');
                play('celebrate');
              } else setI(i + 1);
            }}
          />
        </main>
      )}
      {stage === 'end' && (
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
          <div className="flex flex-col items-center gap-5 md:flex-row">
            <Character id="duck" size={170} mood="cheer" talk />
            <Bubble size="lg" say={end} className="max-w-[560px]">{end}</Bubble>
          </div>
          <Button variant="go" size="xl" onClick={back}>Back to the path</Button>
        </main>
      )}
    </div>
  );
}
