/** "Read to me" with the browser's built-in voice (no download, works offline on iPad). */
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Warm, teacher-like voices first; the old robotic Windows voices (David, Mark, Zira) last.
 * Edge on Windows has Microsoft's natural voices (Ava, Jenny, Emma…); Chrome on Windows
 * has only the robotic ones. iPad has Samantha, plus Premium and Enhanced voices once
 * they are downloaded in Settings.
 */
const TEACHER: RegExp[] = [
  /\bAva\b.*Natural/i,
  /\bJenny\b.*Natural/i,
  /\bEmma\b.*Natural/i,
  /\bAria\b.*Natural/i,
  /\bMichelle\b.*Natural/i,
  /\b(Ava|Zoe|Samantha|Allison|Susan|Nicky|Evan|Joelle|Nora)\b.*(Premium|Enhanced)/i, // iPad / Mac downloads
  /Natural/i,
  /\bSamantha\b/i,
  /Google US English/i,
  /\b(Ava|Allison|Susan|Nicky|Karen|Moira|Tessa|Kathy)\b/i,
];
const ROBOTIC = /\b(David|Mark|Zira|Fred|Albert|Bad News|Bells|Boing|Bubbles|Cellos|Jester|Organ|Trinoids|Whisper|Zarvox|Junior|Ralph|Superstar|Wobble|Good News|Hysterical)\b/i;

interface VoiceLike {
  name: string;
  lang: string;
}

export const isNatural = (v: VoiceLike) => /Natural|Premium|Enhanced|Neural/i.test(v.name);
export const isRobotic = (v: VoiceLike) => ROBOTIC.test(v.name);

/** Lower is better. US English beats other English; a child's voice (Ana) and robotic voices go later. */
export function voiceRank(v: VoiceLike): number {
  const lang = v.lang.replace('_', '-').toLowerCase();
  if (!lang.startsWith('en')) return 10_000;
  const i = TEACHER.findIndex((re) => re.test(v.name));
  let rank = i === -1 ? 500 : i * 10;
  if (/Multilingual/i.test(v.name)) rank += 2;
  if (/\bAna\b/i.test(v.name)) rank += 40; // a child's voice: friendly, but not a teacher
  if (isRobotic(v)) rank += 2000;
  if (lang !== 'en-us') rank += isNatural(v) ? 300 : 5;
  return rank;
}

/** "Microsoft Ava Online (Natural) - English (United States)" -> "Ava". */
export function voiceLabel(v: VoiceLike): string {
  const short = v.name
    .replace(/^(Microsoft|Google|Apple)\s+/i, '')
    .replace(/\s*-\s*English.*$/i, '')
    .replace(/\s*\((Natural|Premium|Enhanced)\)/gi, '')
    .replace(/\s+Online\b/i, '')
    .replace(/\s+Multilingual\b/i, '')
    .trim();
  const region: Record<string, string> = { 'en-gb': 'British', 'en-au': 'Australian', 'en-ie': 'Irish', 'en-ca': 'Canadian', 'en-in': 'Indian', 'en-za': 'South African', 'en-nz': 'New Zealand' };
  const r = region[v.lang.replace('_', '-').toLowerCase()];
  return r ? `${short} (${r})` : short;
}

// ---- Which voice: the one picked in "Voice", else the best ranked ----

const KEY = 'bumbly:voice:v1';
let saved: string | null = null;
try {
  saved = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
} catch {
  saved = null;
}

let chosen: SpeechSynthesisVoice | null = null;

/** English voices, best first. */
export function rankedVoices(): SpeechSynthesisVoice[] {
  if (!canSpeak) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => voiceRank(v) < 10_000)
    .sort((a, b) => voiceRank(a) - voiceRank(b));
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (chosen) return chosen;
  const voices = rankedVoices();
  if (!voices.length) return null;
  chosen = voices.find((v) => v.name === saved) ?? voices[0];
  return chosen;
}

/** The voice in use now (null before the browser has loaded its voices). */
export const currentVoice = (): SpeechSynthesisVoice | null => (canSpeak ? pickVoice() : null);

/** Remember a voice for this device. */
export function chooseVoice(name: string) {
  saved = name;
  chosen = null;
  try {
    localStorage.setItem(KEY, name);
  } catch {
    /* private browsing: still works for this visit */
  }
}

// Chrome and Edge load their voice list a moment after the page opens. Speech asked for
// before that waits for it, so the first words are not said in the robotic default voice.
let voicesReady: Promise<void> = Promise.resolve();
if (canSpeak) {
  voicesReady = new Promise((resolve) => {
    if (window.speechSynthesis.getVoices().length) return resolve();
    window.speechSynthesis.addEventListener(
      'voiceschanged',
      () => {
        chosen = null;
        resolve();
      },
      { once: true },
    );
    setTimeout(resolve, 1500); // some browsers never send voiceschanged
  });
}

/** Resolves when the browser's voices have loaded (or it gave up waiting). */
export const whenVoicesReady = () => voicesReady;

function utterance(text: string, voice = pickVoice()): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text.replace(/−/g, ' minus ').replace(/\+/g, ' plus '));
  u.lang = 'en-US';
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  }
  // Natural voices sound most human at their own pitch; a little slower, like a teacher
  // talking to young kids.
  u.rate = 0.95;
  u.pitch = 1;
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

/** Says a sample in one voice (the Voice picker's "Hear" button). */
export function previewVoice(v: SpeechSynthesisVoice, text: string) {
  if (!canSpeak) return;
  token++;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance(text, v));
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
