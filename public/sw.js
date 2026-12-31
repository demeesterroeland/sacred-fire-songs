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
const CACHE_PREFIX = 'sfs-';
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

/**
 * The shell could not be stored. When an older build has one, this install fails, so the older worker and its shell
 * stay; the next page load tries again. Without one the offline page still works.
 */
async function keepOlderShell(error) {
  if (!(await caches.match(SHELL_URL))) return;
  // Not when the stored shell is this build's own, from an earlier install.
  if (!(await (await caches.open(OFFLINE_CACHE)).match(SHELL_URL))) await caches.delete(OFFLINE_CACHE);
  throw error;
}

let retriedShell = false;

/** One more try after an install without a shell, once per start of the worker, when the server is known to answer. */
async function storeMissingShell() {
  if (!BUILD || retriedShell || (await caches.match(SHELL_URL))) return;
  retriedShell = true;
  await storeShell().catch(() => undefined);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(OFFLINE_CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: 'reload' })))
      .then(() => (BUILD ? storeShell().catch(keepOlderShell) : undefined))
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
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== OFFLINE_CACHE)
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

// How long a page may wait for the server before the stored library is shown (owner's decision, #361).
const SERVER_LIMIT_MS = 5000;

// The pages that got the shell. Their files must come from the cache too, also while online: the server is no help.
const shellPages = new Set();

const isRefused = (status) => status === 403 || status === 429 || status >= 500;

/** The shell as the answer to this navigation; `shell` is what `shellFor` found. */
async function giveShellTo(event, shell) {
  const page = await shell;
  if (page && event.resultingClientId) shellPages.add(event.resultingClientId);
  return page;
}

async function answerOffline(event) {
  const shell = shellFor(event.request.url).catch(() => undefined);
  return (await giveShellTo(event, shell)) || (await offlinePage()) || Response.error();
}

// The address a page is about to open because the server stayed silent on a tap (lib/offline/silentServer.ts).
let silent = { url: '', until: 0 };

/** The address as the server gets it: "#chorus" is for the browser, and only the page's report has it for sure. */
const withoutFragment = (url) => url.split('#')[0];

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'server-silent') return;
  const { url } = event.data;
  const answer = shellFor(url).then(
    (shell) => {
      if (shell) silent = { url: withoutFragment(url), until: Date.now() + 10_000 };
      event.ports[0]?.postMessage(Boolean(shell));
    },
    () => event.ports[0]?.postMessage(false)
  );
  event.waitUntil(answer);
});

/** True once for the reported address: that visitor has already waited long enough. */
function wasSilent(url) {
  if (silent.url !== withoutFragment(url) || Date.now() > silent.until) return false;
  silent = { url: '', until: 0 };
  return true;
}

// Addresses whose request got no answer in time. It stays open, and the browser makes the next request for the same
// address wait for it (up to 20 s in Chromium), also when the server answers again.
const givenUp = new Set();

/** The visitor's own request as it is; after a silence one that does not wait for the unanswered request. */
function askServer(request) {
  return givenUp.has(request.url) ? fetch(request, { cache: 'no-store' }) : fetch(request);
}

/**
 * The server's answer, unchanged, except when it is no use: a refusal, an unreachable server or, only when there is a
 * library to show, no answer within the limit. Without a library a slow page keeps loading.
 */
async function answerOnline(event) {
  const { request } = event;
  const shell = shellFor(request.url).catch(() => undefined);
  const giveShell = () => giveShellTo(event, shell);
  if (wasSilent(request.url)) {
    const page = await giveShell();
    if (page) return page;
  }
  let answered = false;
  let gaveUp = false;
  const fromServer = askServer(request).then(
    async (response) => {
      if (isRefused(response.status)) return (await giveShell()) || (await offlinePage()) || response;
      if (response.status === 200 && !gaveUp) event.waitUntil(storeMissingShell()); // Not after the event has ended.
      return response;
    },
    async () => (await giveShell()) || (await offlinePage()) || Response.error()
  );
  const settle = () => {
    answered = true;
    if (gaveUp) givenUp.delete(request.url);
  };
  fromServer.then(settle, settle);
  const tooSlow = new Promise((resolve) => setTimeout(resolve, SERVER_LIMIT_MS)).then(async () => {
    const found = await shell;
    if (answered || !found) return fromServer;
    gaveUp = true;
    givenUp.add(request.url);
    return giveShell();
  });
  return Promise.race([fromServer, tooSlow]);
}

const isBuildFile = (url) => url.origin === self.location.origin && url.pathname.startsWith('/_next/static/');

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const offline = self.navigator.onLine === false;

  if (request.mode !== 'navigate') {
    const inShell = shellPages.has(event.clientId);
    if (!offline && !inShell) return;
    const url = new URL(request.url);
    if (isBuildFile(url)) {
      // The names of build files change with their content, so a stored one is always right.
      event.respondWith(caches.match(request.url).then((file) => file || fetch(request)));
    } else if (inShell && request.destination === 'style' && url.origin !== self.location.origin) {
      // The icon font of the online pages: the browser shows nothing while it waits for a stylesheet.
      event.respondWith(new Response('', { headers: { 'Content-Type': 'text/css' } }));
    }
    return;
  }

  if (offline) {
    event.respondWith(answerOffline(event));
    return;
  }

  event.respondWith(answerOnline(event));
});
