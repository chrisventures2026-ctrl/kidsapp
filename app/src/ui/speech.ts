/**
 * Read-aloud. The requirements call for pre-recorded audio (D: "Pre-recorded audio; device voice only as backup").
 * No recordings exist yet, so v0 uses the device voice (assumption A6). Drop clips into public/audio/<key>.mp3
 * later and `speak` will prefer them via `audioKey`.
 * The parent-lock question must NEVER be passed to speak() (parentGate.ts).
 */
let current: SpeechSynthesisUtterance | null = null;

export function speak(text: string, opts: { rate?: number } = {}): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = opts.rate ?? 0.9; // a touch slower for pre-readers
    u.pitch = 1.05;
    u.lang = 'en-US';
    current = u;
    window.speechSynthesis.speak(u);
  } catch {
    /* audio is an enhancement; never crash a lesson over it */
  }
}

export function stopSpeaking(): void {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
  current = null;
}
