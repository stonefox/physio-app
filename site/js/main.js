// Boot + hash router.

import { app, onChange, ensureStarted, scheduleSync, today } from './state.js';
import { getToken } from './store.js';
import { relTime } from './ui/dom.js';
import { ICONS } from './ui/icons.js';
import { renderToday } from './ui/today.js';
import { renderSession } from './ui/session.js';
import { renderProgress } from './ui/progress.js';
import { renderLibrary } from './ui/library.js';
import { renderSettings } from './ui/settings.js';
import { renderCheckpoint } from './ui/checkpoint.js';
import { renderSummary } from './ui/summary.js';

const view = document.getElementById('view');
const nav = document.getElementById('nav');
const topbar = document.getElementById('sync');
let cleanup = null;
let current = '';

const ROUTES = {
  '': { render: renderToday, tab: 'today', live: true },
  session: { render: (r, arg) => renderSession(r, arg === 'badday' ? 'badday' : 'full'), tab: 'today', full: true },
  progress: { render: renderProgress, tab: 'progress', live: true },
  library: { render: (r, arg) => renderLibrary(r, arg), tab: 'library' },
  settings: { render: renderSettings, tab: 'settings', live: true },
  checkpoint: { render: renderCheckpoint, tab: 'progress', full: true },
  summary: { render: renderSummary, tab: 'progress' },
};

function parse() {
  const [, name = '', arg] = location.hash.replace(/^#\/?/, '#/').split('/');
  return { name, arg, route: ROUTES[name] || ROUTES[''] };
}

function route() {
  cleanup?.();
  cleanup = null;
  const { name, arg, route: r } = parse();
  current = name;
  document.body.classList.toggle('focus', !!r.full);
  nav.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.tab === r.tab));
  cleanup = r.render(view, arg) || null;
  if (!r.full) window.scrollTo(0, 0);
}

function renderSyncPill() {
  const s = app.sync;
  const on = !!getToken();
  const icon = !on || s.status === 'offline' || ['auth', 'missing', 'error', 'http', 'bad-data'].includes(s.status) ? ICONS.cloudOff : ICONS.cloud;
  const dot = !on ? '' : s.status === 'ok' ? 'good' : ['auth', 'missing', 'error', 'http', 'bad-data'].includes(s.status) ? 'bad' : s.status === 'offline' || s.status === 'rate' ? 'warn' : '';
  const text = !on ? 'Local only' : s.status === 'syncing' ? 'Syncing' : s.status === 'ok' ? relTime(s.lastSync) : s.status === 'offline' ? 'Offline' : s.status === 'idle' ? relTime(s.lastSync) : 'Sync issue';
  topbar.innerHTML = `<a class="sync-pill ${s.status}" href="#/settings" title="${s.message || ''}">${icon}<span class="dot ${dot}"></span>${text}</a>`;
}

onChange(() => {
  renderSyncPill();
  if (ROUTES[current]?.live || (current === '' && ROUTES[''].live)) route();
});

async function boot() {
  const res = await fetch('data/exercises.json');
  const data = await res.json();
  app.lib = data.exercises;
  app.globalCues = data.globalCues;
  app.equipmentNames = data.equipment;
  app.bodyAreas = data.bodyAreas || {};
  ensureStarted();
  nav.innerHTML = [
    ['today', '#/', 'Today'], ['progress', '#/progress', 'Progress'], ['library', '#/library', 'Library'], ['settings', '#/settings', 'Settings'],
  ].map(([k, h, l]) => `<a href="${h}" data-tab="${k}">${ICONS[k]}<span>${l}</span></a>`).join('');
  renderSyncPill();
  window.addEventListener('hashchange', route);
  route();
  scheduleSync(400);
  // A new day while the app sits open (e.g. overnight) → refresh Today.
  let day = today();
  setInterval(() => { if (today() !== day) { day = today(); if (current === '') route(); } }, 60000);
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

boot().catch(err => {
  view.innerHTML = `<div class="card"><h2>Couldn't start</h2><p>${String(err.message || err)}</p></div>`;
});
