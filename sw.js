const V='vakit-5c10cda4';
const CINI='cini-1'; // çini desenleri ilk kullanıldığında iner, sonra telefonda kalır
const FILES=["./", "index.html", "style.css", "app.js", "extras.js", "sahne.js", "oyun.js", "ebru.js", "yol.js", "kus.js", "adhan.js", "iphone/vakit.js", "manifest.webmanifest", "as/amiri.woff2", "as/ankara.webp", "as/badge.png", "as/figtree-latin-300.woff2", "as/figtree-latin-400.woff2", "as/figtree-latin-500.woff2", "as/figtree-latin-600.woff2", "as/figtree-latin-700.woff2", "as/figtree-latin-ext-300.woff2", "as/figtree-latin-ext-400.woff2", "as/figtree-latin-ext-500.woff2", "as/figtree-latin-ext-600.woff2", "as/figtree-latin-ext-700.woff2", "as/icon-180.png", "as/icon-192.png", "as/icon-512.png", "as/icon-mask.png", "bahce/bahce-aksam.webp", "bahce/bahce-gece.webp", "bahce/bahce-gunduz.webp", "bahce/bahce-sabah.webp", "bahce/gok-aksam.webp", "bahce/gok-gece.webp", "bahce/gok-gunduz.webp", "bahce/gok-sabah.webp", "bahce/gul0.webp", "bahce/gul1.webp", "bahce/gul2.webp", "bahce/gul3.webp", "bahce/gul4-beyaz.webp", "bahce/gul4-kirmizi.webp", "bahce/gul4-pembe.webp", "bahce/gul4-sari.webp", "bahce/gul5-beyaz.webp", "bahce/gul5-kirmizi.webp", "bahce/gul5-pembe.webp", "bahce/gul5-sari.webp", "bahce/kelebek.webp", "bahce/kus-0.webp", "bahce/kus-1.webp", "bahce/kus-2.webp", "bahce/kus-3.webp", "bahce/kus-4.webp", "bahce/kus-dal.webp", "bahce/kus-govde.webp", "bahce/kus-gul.webp", "bahce/kus-kanat.webp", "bahce/kus-tuy0.webp", "bahce/kus-tuy1.webp", "bahce/kus-tuy2.webp", "bahce/kus-tuy3.webp", "bahce/kus-tuy4.webp", "bahce/kus-tuy5.webp", "bahce/kus-uzak.webp", "bahce/lale1.webp", "bahce/lale2.webp", "bahce/lale3.webp", "bahce/lale4-kirmizi.webp", "bahce/lale4-mor.webp", "bahce/lale4-sari.webp", "bahce/lale5-kirmizi.webp", "bahce/lale5-mor.webp", "bahce/lale5-sari.webp", "bahce/maske.webp", "cini/agac-k.webp", "cini/kandil-k.webp", "cini/kubbe-k.webp", "cini/lale-k.webp", "cini/tabak-k.webp", "cini/vazo-k.webp", "cini/vazo-s.webp", "cini/vazo.webp", "cini/yildiz-k.webp", "ebru/battal.webp", "ebru/bulbul.webp", "ebru/lale.webp", "ebru/papatya.webp", "ebru/tarak.webp", "ebru/yurek.webp", "yol/fener0.webp", "yol/fener1.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('vakit-')&&x!==V)||(x.startsWith('cini-')&&x!==CINI)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(new URL(e.request.url).pathname.match(/\/(cini|yol)\//)){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(y=>{if(y.ok){const k=y.clone();caches.open(CINI).then(c=>c.put(e.request,k))}return y})));return}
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
