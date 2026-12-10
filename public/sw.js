/* NCSC service worker: app shell + offline ID card/schedule, plus Web Push (push-sw.js). */
importScripts('/push-sw.js');

const SHELL_CACHE = 'ncsc-shell-v1';
const STATIC_CACHE = 'ncsc-static-v1';
const API_CACHE = 'ncsc-api-v1';
const KEEP = [SHELL_CACHE, STATIC_CACHE, API_CACHE];

// API responses kept for offline use (network first, cache as fallback).
const OFFLINE_API = [/\/api\/students\/me\/id-card/, /\/api\/events/];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/icon-192.png'])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (!KEEP.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })()
  );
});

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(request);
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/api/')) {
    if (OFFLINE_API.some((re) => re.test(url.pathname))) event.respondWith(networkFirst(request, API_CACHE));
    return;
  }
  if (url.pathname.startsWith('/_next/static/')) {
    // Hashed build files never change: cache first.
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) caches.open(STATIC_CACHE).then((c) => c.put(request, res.clone()));
            return res;
          })
      )
    );
    return;
  }
  if (request.mode === 'navigate') {
    // Every page is the same app shell, so fall back to the cached "/" when offline.
    event.respondWith(fetch(request).catch(async () => (await caches.match('/')) || Response.error()));
  }
});
