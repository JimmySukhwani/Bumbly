/** "Read to me" with the browser's built-in voice (no download, works offline on iPad). */
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Warm, natural voices first; the old robotic Windows voices (David, Mark, Zira) last.
 * Edge on Windows has the "Natural" voices, iPad has Samantha and the Enhanced ones,
 * Chrome has "Google US English".
 */
const FRIENDLY: RegExp[] = [
  /Ana.*Natural/i, // Edge: a young, cheerful voice
  /Jenny.*Natural/i,
  /Aria.*Natural/i,
  /(Ava|Emma|Michelle).*Natural/i,
  /Natural/i,
  /(Ava|Zoe|Samantha|Allison|Susan|Nicky).*(Premium|Enhanced)/i, // iPad / Mac downloaded voices
  /Samantha/i,
  /Google US English/i,
  /\b(Ava|Allison|Susan|Nicky|Karen|Moira|Tessa)\b/i,
];
const ROBOTIC = /\b(David|Mark|Zira|Fred|Albert|Bad News|Bells|Boing|Bubbles|Cellos|Jester|Organ|Trinoids|Whisper|Zarvox|Junior|Ralph)\b/i;

/** Lower is better. English (US first) beats other English; robotic voices go last. */
export function voiceRank(v: { name: string; lang: string }): number {
  const lang = v.lang.replace('_', '-').toLowerCase();
  if (!lang.startsWith('en')) return 10_000;
  const i = FRIENDLY.findIndex((re) => re.test(v.name));
  let rank = i === -1 ? 500 : i * 10;
  if (ROBOTIC.test(v.name)) rank += 2000;
  if (lang !== 'en-us') rank += 5;
  return rank;
}

let chosen: SpeechSynthesisVoice | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (chosen) return chosen;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  chosen = [...voices].sort((a, b) => voiceRank(a) - voiceRank(b))[0] ?? null;
  if (chosen && voiceRank(chosen) >= 10_000) chosen = null;
  return chosen;
}

// Chrome loads its voice list a moment after the page opens. Speech asked for before
// that waits for it, so the first words are not said in the robotic default voice.
let voicesReady: Promise<void> = Promise.resolve();
if (canSpeak) {
  voicesReady = new Promise((resolve) => {
    if (window.speechSynthesis.getVoices().length) return resolve();
    const done = () => {
      chosen = null;
      resolve();
    };
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(resolve, 1200); // some browsers never send voiceschanged
  });
}

function utterance(text: string): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text.replace(/−/g, ' minus ').replace(/\+/g, ' plus '));
  u.lang = 'en-US';
  const voice = pickVoice();
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  }
  // A touch slower and brighter sounds warmer to little ears.
  u.rate = 0.92;
  u.pitch = voice && /Natural|Premium|Enhanced/i.test(voice.name) ? 1.05 : 1.15;
  return u;
}

let token = 0;

export function speak(text: string) {
  if (!canSpeak) return;
  const mine = ++token;
  window.speechSynthesis.cancel();
  void voicesReady.then(() => {
    if (mine === token) window.speechSynthesis.speak(utterance(text));
  });
}

/** Speaks and resolves when done (or after a time limit, since some browsers never say "done"). */
export async function speakAsync(text: string): Promise<void> {
  if (!canSpeak || !text.trim()) return;
  const mine = token;
  await voicesReady;
  if (mine !== token) return;
  return new Promise((resolve) => {
    const u = utterance(text);
    const limit = setTimeout(resolve, 1500 + text.length * 90);
    const done = () => {
      clearTimeout(limit);
      resolve();
    };
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
  });
}

/** iPhone and iPad only allow speech after a tap: call this inside a tap handler. */
export function primeSpeech() {
  if (!canSpeak) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (!canSpeak) return;
  token++;
  window.speechSynthesis.cancel();
}
