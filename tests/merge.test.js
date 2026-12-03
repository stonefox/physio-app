import { test } from 'node:test';
import assert from 'node:assert/strict';
import { merge, sanitize, sameDoc } from '../site/js/core/merge.js';
import { emptyDoc, addEvent, makeEvent, setSetting } from '../site/js/core/events.js';
import { session, seeded } from './helpers.js';

test('union of sessions by id — nothing lost', () => {
  const s1 = session('2026-12-01'), s2 = session('2026-12-02'), s3 = session('2026-12-03');
  const phone = [s1, s2].reduce(addEvent, emptyDoc());
  const laptop = [s1, s3].reduce(addEvent, emptyDoc());
  const m = merge(phone, laptop);
  assert.deepEqual(Object.keys(m.events).sort(), [s1.id, s2.id, s3.id].sort());
});

test('merge is commutative, associative and idempotent', () => {
  const rng = seeded(4);
  const docs = [0, 1, 2].map(k => {
    let d = emptyDoc();
    for (let i = 0; i < 20; i++) if (rng() < 0.6) d = addEvent(d, session(`2026-11-${String(1 + i).padStart(2, '0')}`, { id: `s${i}` }));
    d = setSetting(d, 'time', `0${k}:00`, `2026-12-0${1 + Math.floor(rng() * 5)}T00:00:00Z`);
    d = setSetting(d, `k${k}`, k, '2026-12-01T00:00:00Z');
    return d;
  });
  const [a, b, c] = docs;
  assert.ok(sameDoc(merge(a, b), merge(b, a)));
  assert.ok(sameDoc(merge(merge(a, b), c), merge(a, merge(b, c))));
  assert.ok(sameDoc(merge(a, a), sanitize(a)));
});

test('settings are last-write-wins per key', () => {
  let a = setSetting(emptyDoc(), 'stakeLink', 'old', '2026-12-01T00:00:00Z');
  a = setSetting(a, 'time', '07:00', '2026-12-03T00:00:00Z');
  let b = setSetting(emptyDoc(), 'stakeLink', 'new', '2026-12-02T00:00:00Z');
  b = setSetting(b, 'time', '06:30', '2026-12-01T00:00:00Z');
  const m = merge(a, b);
  assert.equal(m.settings.stakeLink.value, 'new');
  assert.equal(m.settings.time.value, '07:00');
});

test('two devices converge after a sync round-trip', () => {
  let gist = emptyDoc();
  let phone = addEvent(emptyDoc(), session('2026-12-01', { id: 'p1' }));
  let laptop = addEvent(emptyDoc(), session('2026-12-02', { id: 'l1' }));
  // phone syncs, laptop syncs, phone syncs again
  phone = gist = merge(phone, gist);
  laptop = gist = merge(laptop, gist);
  phone = gist = merge(phone, gist);
  assert.ok(sameDoc(phone, laptop));
  assert.equal(Object.keys(phone.events).length, 2);
});

test('token-like settings never survive a merge/export', () => {
  const d = setSetting(setSetting(emptyDoc(), 'gistToken', 'github_pat_SECRET'), 'gistId', 'abc');
  const m = merge(d, emptyDoc());
  assert.equal(m.settings.gistToken, undefined);
  assert.equal(m.settings.gistId.value, 'abc');
  assert.ok(!JSON.stringify(m).includes('SECRET'));
});
