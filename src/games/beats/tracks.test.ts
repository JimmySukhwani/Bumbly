import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GradeId } from '../../curriculum';
import { seededRng } from '../../math/random';
import { ABC_SONG, SONGS, noteFreq } from './songs';
import { BEAT_PACE, gameTracks, type BeatsMode, type Track } from './tracks';

const GRADES: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];
const MODES: BeatsMode[] = ['math', 'letters'];
const games = (g: GradeId, m: BeatsMode, n = 30) => Array.from({ length: n }, (_, i) => gameTracks(g, m, seededRng(i + 1)));
const rightOf = (t: Track) => t.rows.map((r) => r.tiles[r.right]);

test('songs: every note is a real, singable pitch', () => {
  for (const s of [...SONGS, ABC_SONG]) {
    assert.ok(s.notes.length >= 15, s.id);
    for (const n of s.notes) {
      const f = noteFreq(n.n);
      assert.ok(f > 150 && f < 1100, `${s.id} ${n.n}`);
      assert.ok(n.b > 0 && n.b <= 4);
    }
  }
  assert.equal(ABC_SONG.notes.length, 26, 'one note per letter');
  assert.equal(Math.round(noteFreq('A4')), 440);
  assert.equal(Math.round(noteFreq('C4')), 262);
});

test('every game: 3 different songs of tracks, every row has one right tile and no repeats', () => {
  for (const g of GRADES)
    for (const m of MODES)
      for (const tracks of games(g, m)) {
        assert.equal(tracks.length, 3, `${g} ${m}`);
        assert.equal(new Set(tracks.map((t) => t.id)).size, 3, `${g} ${m}`);
        const { lanes, tiles } = BEAT_PACE[g];
        for (const t of tracks) {
          assert.ok(t.rows.length >= 10 && t.rows.length <= 40, `${t.id}: ${t.rows.length} rows`);
          for (const r of t.rows) {
            assert.equal(r.tiles.length, tiles, `${t.id}: tiles in a row`);
            assert.ok(r.right >= 0 && r.right < r.tiles.length);
            const keys = r.tiles.map((x) => `${x.label}|${x.dots ?? ''}`);
            assert.equal(new Set(keys).size, keys.length, `${t.id}: repeated tile ${keys}`);
            assert.equal(new Set(r.lanes).size, r.lanes.length);
            assert.ok(r.lanes.every((l, i) => l >= 0 && l < lanes && (i === 0 || l > r.lanes[i - 1])), 'lanes left to right');
            for (const x of r.tiles) assert.ok(x.label || x.dots, `${t.id}: tile shows something`);
          }
        }
      }
});

test('math: the right tiles count up (or down) by the same step', () => {
  for (const g of GRADES)
    for (const tracks of games(g, 'math'))
      for (const t of tracks) {
        const v = rightOf(t).map((x) => x.dots ?? Number(x.label));
        const d = v[1] - v[0];
        assert.ok(d !== 0, t.id);
        for (let i = 1; i < v.length; i++) assert.ok(v[i] - v[i - 1] === d || v[i] === v[0], `${t.id}: ${v.join(',')}`);
        // Wrong tiles are other numbers.
        for (const r of t.rows) for (const [i, x] of r.tiles.entries()) if (i !== r.right) assert.notEqual(x.dots ?? Number(x.label), v[t.rows.indexOf(r)]);
      }
});

test('Pre-K ABCs: A to M, then N to Z, then the whole song, to the ABC tune', () => {
  for (const tracks of games('prek', 'letters', 10)) {
    const letters = tracks.map((t) => rightOf(t).map((x) => x.label).join(''));
    assert.deepEqual(letters, ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ']);
    for (const t of tracks) {
      assert.equal(t.song.id, 'abc');
      for (const r of t.rows) for (const x of r.tiles) assert.match(x.label, /^[A-Z]$/, 'Pre-K sees capital letters only');
    }
  }
});

test('Pre-K math shows numbers to 10 or dots, never words', () => {
  for (const tracks of games('prek', 'math'))
    for (const t of tracks) for (const r of t.rows) for (const x of r.tiles) assert.ok(x.dots || /^([1-9]|10)$/.test(x.label), `${t.id}: ${x.label}`);
});

test('spelling and sentences: the right tiles spell the word or build the sentence', () => {
  for (const g of GRADES)
    for (const tracks of games(g, 'letters'))
      for (const t of tracks) {
        let built: string[] = [];
        for (const r of t.rows) {
          if (!r.group) continue;
          if (r.at === 0) built = [];
          assert.equal(r.at, built.length, `${t.id}: parts in order`);
          built.push(r.tiles[r.right].label);
          if (r.at === r.group.parts.length - 1) {
            const want = r.group.parts.map((p) => p.replace(/,$/, ''));
            assert.deepEqual(built, want, t.id);
          }
          for (const [i, x] of r.tiles.entries()) if (i !== r.right) assert.notEqual(x.label.toLowerCase(), r.tiles[r.right].label.toLowerCase());
        }
      }
});

test('a game uses three different tunes (except the ABC song)', () => {
  for (const g of GRADES)
    for (const tracks of games(g, 'math')) assert.equal(new Set(tracks.map((t) => t.song.id)).size, 3, g);
});
