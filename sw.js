const CACHE = 'hicalendar-v041';
const ASSETS = ['./','./index.html','./manifest.json','./icon.png','./icon512.png','./cloud.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hicalendar-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).then(res=>{if(!res.ok)throw Error('offline');return res;}).catch(()=>caches.match('./index.html')));return;
 }
 if(!ASSETS.some(a=>new URL(a,self.registration.scope).href===req.url))return;
 event.respondWith(fetch(req).then(res=>{if(!res.ok)throw Error('offline');return res;}).catch(()=>caches.match(req)));
});
