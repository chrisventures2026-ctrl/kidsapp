/**
 * Recorded voice: how spoken text maps to audio files.
 *
 * Text is read sentence by sentence. Each sentence has a short key (a hash of its tidied text), and the recording for
 * it lives at `voice/<voice>/<key>.mp3`. The generator (scripts/voice/collect-lines.ts) and the app (ui/speech.ts)
 * both use these two functions, so they always agree on which file belongs to which sentence.
 */

/** The recorded voices a grown-up can choose between (Parent area → Voice). 'device' = the iPad's own voice. */
export const RECORDED_VOICES = ['heart', 'bella'] as const;
export type RecordedVoice = (typeof RECORDED_VOICES)[number];
export type VoiceChoice = RecordedVoice | 'device';

export const VOICE_LABEL: Record<VoiceChoice, string> = {
  heart: 'Pip (warm)',
  bella: 'Pip (lively)',
  device: 'Device voice',
};

/** What Pip says when someone picks a voice (path screen) or presses "Hear Pip" (Parent area). */
export const VOICE_SAMPLE = "Hi! I'm Pip. Let's find the pattern together.";

/** Same sentence, same key: straight quotes, single spaces, no space at the ends, and no marker symbol in front
 *  ("◆ Right, then down." is the same sentence as "Right, then down."; symbols are never read aloud). */
export function tidySentence(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[^\p{L}\p{N}"'(¿¡]+/u, '');
}

/** Split text into sentences after . ! ? or … followed by a space. Empty pieces are dropped. */
export function speechSentences(text: string): string[] {
  return tidySentence(text)
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter((s) => /[A-Za-z0-9]/.test(s));
}

/** FNV-1a 32-bit hash of the tidied sentence, in base 36 (about 7 characters). */
export function voiceKey(sentence: string): string {
  const s = tidySentence(sentence);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}
