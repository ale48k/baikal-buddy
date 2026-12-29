const root=self.registration.scope, prefix='baikal:'+root+':', key=prefix+'v13'
const assets=['index.html','icon.png','manifest.webmanifest'].map(path=>new URL(path,root).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==key)await caches.delete(old)
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data==='state11')event.waitUntil((async()=>{
 const cache=await caches.open(key)
 const ready=(await Promise.all(assets.map(url=>cache.match(url)))).every(Boolean)
 event.ports[0].postMessage(ready?'ready11':'fail11')
 })())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search='';url.hash=''
 const target=url.href===root?assets[0]:url.href
 if(!assets.includes(target))return
 event.respondWith((async()=>{
 const cache=await caches.open(key)
 const hit=await cache.match(target)
 if(hit)return hit
 return fetch(event.request)
 })())
})
