/* Saves the app on first visit, then serves it from the phone. Bump V whenever any file changes. */
const V='band-coach-6';
const CORE=['./','style.css','figure.js','data.js','app.js','manifest.webmanifest'];      // needed to run a workout
const EXTRA=['icon-192.png','icon-512.png','icon-maskable.png','icon-180.png'];           // fetched later, never block
async function grab(f,tries){
  for(let i=1;;i++){ const stop=new AbortController(), t=setTimeout(()=>stop.abort(),8000);
    try{ const r=await fetch(new Request(f,{cache:'no-cache',signal:stop.signal})); if(!r.ok) throw Error(f+' '+r.status); const body=await r.blob(); return new Response(body,{headers:{'Content-Type':r.headers.get('Content-Type')||body.type}}); }
    catch(e){ if(i>=tries) throw e; } finally{ clearTimeout(t); } }
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const got=await Promise.all(CORE.map(async f=>[f,await grab(f,4)])), c=await caches.open(V);
  await Promise.all(got.map(([f,r])=>c.put(f,r))); await self.skipWaiting(); })()));
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('band-coach-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
  EXTRA.forEach(f=>grab(f,2).then(async r=>(await caches.open(V)).put(f,r)).catch(()=>{})); });
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  e.respondWith((async()=>{ const c=await caches.open(V);
    if(e.request.mode==='navigate'){ const home=await c.match('./'); if(home) return home; }
    const hit=await c.match(e.request,{ignoreSearch:true}); if(hit) return hit;
    const r=await fetch(e.request); if(r.ok&&EXTRA.some(f=>u.pathname.endsWith('/'+f))) e.waitUntil(c.put(e.request,r.clone())); return r; })()); });
