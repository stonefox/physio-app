import { readFileSync } from 'node:fs';
import { emptyDoc, makeEvent, addEvent } from '../site/js/core/events.js';

export const lib = JSON.parse(readFileSync(new URL('../site/data/exercises.json', import.meta.url))).exercises;

/** Deterministic RNG (mulberry32). */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let n = 0;
/** Sydney-midday instant for a date, so `at` sorts with `date`. */
export const noon = (date, min = 0) => `${date}T02:${String(min).padStart(2, '0')}:00.000Z`;

export function session(date, { kind = 'full', pain = 1, items, topClean = true, level = { A: 1, B: 1, C: 1 }, id } = {}) {
  const its = items || ['A', 'B', 'C'].filter(s => kind === 'full' || s !== 'C').map(slot => ({ slot, exerciseId: `${slot}-x`, level: level[slot], done: true, topClean }));
  return makeEvent('session', { kind, date, pain, items: its }, { at: noon(date, n++ % 50), id: id || `s-${date}-${n}` });
}

export function nextDay(sess, settled) {
  return makeEvent('nextDay', { sessionId: sess.id, settled }, { at: noon(sess.date, 55), id: `nd-${sess.id}` });
}

export function docWith(...events) {
  return events.reduce((d, e) => addEvent(d, e), emptyDoc());
}
