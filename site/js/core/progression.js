// Per-slot level progression, computed by replaying the event log.
//
// Rules (brief §3.4):
//  - Level up a slot after 2 qualifying sessions in that slot. Qualifying =
//    full session (not bad-day), the slot's exercise was done at the current level (or above),
//    "hit top of range, clean form" ticked, pain ≤ 3, and next-day check said "settled".
//  - Drop a level on a flare: pain > 3, or next-day check said "not settled".
//    Flares apply to every slot done in that session, including bad-day sessions.
//  - At most one level change per slot per week (Mon–Sun). A level-up that is blocked by
//    this rule stays pending and happens on the next qualifying session in a later week.
//    A blocked drop is skipped (the counter is still reset).
//  - Unanswered next-day check: neither qualifies nor counts as a flare (unless pain > 3).
//  - Levels are clamped to 1..4. A `setLevel` event overrides.

import { eventsOf, sessions } from './events.js';
import { weekStart, localDate } from './week.js';

export const SLOTS = ['A', 'B', 'C'];
export const MIN_LEVEL = 1;
export const MAX_LEVEL = 4;
export const PAIN_LIMIT = 3;
export const SESSIONS_TO_LEVEL_UP = 2;

export function nextDayMap(doc) {
  const m = new Map();
  for (const e of eventsOf(doc, 'nextDay')) m.set(e.sessionId, e.settled); // later answers win
  return m;
}

export function isFlare(session, settled) {
  return (typeof session.pain === 'number' && session.pain > PAIN_LIMIT) || settled === false;
}

/**
 * @returns {{ levels: {A,B,C}, counters: {A,B,C}, history: Array<{date, slot, from, to, reason, sessionId?}> }}
 */
export function computeLevels(doc, start = { A: 1, B: 1, C: 1 }) {
  const levels = { ...start };
  const counters = { A: 0, B: 0, C: 0 };
  const lastChangeWeek = { A: null, B: null, C: null };
  const history = [];
  const settledMap = nextDayMap(doc);

  // Merge sessions and setLevel events into one timeline.
  const timeline = [
    ...sessions(doc).map(s => ({ kind: 'session', at: s.at, date: s.date, s })),
    ...eventsOf(doc, 'setLevel').map(e => ({ kind: 'set', at: e.at, date: localDate(e.at), e })),
  ].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));

  for (const t of timeline) {
    if (t.kind === 'set') {
      const { slot, level } = t.e;
      if (!SLOTS.includes(slot)) continue;
      const to = clamp(level);
      if (to !== levels[slot]) history.push({ date: t.date, slot, from: levels[slot], to, reason: 'manual' });
      levels[slot] = to;
      counters[slot] = 0;
      continue;
    }

    const s = t.s;
    const wk = weekStart(s.date);
    const settled = settledMap.has(s.id) ? settledMap.get(s.id) : null;
    const flare = isFlare(s, settled);

    for (const slot of SLOTS) {
      const item = (s.items || []).find(i => i.slot === slot && !i.bonus && i.done !== false);
      if (!item) continue;

      if (flare) {
        counters[slot] = 0;
        if (levels[slot] > MIN_LEVEL && lastChangeWeek[slot] !== wk) {
          history.push({ date: s.date, slot, from: levels[slot], to: levels[slot] - 1, reason: 'flare', sessionId: s.id });
          levels[slot] -= 1;
          lastChangeWeek[slot] = wk;
        }
        continue;
      }

      const qualifies =
        s.kind === 'full' &&
        item.topClean === true &&
        typeof s.pain === 'number' && s.pain <= PAIN_LIMIT &&
        settled === true &&
        (item.level ?? 0) >= levels[slot];

      if (!qualifies) continue;
      counters[slot] += 1;

      if (counters[slot] >= SESSIONS_TO_LEVEL_UP && levels[slot] < MAX_LEVEL && lastChangeWeek[slot] !== wk) {
        history.push({ date: s.date, slot, from: levels[slot], to: levels[slot] + 1, reason: 'levelup', sessionId: s.id });
        levels[slot] += 1;
        counters[slot] = 0;
        lastChangeWeek[slot] = wk;
      }
    }
  }

  return { levels, counters, history };
}

function clamp(n) {
  return Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.round(n)));
}

/** Level changes caused by a given session (to show "level up!" / gentle drop message). */
export function changesFromSession(doc, sessionId, start) {
  return computeLevels(doc, start).history.filter(h => h.sessionId === sessionId);
}
