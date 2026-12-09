/* 日常计划备忘录 Service Worker · 缓存代号 daily-hub-v3 */
const CACHE = 'daily-hub-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 打开时优先拿网上最新页面（最多等 2.5 秒），拿不到才用本地缓存 */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    Promise.race([
      fetch(e.request).then((resp) => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return resp;
      }),
      new Promise((resolve) => setTimeout(() => resolve(null), 2500))
    ]).then((netResp) => {
      if (netResp) return netResp;
      return caches.match(e.request).then((cached) => cached || caches.match('./index.html'));
    })
  );
});
