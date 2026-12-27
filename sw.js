const V='vakit-e705444c';
const FILES=["./", "index.html", "style.css", "app.js", "extras.js", "adhan.js", "iphone/vakit.js", "manifest.webmanifest", "as/ankara.webp", "as/badge.png", "as/figtree-latin-300.woff2", "as/figtree-latin-400.woff2", "as/figtree-latin-500.woff2", "as/figtree-latin-600.woff2", "as/figtree-latin-700.woff2", "as/figtree-latin-ext-300.woff2", "as/figtree-latin-ext-400.woff2", "as/figtree-latin-ext-500.woff2", "as/figtree-latin-ext-600.woff2", "as/figtree-latin-ext-700.woff2", "as/icon-180.png", "as/icon-192.png", "as/icon-512.png", "as/icon-mask.png", "bahce/bahce.webp", "bahce/gul0.webp", "bahce/gul1.webp", "bahce/gul2.webp", "bahce/gul3.webp", "bahce/gul4-beyaz.webp", "bahce/gul4-kirmizi.webp", "bahce/gul4-pembe.webp", "bahce/gul4-sari.webp", "bahce/gul5-beyaz.webp", "bahce/gul5-kirmizi.webp", "bahce/gul5-pembe.webp", "bahce/gul5-sari.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vakit-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(d.title||'Vakit Takvimi',{body:d.body||'',tag:d.tag||'vakit',renotify:true,icon:'as/icon-192.png',badge:'as/badge.png',lang:'tr',vibrate:[200,100,200]}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>{const c=w.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow('./')}));
});
