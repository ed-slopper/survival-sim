// Once the game has loaded it stays on the phone. The page itself is refreshed quietly for next time.
const C='window-surfer',G='game.js?v=6f497606';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./',G,'a/fog.woff2','icon.png'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;const page=r.mode==='navigate',k=page?'./':r;
e.respondWith(caches.open(C).then(async c=>{const h=await c.match(k);const net=()=>fetch(r).then(x=>{if(x.status===200&&(page||/game\.js/.test(u.href)))c.put(k,x.clone());return x});
if(h){if(page)e.waitUntil(net().catch(()=>{}));return h}return net()}))});
