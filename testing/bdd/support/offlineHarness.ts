/**
 * Test harness for the offline navigation fallback (issue #353).
 *
 * Runs public/sw.js and the inline script of public/offline.html in a Node vm
 * sandbox with small fakes for the browser APIs they use (Cache Storage,
 * navigator, localStorage, document). Shared by the Cucumber steps
 * (testing/bdd/steps/offline/offline.steps.ts) and Vitest
 * (testing/unit/tests/lib/i18n/offlineFallback.test.ts,
 * testing/unit/tests/lib/offline/serviceWorkerHarness.test.ts): no browser, milliseconds.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const SW_PATH = path.join(ROOT, 'public/sw.js');
const OFFLINE_PAGE_PATH = path.join(ROOT, 'public/offline.html');
const ORIGIN = 'http://localhost';

type Listener = (event: unknown) => void;

/** A stored response; `body` names what was cached so assertions stay readable. */
export interface FakeResponse {
  url: string;
  body: string;
}

const keyOf = (request: string | { url: string }) => {
  const url = typeof request === 'string' ? request : request.url;
  return url.startsWith(`${ORIGIN}/`) ? url.slice(ORIGIN.length) : url;
};

class FakeCacheStorage {
  readonly stores = new Map<string, Map<string, FakeResponse>>();

  async open(name: string) {
    if (!this.stores.has(name)) this.stores.set(name, new Map());
    const store = this.stores.get(name)!;
    return {
      add: async (request: string | { url: string }) => {
        const url = keyOf(request);
        store.set(url, { url, body: `cached ${url}` });
      },
      put: async (request: string | { url: string }, response: FakeResponse) => {
        store.set(keyOf(request), { url: response.url, body: response.body });
      },
      match: async (request: string | { url: string }) => store.get(keyOf(request)),
    };
  }

  async keys() {
    return [...this.stores.keys()];
  }

  async delete(name: string) {
    return this.stores.delete(name);
  }

  async match(request: string | { url: string }) {
    const url = keyOf(request);
    for (const store of this.stores.values()) {
      if (store.has(url)) return store.get(url);
    }
    return undefined;
  }
}

/** `new Response(body)` in the worker, readable like a stored one. */
class FakeBrowserResponse {
  readonly url = '';
  constructor(readonly body: string) {}
  static error() {
    return { type: 'error' as const };
  }
}

/** Long enough for pending promises and the IndexedDB of the test to finish. */
const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20));

/** What the server answers to the service worker's own fetch(). */
export interface ServerResponse {
  from: 'server';
  status: number;
  /** `opaqueredirect` is what a navigation request's fetch() returns for a redirect (status 0). */
  type: string;
}

/** A file the server has; without one it answers `ServerResponse`. */
interface ServerFile extends FakeResponse {
  ok: boolean;
  status: number;
  redirected: boolean;
  text(): Promise<string>;
  clone(): ServerFile;
}

/** What the service worker requested itself. */
export interface ServerRequest {
  url: string;
  credentials?: string;
  cache?: string;
}

type Answer = FakeResponse | ServerResponse | { type: 'error' };

export interface FetchOutcome {
  /** True when the service worker called respondWith(). */
  answered: boolean;
  response?: Answer;
}

export interface RequestOptions {
  mode?: string;
  method?: string;
  destination?: string;
  clientId?: string;
  resultingClientId?: string;
}

export interface ServiceWorkerHarness {
  caches: FakeCacheStorage;
  setOnline(online: boolean): void;
  /** The status the server answers with from now on (0 = a redirect), `unreachable`, or `silent` (never answers). */
  setServer(answer: number | 'unreachable' | 'silent'): void;
  /** Files the server has: their text is what the service worker reads and stores. */
  serve(files: Record<string, string>): void;
  /** The requests the service worker made itself, in order. */
  requests: ServerRequest[];
  /** Lets the service worker's own timers run for this long, without waiting for real. */
  passTime(ms: number): Promise<void>;
  /** Sends a message from a page and returns the answer on its port. */
  message(data: unknown): Promise<unknown>;
  install(): Promise<void>;
  activate(): Promise<void>;
  /** `clientId` is the page that asks; a navigation creates the page `resultingClientId`. */
  fetch(url: string, init?: RequestOptions): Promise<FetchOutcome>;
  /** Fills a cache (created when missing) with URL to body entries, like a precache or an earlier visit. */
  preloadCache(name: string, entries: Record<string, string>): Promise<void>;
  /** Sets the online flag (when given), then sends a request; default is a non-navigation asset request. */
  request(url: string, options?: { online?: boolean; mode?: string; method?: string }): Promise<FetchOutcome>;
  /** Readable answer: the cached body, 'server <status>', 'network error' or 'none (left to the browser)'. */
  describeResponse(outcome: FetchOutcome): string;
}

/** Loads public/sw.js, registered for a build, with an empty (or pre-filled) Cache Storage. */
export function loadServiceWorker(
  existingCaches: string[] = [],
  { build = '', device }: { build?: string; device?: ServiceWorkerHarness } = {}
): ServiceWorkerHarness {
  const listeners: Record<string, Listener[]> = {};
  // A new version of the worker finds what the previous one stored on the same device.
  const caches = device?.caches ?? new FakeCacheStorage();
  for (const name of existingCaches) caches.stores.set(name, new Map());
  const navigator = { onLine: true };
  let server: number | 'unreachable' | 'silent' = 200;
  const files: Record<string, string> = {};
  const requests: ServerRequest[] = [];
  const serverFile = (url: string, body: string): ServerFile => ({
    url,
    body,
    ok: true,
    status: 200,
    redirected: false,
    text: async () => body,
    clone: () => serverFile(url, body),
  });
  const serverFetch = async (
    request: string | { url: string; init?: { credentials?: string } },
    init?: { cache?: string }
  ): Promise<ServerResponse | ServerFile> => {
    const url = keyOf(request);
    requests.push({ url, credentials: typeof request === 'string' ? undefined : request.init?.credentials, cache: init?.cache });
    if (server === 'unreachable') throw new TypeError('Failed to fetch');
    if (server === 'silent') return new Promise<never>(() => undefined);
    if (server === 200 && url in files) return serverFile(url, files[url]);
    return { from: 'server', status: server, type: server === 0 ? 'opaqueredirect' : 'basic' };
  };

  const self = {
    addEventListener: (type: string, fn: Listener) => {
      (listeners[type] ??= []).push(fn);
    },
    skipWaiting: async () => undefined,
    clients: { claim: async () => undefined },
    navigator,
    // Read on use: the scenario's hook installs a fresh one.
    get indexedDB() {
      return globalThis.indexedDB;
    },
    location: { origin: ORIGIN, href: `${ORIGIN}/sw.js${build ? `?build=${build}` : ''}` },
  };
  let now = 0;
  let timers: { at: number; run: () => void }[] = [];
  class Request {
    constructor(
      readonly url: string,
      readonly init?: { credentials?: string },
    ) {}
  }
  const context = vm.createContext({
    self,
    caches,
    navigator,
    Request,
    fetch: serverFetch,
    Response: FakeBrowserResponse,
    URL,
    Date: { now: () => now },
    setTimeout: (run: () => void, ms: number) => void timers.push({ at: now + ms, run }),
    console,
  });
  vm.runInContext(readFileSync(SW_PATH, 'utf8'), context, { filename: 'public/sw.js' });

  const dispatchExtendable = async (type: string) => {
    const pending: Promise<unknown>[] = [];
    for (const fn of listeners[type] ?? []) fn({ waitUntil: (p: Promise<unknown>) => pending.push(p) });
    await Promise.all(pending);
  };

  const setOnline = (online: boolean) => {
    navigator.onLine = online;
  };

  const sendFetch: ServiceWorkerHarness['fetch'] = async (
    url,
    { mode = 'navigate', method = 'GET', destination = '', clientId = '', resultingClientId = '' } = {}
  ) => {
    let answer: Promise<Answer> | undefined;
    const event = {
      request: { url: new URL(url, ORIGIN).href, mode, method, destination },
      clientId,
      resultingClientId,
      waitUntil: () => undefined,
      respondWith: (p: Promise<Answer>) => {
        answer = p;
      },
    };
    for (const fn of listeners.fetch ?? []) fn(event);
    return answer ? { answered: true, response: await answer } : { answered: false };
  };

  return {
    caches,
    setOnline,
    setServer: (answer) => {
      server = answer;
    },
    serve: (served) => void Object.assign(files, served),
    requests,
    passTime: async (ms) => {
      await settled();
      now += ms;
      const due = timers.filter((timer) => timer.at <= now);
      timers = timers.filter((timer) => timer.at > now);
      due.forEach((timer) => timer.run());
      await settled();
    },
    message: (data) =>
      new Promise((resolve) => {
        if (!listeners.message) return resolve(undefined);
        const port = { postMessage: resolve };
        for (const fn of listeners.message ?? []) fn({ data, ports: [port], waitUntil: () => undefined });
      }),
    install: () => dispatchExtendable('install'),
    activate: () => dispatchExtendable('activate'),
    fetch: sendFetch,
    preloadCache: async (name, entries) => {
      const cache = await caches.open(name);
      for (const [url, body] of Object.entries(entries)) await cache.put(url, { url, body });
    },
    request: (url, { online, mode = 'cors', method = 'GET' } = {}) => {
      if (online !== undefined) setOnline(online);
      return sendFetch(url, { mode, method });
    },
    describeResponse: ({ answered, response }) => {
      if (!answered || !response) return 'none (left to the browser)';
      if ('body' in response) return response.body;
      return 'from' in response ? `server ${response.status}` : 'network error';
    },
  };
}

// ─── Offline page ─────────────────────────────────────────────────────────────

export interface OfflinePageVisit {
  stored?: string | null;
  cookie?: string | null;
  browserLanguages?: string[];
  /** navigator.onLine when the page opens; false (no connection) unless stated. */
  online?: boolean;
}

export interface OfflinePage {
  lang: string;
  title: string;
  description: string;
  retry: string;
  reloads: number;
  pressRetry(): void;
  comeOnline(): void;
}

function readOfflinePage(): string {
  return readFileSync(OFFLINE_PAGE_PATH, 'utf8');
}

/** The per-locale texts embedded in public/offline.html. */
export function offlinePageMessages(): Record<string, Record<string, string>> {
  const match = readOfflinePage().match(/<script type="application\/json" id="offline-messages">([\s\S]*?)<\/script>/);
  if (!match) throw new Error('public/offline.html has no #offline-messages JSON block');
  return JSON.parse(match[1]);
}

/** Runs the inline script of public/offline.html against a fake browser. */
export function showOfflinePage({ stored = null, cookie = null, browserLanguages = [], online = false }: OfflinePageVisit = {}): OfflinePage {
  const html = readOfflinePage();
  const script = html.match(/<script>([\s\S]*?)<\/script>/);
  const json = html.match(/<script type="application\/json" id="offline-messages">([\s\S]*?)<\/script>/);
  if (!script || !json) throw new Error('public/offline.html is missing its inline script or messages');

  const clickListeners: Listener[] = [];
  const windowListeners: Record<string, Listener[]> = {};
  let reloads = 0;
  const element = () => ({ textContent: '' });
  const elements: Record<string, { textContent: string; addEventListener?: (t: string, fn: Listener) => void }> = {
    'offline-messages': { textContent: json[1] },
    'offline-title': element(),
    'offline-description': element(),
    'offline-retry': {
      textContent: '',
      addEventListener: (type, fn) => {
        if (type === 'click') clickListeners.push(fn);
      },
    },
  };
  const document = {
    getElementById: (id: string) => elements[id] ?? null,
    documentElement: { lang: '' },
    cookie: cookie ? `other=1; sacred-fire-songs-locale=${encodeURIComponent(cookie)}` : 'other=1',
    title: '',
  };
  const context = vm.createContext({
    document,
    localStorage: { getItem: (key: string) => (key === 'sacred-fire-songs-locale' ? stored : null) },
    navigator: { languages: browserLanguages, language: browserLanguages[0] ?? '', onLine: online },
    location: { reload: () => void reloads++ },
    addEventListener: (type: string, fn: Listener) => {
      (windowListeners[type] ??= []).push(fn);
    },
  });
  vm.runInContext(script[1], context, { filename: 'public/offline.html' });

  return {
    lang: document.documentElement.lang,
    title: elements['offline-title'].textContent,
    description: elements['offline-description'].textContent,
    retry: elements['offline-retry'].textContent,
    get reloads() {
      return reloads;
    },
    pressRetry: () => clickListeners.forEach((fn) => fn({})),
    comeOnline: () => (windowListeners.online ?? []).forEach((fn) => fn({})),
  };
}
