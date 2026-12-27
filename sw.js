// Fidget Suite: opens without the internet.
// The newest version is used whenever there is a connection; the saved copy is only a stand-in.
const KEEP = 'fidget-suite-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(c => c.add(new Request('./', { cache: 'reload' })))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const c = await caches.open(KEEP), saved = await c.match('./');
    const live = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(c.put('./', r.clone())); return r; });
    if (!saved) return live;
    // on a very slow connection, open the saved copy after 4 seconds instead of making anyone wait
    live.catch(() => {}); e.waitUntil(live.catch(() => {}));
    return Promise.race([live.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 4000))]);
  })());
});
