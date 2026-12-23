const V='vakit-1738783a';
const FILES=["./", "index.html", "style.css", "app.js", "adhan.js", "manifest.webmanifest", "as/ay.webp", "as/aybulut.webp", "as/bez.webp", "as/bind.webp", "as/bot.webp", "as/bulut.webp", "as/figtree-latin-600.woff2", "as/figtree-latin-700.woff2", "as/figtree-latin-800.woff2", "as/figtree-latin-ext-600.woff2", "as/figtree-latin-ext-700.woff2", "as/figtree-latin-ext-800.woff2", "as/firtina.webp", "as/gece.webp", "as/gun.webp", "as/gunes.webp", "as/icon-180.png", "as/icon-192.png", "as/icon-512.png", "as/icon-mask.png", "as/kar.webp", "as/mid.webp", "as/paper.webp", "as/parcali.webp", "as/sis.webp", "as/source-serif-4-latin-700.woff2", "as/source-serif-4-latin-ext-700.woff2", "as/top.webp", "as/yagmur.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vakit-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
