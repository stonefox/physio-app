// The data document and event helpers.
//
// doc = {
//   schema: 1,
//   events:   { [uuid]: Event },               // append-only, merged by union
//   settings: { [key]: { value, updatedAt } }   // last-write-wins per key
// }
//
// Event types:
//   session     { kind: 'full'|'badday', date, items:[Item], rerollUsed, pain, note }
//               Item = { slot:'M'|'A'|'B'|'C', exerciseId, level, lower, bonus, done,
//                        left, right, topClean }   (left/right = reps or seconds)
//   nextDay     { sessionId, settled: boolean }
//   checkpoint  { date, sidePlankL, sidePlankR, slsL, slsR, hopPain }
//   hopCleared  { }
//   stakeSet    { amount, link }
//   stakePaid   { weekStart, amount }
//   setLevel    { slot, level }                 manual override (e.g. physio says start at L2)
//   bookNudgeDismissed { }
// Every event also has { id, type, at (ISO instant), device }.

import { localDate } from './week.js';

export const SCHEMA = 1;

export function emptyDoc() {
  return { schema: SCHEMA, events: {}, settings: {} };
}

export function uuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function makeEvent(type, payload = {}, { at = new Date().toISOString(), device = 'unknown', id = uuid() } = {}) {
  return { id, type, at, device, ...payload };
}

export function addEvent(doc, ev) {
  return { ...doc, events: { ...doc.events, [ev.id]: ev } };
}

export function setSetting(doc, key, value, updatedAt = new Date().toISOString()) {
  return { ...doc, settings: { ...doc.settings, [key]: { value, updatedAt } } };
}

export function getSetting(doc, key, fallback = undefined) {
  const s = doc.settings?.[key];
  return s === undefined ? fallback : s.value;
}

/** Events of a type, sorted by time (then id for determinism). */
export function eventsOf(doc, type) {
  return Object.values(doc.events || {})
    .filter(e => e.type === type)
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.id < b.id ? -1 : 1));
}

/** Sessions sorted oldest → newest. Each has a `date` (Sydney); fall back to `at`. */
export function sessions(doc) {
  return eventsOf(doc, 'session').map(s => (s.date ? s : { ...s, date: localDate(s.at) }));
}
