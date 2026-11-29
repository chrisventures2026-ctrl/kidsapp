/**
 * Token lab (Labs, chatbot strand): split a sentence into tokens with a small, deterministic toy tokenizer and show
 * them as chips with counts. The child can pick a sample or type their own sentence. Optional question.
 * The tokenizer is a teaching model of word-piece tokenizers: common words stay whole, long words split into pieces.
 */
import { useMemo, useState } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { LabButton, LabFrame, LabNote, LabPrompt, LabQuestion, PrivacyNote, card, looksPrivate } from './LabKit';
import { useCompleteOnce } from './kit';

type A = Extract<Activity, { type: 'tokenLab' }>;

export interface Token {
  text: string;
  kind: 'word' | 'piece' | 'punct' | 'number';
  /** Index of the word this token came from (pieces of one word share it). */
  word: number;
  /** Toy token id (deterministic). */
  id: number;
}

/** Common words the toy tokenizer keeps whole. */
export const COMMON_WORDS = new Set(
  `the a an and or but is are was were be been am to of in on at for with it its this that these those i you he she we they
  me my your his her our their them us can could will would should do does did done have has had not no yes what when where
  why how who which there here from by up down out about into over after before if then so very just like all some any many
  more most much one two three four five ten first last next cat dog cats dogs bird fish sun moon day night time year play
  run walk jump go went get got make made see saw look looked good bad big small new old happy sad hot cold school friend
  friends home house tree water food apple apples pizza game games book books word words pip robot model data ai computer
  phone people person world think know want need help hello thank thanks please love likes said say tell ask answer question
  because also only well really again always never every other same than too now today tomorrow red blue green yellow
  rain rainy sunny cloudy weather park play played dinner lunch breakfast`
    .split(/\s+/)
    .filter(Boolean),
);

const SUFFIXES = ['ation', 'tion', 'ness', 'ment', 'able', 'less', 'ful', 'ing', 'est', 'ers', 'ed', 'er', 'ly', 'es', 's'];

function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % 50000;
}

/** Split one word into pieces: common → whole; known suffix/prefix → stem|suffix; long → 4-letter chunks. */
export function wordPieces(word: string): string[] {
  const lower = word.toLowerCase();
  if (COMMON_WORDS.has(lower) || lower.length <= 3) return [word];
  for (const p of ['un', 're']) {
    if (lower.startsWith(p) && COMMON_WORDS.has(lower.slice(p.length)) && lower.length - p.length >= 3) return [word.slice(0, p.length), word.slice(p.length)];
  }
  for (const suf of SUFFIXES) {
    if (!lower.endsWith(suf)) continue;
    const stem = word.slice(0, word.length - suf.length);
    if (stem.length < 3) continue;
    if ((suf === 's' || suf === 'es') && !COMMON_WORDS.has(stem.toLowerCase())) continue;
    return [...wordPieces(stem), word.slice(word.length - suf.length)];
  }
  if (lower.length > 6) {
    const out: string[] = [];
    for (let i = 0; i < word.length; i += 4) out.push(word.slice(i, i + 4));
    if (out.length > 1 && out[out.length - 1]!.length === 1) out[out.length - 2] += out.pop();
    return out;
  }
  return [word];
}

/** Deterministic toy tokenizer. Spaces are not tokens; punctuation is one token each; numbers split into 3 digits. */
export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  let word = 0;
  const re = /([A-Za-z]+)('[A-Za-z]+)?|(\d+)|([^\sA-Za-z\d])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m[1]) {
      const pieces = wordPieces(m[1]);
      pieces.forEach((p, i) => out.push({ text: p, kind: pieces.length > 1 && i > 0 ? 'piece' : 'word', word, id: fnv(p.toLowerCase()) }));
      if (m[2]) out.push({ text: m[2], kind: 'piece', word, id: fnv(m[2].toLowerCase()) });
      word++;
    } else if (m[3]) {
      for (let i = 0; i < m[3].length; i += 3) out.push({ text: m[3].slice(i, i + 3), kind: 'number', word, id: fnv(m[3].slice(i, i + 3)) });
      word++;
    } else if (m[4]) {
      out.push({ text: m[4], kind: 'punct', word: word, id: fnv(m[4]) });
    }
  }
  return out;
}

export function countWords(text: string): number {
  return (text.match(/[A-Za-z]+(?:'[A-Za-z]+)?|\d+/g) ?? []).length;
}

const CHIP_TONES = [
  'bg-[var(--lab-accent-wash)] border-[var(--lab-accent)]',
  'bg-[var(--lab-blue-wash)] border-[var(--lab-blue)]',
  'bg-[var(--lab-purple-wash)] border-[var(--lab-purple)]',
  'bg-[var(--lab-amber-wash)] border-[var(--lab-amber)]',
];

export default function TokenLab({ activity, host, speak, onComplete }: ActivityProps<A>) {
  const complete = useCompleteOnce(onComplete);
  const { samples, question, choices, correct, explain } = activity;
  const [text, setText] = useState(samples[0] ?? '');
  const [tried, setTried] = useState<Set<string>>(() => new Set(samples[0] ? ['sample:0'] : []));
  const [typed, setTyped] = useState(false);
  const [answer, setAnswer] = useState<{ answer: string; correct: boolean } | null>(null);
  const [misses, setMisses] = useState(0);
  const [showIds, setShowIds] = useState(false);
  const tokens = useMemo(() => tokenize(text), [text]);
  const hasQ = !!(question && choices?.length && correct?.length);
  const explored = typed || tried.size >= 2 || samples.length <= 1;
  const privateText = looksPrivate(text);

  return (
    <LabFrame label="Token lab">
      <LabPrompt text={activity.prompt} speak={speak} host={host} title="Chatbot lab · Tokens" />
      {samples.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Sample sentences">
          {samples.map((s, i) => (
            <LabButton
              key={i}
              pressed={text === s}
              className={text === s ? 'outline outline-[3px] outline-[var(--lab-accent)]' : ''}
              onClick={() => {
                setText(s);
                setTried((t) => new Set(t).add(`sample:${i}`));
              }}
            >
              <span className="font-body text-[17px] font-semibold">{s}</span>
            </LabButton>
          ))}
        </div>
      )}
      <div className={`flex flex-col gap-2 p-4 ${card}`}>
        <label htmlFor="token-input" className="text-[16px] font-bold text-[var(--lab-soft)]">
          Type your own sentence
        </label>
        <input
          id="token-input"
          type="text"
          value={text}
          maxLength={160}
          autoComplete="off"
          onChange={(e) => {
            setText(e.target.value);
            setTyped(true);
          }}
          className="min-h-[52px] w-full rounded-[12px] border-2 border-[var(--lab-edge)] bg-[var(--lab-code-bg)] px-3 text-[18px] text-[var(--lab-text)]"
        />
        <PrivacyNote />
        {privateText && <LabNote tone="oops" text="That looks like an email address or phone number. Please take out private details." />}
      </div>
      <div className={`flex flex-col gap-3 p-4 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-[18px]" data-testid="token-counts" aria-live="polite">
            <strong>{tokens.length}</strong> {tokens.length === 1 ? 'token' : 'tokens'} · <strong>{countWords(text)}</strong> {countWords(text) === 1 ? 'word' : 'words'} ·{' '}
            <strong>{text.length}</strong> {text.length === 1 ? 'character' : 'characters'}
          </p>
          <LabButton onClick={() => setShowIds((v) => !v)} pressed={showIds}>
            {showIds ? 'Hide token numbers' : 'Show token numbers'}
          </LabButton>
        </div>
        <div className="flex flex-wrap items-end gap-x-1 gap-y-3" role="list" aria-label="Tokens" data-testid="token-strip">
          {tokens.length === 0 && <span className="text-[16px] text-[var(--lab-soft)]">Type a sentence to see its tokens.</span>}
          {tokens.map((t, i) => {
            const newWord = i > 0 && tokens[i - 1]!.word !== t.word && t.kind !== 'punct';
            return (
              <span key={i} role="listitem" className={`inline-flex flex-col items-center ${newWord ? 'ml-2' : ''}`} aria-label={`token ${i + 1}: ${t.text}${showIds ? `, number ${t.id}` : ''}`}>
                <span
                  data-token={t.text}
                  className={`rounded-[10px] border-2 px-2 py-1 text-[18px] ${CHIP_TONES[i % CHIP_TONES.length]} ${t.kind === 'piece' ? 'border-dashed' : ''}`}
                  style={{ fontFamily: 'var(--lab-mono)' }}
                >
                  {t.text}
                </span>
                {showIds && <span className="text-[13px] text-[var(--lab-soft)]" style={{ fontFamily: 'var(--lab-mono)' }}>{t.id}</span>}
              </span>
            );
          })}
        </div>
        <p className="m-0 text-[15px] text-[var(--lab-soft)]">A dashed edge means the token is a piece of a longer word.</p>
      </div>
      {hasQ && !answer && (
        <LabQuestion question={question!} choices={choices!} correct={correct!} onSolved={setAnswer} onMiss={() => setMisses((m) => m + 1)} />
      )}
      {(hasQ ? !!answer : explored) && (
        <>
          <LabNote tone="yay" text={explain} speak={speak} />
          <div>
            <LabButton tone="go" onClick={() => complete({ hintsUsed: 0, attempts: misses + 1, answer: answer?.answer, correct: answer?.correct })}>
              <span aria-hidden="true">●</span> Done
            </LabButton>
          </div>
        </>
      )}
      {!hasQ && !explored && <LabNote tone="info" text="Try another sample, or type a sentence of your own." />}
    </LabFrame>
  );
}
