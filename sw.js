// Offline cache: assets are cache-first, the page itself is network-first. VERSION is replaced at build time.
const V = '4v-20261228223939';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('4v-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range') || u.pathname.endsWith('.mp4')) return; // the film is streamed, never cached
  const page = e.request.mode === 'navigate';
  e.respondWith((async () => {
    const c = await caches.open(V), key = page ? new URL('./', self.registration.scope).href : u.href.split('?')[0];
    if (!page) { const hit = await c.match(key); if (hit) return hit; }
    try { const r = await fetch(e.request); if (r.ok && r.status === 200) c.put(key, r.clone()); return r; } catch (err) { const hit = await c.match(key) || (page && await c.match(new URL('./index.html', self.registration.scope).href)); if (hit) return hit; throw err; }
  })());
});
