/* Có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu */
const C='skynine-2',V='skynine-voice-1';/* V: bộ chấm giọng, tải một lần rồi dùng lại */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','app.css','app.js','icon.png','data/units-1.js','data/units-2.js','data/units-3.js','data/units-4.js','data/units-5.js','data/units-6.js','data/advanced.js','data/upgrade.js','data/coach.js','data/say.js','speak.js','data/ideas.js','data/scripts.js','data/bank.js','data/program.js','fonts/nunito-latin.woff2','fonts/nunito-vietnamese.woff2','fonts/literata-latin.woff2'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;
 if(r.url.includes('/speech/')&&!/engine\.js$/.test(r.url))return e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));
 e.respondWith(fetch(r).then(x=>{if(x.ok){const k=x.clone();caches.open(C).then(c=>c.put(r,k))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))))});
