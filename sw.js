// 由 scripts/build-offline.mjs 生成，缓存版本随页面内容变化。
const CACHE = 'ace-offline-7a82e3434b';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './pinyin-adventure.html',
  './garden-defense.html',
  './portal-hunt.html',
  './squad-rush.html',
  './ace-points.html',
  './assets/island-tree.png',
  './assets/island-tower.png',
  './assets/island-airship.png',
  './assets/island-station.png',
  './assets/island-arcade.png',
  './assets/three.min.js',
  './assets/grades-3-6.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate') {
    const pathname = new URL(event.request.url).pathname;
    const fallback = pathname.endsWith('/garden-defense.html')
      ? './garden-defense.html'
      : pathname.endsWith('/portal-hunt.html')
        ? './portal-hunt.html'
        : pathname.endsWith('/squad-rush.html')
          ? './squad-rush.html'
          : pathname.endsWith('/ace-points.html')
            ? './ace-points.html'
            : pathname.endsWith('/pinyin-adventure.html')
              ? './pinyin-adventure.html'
              : './index.html';
    event.respondWith(fetch(event.request).catch(() => caches.match(fallback)));
    return;
  }
  event.respondWith(
    caches.match(event.request).then(
      (hit) =>
        hit ||
        fetch(event.request)
          .then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
            return response;
          })
          .catch(() => caches.match('./index.html')),
    ),
  );
});