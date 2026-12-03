import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dealSession, rerollSlot, drawBonus, hasEquipment, estimateSeconds, LOWER_LEVEL_CHANCE } from '../site/js/core/draw.js';
import { emptyDoc, addEvent, makeEvent } from '../site/js/core/events.js';
import { lib, seeded } from './helpers.js';
import { addDays } from '../site/js/core/week.js';

const ALL_EQ = ['band', 'longband', 'roller', 'weight', 'kettlebell', 'bench', 'step', 'box', 'mirror', 'towel'];
const levels = { A: 2, B: 2, C: 2 };

function logDeal(doc, deal, i) {
  const date = addDays('2025-01-01', i);
  return addEvent(doc, makeEvent('session', { kind: 'full', date, items: deal.map(d => ({ ...d, done: true })), pain: 1 }, { at: `${date}T02:00:00Z` }));
}

test('full deal has one card per slot M, A, B, C', () => {
  const deal = dealSession(lib, emptyDoc(), levels, { equipment: ALL_EQ, rng: seeded(3) });
  assert.deepEqual(deal.map(d => d.slot), ['M', 'A', 'B', 'C']);
  for (const d of deal.filter(d => d.slot !== 'M')) assert.ok(d.level === 2 || d.level === 1);
});

test('bad-day deal is A + B only', () => {
  const deal = dealSession(lib, emptyDoc(), levels, { kind: 'badday', equipment: ALL_EQ, rng: seeded(3) });
  assert.deepEqual(deal.map(d => d.slot), ['A', 'B']);
});

test('never repeats the previous session\'s exercise in the same slot (500 sessions)', () => {
  let doc = emptyDoc();
  const rng = seeded(42);
  let prev = null;
  for (let i = 0; i < 500; i++) {
    const deal = dealSession(lib, doc, { A: 1 + (i % 4), B: 1 + (i % 4), C: 1 + (i % 4) }, { equipment: ALL_EQ, rng });
    if (prev) for (const d of deal) assert.notEqual(d.exerciseId, prev.find(p => p.slot === d.slot)?.exerciseId, `slot ${d.slot} session ${i}`);
    doc = logDeal(doc, deal, i);
    prev = deal;
  }
});

test('about 25% of levelled draws come from one level below', () => {
  const rng = seeded(7);
  let lower = 0, total = 0;
  for (let i = 0; i < 4000; i++) {
    const deal = dealSession(lib, emptyDoc(), { A: 3, B: 3, C: 3 }, { equipment: ALL_EQ, rng });
    for (const d of deal.filter(d => d.slot !== 'M')) { total++; if (d.lower) lower++; }
  }
  assert.ok(Math.abs(lower / total - LOWER_LEVEL_CHANCE) < 0.03, `ratio ${lower / total}`);
});

test('never draws above the current level', () => {
  const rng = seeded(9);
  for (let i = 0; i < 500; i++) {
    for (const d of dealSession(lib, emptyDoc(), { A: 1, B: 2, C: 3 }, { equipment: ALL_EQ, rng })) {
      if (d.slot !== 'M') assert.ok(d.level <= { A: 1, B: 2, C: 3 }[d.slot]);
    }
  }
});

test('equipment filter: nested array means any-of; missing kit excluded', () => {
  const hip = lib.find(e => e.id === 'm-hipflexor');
  assert.ok(hasEquipment(hip, ['towel']));
  assert.ok(!hasEquipment(hip, []));
  const rng = seeded(5);
  for (let i = 0; i < 300; i++) {
    for (const d of dealSession(lib, emptyDoc(), { A: 4, B: 4, C: 4 }, { equipment: [], rng })) {
      const ex = lib.find(e => e.id === d.exerciseId);
      assert.ok(hasEquipment(ex, []), `${ex.id} needs ${JSON.stringify(ex.equipment)}`);
    }
  }
});

test('90/90 drill is boosted when not seen in last 2 sessions', () => {
  const rng = seeded(11);
  let hits = 0;
  for (let i = 0; i < 3000; i++) if (dealSession(lib, emptyDoc(), levels, { equipment: ALL_EQ, rng })[0].exerciseId === 'm-9090') hits++;
  const pool = lib.filter(e => e.slot === 'M').length;
  assert.ok(hits / 3000 > 1.8 / pool, `9090 share ${hits / 3000}`); // weight 3 of (pool-1+3)
});

test('re-roll changes only that slot and avoids current + last', () => {
  const rng = seeded(13);
  const deal = dealSession(lib, emptyDoc(), levels, { equipment: ALL_EQ, rng });
  const re = rerollSlot(lib, emptyDoc(), levels, deal, 'B', { equipment: ALL_EQ, rng });
  assert.notEqual(re.find(d => d.slot === 'B').exerciseId, deal.find(d => d.slot === 'B').exerciseId);
  assert.ok(re.find(d => d.slot === 'B').rerolled);
  for (const s of ['M', 'A', 'C']) assert.equal(re.find(d => d.slot === s).exerciseId, deal.find(d => d.slot === s).exerciseId);
});

test('bonus is one level below current or an extra, and not already dealt', () => {
  const rng = seeded(17);
  for (let i = 0; i < 300; i++) {
    const lv = { A: 3, B: 2, C: 4 };
    const deal = dealSession(lib, emptyDoc(), lv, { equipment: ALL_EQ, rng });
    const b = drawBonus(lib, lv, deal, { equipment: ALL_EQ, rng });
    assert.ok(b.bonus);
    assert.ok(!deal.some(d => d.exerciseId === b.exerciseId));
    if (b.slot === 'extra') assert.equal(b.level, null);
    else assert.equal(b.level, lv[b.slot] - 1);
  }
});

test('session duration: typical deal fits ~12 min; report worst case', () => {
  const byId = Object.fromEntries(lib.map(e => [e.id, e]));
  const rng = seeded(21);
  const times = [];
  for (let i = 0; i < 2000; i++) {
    const deal = dealSession(lib, emptyDoc(), { A: 1 + (i % 4), B: 1 + (i % 4), C: 1 + (i % 4) }, { equipment: ALL_EQ, rng });
    times.push(deal.reduce((t, d) => t + estimateSeconds(byId[d.exerciseId]), 0));
  }
  times.sort((a, b) => a - b);
  const median = times[times.length >> 1];
  assert.ok(median <= 12 * 60, `median ${median}s`);
  console.log(`  session estimate: median ${(median / 60).toFixed(1)} min, p90 ${(times[Math.floor(times.length * 0.9)] / 60).toFixed(1)} min, max ${(times.at(-1) / 60).toFixed(1)} min`);
});
