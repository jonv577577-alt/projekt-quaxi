// Immer zuerst die neueste Fassung aus dem Netz, ohne Netz die letzte gespeicherte
const C='restlicht';self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/version.txt'))return;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(u.origin+u.pathname);const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(u.origin+u.pathname,r.clone());return r});if(!old)return net;try{return await Promise.race([net,new Promise((_,n)=>setTimeout(n,6000))])}catch{net.catch(()=>{});return old}})())});
