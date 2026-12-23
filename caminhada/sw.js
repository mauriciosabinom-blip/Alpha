/* Guarda o app no aparelho para abrir rápido e funcionar sem internet */
const CACHE = 'caminhada-v21';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/art.js', 'js/char.js', 'js/sprites.js', 'js/icons.js', 'js/data.js', 'js/stories.js', 'js/stories2.js', 'js/engine.js', 'js/avatar.js', 'js/map.js', 'js/install.js', 'js/main.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'img/chars/jesus_frente.webp', 'img/chars/jesus_acenando.webp', 'img/chars/jesus_lado.webp', 'img/chars/jesus12.webp', 'img/chars/adao.webp', 'img/chars/eva.webp', 'img/chars/bebe.webp', 'img/jesus/falando.webp', 'img/jesus/sorriso.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('caminhada-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // fontes: guarda a primeira cópia; app: rede primeiro, cópia como reserva (sempre a versão mais nova quando houver internet)
  if (url.origin !== location.origin) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res; }).catch(() => r))); return; }
  e.respondWith(fetch(e.request).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
