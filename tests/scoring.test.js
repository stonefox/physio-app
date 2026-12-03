import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weeklyHistory, pointsKept, weekStatus, debts, nudge, TIERS, refereeReport } from '../site/js/core/scoring.js';
import { makeEvent, setSetting } from '../site/js/core/events.js';
import { session, docWith } from './helpers.js';
import { addDays, weekday } from '../site/js/core/week.js';

test('points kept: 300 banked, −100 per missed target session', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(pointsKept), [0, 100, 200, 300, 300, 300]);
  assert.deepEqual([0, 1, 2, 3, 4].map(weekStatus), ['miss', 'miss', 'pass', 'target', 'bonus']);
});

test('fresh start each Monday', () => {
  const doc = docWith(session('2026-11-30'), session('2026-12-01'), session('2026-12-02'));
  assert.equal(weeklyHistory(doc, '2026-12-06').current.points, 300);
  const next = weeklyHistory(doc, '2026-12-07');
  assert.equal(next.current.count, 0);
  assert.equal(next.current.points, 0);
  assert.equal(next.weeks.at(-1).count, 3);
});

test('tiers: start Gold; ≥3 up, 2 hold, <2 down; capped', () => {
  // wk1: 3 → Platinum; wk2: 2 → hold; wk3: 1 → Gold; wk4: 4 → Platinum (bonus badge)
  const doc = docWith(
    session('2026-11-02'), session('2026-11-03'), session('2026-11-04'),
    session('2026-11-09'), session('2026-11-10'),
    session('2026-11-16'),
    session('2026-11-23'), session('2026-11-24'), session('2026-11-25'), session('2026-11-26'),
  );
  const h = weeklyHistory(doc, '2026-12-01');
  assert.deepEqual(h.weeks.map(w => TIERS[w.tierAfter]), ['Platinum', 'Platinum', 'Gold', 'Platinum']);
  assert.equal(h.bonusBadges, 1);
});

test('tier floors at Bronze and caps at Diamond', () => {
  const empty = setSetting(docWith(), 'startedOn', '2026-09-01');
  assert.equal(TIERS[weeklyHistory(empty, '2026-12-01').tier], 'Bronze');
  const evs = [];
  for (let w = 0; w < 5; w++) for (let d = 0; d < 3; d++) {
    const day = addDays('2026-10-05', w * 7 + d); // 2026-10-05 is a Monday
    evs.push(session(day));
  }
  assert.equal(TIERS[weeklyHistory(docWith(...evs), '2026-11-10').tier], 'Diamond');
});

test('stake owed only when a completed week ended with < 2 sessions; paid clears it', () => {
  const stake = makeEvent('stakeSet', { amount: 20, link: 'https://example.org/donate' }, { at: '2026-10-28T00:00:00Z' });
  const evs = [stake,
    session('2026-11-02'), session('2026-11-03'), // wk 11-02: 2 → pass
    session('2026-11-09'),                         // wk 11-09: 1 → owe
  ];
  let doc = docWith(...evs);
  assert.equal(debts(doc, '2026-11-12').length, 0, 'current week never owed');
  const d = debts(doc, '2026-11-18');
  assert.deepEqual(d.map(x => [x.weekStart, x.amount]), [['2026-11-09', 20]]);
  doc = docWith(...evs, makeEvent('stakePaid', { weekStart: '2026-11-09', amount: 20 }));
  assert.equal(debts(doc, '2026-11-18').length, 0);
});

test('setting a stake mid-week does not make that week owed', () => {
  const doc = docWith(session('2026-11-02'), makeEvent('stakeSet', { amount: 10 }, { at: '2026-11-11T00:00:00Z' }));
  assert.equal(debts(doc, '2026-11-18').length, 0); // wk 11-09 had 0 sessions but stake was set mid-week
  assert.equal(debts(doc, '2026-11-25').length, 1); // wk 11-16: stake in force from Monday
});

test('mid-week nudge', () => {
  const doc = docWith(session('2026-12-07'), session('2026-12-09'));
  assert.equal(nudge(doc, '2026-12-12'), '2 days left, 1 session to keep your 100 points.');
  assert.equal(nudge(docWith(session('2026-12-07')), '2026-12-13'), 'Last day — 1 session to pass the week.');
  assert.equal(nudge(docWith(), '2026-12-07'), '7 days left, 3 sessions to keep your 300 points.');
  assert.match(refereeReport(doc, '2026-12-12'), /2\/3 sessions/);
});
