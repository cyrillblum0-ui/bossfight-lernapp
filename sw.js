const NAME='bossfight-ac7cd2c91661';
const FREMD=["https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.css", "https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800;900&display=swap", "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.js"];
const EIGEN=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(NAME);
  await c.addAll(EIGEN);
  for(const u of FREMD){
    const r=await fetch(u,{mode:'cors'});
    await c.put(u,r.clone());
    if(u.includes('.css')){
      const text=await r.text();
      const teile=[...text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(m=>new URL(m[1],u).href).filter(x=>!/\.(ttf|woff)$/.test(x));
      await Promise.all(teile.map(x=>c.add(x).catch(()=>{})));
    }
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k!==NAME) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const q=e.request;
  if(q.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(NAME);
    if(q.mode==='navigate'){
      try{const r=await fetch(q);if(r.ok){await c.put('index.html',r.clone());return r}}catch(x){}
      return await c.match('index.html');
    }
    const da=await c.match(q,{ignoreVary:true});
    if(da)return da;
    const r=await fetch(q);
    if(r.ok)c.put(q,r.clone());
    return r;
  })());
});
