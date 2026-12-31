// Tiene sul telefono una copia della pagina, così l'app si apre anche senza rete.
const N='spese-casa-3',F=['./','app.js?v=3','config.js','supabase.js','figtree.woff2','manifest.webmanifest','icona-180.png','icona-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('spese-casa-')&&x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 const pagina=q.mode==='navigate',k=pagina?'./':q;
 e.respondWith((async()=>{const c=await caches.open(N),copia=await c.match(k);if(copia&&!pagina)return copia;
  try{return await fetch(pagina?u.href:q,{cache:'no-cache',signal:copia?AbortSignal.timeout(3000):undefined}).then(r=>{if(!r.ok&&copia)return copia;return r})}catch(x){if(copia)return copia;throw x}})())});
