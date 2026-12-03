// Local persistence. The data doc and the secrets live under separate keys so that
// export/sync can never pick up the token by accident.

import { emptyDoc } from './core/events.js';

const DOC_KEY = 'ch.doc.v1';
const TOKEN_KEY = 'ch.secret.token';
const META_KEY = 'ch.meta.v1'; // device-local: gistId, lastSync, deviceId, ui prefs

function safeGet(k) {
  try { return localStorage.getItem(k); } catch { return null; }
}
function safeSet(k, v) {
  try { localStorage.setItem(k, v); return true; } catch { return false; }
}
function safeDel(k) {
  try { localStorage.removeItem(k); } catch { /* ignore */ }
}

export function loadDoc() {
  const raw = safeGet(DOC_KEY);
  if (!raw) return emptyDoc();
  try { return JSON.parse(raw); } catch { return emptyDoc(); }
}
export function saveDoc(doc) {
  safeSet(DOC_KEY, JSON.stringify(doc));
}

export function getToken() { return safeGet(TOKEN_KEY) || ''; }
export function setToken(t) { safeSet(TOKEN_KEY, t.trim()); }
export function forgetToken() { safeDel(TOKEN_KEY); }

export function loadMeta() {
  try { return JSON.parse(safeGet(META_KEY)) || {}; } catch { return {}; }
}
export function saveMeta(patch) {
  const m = { ...loadMeta(), ...patch };
  safeSet(META_KEY, JSON.stringify(m));
  return m;
}

export function deviceId() {
  let { deviceId: id } = loadMeta();
  if (!id) {
    id = Math.random().toString(36).slice(2, 10);
    saveMeta({ deviceId: id });
  }
  return id;
}

export function resetAll() {
  [DOC_KEY, TOKEN_KEY, META_KEY].forEach(safeDel);
}
