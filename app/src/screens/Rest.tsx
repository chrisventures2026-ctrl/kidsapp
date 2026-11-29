import { useNav } from '../nav';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button, LockIcon } from '../ui/Button';
import { Picture } from '../ui/Picture';
import { useAutoSpeak, usePipLook } from '../ui/hooks';

const SAY = "Time to rest. Let's colour on paper!";

/** Wind-down screen. No countdown numbers, no "come back" nudge. A grown-up can continue. */
export default function Rest() {
  const go = useNav((s) => s.go);
  useAutoSpeak(SAY);
  const look = usePipLook();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 bg-[#F6F1E5] px-4 py-8 text-center">
      <div className="flex flex-col items-center gap-6 md:flex-row">
        <Character id="pip" size={190} mood="sleepy" look={look} talk />
        <Bubble size="lg" say={SAY} className="max-w-[560px] text-left">
          {SAY}
        </Bubble>
      </div>
      <div className="flex gap-3" aria-hidden="true">
        {['crayon', 'paper', 'paint', 'moon'].map((id) => (
          <span key={id} className="grid h-24 w-24 place-items-center rounded-[22px] border-[2.5px] border-ink bg-sheet shadow-sketch">
            <Picture id={id} size={60} label="" />
          </span>
        ))}
      </div>
      <Button size="md" variant="plain" icon={<LockIcon />} onClick={() => go({ name: 'parentLock', then: { name: 'path' } })}>
        Grown-up: keep playing
      </Button>
    </div>
  );
}
