const prefix='dale-vuelta-'+self.registration.scope+'-'
const cacheName=prefix+'42'
const files=['./','index.html','style.css','app.js','club.min.js','debug.js','players.js','seats.js','rounds.js','art.js','cards.json','manifest.webmanifest','orbitron.ttf','supernare.webp','superverdad.webp','superreto.webp','club.webp','portrait.webp','192.png','512.png','plus-jakarta-sans-latin-wght-normal.woff2']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(url=>new Request(url,{cache:"reload"})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope))
 event.respondWith(caches.open(cacheName).then(async cache=>await cache.match(event.request,{ignoreSearch:true})||fetch(event.request)))
})
