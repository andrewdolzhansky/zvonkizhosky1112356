'use strict';

// Кэширует оболочку приложения. Звонки без интернета не работают,
// и service worker не удерживает звонок в фоне.
const CACHE = 'oxk-v8';
const PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'icon-maskable-512.png', 'apple-touch-icon.png',
  'light-icon-192.png', 'light-icon-512.png', 'light-icon-maskable-512.png', 'light-apple-touch-icon.png', 'light-manifest.webmanifest', 'dark-icon-192.png', 'dark-icon-512.png', 'dark-icon-maskable-512.png', 'dark-apple-touch-icon.png', 'dark-manifest.webmanifest',
  'owner-manifest.webmanifest', 'owner-icon-192.png', 'owner-icon-512.png', 'owner-icon-maskable-512.png', 'owner-apple-touch-icon.png', PEERJS];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('oxk-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Сначала сеть (чтобы обновления приходили сразу), при её отсутствии — кэш.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || (url.origin !== location.origin && request.url !== PEERJS)) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
        }
        return response;
      })
      .catch(async () =>
        (await caches.match(request, { ignoreSearch: true })) || Response.error())
  );
});
