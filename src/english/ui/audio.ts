import { primeSpeech, speakAsync, stopSpeaking } from '../../practice/ui/speech';
import { phoneme } from '../phonemes';
import type { SayPart } from '../types';

// Letter sounds play from short clips (public/sounds/<id>.wav) through Web Audio,
// which keeps working after the first tap on iPhone and iPad. Words use the browser voice.

type Ctx = AudioContext;
let ctx: Ctx | null = null;
const clips = new Map<string, Promise<AudioBuffer | null>>();

function context(): Ctx | null {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

/** Call inside a tap: lets sound and speech play later without another tap. */
export function unlockAudio() {
  const c = context();
  if (c && c.state === 'suspended') void c.resume();
  primeSpeech();
}

function load(id: string): Promise<AudioBuffer | null> {
  const c = context();
  if (!c) return Promise.resolve(null);
  let p = clips.get(id);
  if (!p) {
    p = fetch(`/sounds/${id}.wav`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => c.decodeAudioData(data))
      .catch(() => null);
    clips.set(id, p);
  }
  return p;
}

export function preloadSounds(ids: Iterable<string>) {
  for (const id of ids) void load(id);
}

/** All the sound ids in some parts, for preloading. */
export function soundIds(parts: SayPart[]): string[] {
  return parts.filter((p): p is { s: string } => typeof p === 'object' && 's' in p).map((p) => p.s);
}

interface Run {
  cancelled: boolean;
  stop: () => void;
}
let current: Run = { cancelled: true, stop: () => {} };

async function playClip(id: string, run: Run) {
  const buf = await load(id);
  const c = ctx;
  if (run.cancelled) return;
  if (!buf || !c || c.state !== 'running') {
    await speakAsync(phoneme(id).say);
    return;
  }
  await new Promise<void>((resolve) => {
    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(c.destination);
    src.onended = () => resolve();
    run.stop = () => {
      try {
        src.stop();
      } catch {
        /* already stopped */
      }
      resolve();
    };
    src.start();
  });
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Says the parts in order. A new call stops the one before. */
export async function say(parts: SayPart[]): Promise<void> {
  stopAudio();
  const run: Run = { cancelled: false, stop: () => {} };
  current = run;
  // Words next to each other are said in one go, so they flow naturally.
  const merged: SayPart[] = [];
  for (const p of parts) {
    const prev = merged[merged.length - 1];
    if (typeof p === 'string' && typeof prev === 'string') merged[merged.length - 1] = `${prev} ${p}`;
    else merged.push(p);
  }
  for (const p of merged) {
    if (run.cancelled) return;
    if (typeof p === 'string') {
      if (/[a-z0-9]/i.test(p)) await speakAsync(p);
    } else if ('s' in p) await playClip(p.s, run);
    else await wait(p.gap);
  }
}

export function stopAudio() {
  current.cancelled = true;
  current.stop();
  stopSpeaking();
}
