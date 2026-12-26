/* Có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu */
const C='skynine-1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','app.css','app.js','icon.png','data/units-1.js','data/units-2.js','data/units-3.js','data/units-4.js','data/units-5.js','data/ideas.js','data/scripts.js','data/bank.js','data/program.js','fonts/nunito-latin.woff2','fonts/nunito-vietnamese.woff2','fonts/literata-latin.woff2'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;
 e.respondWith(fetch(r).then(x=>{if(x.ok){const k=x.clone();caches.open(C).then(c=>c.put(r,k))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))))});
