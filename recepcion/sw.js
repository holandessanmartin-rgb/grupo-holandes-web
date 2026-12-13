const CACHE='gh-recepcion-v19';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./logo.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

// ---------- NOTIFICACIONES PUSH (llegan con la app cerrada) ----------
self.addEventListener('push',e=>{
  let datos=null;
  if(e.data){
    try{ datos=e.data.json(); }catch(err){ datos={titulo:'Recepción GH',cuerpo:e.data.text()}; }
  }
  const prom = datos
    ? Promise.resolve(datos)
    : fetch('./api/notificacion/ultima').then(r=>r.json()).catch(()=>({titulo:'Recepción GH',cuerpo:'Tienes una notificación nueva'}));
  e.waitUntil(prom.then(d=>{
    return self.registration.showNotification(d.titulo||'Recepción GH',{
      body:d.cuerpo||'',
      icon:'./icon-192.png',
      badge:'./icon-192.png',
      tag:'gh-notif',
      renotify:true,
      requireInteraction:false,
      data:{url:d.url||'./',ts:Date.now()}
    });
  }).catch(()=>{}));
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(
    clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
      for(const c of list){ if('focus' in c){ c.navigate?c.navigate(url):0; return c.focus(); } }
      return clients.openWindow(url);
    })
  );
});
self.addEventListener('fetch',e=>{
  if(e.request.url.includes('/api/')) return; // no cachear API, siempre red
  const esPagina=e.request.mode==='navigate'||(e.request.headers.get('accept')||'').includes('text/html');
  if(esPagina){
    // HTML siempre de la red (si no hay red, la caché) para no quedar con versiones viejas
    e.respondWith(fetch(e.request).then(res=>{
      const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
      return res;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
    return res;
  }).catch(()=>caches.match('./index.html'))));
});
