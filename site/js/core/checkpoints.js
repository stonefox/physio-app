// Fortnightly checkpoints, hop-test safety flag, next-day checks, physio nudges.

import { eventsOf, sessions, getSetting } from './events.js';
import { localDate, daysBetween, addDays } from './week.js';
import { nextDayMap } from './progression.js';

export const CHECKPOINT_EVERY_DAYS = 14;
export const BOOK_NUDGE_EVERY_DAYS = 28;
export const HOP_MESSAGE =
  'Stop running, jumping and single-leg loading, and see a GP or sports doctor before continuing. ' +
  'Groin pain with hopping can indicate a bone stress injury that needs imaging.';

export function checkpoints(doc) {
  return eventsOf(doc, 'checkpoint').map(c => (c.date ? c : { ...c, date: localDate(c.at) }));
}

/** Due if never done (and at least one session logged) or last one ≥ 14 days ago. */
export function checkpointDue(doc, today) {
  const cps = checkpoints(doc);
  if (!cps.length) return sessions(doc).length > 0;
  return daysBetween(cps[cps.length - 1].date, today) >= CHECKPOINT_EVERY_DAYS;
}

/** Hop flag is active if the latest hop answer was "yes" and it hasn't been cleared since. */
export function hopFlagActive(doc) {
  const cps = checkpoints(doc).filter(c => typeof c.hopPain === 'boolean');
  const last = cps[cps.length - 1];
  if (!last || !last.hopPain) return false;
  return !eventsOf(doc, 'hopCleared').some(e => e.at > last.at);
}

/** Sessions from before today (within the last 3 days) still waiting for "did pain settle?". */
export function pendingNextDay(doc, today) {
  const answered = nextDayMap(doc);
  return sessions(doc).filter(
    s => s.date < today && daysBetween(s.date, today) <= 3 && !answered.has(s.id),
  );
}

/** Physio appointment countdown / booking nudge. */
export function physioStatus(doc, today) {
  const appt = getSetting(doc, 'physioDate');
  if (appt && appt >= today) return { kind: 'countdown', days: daysBetween(today, appt), date: appt };
  const dismissed = eventsOf(doc, 'bookNudgeDismissed').map(e => localDate(e.at)).pop();
  const since = [dismissed, appt, getSetting(doc, 'startedOn')].filter(Boolean).sort().pop() || today;
  if (daysBetween(since, today) >= BOOK_NUDGE_EVERY_DAYS) return { kind: 'nudge' };
  return { kind: 'none', nextNudge: addDays(since, BOOK_NUDGE_EVERY_DAYS) };
}
