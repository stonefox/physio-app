// Weekly points, tiers, bonus badges, stakes and nudges (brief §3.5, §4).

import { sessions, eventsOf, getSetting } from './events.js';
import { weekStart, weeksBetween, addDays, daysLeftInWeek } from './week.js';

export const TARGET = 3;
export const PASS = 2;
export const BANK = 300;
export const PER_MISS = 100;
export const TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];
export const START_TIER = 2; // Gold

/** Count sessions (full + bad-day) in the week starting `wk`. */
export function sessionsInWeek(doc, wk) {
  const end = addDays(wk, 6);
  return sessions(doc).filter(s => s.date >= wk && s.date <= end).length;
}

export function pointsKept(count) {
  return BANK - PER_MISS * Math.max(0, TARGET - count);
}

export function weekStatus(count) {
  if (count >= TARGET + 1) return 'bonus';
  if (count >= TARGET) return 'target';
  if (count >= PASS) return 'pass';
  return 'miss';
}

/** First week the app was in use: the `startedOn` setting, else the first session. */
export function firstWeek(doc, today) {
  const started = getSetting(doc, 'startedOn');
  const first = sessions(doc).map(s => s.date).sort()[0];
  const d = [started, first, today].filter(Boolean).sort()[0];
  return weekStart(d);
}

/**
 * Replays completed weeks (those ending before `today`'s week).
 * @returns {{ weeks: Array<{weekStart, count, points, status, tierBefore, tierAfter}>,
 *             tier: number, bonusBadges: number, current: {weekStart, count, points, status} }}
 */
export function weeklyHistory(doc, today) {
  const thisWeek = weekStart(today);
  const weeks = [];
  let tier = START_TIER;
  let bonusBadges = 0;
  for (const wk of weeksBetween(firstWeek(doc, today), today)) {
    if (wk === thisWeek) break;
    const count = sessionsInWeek(doc, wk);
    const status = weekStatus(count);
    const before = tier;
    if (count >= TARGET) tier = Math.min(TIERS.length - 1, tier + 1);
    else if (count < PASS) tier = Math.max(0, tier - 1);
    if (status === 'bonus') bonusBadges += 1;
    weeks.push({ weekStart: wk, count, points: pointsKept(count), status, tierBefore: before, tierAfter: tier });
  }
  const count = sessionsInWeek(doc, thisWeek);
  return {
    weeks,
    tier,
    bonusBadges,
    current: { weekStart: thisWeek, count, points: pointsKept(count), status: weekStatus(count) },
  };
}

/** Stake in force at a given instant (from stakeSet events). */
export function stakeAt(doc, isoInstant) {
  let s = null;
  for (const e of eventsOf(doc, 'stakeSet')) if (e.at <= isoInstant) s = e;
  return s && s.amount > 0 ? { amount: s.amount, link: s.link || '' } : null;
}

/**
 * Unpaid debts: completed weeks with < 2 sessions where a stake was already in force
 * when the week began (Monday 00:00 Sydney ≈ Sunday 13:00Z in AEDT; an hour stricter in AEST).
 * Setting a stake mid-week never makes that same week owed.
 */
export function debts(doc, today) {
  const { weeks } = weeklyHistory(doc, today);
  const paid = new Set(eventsOf(doc, 'stakePaid').map(e => e.weekStart));
  const out = [];
  for (const w of weeks) {
    if (w.count >= PASS || paid.has(w.weekStart)) continue;
    const stake = stakeAt(doc, `${addDays(w.weekStart, -1)}T13:00:00.000Z`);
    if (stake) out.push({ weekStart: w.weekStart, amount: stake.amount, link: stake.link });
  }
  return out;
}

/** Mid-week nudge text, or null. */
export function nudge(doc, today) {
  const wk = weekStart(today);
  const count = sessionsInWeek(doc, wk);
  const left = daysLeftInWeek(today);
  if (count >= TARGET) {
    return count === TARGET ? 'Target hit — all 300 points kept. One more makes it a bonus week.' : null;
  }
  const need = TARGET - count;
  const dayWord = left === 1 ? 'Last day' : `${left} days left`;
  if (need > left) {
    const pass = Math.max(0, PASS - count);
    if (pass > 0 && pass <= left) return `${dayWord} — ${pass} session${pass > 1 ? 's' : ''} to pass the week.`;
    return null;
  }
  return `${dayWord}, ${need} session${need > 1 ? 's' : ''} to keep your ${need * PER_MISS} points.`;
}

/** Short text for the referee (Web Share). */
export function refereeReport(doc, today) {
  const h = weeklyHistory(doc, today);
  const last = h.weeks[h.weeks.length - 1];
  const owed = debts(doc, today);
  const lines = [
    `Core & Hips — week of ${h.current.weekStart}`,
    `This week: ${h.current.count}/${TARGET} sessions (${h.current.points} points kept so far)`,
  ];
  if (last) lines.push(`Last week: ${last.count}/${TARGET} — ${last.status}`);
  lines.push(`Tier: ${TIERS[h.tier]}`);
  if (h.bonusBadges) lines.push(`Bonus weeks earned: ${h.bonusBadges}`);
  lines.push(owed.length ? `Stake owed: $${owed.reduce((t, d) => t + d.amount, 0)} (unpaid)` : 'Stake: nothing owed');
  return lines.join('\n');
}
