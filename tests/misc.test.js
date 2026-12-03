import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIcs } from '../site/js/core/ics.js';
import { checkpointDue, hopFlagActive, pendingNextDay, physioStatus } from '../site/js/core/checkpoints.js';
import { physioSummary } from '../site/js/core/summary.js';
import { makeEvent, setSetting } from '../site/js/core/events.js';
import { session, nextDay, docWith, lib } from './helpers.js';

test('.ics has weekly RRULE on chosen days in Sydney time', () => {
  const ics = buildIcs({ days: [0, 2, 3], time: '06:45', startDate: '2026-12-07', stamp: '20261203T000000Z' });
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,WE,TH\r\n/);
  assert.match(ics, /DTSTART;TZID=Australia\/Sydney:20261207T064500/);
  assert.match(ics, /DTEND;TZID=Australia\/Sydney:20261207T070000/);
  assert.match(ics, /BEGIN:VTIMEZONE/);
  assert.ok(ics.split('\r\n').every(l => l.length <= 75));
});

test('checkpoint due every 14 days', () => {
  const cp = makeEvent('checkpoint', { date: '2026-12-01', hopPain: false }, { at: '2026-12-01T02:00:00Z' });
  const doc = docWith(session('2026-11-30'), cp);
  assert.equal(checkpointDue(doc, '2026-12-14'), false);
  assert.equal(checkpointDue(doc, '2026-12-15'), true);
  assert.equal(checkpointDue(docWith(session('2026-11-30')), '2026-12-01'), true);
});

test('hop-test "yes" stays flagged until cleared; a later "no" also clears', () => {
  const yes = makeEvent('checkpoint', { date: '2026-12-01', hopPain: true }, { at: '2026-12-01T02:00:00Z' });
  assert.equal(hopFlagActive(docWith(yes)), true);
  const cleared = makeEvent('hopCleared', {}, { at: '2026-12-05T02:00:00Z' });
  assert.equal(hopFlagActive(docWith(yes, cleared)), false);
  const no = makeEvent('checkpoint', { date: '2026-12-15', hopPain: false }, { at: '2026-12-15T02:00:00Z' });
  assert.equal(hopFlagActive(docWith(yes, no)), false);
});

test('next-day check pending for recent unanswered sessions only', () => {
  const s = session('2026-12-01');
  assert.equal(pendingNextDay(docWith(s), '2026-12-01').length, 0); // same day
  assert.equal(pendingNextDay(docWith(s), '2026-12-02').length, 1);
  assert.equal(pendingNextDay(docWith(s, nextDay(s, true)), '2026-12-02').length, 0);
  assert.equal(pendingNextDay(docWith(s), '2026-12-08').length, 0); // too old
});

test('physio countdown and 4-weekly booking nudge', () => {
  const d = setSetting(docWith(), 'physioDate', '2026-12-20');
  assert.deepEqual(physioStatus(d, '2026-12-10'), { kind: 'countdown', days: 10, date: '2026-12-20' });
  const d2 = setSetting(docWith(), 'startedOn', '2026-11-01');
  assert.equal(physioStatus(d2, '2026-11-20').kind, 'none');
  assert.equal(physioStatus(d2, '2026-11-29').kind, 'nudge');
});

test('physio summary renders with no data and with data', () => {
  assert.match(physioSummary(docWith(), lib, '2026-12-03'), /Current levels: Core \(A\) L1/);
  const s = session('2026-12-01', { items: [{ slot: 'A', exerciseId: 'a-breathing', level: 1, done: true, topClean: true }] });
  assert.match(physioSummary(docWith(s), lib, '2026-12-03'), /Core retraining breathing/);
});
