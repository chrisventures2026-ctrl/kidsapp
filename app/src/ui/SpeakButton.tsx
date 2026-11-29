import { useEffect, useRef, useState } from 'react';
import { speak } from './speech';
import './ui.css';

export function SpeakerIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-ink, #18181B)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="var(--color-sheet, #fff)" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

/** Reads `text` aloud. Every child-facing instruction gets one of these. */
export function SpeakButton({ text, size = 64, label = 'Read aloud', className = '' }: { text: string; size?: number; label?: string; className?: string }) {
  const [on, setOn] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
        setOn(true);
        window.clearTimeout(t.current);
        t.current = window.setTimeout(() => setOn(false), Math.min(8000, 900 + text.length * 65));
      }}
      className={`pip-press inline-flex shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink shadow-[0_3px_0_var(--color-ink)] ${on ? 'bg-teal-wash' : 'bg-sheet'} ${className}`}
      style={{ width: size, height: size }}
    >
      <SpeakerIcon size={Math.round(size * 0.46)} />
    </button>
  );
}

export default SpeakButton;
