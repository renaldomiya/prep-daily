/* Offline support. Bump CACHE when you change app files (not needed for cards.json). */
const CACHE = 'prepdaily-v4';
// No './' here: some static hosts don't serve a folder URL, and one missing file would stop the install.
const SHELL = ['index.html', 'styles.css', 'app.js', 'puzzles.js', 'learn.js', 'manifest.webmanifest', 'cards.json',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isData = /\.json$/.test(new URL(req.url).pathname);
  if (isData) {
    // Cards: network first so new cards arrive, cache as offline fallback.
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || new Response('[]', { status: 404 }))));
    return;
  }
  // App shell: cache first, refresh in the background.
  const isPage = req.mode === 'navigate';
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(h => h || (isPage ? caches.match('index.html') : undefined)).then(hit => {
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
