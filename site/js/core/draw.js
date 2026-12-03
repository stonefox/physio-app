// Dealing a session (brief §3.1, §3.3).
//
//  - Slot M: one random mobility exercise (weighted: drawBoost when not seen recently).
//  - Slots A/B/C: one exercise from the current level; ~25% chance from one level below.
//  - Never the same exercise in a slot as the previous session that had that slot.
//  - Equipment filter: every listed item is required; a nested array means "any of".
//  - Fallback if a pool is empty: other lower levels, then (last resort) allow a repeat.
//  - Bad-day: A + B only. Bonus: any slot one level below current, or the extras pool.

import { sessions } from './events.js';

export const FULL_SLOTS = ['M', 'A', 'B', 'C'];
export const BADDAY_SLOTS = ['A', 'B'];
export const LOWER_LEVEL_CHANCE = 0.25;
// Equipment assumed available unless the user unticks it.
export const ALWAYS_HAVE = ['mat', 'wall'];

export function hasEquipment(ex, owned) {
  const have = new Set([...(owned || []), ...ALWAYS_HAVE]);
  return (ex.equipment || []).every(req => (Array.isArray(req) ? req.some(r => have.has(r)) : have.has(req)));
}

/** exerciseId done in `slot` in the most recent session containing that slot (bonus excluded). */
export function lastInSlot(doc, slot) {
  const ss = sessions(doc);
  for (let i = ss.length - 1; i >= 0; i--) {
    const it = (ss[i].items || []).find(x => x.slot === slot && !x.bonus);
    if (it) return it.exerciseId;
  }
  return null;
}

/** How many of the last n sessions (with slot M) included exercise id. */
function seenInLast(doc, id, n) {
  const withM = sessions(doc).filter(s => (s.items || []).some(x => x.slot === 'M'));
  return withM.slice(-n).some(s => s.items.some(x => x.exerciseId === id));
}

function weightedPick(list, weightOf, rng) {
  const total = list.reduce((t, x) => t + weightOf(x), 0);
  let r = rng() * total;
  for (const x of list) {
    r -= weightOf(x);
    if (r < 0) return x;
  }
  return list[list.length - 1];
}

function pick(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

function drawMobility(lib, doc, opts, exclude) {
  const { equipment, rng } = opts;
  const all = lib.filter(e => e.slot === 'M' && hasEquipment(e, equipment));
  let pool = all.filter(e => !exclude.has(e.id));
  if (!pool.length) pool = all;
  if (!pool.length) return null;
  const weight = e => (e.drawBoost && !seenInLast(doc, e.id, e.drawBoost.ifNotSeenInSessions) ? e.drawBoost.weight : 1);
  const ex = weightedPick(pool, weight, rng);
  return { slot: 'M', exerciseId: ex.id, level: null, lower: false };
}

function drawLevelled(lib, slot, level, opts, exclude) {
  const { equipment, rng } = opts;
  const at = l => lib.filter(e => e.slot === slot && e.level === l && hasEquipment(e, equipment));
  const fresh = l => at(l).filter(e => !exclude.has(e.id));

  const wantLower = level > 1 && rng() < LOWER_LEVEL_CHANCE;
  const order = [];
  if (wantLower) order.push(level - 1, level);
  else order.push(level);
  for (let l = level - 1; l >= 1; l--) if (!order.includes(l)) order.push(l);

  for (const l of order) {
    const pool = fresh(l);
    if (pool.length) return { slot, exerciseId: pick(pool, rng).id, level: l, lower: l < level };
  }
  // Last resort: allow a repeat rather than nothing.
  for (const l of order) {
    const pool = at(l);
    if (pool.length) return { slot, exerciseId: pick(pool, rng).id, level: l, lower: l < level, repeat: true };
  }
  return null;
}

/**
 * Deal a session.
 * @param {object} lib        exercises array
 * @param {object} doc        data document (for history)
 * @param {object} levels     {A,B,C}
 * @param {object} opts       { kind:'full'|'badday', equipment:[], rng:()=>number }
 */
export function dealSession(lib, doc, levels, { kind = 'full', equipment = [], rng = Math.random } = {}) {
  const slots = kind === 'badday' ? BADDAY_SLOTS : FULL_SLOTS;
  const opts = { equipment, rng };
  return slots
    .map(slot => {
      const exclude = new Set([lastInSlot(doc, slot)].filter(Boolean));
      return slot === 'M' ? drawMobility(lib, doc, opts, exclude) : drawLevelled(lib, slot, levels[slot], opts, exclude);
    })
    .filter(Boolean);
}

/** Re-roll one slot: never returns the current card or last session's exercise. */
export function rerollSlot(lib, doc, levels, deal, slot, { equipment = [], rng = Math.random } = {}) {
  const current = deal.find(d => d.slot === slot);
  const exclude = new Set([lastInSlot(doc, slot), current?.exerciseId].filter(Boolean));
  const opts = { equipment, rng };
  const next = slot === 'M' ? drawMobility(lib, doc, opts, exclude) : drawLevelled(lib, slot, levels[slot], opts, exclude);
  if (!next || next.exerciseId === current?.exerciseId) return deal; // nothing else available
  return deal.map(d => (d.slot === slot ? { ...next, rerolled: true } : d));
}

/** Bonus card: one level below current in a random slot, or from the extras pool. */
export function drawBonus(lib, levels, deal, { equipment = [], rng = Math.random } = {}) {
  const used = new Set(deal.map(d => d.exerciseId));
  const candidates = [];
  for (const slot of ['A', 'B', 'C']) {
    const l = Math.max(1, levels[slot] - 1);
    for (const e of lib) if (e.slot === slot && e.level === l && !used.has(e.id) && hasEquipment(e, equipment)) candidates.push({ e, slot, l });
  }
  for (const e of lib) if (e.slot === 'extra' && !used.has(e.id) && hasEquipment(e, equipment)) candidates.push({ e, slot: 'extra', l: null });
  if (!candidates.length) return null;
  const c = pick(candidates, rng);
  return { slot: c.slot, exerciseId: c.e.id, level: c.l, lower: c.l != null, bonus: true };
}

/** Rough duration estimate in seconds for an exercise at its default dose. */
export function estimateSeconds(ex) {
  const d = ex.dose || {};
  const rounds = d.rounds || 2;
  const sides = ex.unilateral ? 2 : 1;
  const positions = d.positions ? d.positions.length : 1;
  let work;
  if (d.holdSec && !d.reps) work = d.holdSec[1] * positions;
  else {
    const reps = (d.reps || [10, 10])[1];
    const perRep = 3 + (d.holdSec ? d.holdSec[1] : 0); // slow reps ≈ 3 s
    work = reps * perRep;
  }
  const setup = 10;
  const restBetweenSets = 10;
  return setup + rounds * sides * work + Math.max(0, rounds * sides - 1) * restBetweenSets;
}
