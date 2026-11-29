import { useSpeech, wordRanges } from './speech';

/**
 * Text that lights up word by word while it is read aloud (follow-along reading for pre-readers and early readers).
 * Works when this text is the spoken text or a part of it (e.g. the sentence inside "Rule. The rule is: …").
 * When it is not being read, it renders the plain string, so layout, tests and screen readers see normal text.
 */
export function SpokenText({ text, className = '' }: { text: string; className?: string }) {
  const sp = useSpeech();
  const offset = sp.text ? sp.text.indexOf(text) : -1;
  if (!sp.text || offset < 0 || !text.trim()) return <>{text}</>;

  const at = sp.charIndex - offset; // the current word, relative to this text
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const [start, len] of wordRanges(text)) {
    if (start > last) parts.push(text.slice(last, start));
    const on = at >= start && at < start + len;
    const read = at >= start + len;
    parts.push(
      <span key={start} className={`pip-word ${on ? 'pip-word-on' : read ? 'pip-word-read' : ''}`}>
        {text.slice(start, start + len)}
      </span>,
    );
    last = start + len;
  }
  if (last < text.length) parts.push(text.slice(last));
  // The whole sentence stays readable to assistive tech in one piece.
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{parts}</span>
    </span>
  );
}

export default SpokenText;
