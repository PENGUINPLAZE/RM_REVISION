/* RM Revise offline cache. The page itself is fetched fresh when online (so updates show straight away), and cached copies are used when offline. */
const C='rm-revise-v1';
const CORE=['./','index.html','config.js','three.min.js','fonts/geist.woff2','fonts/geist-mono.woff2','manifest.json','icon-192.png','icon-512.png','favicon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  const fresh=r.mode==='navigate'||/\/(index\.html|config\.js)?$/.test(u.pathname)||u.pathname.endsWith('config.js');
  if(fresh){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r.mode==='navigate'?'index.html':r,cp));return res;}).catch(()=>caches.match(r.mode==='navigate'?'index.html':r).then(m=>m||caches.match('./'))));return;}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));}return res;})));
});
