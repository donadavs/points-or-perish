// Offline cache for Points or Perish: network first, cached copy when offline
const CACHE='pop-v8';
const FILES=['./','./index.html','./story-data.js','./web.js','./version.js','./updates.js','./feedback.js','./sfx.js','./commentary.js','./meet.js','./holidays.js','./xmasparty.js','./cast.js','./firsts.js','./people.js','./people2.js','./people3.js','./people4.js','./pairs.js','./banter.js','./bonds.js','./lives.js','./arcs2.js','./arcs3.js','./arcs4.js','./arcs.js','./settings.js','./turns.js','./deathscene.js','./archive.js','./stats.js','./narrator.js','./preview.js','./recap.js','./playreport.js','./music.js','./retro-voice.js','./retro-voice-engine.js','./events/manifest.js','./bg/manifest.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res}).catch(()=>caches.match(e.request).then(hit=>hit||caches.match('./index.html'))))});
