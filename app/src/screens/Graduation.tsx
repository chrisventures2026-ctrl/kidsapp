import { useEffect } from 'react';
import type { DivisionId } from '../contracts';
import { useNav } from '../nav';
import { Character, type PipLook } from '../ui/Characters';
import { Sparkles } from '../ui/Sparkles';
import { play } from '../ui/sound';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { Picture } from '../ui/Picture';
import { useActiveProfile, useAutoSpeak, useReducedMotion } from '../ui/hooks';

/** Design §4.3: "You're a Builder now! Pip got a new backpack." Never "Level up! +500 XP". */
export const GRADUATION_COPY: Record<DivisionId, { say: string; sub: string; look: PipLook }> = {
  sprouts: { say: "You're a Builder now! Pip got a new backpack.", sub: 'Your Word Book and your garden come with you.', look: 'builders' },
  builders: { say: "You're in the Lab now! Pip got a tool belt.", sub: 'Your Word Book, your projects and the Workshop come with you.', look: 'labs' },
  labs: { say: 'You finished Pip Labs! You built, tested, fixed and explained.', sub: 'Your Lab Log stays on this iPad. Ask a grown-up to print your certificate.', look: 'labs' },
};

const KEEPSAKES: Record<DivisionId, string[]> = {
  sprouts: ['backpack', 'wrench', 'sprout'],
  builders: ['goggles', 'flask', 'gear'],
  labs: ['notebook', 'laptop', 'trophy'],
};

/**
 * The graduation moment (CURRICULUM §7): calm, no flashing, no confetti storm. Pip appears in the new look
 * with one slow fade, a gentle fanfare and a few slow rising sparkles; with reduced motion it is a still picture.
 * A grown-up can print a certificate in the
 * grown-up area (behind the parent lock); the child is never asked for a name.
 */
export default function Graduation({ divisionId }: { divisionId: DivisionId }) {
  const p = useActiveProfile();
  const reset = useNav((s) => s.reset);
  const reduced = useReducedMotion();
  const copy = GRADUATION_COPY[divisionId];
  useAutoSpeak(copy.say, [divisionId]);
  useEffect(() => {
    play('graduate');
  }, [divisionId]);

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);
  if (!p) return null;

  return (
    <div className="paperlines isolate flex h-full flex-col items-center justify-center gap-7 overflow-y-auto px-4 py-6 text-center" role="status" data-testid="graduation">
      <div className="flex flex-col items-center gap-6 md:flex-row md:items-end">
        <div className={`relative grid place-items-center ${reduced ? '' : 'pip-fade-in'}`} data-still={reduced ? 'true' : 'false'}>
          <span aria-hidden="true" className={`absolute bottom-2 h-10 w-56 rounded-[50%] border-[2.5px] border-ink ${divisionId === 'sprouts' ? 'bg-green-wash' : divisionId === 'builders' ? 'bg-teal-wash' : 'bg-amber-wash'}`} />
          <Sparkles division={copy.look} mode="rise" count={14} reducedMotion={reduced} seed={7} />
          <Character id="pip" size={210} mood="cheer" look={copy.look} className="relative" talk />
        </div>
        <Bubble size="lg" say={copy.say} className="max-w-[600px] text-left">
          {copy.say}
          <div className={`mt-2 text-[length:calc(var(--pip-text,20px)+2px)] md:text-[length:calc(var(--pip-text,20px)+4px)] ${divisionId === 'sprouts' ? 'text-green-t' : 'text-teal-t'}`}>{copy.sub}</div>
        </Bubble>
      </div>
      <div className="flex items-center gap-3 rounded-card border-[2.5px] border-ink bg-sheet px-5 py-3 shadow-sketch" aria-hidden="true">
        {KEEPSAKES[divisionId].map((id) => (
          <Picture key={id} id={id} size={48} label="" />
        ))}
      </div>
      <Button variant="go" size="xl" onClick={() => reset({ name: 'path' })}>
        Back to the path
      </Button>
    </div>
  );
}
