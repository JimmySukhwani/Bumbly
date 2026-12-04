// Makes the letter-sound clips in public/sounds/ with Windows' built-in voice.
// Run on Windows: node scripts/make-sounds.mjs
// To use your own recordings instead, drop <id>.wav files into public/sounds/ (ids are in src/english/phonemes.ts).

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const src = fs.readFileSync(path.join(root, 'src/english/phonemes.ts'), 'utf8');
const phonemes = [...src.matchAll(/\{ id: '([^']+)', label: '[^']*', ipa: '([^']+)'/g)].map((m) => ({ id: m[1], ipa: m[2] }));
if (phonemes.length < 40) throw new Error(`Only found ${phonemes.length} sounds`);

const raw = fs.mkdtempSync(path.join(os.tmpdir(), 'bumbly-sounds-'));
const out = path.join(root, 'public/sounds');
fs.mkdirSync(out, { recursive: true });

const voice = process.env.BUMBLY_VOICE || 'Microsoft Zira Desktop';
// Old Windows PowerShell misreads UTF-8, so IPA symbols go in as XML character codes.
const ascii = (t) => [...t].map((ch) => (ch.charCodeAt(0) < 128 ? ch : `&#x${ch.codePointAt(0).toString(16)};`)).join('');

const lines = phonemes.map(({ id, ipa }) => {
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US"><prosody rate="slow"><phoneme alphabet="ipa" ph="${ascii(ipa)}">x</phoneme></prosody></speak>`;
  return `$s.SetOutputToWaveFile('${path.join(raw, id + '.wav')}'); $s.SpeakSsml('${ssml}'); $s.SetOutputToNull()`;
});
const ps = [
  'Add-Type -AssemblyName System.Speech',
  '$s = New-Object System.Speech.Synthesis.SpeechSynthesizer',
  `$s.SelectVoice('${voice}')`,
  ...lines,
].join('\n');
const script = path.join(raw, 'make.ps1');
fs.writeFileSync(script, ps, 'utf8');
execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], { stdio: 'inherit' });

/** Trims silence, evens out the volume and adds tiny fades so clips don't click. */
function tidy(file) {
  const b = fs.readFileSync(file);
  const rate = b.readUInt32LE(24);
  let off = 12;
  while (b.toString('ascii', off, off + 4) !== 'data') off += 8 + b.readUInt32LE(off + 4);
  const n = b.readUInt32LE(off + 4) / 2;
  const x = Float32Array.from({ length: n }, (_, i) => b.readInt16LE(off + 8 + i * 2) / 32768);
  const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  if (peak === 0) throw new Error(`${file} is silent`);
  const gate = peak * 0.04;
  let first = x.findIndex((v) => Math.abs(v) > gate);
  let last = n - 1;
  while (last > first && Math.abs(x[last]) <= gate) last--;
  first = Math.max(0, first - Math.round(rate * 0.015));
  last = Math.min(n - 1, last + Math.round(rate * 0.05));
  const y = x.slice(first, last + 1);
  const gain = 0.85 / peak;
  const fade = Math.round(rate * 0.008);
  const pcm = Buffer.alloc(y.length * 2);
  y.forEach((v, i) => {
    const f = Math.min(1, i / fade, (y.length - 1 - i) / fade);
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * gain * f * 32767))), i * 2);
  });
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + pcm.length, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(pcm.length, 40);
  return { data: Buffer.concat([head, pcm]), seconds: y.length / rate };
}

let total = 0;
for (const { id } of phonemes) {
  const { data, seconds } = tidy(path.join(raw, id + '.wav'));
  fs.writeFileSync(path.join(out, id + '.wav'), data);
  total += data.length;
  console.log(`${id.padEnd(7)} ${seconds.toFixed(2)}s`);
}
fs.rmSync(raw, { recursive: true, force: true });
console.log(`${phonemes.length} clips, ${(total / 1024).toFixed(0)} KB in public/sounds/`);
