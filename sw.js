const root=self.registration.scope, prefix='baikal:'+root+':', key=prefix+'v22'
const assets=['index.html','icon.png','manifest.webmanifest','events.json'].map(path=>new URL(path,root).href)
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
 // Keep the last working page for offline visits.
 let response
 try {
   response=await fetch(event.request,{cache:'no-store',signal:AbortSignal.timeout?.(6000)})
   if(response.ok && !response.redirected){
     if(target===assets[3] || target===assets[0] && response.status===200 && response.headers.get('content-type')?.includes('text/html')){
       await cache.put(target,response.clone()).catch(()=>{})
     }
     return response
   }
 } catch {}
 return (await cache.match(target)) || response || Response.error()
 })())
})
