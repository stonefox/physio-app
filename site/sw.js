// Offline-first service worker. Bump VERSION when shipping changes.
const VERSION = 'ch-v2';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'data/exercises.json',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  'js/main.js', 'js/state.js', 'js/store.js',
  'js/core/events.js', 'js/core/week.js', 'js/core/draw.js', 'js/core/progression.js', 'js/core/scoring.js',
  'js/core/merge.js', 'js/core/ics.js', 'js/core/checkpoints.js', 'js/core/summary.js',
  'js/sync/gist.js', 'js/diagram/mannequin.js', 'js/diagram/poses.js',
  'js/ui/icons.js', 'js/ui/dom.js', 'js/ui/card.js', 'js/ui/charts.js', 'js/ui/today.js', 'js/ui/session.js',
  'js/ui/progress.js', 'js/ui/library.js', 'js/ui/settings.js', 'js/ui/checkpoint.js', 'js/ui/summary.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Never cache the GitHub API or video embeds.
  if (url.hostname === 'api.github.com' || url.hostname.endsWith('youtube-nocookie.com') || url.hostname.endsWith('youtube.com')) return;

  // Fonts + video thumbnails: stale-while-revalidate.
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || url.hostname === 'i.ytimg.com') {
    e.respondWith(caches.open(VERSION + '-ext').then(async c => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  if (url.origin !== location.origin) return;
  // App shell: cache first, then network (and refresh the cache in the background).
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { net.catch(() => {}); return hit; }
    try { return await net; } catch { return (await c.match('index.html')) || Response.error(); }
  }));
});
