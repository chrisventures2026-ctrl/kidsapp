import { useEffect, useRef, useState } from 'react';
import type { AppState, Route } from '../contracts';
import { ParentGate, GATE_AUDIO_PROMPT, GATE_MAX_ATTEMPTS } from '../engines/parentGate';
import { useAppStore } from '../data/store';
import { useNav } from '../nav';
import { Button } from '../ui/Button';
import { SpeakButton } from '../ui/SpeakButton';
import { speak } from '../ui/speech';

/**
 * Parent lock (B14): a two-digit × one-digit problem shown VISUALLY ONLY. Audio only ever says
 * "Ask a grown-up to help." Number pad, 3 tries, then a short wait.
 */
export default function ParentLock({ then }: { then: Route }) {
  const back = useNav((s) => s.back);
  const reset = useNav((s) => s.reset);
  const startSession = useAppStore((s: AppState) => s.startSession);
  const gate = useRef<ParentGate | null>(null);
  if (!gate.current) gate.current = new ParentGate(Math.random);
  const cameFromRest = useRef(useNav.getState().history.at(-1)?.name === 'rest');

  const [input, setInput] = useState('');
  const [msg, setMsg] = useState('');
  const [fails, setFails] = useState(0);
  const [locked, setLocked] = useState(false);
  const [, force] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => speak(GATE_AUDIO_PROMPT), 300);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!locked) return;
    const t = window.setInterval(() => {
      if (!gate.current?.locked) {
        setLocked(false);
        setMsg('');
        setFails(0);
      }
    }, 1000);
    return () => window.clearInterval(t);
  }, [locked]);

  const submit = () => {
    const g = gate.current!;
    if (!input) return;
    const r = g.submit(input);
    setInput('');
    if (r === 'OPEN') {
      if (cameFromRest.current) startSession();
      reset(then);
      return;
    }
    if (r === 'LOCKED') {
      setLocked(true);
      setFails(GATE_MAX_ATTEMPTS);
      setMsg('Please wait a little, then try again.');
    } else {
      setFails((f) => f + 1);
      setMsg('Not quite. Here is a new one.');
    }
    force((n) => n + 1);
  };

  const press = (d: string) => {
    if (locked) return;
    setMsg('');
    setInput((v) => (v.length >= 4 ? v : v + d));
  };

  const problem = gate.current.problem;
  const triesLeft = Math.max(0, GATE_MAX_ATTEMPTS - fails);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const padBtn =
    'pip-press min-h-[80px] rounded-[22px] border-[2.5px] border-ink font-display text-[36px] font-semibold shadow-[0_3px_0_var(--color-ink)] disabled:opacity-45';

  return (
    <div className="flex h-full flex-col bg-paper">
      <header className="flex min-h-[88px] items-center gap-3 px-4 md:px-7">
        <Button size="md" onClick={back} icon={<span className="font-bold">✕</span>}>
          Close
        </Button>
        <h1 className="m-0 flex-1 text-center font-display text-[28px] font-semibold md:text-[32px]">Grown-ups only</h1>
        {/* Speaks ONLY the fixed prompt — never the problem. */}
        <SpeakButton text={GATE_AUDIO_PROMPT} label="Audio: ask a grown-up to help" />
      </header>
      <main className="pip-scroll flex flex-1 flex-col items-center justify-center gap-8 overflow-y-auto px-4 pb-8 md:flex-row md:gap-14">
        <div className="flex max-w-[460px] flex-col gap-5">
          <p className="m-0 text-[22px] font-bold text-ink-soft">Please solve this to continue:</p>
          {/* aria-hidden on the numbers keeps screen readers from reading the problem to a child; visual only. */}
          <div className="flex items-center gap-4 font-display text-[56px] leading-none font-semibold md:text-[64px]">
            <span aria-hidden="true">
              {problem.a} × {problem.b}
            </span>
            <span aria-hidden="true">=</span>
            <span
              className={`grid h-24 min-w-[150px] place-items-center rounded-[22px] border-[3px] border-ink bg-sheet px-3 text-[52px] ${input ? '' : 'text-[#B9B3A4]'}`}
              aria-label="Your answer"
            >
              {input || '?'}
            </span>
          </div>
          <div className="min-h-[56px] text-[20px] font-bold" aria-live="polite">
            {msg}
          </div>
          <div className="flex items-center gap-2 text-[17px] font-bold text-ink-soft" aria-label={`${triesLeft} tries left`}>
            Tries left:
            {Array.from({ length: GATE_MAX_ATTEMPTS }, (_, i) => (
              <span key={i} className={`h-4 w-4 rounded-full border-2 border-ink ${i < triesLeft ? 'bg-ink' : 'bg-sheet'}`} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 rounded-card border-[2.5px] border-ink bg-sheet p-5 shadow-sketch" style={{ gridTemplateColumns: 'repeat(3, 96px)' }}>
          {keys.map((k) => (
            <button key={k} type="button" className={padBtn + ' bg-sheet'} disabled={locked} onClick={() => press(k)}>
              {k}
            </button>
          ))}
          <button type="button" className={padBtn + ' bg-sheet text-[28px]'} disabled={locked} onClick={() => setInput((v) => v.slice(0, -1))} aria-label="Delete">
            ⌫
          </button>
          <button type="button" className={padBtn + ' bg-sheet'} disabled={locked} onClick={() => press('0')}>
            0
          </button>
          <button type="button" className={padBtn + ' bg-green text-[26px]'} disabled={locked || !input} onClick={submit} aria-label="OK">
            OK
          </button>
        </div>
      </main>
    </div>
  );
}
