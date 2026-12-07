import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addRecord, buildRecord, clearKid, emptyHistory, loadHistory, normalizeHistory, saveHistory, type SetRecord } from './history';
import { ago, dateKey, kidStats, nextStep, streak, topicStatus } from './stats';

// Noon on Friday 4 Dec 2026, local time.
const NOW = new Date(2026, 11, 4, 12, 0, 0).getTime();
const daysAgo = (n: number, hour = 16) => new Date(2026, 11, 4 - n, hour, 0, 0).getTime();

let n = 0;
function rec(p: Partial<SetRecord> & { at: number }): SetRecord {
  n++;
  return {
    id: `r${n}`,
    kidId: 'kid-2',
    ms: 5 * 60000,
    subject: 'math',
    grade: 'g2',
    topic: 'add:medium',
    label: 'Addition · Medium',
    total: 10,
    firstTry: 8,
    hinted: 1,
    shown: 0,
    complete: true,
    retry: false,
    missed: [],
    ...p,
  };
}

test('buildRecord counts only answered questions and caps idle time', () => {
  const items = [
    { misses: 0, open: false, text: 'a' },
    { misses: 2, open: false, text: 'b' },
    { misses: 3, open: false, text: 'c' },
    { misses: 0, open: true, text: 'd' },
  ];
  const r = buildRecord({ kidId: 'k', subject: 'math', grade: 'k', topic: 't', label: 'T', items, startedAt: 0, endedAt: 60 * 60000, complete: false, retry: false })!;
  assert.equal(r.total, 3);
  assert.equal(r.firstTry, 1);
  assert.equal(r.hinted, 2);
  assert.equal(r.shown, 1);
  assert.deepEqual(r.missed, ['b', 'c']);
  assert.equal(r.ms, 3 * 2 * 60000, 'an hour away from the screen counts as 2 minutes a question');
  assert.equal(r.complete, false);
  assert.equal(buildRecord({ kidId: 'k', subject: 'math', grade: 'k', topic: 't', label: 'T', items: [items[3]], startedAt: 0, endedAt: 1, complete: false, retry: false }), null);
});

test('history survives bad storage, drops broken records, and saves', () => {
  const mem = new Map<string, string>();
  const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  assert.deepEqual(loadHistory(store), emptyHistory());
  mem.set('bumbly:history:v1', '{not json');
  assert.deepEqual(loadHistory(store), emptyHistory());
  const good = rec({ at: daysAgo(1) });
  const h = normalizeHistory({ sets: [good, { id: 'x' }, null, { ...good, id: 'y', total: 0 }, { ...good, id: 'z', subject: 'art' }] });
  assert.deepEqual(h.sets.map((r) => r.id), [good.id]);
  assert.ok(saveHistory(store, addRecord(h, rec({ at: daysAgo(0) }))));
  assert.equal(loadHistory(store).sets.length, 2);
  assert.equal(addRecord(h, good), h, 'the same set is not saved twice');
  assert.equal(clearKid(loadHistory(store), 'kid-2').sets.length, 0);
});

test('streak counts days in a row, and still counts before today’s practice', () => {
  const sets = [rec({ at: daysAgo(1) }), rec({ at: daysAgo(2) }), rec({ at: daysAgo(2, 9) }), rec({ at: daysAgo(4) })];
  assert.equal(streak(sets, NOW), 2);
  assert.equal(streak([...sets, rec({ at: daysAgo(0, 8) })], NOW), 3);
  assert.equal(streak([rec({ at: daysAgo(3) })], NOW), 0);
  assert.equal(streak([], NOW), 0);
});

test('this week vs last week, by day, for one kid and one subject', () => {
  const sets = [
    rec({ at: daysAgo(0, 9), total: 20, firstTry: 18 }),
    rec({ at: daysAgo(3), total: 10, firstTry: 5 }),
    rec({ at: daysAgo(8), total: 10, firstTry: 10 }),
    rec({ at: daysAgo(1), subject: 'english', topic: 'reading:main-idea', label: 'Reading · Main idea' }),
    rec({ at: daysAgo(1), kidId: 'kid-1' }),
    rec({ at: daysAgo(0, 10), total: 4, firstTry: 0, retry: true }),
  ];
  const s = kidStats(sets, 'kid-2', 'math', NOW);
  assert.equal(s.week.sets, 3);
  assert.equal(s.week.questions, 34);
  assert.equal(s.week.days, 2);
  assert.equal(s.week.firstTryPct, 77, 'retry rounds are left out of the score: 23 of 30');
  assert.equal(s.lastWeek.questions, 10);
  assert.equal(s.days.length, 14);
  assert.equal(s.days[13].date, dateKey(NOW));
  assert.equal(s.days[13].questions, 24);
  assert.equal(s.days[13].weekday, 'Fri');
  assert.equal(s.days[0].date, dateKey(daysAgo(13)));
  assert.equal(kidStats(sets, 'kid-2', 'all', NOW).week.sets, 4);
  assert.ok(s.practicedToday);
});

test('topics: status comes from the last 3 sets, and change compares with earlier ones', () => {
  assert.equal(topicStatus(5, 100), 'new');
  assert.equal(topicStatus(10, 90), 'strong');
  assert.equal(topicStatus(10, 75), 'growing');
  assert.equal(topicStatus(10, 60), 'practice');
  const sets = [
    rec({ at: daysAgo(6), firstTry: 4 }),
    rec({ at: daysAgo(5), firstTry: 5 }),
    rec({ at: daysAgo(3), firstTry: 9 }),
    rec({ at: daysAgo(2), firstTry: 9 }),
    rec({ at: daysAgo(1), firstTry: 10 }),
    rec({ at: daysAgo(0, 8), topic: 'sub:easy', label: 'Subtraction · Easy', firstTry: 5 }),
  ];
  const s = kidStats(sets, 'kid-2', 'all', NOW);
  assert.deepEqual(s.topics.map((t) => t.label), ['Subtraction · Easy', 'Addition · Medium'], 'most recent first');
  const add = s.topics[1];
  assert.equal(add.recentPct, 93);
  assert.equal(add.status, 'strong');
  assert.equal(add.change, 93 - 45);
  assert.equal(s.topics[0].status, 'practice');
  assert.match(nextStep(s)!, /Subtraction · Easy: 50%/);
});

test('missed most often: last 30 days, most first', () => {
  const sets = [
    rec({ at: daysAgo(1), missed: ['7 + 8 = 15', '9 + 6 = 15'] }),
    rec({ at: daysAgo(2), missed: ['7 + 8 = 15'] }),
    rec({ at: daysAgo(40), missed: ['5 + 5 = 10', '5 + 5 = 10'] }),
  ];
  const s = kidStats(sets, 'kid-2', 'all', NOW);
  assert.deepEqual(s.missed.map((m) => [m.text, m.count]), [['7 + 8 = 15', 2], ['9 + 6 = 15', 1]]);
});

test('ago reads naturally', () => {
  assert.equal(ago(daysAgo(0, 8), NOW), 'Today');
  assert.equal(ago(daysAgo(1), NOW), 'Yesterday');
  assert.equal(ago(daysAgo(3), NOW), '3 days ago');
  assert.match(ago(daysAgo(20), NOW), /Nov/);
});

test('grade 4 and 5 records are kept, and every subject is kept', () => {
  const base = buildRecord({ kidId: 'k', subject: 'math', grade: 'g4', topic: 't', label: 'T', items: [{ misses: 0, open: false, text: 'a' }], startedAt: 0, endedAt: 1000, complete: true, retry: false })!;
  const sets = [base, { ...base, id: 'b', grade: 'g5' }, { ...base, id: 'c', subject: 'python' }, { ...base, id: 'd', subject: 'spelling' }];
  const kept = normalizeHistory({ sets }).sets;
  assert.equal(kept.length, 4);
  assert.equal(kept[2].subject, 'coding', 'old Python sets show under Coding');
});
