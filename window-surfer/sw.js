// Once the game has loaded it stays on the phone. With signal, the page looks for a newer version first, but never waits long for it.
const C='window-surfer',G='game.js?v=e0503f57';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{await c.addAll([G,'a/fog.woff2','icon.png']);await c.add(new Request('./',{cache:'reload'}))}))});
self.addEventListener('activate',e=>e.waitUntil(caches.open(C).then(async c=>{for(const r of await c.keys())if(/game\.js/.test(r.url)&&!r.url.endsWith(G))await c.delete(r);await clients.claim()})));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;const page=r.mode==='navigate';
e.respondWith(caches.open(C).then(async c=>{const h=await c.match(page?'./':r);if(h&&!page)return h;
const net=fetch(page?new Request(r.url,{cache:'no-cache'}):r).then(x=>{if(x.status===200&&(page||/game\.js/.test(u.href)))c.put(page?'./':r,x.clone());return x});if(!h)return net;e.waitUntil(net.catch(()=>{}));
return Promise.race([net.then(x=>x.ok?x:h).catch(()=>h),new Promise(q=>setTimeout(()=>q(h),3000))])}))});
