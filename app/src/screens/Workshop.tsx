import { useEffect, useMemo } from 'react';
import type { AppState } from '../contracts';
import { useAppStore } from '../data/store';
import { content } from '../content';
import { MACHINE_MODULES, PARTS, PART_NAMES, collectionFor, machineProgress, workshopParts } from '../data/collections';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { MachinePart, PartGlyph } from '../ui/Parts';
import { Picture } from '../ui/Picture';
import { useActiveProfile, useAutoSpeak, useDivision, usePipLook, useReducedMotion } from '../ui/hooks';

const INK = '#18181B';

/** Pip's machine: each module of 12 parts lights up one more piece of the machine. Display only. */
function Machine({ count }: { count: number }) {
  const { modulesDone, inModule } = machineProgress(count);
  const on = (i: number) => i < modulesDone;
  const fill = (i: number, c: string) => (on(i) ? c : '#F4F1E9');
  const stroke = (i: number) => (on(i) ? INK : '#A8A29E');
  const dash = (i: number) => (on(i) ? undefined : '6 6');
  return (
    <svg viewBox="0 0 360 220" width="100%" className="max-w-[460px]" role="img" aria-label={`Pip's machine: ${modulesDone} of ${MACHINE_MODULES.length} parts built, ${inModule} of ${PARTS.length} pieces on the next one`}>
      {/* 0 Base */}
      <rect x="60" y="150" width="240" height="30" rx="10" fill={fill(0, '#60A5FA')} stroke={stroke(0)} strokeWidth="3" strokeDasharray={dash(0)} />
      {/* 1 Wheels */}
      {[100, 180, 260].map((x) => (
        <circle key={x} cx={x} cy="192" r="20" fill={fill(1, '#3F3F46')} stroke={stroke(1)} strokeWidth="3" strokeDasharray={dash(1)} />
      ))}
      {/* 2 Engine */}
      <rect x="90" y="80" width="110" height="70" rx="12" fill={fill(2, '#E4E4E7')} stroke={stroke(2)} strokeWidth="3" strokeDasharray={dash(2)} />
      {on(2) && <PartGlyph part="gear" x={145} y={115} size={52} />}
      {/* 3 Lights */}
      <circle cx="230" cy="110" r="18" fill={fill(3, '#FDE68A')} stroke={stroke(3)} strokeWidth="3" strokeDasharray={dash(3)} />
      {/* 4 Arm */}
      <path d="M200 100 L270 70 L300 96" fill="none" stroke={on(4) ? '#2563EB' : '#D6D3D1'} strokeWidth="10" strokeLinecap="round" strokeDasharray={dash(4)} />
      {/* 5 Radio */}
      <path d="M145 80 V40" stroke={stroke(5)} strokeWidth="4" strokeDasharray={dash(5)} />
      <circle cx="145" cy="34" r="8" fill={fill(5, '#F59E0B')} stroke={stroke(5)} strokeWidth="3" />
      {/* 6 Wings */}
      <path d="M90 95 L30 70 L40 120 Z" fill={fill(6, '#93C5FD')} stroke={stroke(6)} strokeWidth="3" strokeDasharray={dash(6)} strokeLinejoin="round" />
      {/* 7 Brain */}
      <rect x="215" y="128" width="50" height="20" rx="6" fill={fill(7, '#86EFAC')} stroke={stroke(7)} strokeWidth="3" strokeDasharray={dash(7)} />
      {/* 8 Tool rack */}
      <rect x="300" y="110" width="34" height="40" rx="6" fill={fill(8, '#FBCFE8')} stroke={stroke(8)} strokeWidth="3" strokeDasharray={dash(8)} />
    </svg>
  );
}

/** Pip's Workshop (Builders): one machine part per finished lesson. It only grows. Tap a part to replay that lesson. */
export default function Workshop() {
  const p = useActiveProfile();
  const garden = useAppStore((s: AppState) => s.garden);
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const reduced = useReducedMotion();
  const look = usePipLook();
  const division = useDivision();

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);

  const parts = useMemo(() => workshopParts(garden, content.allWeeks), [garden]);
  const hasGarden = useMemo(() => collectionFor('sprouts', garden, content.allWeeks).length > 0, [garden]);
  const { modulesDone, inModule } = machineProgress(parts.length);
  const hello = parts.length
    ? "Pip's Workshop. It only grows! Tap a part to play that lesson again."
    : 'The workshop is ready. Finish a lesson to add a part to Pip’s machine!';
  useAutoSpeak(hello);
  if (!p) return null;

  return (
    <div className="paperlines flex h-full flex-col">
      <TopBar back={() => reset({ name: 'path' })} title="Pip's Workshop" />
      <main className="pip-scroll flex-1 overflow-y-auto pb-8">
        <div className="flex items-center gap-3 px-4 pb-5 md:px-8">
          <Character id="pip" size={100} mood="happy" float={!reduced} look={look} talk />
          <Bubble say={hello} className="flex-1">{hello}</Bubble>
        </div>

        <div className="mx-4 grid gap-4 md:mx-8 lg:grid-cols-[1fr_1.2fr]">
          <section className="rounded-card border-[2.5px] border-ink bg-sheet p-4 shadow-sketch">
            <h2 className="m-0 font-display text-[24px] font-semibold">Pip's machine</h2>
            <p className="mt-1 mb-2 text-[17px] font-bold text-ink-soft">
              {modulesDone} of {MACHINE_MODULES.length} sections built
              {modulesDone < MACHINE_MODULES.length ? ` · next: the ${MACHINE_MODULES[modulesDone]!.toLowerCase()} (${inModule} of ${PARTS.length} parts)` : ''}.
            </p>
            <div className="grid place-items-center rounded-[20px] border-2 border-line bg-blue-wash p-2">
              <Machine count={parts.length} />
            </div>
            <div className="mt-3 flex gap-1" aria-hidden="true">
              {PARTS.map((_, i) => (
                <span key={i} className={`h-3 flex-1 rounded-full border-2 border-ink ${i < inModule ? 'bg-blue' : 'bg-sheet'}`} />
              ))}
            </div>
          </section>

          <section className="pegboard rounded-card border-[2.5px] border-ink p-4 shadow-sketch md:p-5" aria-label="Parts on the pegboard">
            {parts.length === 0 ? (
              <div className="grid min-h-[220px] place-items-center">
                <Picture id="toolbox" size={96} label="An empty toolbox waiting for parts" />
              </div>
            ) : (
              <ul className="pip-stagger m-0 grid list-none grid-cols-3 gap-3 p-0 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-5">
                {parts.map((x) => {
                  const found = content.getLesson(x.lessonId);
                  const name = found ? found.lesson.title : 'a lesson';
                  return (
                    <li key={x.lessonId}>
                      <button
                        type="button"
                        onClick={() => found && go({ name: 'lesson', lessonId: x.lessonId })}
                        aria-label={`${PART_NAMES[x.part]} from ${name}. Tap to play again.`}
                        className="pip-press grid aspect-square w-full min-h-[var(--pip-tap,64px)] place-items-center rounded-[18px] border-[2.5px] border-ink bg-sheet/90 shadow-sketch"
                      >
                        <MachinePart part={x.part} size={52} label="" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {(hasGarden || division !== 'builders') && (
          <div className="mx-4 mt-4 flex flex-wrap gap-3 md:mx-8">
            {hasGarden && (
              <Button size="md" onClick={() => go({ name: 'garden' })} icon={<Picture id="window" size={30} label="" />}>
                Look out of the window: Pip's Garden
              </Button>
            )}
            {division === 'labs' && (
              <Button size="md" onClick={() => go({ name: 'lablog' })} icon={<Picture id="notebook" size={30} label="" />}>
                Back to the Lab Log
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
