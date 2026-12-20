// Cosmos Academy offline cache. Bump VERSION when files change.
const VERSION='cosmos-v3';
const SHELL=['./','index.html','app.js','data.js','qbank.js','astro.js','lib/astronomy.min.js','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // network first so updates arrive, cache as fallback for offline use
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();if(r.ok||r.type==='opaque')caches.open(VERSION).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
