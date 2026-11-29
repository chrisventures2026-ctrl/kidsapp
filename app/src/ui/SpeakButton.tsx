import { speak, useSpeech } from './speech';
import './ui.css';

export function SpeakerIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-ink, #18181B)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="var(--color-sheet, #fff)" />
      <path className="pip-wave-1" d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path className="pip-wave-2" d="M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

/** True while `text` (or a text containing it) is being read aloud. */
export function useIsSpeaking(text: string): boolean {
  const sp = useSpeech();
  return !!sp.text && !!text && (sp.text === text || sp.text.includes(text));
}

/** Reads `text` aloud; tapping again while it reads starts it over. The waves move while it is being read. */
export function SpeakButton({ text, size = 64, label = 'Read aloud', className = '' }: { text: string; size?: number; label?: string; className?: string }) {
  const on = useIsSpeaking(text);
  return (
    <button
      type="button"
      aria-label={label}
      data-speaking={on ? 'true' : 'false'}
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
      className={`pip-press inline-flex shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink shadow-[0_3px_0_var(--color-ink)] ${on ? 'pip-speaking-btn bg-teal-wash' : 'bg-sheet'} ${className}`}
      style={{ width: size, height: size }}
    >
      <SpeakerIcon size={Math.round(size * 0.46)} />
    </button>
  );
}

export default SpeakButton;
