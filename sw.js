// Réseau d'abord ; copie de l'appli si hors connexion. Les données ne passent pas par ici.
const C='courses-et-repas';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','icon-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;// Le moteur vocal (gros fichiers qui ne changent pas) : gardé sur l'appareil après le premier chargement
if(u.pathname.includes('/voix/')&&!u.pathname.includes('/voix/chef/')){e.respondWith(caches.open('courses-voix-1').then(async c=>{const d=await c.match(e.request);if(d)return d;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone()).catch(()=>{});return r}));return}
const k=e.request.mode==='navigate'?'./':e.request;
e.respondWith(fetch(e.request.mode==='navigate'?new Request(e.request.url,{cache:'no-cache'}):e.request).then(r=>{if(r.ok){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(k,x)))}return r}).catch(()=>caches.open(C).then(c=>c.match(k)).then(r=>r||Response.error())))});
