const CACHE = 'hicalendar-v0631';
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

// FCM notification payloads are displayed automatically in the background.
// Register click handling before importing Firebase.
self.addEventListener('notificationclick',event=>{if(!['hc-test','hc-foreground','hc-data'].includes(event.notification.tag))return;event.notification.close();event.waitUntil((async()=>{const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});const client=list.find(c=>c.url.startsWith(self.registration.scope));if(client)return client.focus();return self.clients.openWindow(self.registration.scope)})())});
try {
 importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
 firebase.initializeApp({apiKey:'AIzaSyChzTV-99teRP7JItbj3yQfQfGH8x-w4uM',authDomain:'hicalendar-bafe7.firebaseapp.com',projectId:'hicalendar-bafe7',storageBucket:'hicalendar-bafe7.firebasestorage.app',messagingSenderId:'252709155743',appId:'1:252709155743:web:705ade30c277b6eeb803aa'});
 firebase.messaging().onBackgroundMessage(payload=>{if(payload.notification)return;const n=payload.data||{};return self.registration.showNotification(n.title||'HiCalendar',{body:n.body||'새 알림이 도착했어요.',icon:new URL('./icon.png',self.registration.scope).href,tag:'hc-data'})});
} catch(e) {console.warn('FCM worker unavailable:',e)}
