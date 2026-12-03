// Merging two copies of the data document (local ⇄ gist).
//  - events: union by id. If both sides have the same id with different content
//    (shouldn't happen — events are immutable), keep the one with the later `at`,
//    tie-broken deterministically by JSON so both devices pick the same winner.
//  - settings: last-write-wins per key by `updatedAt`, same deterministic tie-break.
// Secrets (the token) never live in the doc; `sanitize` strips anything that looks like one.

import { SCHEMA } from './events.js';

const later = (a, b) => {
  const ka = a.at ?? a.updatedAt ?? '';
  const kb = b.at ?? b.updatedAt ?? '';
  if (ka !== kb) return ka > kb ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
};

export function merge(a, b) {
  a = a || {};
  b = b || {};
  const events = { ...(a.events || {}) };
  for (const [id, ev] of Object.entries(b.events || {})) {
    events[id] = events[id] ? later(events[id], ev) : ev;
  }
  const settings = { ...(a.settings || {}) };
  for (const [k, v] of Object.entries(b.settings || {})) {
    settings[k] = settings[k] ? later(settings[k], v) : v;
  }
  return sanitize({ schema: Math.max(a.schema || SCHEMA, b.schema || SCHEMA), events, settings });
}

const SECRET_KEYS = /token|secret|password|pat$/i;

/** Remove any secret-looking settings keys (defence in depth for export and sync). */
export function sanitize(doc) {
  const settings = {};
  for (const [k, v] of Object.entries(doc.settings || {})) if (!SECRET_KEYS.test(k)) settings[k] = v;
  return { ...doc, settings };
}

/** True if two docs hold the same data (used to skip no-op uploads). */
export function sameDoc(a, b) {
  return stable(a) === stable(b);
}

function stable(x) {
  if (Array.isArray(x)) return `[${x.map(stable).join(',')}]`;
  if (x && typeof x === 'object') return `{${Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + stable(x[k])).join(',')}}`;
  return JSON.stringify(x);
}
