/* Punto de Fuga · guarda el juego (un solo archivo) para jugar sin internet. Primero la red; si no hay, la copia. */
const CAJA = 'formula-x-VERSION';
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(['./', 'app.webmanifest', 'icono-512.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('formula-x-') && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CAJA).then(k => k.put('./', c)); } return r; }).catch(() => caches.match('./'))); else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); });
