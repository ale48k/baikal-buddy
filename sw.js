const key='baikal-buddy-v8',home=new URL('./',self.location).href
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./icon.png','./manifest.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=e.request.url
 if(e.request.method!=='GET'||![home,home+'index.html',home+'icon.png',home+'manifest.webmanifest'].includes(url))return
 const target=url===home+'index.html'?home:url
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(key)).put(target,r.clone());return r}).catch(()=>caches.open(key).then(c=>c.match(target))))
})
