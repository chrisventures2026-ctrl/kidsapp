import type { ReactNode } from 'react';
import { SpeakButton } from './SpeakButton';

/** Speech bubble with an optional read-aloud button. `say` is what gets spoken (defaults to string children). */
export function Bubble({
  children,
  say,
  sub,
  tail = 'left',
  size = 'md',
  className = '',
}: {
  children: ReactNode;
  say?: string;
  sub?: ReactNode;
  tail?: 'left' | 'down' | 'none';
  size?: 'md' | 'lg';
  className?: string;
}) {
  const text = say ?? (typeof children === 'string' ? children : undefined);
  return (
    <div
      className={`pip-bubble relative rounded-[24px] border-[2.5px] border-ink bg-sheet px-5 py-4 font-display font-semibold shadow-sketch ${
        size === 'lg'
          ? 'text-[length:calc(var(--pip-text,20px)+8px)] leading-[1.2] md:text-[length:calc(var(--pip-text,20px)+12px)]'
          : 'text-[length:calc(var(--pip-text,20px)+2px)] leading-[1.3] md:text-[length:calc(var(--pip-text,20px)+4px)]'
      } ${text ? 'min-h-[80px] pr-[88px]' : ''} ${className}`}
    >
      {tail === 'left' && (
        <span aria-hidden="true" className="absolute top-7 -left-[14px] h-6 w-6 rotate-45 border-b-[2.5px] border-l-[2.5px] border-ink bg-sheet" />
      )}
      {tail === 'down' && (
        <span aria-hidden="true" className="absolute -bottom-[14px] left-10 h-6 w-6 -rotate-45 border-b-[2.5px] border-l-[2.5px] border-ink bg-sheet" />
      )}
      <div className="relative" aria-live="polite">{children}</div>
      {sub && <div className="relative mt-2 font-body text-[length:calc(var(--pip-text,20px)-1px)] font-bold leading-snug text-ink-soft">{sub}</div>}
      {text && <SpeakButton text={text} size={64} className="absolute top-1/2 right-3 -translate-y-1/2 !h-[var(--pip-tap,64px)] !w-[var(--pip-tap,64px)]" />}
    </div>
  );
}

export default Bubble;
