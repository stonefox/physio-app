import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localDate, weekStart, weekday, daysLeftInWeek, addDays, weeksBetween } from '../site/js/core/week.js';

test('Sydney local date crosses midnight correctly (UTC+11 in summer)', () => {
  // 2026-12-06T13:30Z is Monday 00:30 in Sydney (AEDT)
  assert.equal(localDate('2026-12-06T13:30:00Z'), '2026-12-07');
  assert.equal(localDate('2026-12-06T12:30:00Z'), '2026-12-06');
  // Winter: UTC+10
  assert.equal(localDate('2026-06-07T14:30:00Z'), '2026-06-08');
});

test('weeks start Monday', () => {
  assert.equal(weekday('2026-12-07'), 0); // Monday
  assert.equal(weekStart('2026-12-13'), '2026-12-07'); // Sunday → previous Monday
  assert.equal(weekStart('2026-12-07'), '2026-12-07');
  assert.equal(daysLeftInWeek('2026-12-07'), 7);
  assert.equal(daysLeftInWeek('2026-12-13'), 1);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.deepEqual(weeksBetween('2026-12-01', '2026-12-15'), ['2026-11-30', '2026-12-07', '2026-12-14']);
});
