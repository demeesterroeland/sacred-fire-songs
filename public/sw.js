// public/sw.js
// Service worker: PWA installability + a fallback page for page navigations that fail (#353, #950).
// Reading songs offline (cached content) is the second scenario of Story 4.5.1.
//
// Only page navigations are answered; every other request is left to the browser (an earlier
// handler that passed every GET through broke online navigations). Offline, the stored page is
// shown. Online, the server's answer is passed on, except a refusal (403, 429, 5xx): that would be
// a blank screen, for instance when the server's protection has blocked the visitor. A server that
// cannot be reached gets the stored page too.
// Behaviour: testing/bdd/features/offline/offline.feature.

// Bump the version whenever public/offline.html changes, so clients refetch it.
const OFFLINE_CACHE = 'sfs-offline-v2';
const OFFLINE_CACHE_PREFIX = 'sfs-offline-';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(OFFLINE_CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: 'reload' })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(OFFLINE_CACHE_PREFIX) && name !== OFFLINE_CACHE)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

const isRefused = (status) => status === 403 || status === 429 || status >= 500;

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;

  if (self.navigator.onLine === false) {
    event.respondWith(caches.match(OFFLINE_URL).then((page) => page || Response.error()));
    return;
  }

  event.respondWith(
    fetch(request).then(
      async (response) => (isRefused(response.status) ? (await caches.match(OFFLINE_URL)) || response : response),
      async () => (await caches.match(OFFLINE_URL)) || Response.error()
    )
  );
});
