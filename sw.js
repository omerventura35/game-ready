/* Game Ready service worker: app shell offline, live data always from the network */
const V='gr-70';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin===location.origin){ // app shell: network first, fall back to cache
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return}
  if(/imagecache\.365scores\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host)){ // logos, photos, fonts: cache first
    e.respondWith(caches.open(V+'-img').then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}))));}
});
self.addEventListener('notificationclick',e=>{e.notification.close();const h=e.notification.data&&e.notification.data.hash||'#matches';
  e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>{for(const c of cs){c.navigate?c.focus().then(()=>c.postMessage({go:h})):c.focus();return}return self.clients.openWindow('./'+h)}))});
