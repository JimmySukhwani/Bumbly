// Tiny game sounds made in the browser (no files): a pop, a soft boop, a tick, a coin clink,
// a catch and a little cheer.

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call inside a tap so sounds can play on iPad. */
export const unlockGameSound = () => void audio();

function tone(freq: number, toFreq: number, ms: number, type: OscillatorType, volume: number, delay = 0) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + delay / 1000;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(toFreq, t + ms / 1000);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + ms / 1000 + 0.02);
}

/** A bright bubble pop; a little higher each pop in a round. */
export function popSound(step = 0) {
  const base = 520 * Math.pow(2, Math.min(step, 12) / 24);
  tone(base, base * 2.2, 110, 'sine', 0.35);
}

/** A soft, friendly "boop" for a wrong bubble (not a buzzer). */
export const boopSound = () => tone(330, 250, 180, 'triangle', 0.18);

/** A coin set down on the counter (or fruit dropped in the basket): a short, soft tick. */
export const tapSound = (high = true) => tone(high ? 1500 : 420, high ? 1300 : 300, 70, high ? 'sine' : 'triangle', 0.16);

/** Coins into the till: quick bright metal clinks. */
export function clinkSound() {
  tone(2100, 1900, 90, 'sine', 0.2);
  tone(2700, 2500, 120, 'sine', 0.16, 70);
  tone(3300, 3100, 160, 'sine', 0.1, 150);
}

/** A card caught: a quick rising "ding-ding", a little higher each catch in a round. */
export function catchSound(step = 0) {
  const base = 660 * Math.pow(2, Math.min(step, 8) / 24);
  tone(base, base, 90, 'triangle', 0.25);
  tone(base * 1.5, base * 1.5, 140, 'triangle', 0.22, 80);
}

/** A soft music-box note (Bee Beats): a sine with a quiet octave on top, ringing out. */
export function noteSound(freq: number, beats = 1) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const len = Math.min(1.4, Math.max(0.45, beats * 0.55));
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.34, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  g.connect(c.destination);
  const parts: [number, OscillatorType, number][] = [
    [1, 'sine', 1],
    [2, 'sine', 0.22],
    [3, 'triangle', 0.06],
  ];
  for (const [mult, type, vol] of parts) {
    const o = c.createOscillator();
    const og = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq * mult, t);
    og.gain.value = vol;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + len + 0.05);
  }
}

/** Three rising notes at the end of a round. */
export function cheerSound() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 180, 'triangle', 0.22, i * 110));
}
