/* Far List service worker — shell precache + sensible runtime caching.
   Live weather is always network-first so numbers stay honest. */
const VERSION = 'far-list-beta-202608212334';
const SHELL = ['./', './index.html', './manifest.webmanifest',
               './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  // live data: network first, no stale numbers
  if (/open-meteo/.test(url.host)) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  // static heavyweights: cache first (terrain, photos, fonts, libs, tiles)
  if (url.pathname.includes('/dem/') || url.pathname.endsWith('/routes.json') || url.pathname.includes('gazetteer') || url.pathname.includes('/far-list/dem/') ||
      /googleusercontent|wikimedia|gstatic|cdnjs|openfreemap|arcgisonline/.test(url.host)) {
    e.respondWith(caches.match(e.request).then(hit => hit ||
      fetch(e.request).then(r => {
        if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); }
        return r;
      })));
    return;
  }
  // navigations: network first, cached shell when offline
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match('./index.html')));
    return;
  }
  // shell: cache first with network fallback
  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
  }
});
