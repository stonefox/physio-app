import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeLevels } from '../site/js/core/progression.js';
import { makeEvent } from '../site/js/core/events.js';
import { session, nextDay, docWith } from './helpers.js';

test('one qualifying session is not enough; two level up', () => {
  const s1 = session('2026-12-01'), s2 = session('2026-12-03');
  assert.equal(computeLevels(docWith(s1, nextDay(s1, true))).levels.A, 1);
  const r = computeLevels(docWith(s1, nextDay(s1, true), s2, nextDay(s2, true)));
  assert.deepEqual(r.levels, { A: 2, B: 2, C: 2 });
  assert.equal(r.history.filter(h => h.reason === 'levelup').length, 3);
});

test('no level-up without "settled next day" answer', () => {
  const s1 = session('2026-12-01'), s2 = session('2026-12-03');
  assert.equal(computeLevels(docWith(s1, nextDay(s1, true), s2)).levels.A, 1);
});

test('no level-up if form not clean / top of range not hit', () => {
  const s1 = session('2026-12-01', { topClean: false }), s2 = session('2026-12-03');
  assert.equal(computeLevels(docWith(s1, nextDay(s1, true), s2, nextDay(s2, true))).levels.A, 1);
});

test('pain exactly 3 still qualifies; 4 is a flare', () => {
  const s1 = session('2026-12-01', { pain: 3 }), s2 = session('2026-12-03', { pain: 3 });
  assert.equal(computeLevels(docWith(s1, nextDay(s1, true), s2, nextDay(s2, true))).levels.A, 2);
});

test('bad-day sessions never count toward level-up', () => {
  const s1 = session('2026-12-01', { kind: 'badday' }), s2 = session('2026-12-03', { kind: 'badday' });
  const s3 = session('2026-12-04', { kind: 'badday' });
  const r = computeLevels(docWith(s1, nextDay(s1, true), s2, nextDay(s2, true), s3, nextDay(s3, true)));
  assert.deepEqual(r.levels, { A: 1, B: 1, C: 1 });
});

test('a flare (pain > 3) drops one level in each slot done', () => {
  const start = { A: 3, B: 3, C: 3 };
  const lv = { A: 3, B: 3, C: 3 };
  const f = session('2026-12-01', { pain: 5, kind: 'badday', level: lv });
  const r = computeLevels(docWith(f), start);
  assert.deepEqual(r.levels, { A: 2, B: 2, C: 3 }); // bad-day has no C
});

test('"not settled next day" is a flare', () => {
  const f = session('2026-12-01', { pain: 2, level: { A: 2, B: 2, C: 2 } });
  assert.deepEqual(computeLevels(docWith(f, nextDay(f, false)), { A: 2, B: 2, C: 2 }).levels, { A: 1, B: 1, C: 1 });
});

test('never below level 1', () => {
  const f = session('2026-12-01', { pain: 8 });
  assert.equal(computeLevels(docWith(f)).levels.A, 1);
});

test('at most one level change per slot per week (level-up then flare same week)', () => {
  const s1 = session('2026-11-30'), s2 = session('2026-12-01'); // Mon, Tue
  const f = session('2026-12-03', { pain: 6, level: { A: 2, B: 2, C: 2 } }); // Thu same week
  const r = computeLevels(docWith(s1, nextDay(s1, true), s2, nextDay(s2, true), f));
  assert.equal(r.levels.A, 2);
  // Flare next week does drop
  const f2 = session('2026-12-08', { pain: 6, level: { A: 2, B: 2, C: 2 } });
  assert.equal(computeLevels(docWith(s1, nextDay(s1, true), s2, nextDay(s2, true), f, f2)).levels.A, 1);
});

test('blocked level-up stays pending until a qualifying session in a later week', () => {
  const lv2 = { A: 2, B: 2, C: 2 };
  const s = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'].map((d, i) => session(d, { level: i < 2 ? { A: 1, B: 1, C: 1 } : lv2 }));
  const evs = s.flatMap(x => [x, nextDay(x, true)]);
  assert.equal(computeLevels(docWith(...evs)).levels.A, 2); // 4 qualifying in one week → only +1
  const n = session('2026-12-08', { level: lv2 });
  assert.equal(computeLevels(docWith(...evs, n, nextDay(n, true))).levels.A, 3);
});

test('draws from a lower level do not count toward level-up', () => {
  const lower = { A: 1, B: 1, C: 1 };
  const s1 = session('2026-12-01', { level: lower }), s2 = session('2026-12-03', { level: lower });
  assert.equal(computeLevels(docWith(s1, nextDay(s1, true), s2, nextDay(s2, true)), { A: 2, B: 2, C: 2 }).levels.A, 2);
});

test('manual setLevel overrides', () => {
  const e = makeEvent('setLevel', { slot: 'B', level: 3 }, { at: '2026-12-01T00:00:00Z' });
  assert.equal(computeLevels(docWith(e)).levels.B, 3);
});
