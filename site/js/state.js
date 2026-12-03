// App state: the data doc, the exercise library, derived views, and sync orchestration.

import { loadDoc, saveDoc, getToken, loadMeta, saveMeta, deviceId } from './store.js';
import { makeEvent, addEvent, setSetting, getSetting } from './core/events.js';
import { computeLevels } from './core/progression.js';
import { weeklyHistory } from './core/scoring.js';
import { localDate } from './core/week.js';
import { syncWithGist } from './sync/gist.js';

export const DEFAULT_EQUIPMENT = ['band', 'longband', 'roller', 'weight', 'kettlebell', 'bench', 'step', 'box', 'mirror', 'towel'];

const listeners = new Set();
export const app = {
  doc: loadDoc(),
  lib: [],
  globalCues: [],
  equipmentNames: {},
  bodyAreas: {},
  sync: { status: 'idle', message: '', lastSync: loadMeta().lastSync || null },
};

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function emit() { listeners.forEach(fn => fn()); }

export function today() { return localDate(new Date()); }

export function byId(id) { return app.lib.find(e => e.id === id); }

export function setting(key, fallback) { return getSetting(app.doc, key, fallback); }

export function startLevels() {
  return setting('startLevels', { A: 1, B: 1, C: 1 });
}

export function levels() { return computeLevels(app.doc, startLevels()); }
export function weeks() { return weeklyHistory(app.doc, today()); }
export function equipment() { return setting('equipment', DEFAULT_EQUIPMENT); }

function commit(doc) {
  app.doc = doc;
  saveDoc(doc);
  emit();
  scheduleSync();
}

export function record(type, payload) {
  const ev = makeEvent(type, payload, { device: deviceId() });
  commit(addEvent(app.doc, ev));
  return ev;
}

export function putSetting(key, value) {
  commit(setSetting(app.doc, key, value));
}

export function replaceDoc(doc) { commit(doc); }

export function ensureStarted() {
  if (!getSetting(app.doc, 'startedOn')) {
    app.doc = setSetting(app.doc, 'startedOn', today());
    saveDoc(app.doc);
  }
}

// ── Sync ──────────────────────────────────────────────────────
let timer = null;
export function scheduleSync(delay = 1500) {
  if (!getToken()) return;
  clearTimeout(timer);
  timer = setTimeout(() => syncNow(), delay);
}

export async function syncNow() {
  const token = getToken();
  if (!token) {
    app.sync = { ...app.sync, status: 'off', message: 'Sync is off — add a token in Settings.' };
    emit();
    return;
  }
  if (!navigator.onLine) {
    app.sync = { ...app.sync, status: 'offline', message: "Offline — will sync when you're back online." };
    emit();
    return;
  }
  app.sync = { ...app.sync, status: 'syncing', message: 'Syncing…' };
  emit();
  try {
    const meta = loadMeta();
    const r = await syncWithGist({ token, gistId: meta.gistId || null, local: app.doc });
    app.doc = r.doc;
    saveDoc(r.doc);
    const lastSync = new Date().toISOString();
    saveMeta({ gistId: r.gistId, lastSync });
    app.sync = { status: 'ok', message: r.created ? 'Created your secret gist and synced.' : 'Synced.', lastSync };
  } catch (e) {
    app.sync = { ...app.sync, status: e.kind || 'error', message: e.message || 'Sync failed.' };
  }
  emit();
}

window.addEventListener('online', () => scheduleSync(200));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleSync(300); });
