// Servisni radnik: aplikacija radi i bez interneta (zadnja učitana verzija) i prikazuje obavijesti.
const CACHE = 'emanet-v26';
const CORE = ['/', '/index.html', '/posmrtnice.html', '/izrada.html', '/css/site.css', '/js/site.js', '/js/app.js', '/js/prica.js', '/js/nebo.js', '/js/karta.js', '/js/karta-gradovi.js', '/js/karta-granice.js', '/js/posmrtnica.js', '/js/vendor/qrcode.min.js', '/js/arhiva.js', '/js/i18n.js', '/js/sjecanje.js', '/js/osoblje.js', '/sjecanje.html',
  '/assets/bestattung-znak.svg', '/assets/emanet-logo-servis.png', '/assets/ikone/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Prvo mreža (uvijek najnovija verzija), a bez interneta spremljena kopija.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('/index.html'))));
});

// Push sa servera (kad se podesi slanje), npr. nova posmrtnica.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = {body: e.data && e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.title || 'EMANET', {
    body: d.body || '', icon: '/assets/ikone/icon-192.png', badge: '/assets/ikone/icon-192.png', data: {url: d.url || '/'}
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(ws => {
    const w = ws.find(x => new URL(x.url).origin === location.origin);
    return w ? w.focus().then(() => w.navigate(url)) : clients.openWindow(url);
  }));
});
