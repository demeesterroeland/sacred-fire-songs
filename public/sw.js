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

// The page registers `/sw.js?build=<id>`, so every deploy installs a new worker with its own cache. Without an id
// (development) only the offline page is stored.
const BUILD = new URL(self.location.href).searchParams.get('build') || '';
const OFFLINE_CACHE = `sfs-offline-${BUILD || 'dev'}`;
const OFFLINE_CACHE_PREFIX = 'sfs-offline-';
const OFFLINE_URL = '/offline.html';
// The page that shows the library on this device (Story 4.3.5, #361), the same for every address and every visitor.
const SHELL_URL = '/offline-shell';

/** The build files that a stored page, script or stylesheet names, as absolute addresses. */
function filesIn(text, baseUrl) {
  const found = new Set();
  // In the page: "/_next/static/…". In a script: "static/chunks/…" of the parts it loads later.
  for (const [, file] of text.matchAll(/(?:\/_next\/)?(static\/(?:chunks|media|css)\/[\w./~%@[\]-]+\.(?:js|css|woff2))/g)) {
    found.add(new URL(`/_next/${file}`, self.location.href).href);
  }
  if (/\.css$/.test(baseUrl)) {
    for (const [, file] of text.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)) found.add(new URL(file, baseUrl).href);
  }
  return [...found];
}

async function fetchToStore(request) {
  const response = await fetch(request);
  if (!response.ok || response.redirected) throw new Error(`The offline shell needs ${request.url || request}`);
  return response;
}

/** Stores the shell and everything it needs; the page itself last, so a stored shell is always complete. */
async function storeShell() {
  const cache = await caches.open(OFFLINE_CACHE);
  // No cookies: the stored page must be the same for everybody and can hold no data of the visitor.
  const page = await fetchToStore(new Request(SHELL_URL, { credentials: 'omit', cache: 'reload' }));
  const seen = new Set();
  const storeFiles = (urls) =>
    Promise.all(
      urls
        .filter((url) => !seen.has(url))
        .map(async (url) => {
          seen.add(url);
          const file = await fetchToStore(url);
          const text = /\.(?:js|css)$/.test(url) ? await file.clone().text() : '';
          await cache.put(url, file);
          await storeFiles(filesIn(text, url));
        })
    );
  await storeFiles(filesIn(await page.clone().text(), SHELL_URL));
  await cache.put(SHELL_URL, page);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(OFFLINE_CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: 'reload' })))
      // Without a shell the offline page still works.
      .then(() => (BUILD ? storeShell().catch(() => undefined) : undefined))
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

// The library on this device: lib/offline/libraryStore.ts writes it; a unit test keeps these three the same.
const LIBRARY_DB = 'sfs-offline-library';
const LIBRARY_SCHEMA_VERSION = 2;
const LIBRARY_META_KEY = 'library';

/** Whether a complete library is stored. Never creates, upgrades or holds on to the database. */
function hasLibrary() {
  return new Promise((resolve) => {
    // An open can wait for another tab; a navigation cannot.
    setTimeout(() => resolve(false), 1000);
    const request = self.indexedDB.open(LIBRARY_DB);
    request.onupgradeneeded = () => request.transaction.abort(); // There was no database.
    request.onerror = () => resolve(false);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      if (db.version !== LIBRARY_SCHEMA_VERSION || !db.objectStoreNames.contains('meta')) {
        db.close();
        resolve(false);
        return;
      }
      const read = db.transaction('meta').objectStore('meta').get(LIBRARY_META_KEY);
      read.onsuccess = () => resolve(Boolean(read.result?.syncedAt));
      read.onerror = () => resolve(false);
      db.close(); // Takes effect when the read is done.
    };
  });
}

// The shell shows songs and playlists; signing in, administration and files need the server.
const SERVER_ONLY = /^\/(?:auth|admin|api|supabase-api)(?:\/|$)/;

const offlinePage = () => caches.match(OFFLINE_URL);

/** The shell, when this device has both the shell and a library to show in it. */
async function shellFor(url) {
  if (SERVER_ONLY.test(new URL(url).pathname)) return undefined;
  const shell = await caches.match(SHELL_URL);
  return shell && (await hasLibrary()) ? shell : undefined;
}

const isRefused = (status) => status === 403 || status === 429 || status >= 500;

async function answerOffline(request) {
  const shell = await shellFor(request.url).catch(() => undefined);
  return shell || (await offlinePage()) || Response.error();
}

const isBuildFile = (url) => url.origin === self.location.origin && url.pathname.startsWith('/_next/static/');

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const offline = self.navigator.onLine === false;

  if (request.mode !== 'navigate') {
    // The names of build files change with their content, so a stored one is always right.
    if (offline && isBuildFile(new URL(request.url))) {
      event.respondWith(caches.match(request.url).then((file) => file || fetch(request)));
    }
    return;
  }

  if (offline) {
    event.respondWith(answerOffline(request));
    return;
  }

  event.respondWith(
    fetch(request).then(
      async (response) => (isRefused(response.status) ? (await caches.match(OFFLINE_URL)) || response : response),
      async () => (await caches.match(OFFLINE_URL)) || Response.error()
    )
  );
});
