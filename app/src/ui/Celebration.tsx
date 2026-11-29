import { useEffect } from 'react';
import type { CharacterId, DivisionId, PictureId } from '../contracts';
import { PART_NAMES, type PartId } from '../data/collections';
import { Character, type PipLook } from './Characters';
import { MachinePart } from './Parts';
import { Picture } from './Picture';
import { Button } from './Button';
import { Bubble } from './Bubble';
import { speak } from './speech';
import { play } from './sound';
import { Sparkles } from './Sparkles';
import { SpokenText } from './SpokenText';
import './ui.css';

/**
 * Lesson end (DESIGN §4.3, §6): effort praise + "A new flower grew." The plant grows in the middle with a soft rising
 * sound, rests, then drifts up into the garden basket, which says "pling" and shows "+1". A small chime plays, Pip
 * hops, and a few slow sparkles float up (petals for Sprouts, bolts for Builders, dots for Labs).
 * Builders get a machine part for the Workshop; Labs a Lab Log line.
 * No flashing, no confetti storm, no points. With reducedMotion it is a still picture (sounds stay, if switched on).
 */
export function Celebration({
  plant,
  praise,
  grew,
  host = 'pip',
  reducedMotion,
  onDone,
  doneLabel = 'Back to the week',
  autoVoice = true,
  division = 'sprouts',
  part,
  look,
}: {
  /** Sprint 6: which collection grows. Sprouts: a plant for the garden. Builders: a machine part for Pip's Workshop
   *  (`part`). Labs: the Lab Log (`grew` = a project was added). */
  division?: DivisionId;
  part?: PartId;
  look?: PipLook;
  plant: PictureId;
  /** Effort/strategy praise from the lesson, e.g. "You looked carefully!" */
  praise?: string;
  /** True when this was a first finish and a new plant was added. */
  grew: boolean;
  host?: CharacterId;
  reducedMotion: boolean;
  onDone(): void;
  doneLabel?: string;
  autoVoice?: boolean;
}) {
  const headline = praise?.trim() || 'You found the pattern!';
  const sub =
    division === 'builders'
      ? grew
        ? `A new ${PART_NAMES[part ?? 'gear']} for Pip's machine.`
        : 'You played it again. Your workshop is just as you left it.'
      : division === 'labs'
        ? grew
          ? 'Added to your Lab Log.'
          : 'Lesson done. Your Lab Log keeps everything.'
        : grew
          ? 'A new flower grew.'
          : 'You played it again. Your garden is just as you left it.';
  const basket =
    division === 'builders'
      ? { picture: 'toolbox', name: 'Workshop', wash: 'bg-blue-wash', text: 'text-blue-t' }
      : division === 'labs'
        ? { picture: 'notebook', name: 'Lab Log', wash: 'bg-teal-wash', text: 'text-teal-t' }
        : { picture: 'basket', name: 'Garden', wash: 'bg-green-wash', text: 'text-green-t' };
  const flies = grew && division !== 'labs';
  const said = `${headline} ${sub}`;
  useEffect(() => {
    if (!autoVoice) return;
    // After the chime, so the voice and the tune don't talk over each other.
    const t = window.setTimeout(() => speak(said), 900);
    return () => window.clearTimeout(t);
  }, [said, autoVoice]);
  // The sound story follows the animation timing in ui.css (.pip-grow 0–1.1 s, .pip-fly from 1.6 s, .pip-land at 3.3 s).
  useEffect(() => {
    play('celebrate');
    if (!grew) return;
    if (reducedMotion) {
      play('land', 0, 500);
      return;
    }
    if (division !== 'labs') play('grow', 0, 250);
    const t = window.setTimeout(() => play('land'), flies ? 3350 : 700);
    return () => window.clearTimeout(t);
  }, [grew, flies, division, reducedMotion]);

  const animate = !reducedMotion;
  return (
    <div className="paperlines relative isolate flex h-full flex-col items-center justify-center gap-6 overflow-hidden px-4 py-6 text-center" role="status">
      {/* the garden basket the plant flies into */}
      <div className="absolute top-5 right-5 flex flex-col items-center gap-1 md:top-8 md:right-10" aria-hidden="true">
        <span className={`relative grid h-[84px] w-[84px] place-items-center rounded-full border-[2.5px] border-ink ${basket.wash} ${animate && grew ? 'pip-land' : ''}`}>
          <Picture id={basket.picture} size={54} label="" />
          {grew && animate && (
            <span className={`pip-plus absolute -top-3 -right-2 rounded-full border-2 border-ink bg-sheet px-2 font-display text-[18px] font-semibold ${basket.text}`} style={{ animationDelay: flies ? '3300ms' : '600ms' }}>
              +1
            </span>
          )}
        </span>
        <span className={`font-display text-[18px] font-semibold ${basket.text}`}>{basket.name}</span>
      </div>

      <div className="flex flex-col items-center gap-6 md:flex-row md:items-end">
        <Character id={host} size={150} mood="cheer" look={look} talk />
        <Bubble size="lg" say={said} className="max-w-[640px] text-left">
          <SpokenText text={headline} />
          <div className={`mt-1 text-[length:calc(var(--pip-text,20px)+4px)] md:text-[length:calc(var(--pip-text,20px)+6px)] ${basket.text}`}><SpokenText text={sub} /></div>
        </Bubble>
      </div>

      <div className="relative grid h-[200px] w-[200px] place-items-center">
        <Sparkles division={division} mode="rise" reducedMotion={reducedMotion} seed={plant.length + headline.length} />
        {/* soil mound (Sprouts) or workbench (Builders) or lab notebook (Labs) */}
        {division === 'builders' ? (
          <span aria-hidden="true" className="pegboard absolute bottom-3 h-10 w-48 rounded-[12px] border-[2.5px] border-ink" />
        ) : division === 'labs' ? null : (
          <span aria-hidden="true" className="absolute bottom-3 h-10 w-44 rounded-[50%] border-[2.5px] border-ink bg-[#E9D8B8]" />
        )}
        <span
          className={`relative ${animate ? (flies ? 'pip-grow' : 'pip-pop') : ''}`}
          style={{ ['--fly-x' as string]: '34vw', ['--fly-y' as string]: '-40vh' }}
        >
          <span className={`inline-block ${animate && flies ? 'pip-fly' : ''}`}>
            {division === 'builders' ? (
              <MachinePart part={part ?? 'gear'} size={150} label={grew ? `A new ${PART_NAMES[part ?? 'gear']} for Pip's Workshop` : `Your ${PART_NAMES[part ?? 'gear']}`} />
            ) : division === 'labs' ? (
              <span className="graphpaper grid h-[150px] w-[150px] place-items-center rounded-[18px] border-[2.5px] border-ink shadow-sketch">
                <Picture id={grew ? 'notebook' : 'check'} size={96} label={grew ? 'A new Lab Log entry' : 'Lesson done'} />
              </span>
            ) : (
              <Picture id={plant} size={150} label={grew ? 'A new plant for your garden' : 'Your plant'} />
            )}
          </span>
        </span>
      </div>

      <Button variant="go" size="xl" onClick={onDone}>
        {doneLabel}
      </Button>
    </div>
  );
}

export default Celebration;
