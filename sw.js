// Guarda la app en el teléfono para que abra sin conexión
const V='gastabonito-528a846075',F=["./", "gb-local.js", "config.js", "manifest.webmanifest", "icono-180.png", "icono-192.png", "icono-512.png", "fuentes/sg-400.woff2", "fuentes/sg-500.woff2", "fuentes/sg-700.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gastabonito-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // Primero la red, para recibir las mejoras; si tarda o falla, la copia guardada
  const clave=e.request.mode==='navigate'?'./':e.request;
  e.respondWith((async()=>{const c=await caches.open(V),g=await c.match(clave,{ignoreSearch:true});
    const red=fetch(e.request).then(r=>{if(r.ok)c.put(clave,r.clone());return r});if(!g)return red;red.catch(()=>{});
    return Promise.race([red.catch(()=>g),new Promise(r=>setTimeout(()=>r(g),2500))])})())});
