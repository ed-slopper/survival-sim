const C = 'apoc-0ce77fab';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.indexOf('apoc-') === 0 && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request; if (r.method !== 'GET' || r.url.indexOf(self.registration.scope) !== 0) return;
  const keep = q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put(r, k)); } return q; };
  e.respondWith(r.url.indexOf('/assets/') > 0 ? caches.match(r).then(h => h || fetch(r).then(keep)) : fetch(r).then(keep).catch(() => caches.match(r))); });
