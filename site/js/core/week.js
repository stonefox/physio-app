// Date helpers. All "dates" are local calendar dates in Australia/Sydney as 'YYYY-MM-DD'.
// Weeks run Monday–Sunday.

export const TZ = 'Australia/Sydney';

const fmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
});

/** Sydney calendar date for an instant (Date, ISO string or ms). */
export function localDate(instant = new Date()) {
  const d = instant instanceof Date ? instant : new Date(instant);
  return fmt.format(d); // en-CA gives YYYY-MM-DD
}

function toUTC(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(dateStr, n) {
  return fromUTC(toUTC(dateStr) + n * 86400000);
}

export function daysBetween(a, b) {
  return Math.round((toUTC(b) - toUTC(a)) / 86400000);
}

/** 0 = Monday … 6 = Sunday */
export function weekday(dateStr) {
  return (new Date(toUTC(dateStr)).getUTCDay() + 6) % 7;
}

export function weekStart(dateStr) {
  return addDays(dateStr, -weekday(dateStr));
}

export function weekEnd(dateStr) {
  return addDays(weekStart(dateStr), 6);
}

/** Days remaining in the week including today (Mon → 7, Sun → 1). */
export function daysLeftInWeek(dateStr) {
  return 7 - weekday(dateStr);
}

/** List of week-start dates from `fromDate`'s week up to and including `toDate`'s week. */
export function weeksBetween(fromDate, toDate) {
  const out = [];
  for (let w = weekStart(fromDate); w <= weekStart(toDate); w = addDays(w, 7)) out.push(w);
  return out;
}
