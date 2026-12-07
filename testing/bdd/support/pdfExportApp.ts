/**
 * Runs the app's own playlist PDF export in Node, for testing/bdd/features/playlists/playlist-pdf-export.feature:
 * the export hook, its server action, the PDF cache, the PDF builder, the language provider and the auth hook are the
 * real modules. Only the edges are test doubles: the two Supabase clients (an in-memory playlist database and an auth
 * session), IndexedDB, the DOM (jsdom) and the browser download.
 *
 * Nothing happens until `startPdfExportApp()` is called, so loading this support file costs other features nothing.
 */
import { createRequire } from 'node:module';
import type { PlaylistExportItem } from '../../../lib/export/exportSong';
import type { Locale } from '../../../lib/i18n';

const load = createRequire(__filename);

export interface PlaylistRow {
  id: string;
  title: string;
  description: string | null;
  owner_id: string;
  is_public: boolean;
}

export type ItemRow = PlaylistExportItem & { playlist_id: string; order_index: number };

export interface Tables {
  playlists: PlaylistRow[];
  playlist_items: ItemRow[];
}

type AuthListener = (event: string) => unknown;

/** What the doubles read: the database, who is signed in and who listens for auth events. */
const backend = {
  tables: { playlists: [], playlist_items: [] } as Tables,
  userId: null as string | null,
  authListeners: new Set<AuthListener>(),
};

/** The server-side Supabase client, reduced to what `getPlaylistSongsForExport` asks of it. */
function serverClient() {
  return {
    auth: { getUser: async () => ({ data: { user: backend.userId ? { id: backend.userId } : null } }) },
    from(table: keyof Tables) {
      let rows = structuredClone(backend.tables[table]) as unknown as Record<string, unknown>[];
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => {
          rows = rows.filter((row) => row[column] === value);
          return query;
        },
        order: (column: string) =>
          Promise.resolve({ data: [...rows].sort((a, b) => Number(a[column]) - Number(b[column])), error: null }),
        maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
      };
      return query;
    },
  };
}

/** The browser Supabase client: like auth-js, `signOut` ends the session, tells every subscriber and waits for them. */
function browserClient() {
  return {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (listener: AuthListener) => {
        backend.authListeners.add(listener);
        return { data: { subscription: { unsubscribe: () => backend.authListeners.delete(listener) } } };
      },
      signOut: async () => {
        backend.userId = null;
        await Promise.all([...backend.authListeners].map((listener) => listener('SIGNED_OUT')));
        return { error: null };
      },
    },
  };
}

/** IndexedDB, reduced to one object store per database with get / put / clear. `stores` is what is on the device. */
function fakeIndexedDb() {
  const stores = new Map<string, Map<unknown, unknown>>();
  const later = (fn: () => void) => setImmediate(fn);
  const open = (name: string) => {
    const db = {
      createObjectStore: (store: string) => void stores.set(`${name}/${store}`, new Map()),
      close: () => {},
      transaction: (store: string) => {
        const entries = stores.get(`${name}/${store}`)!;
        const tx = { oncomplete: null as null | (() => void), onerror: null, error: null, objectStore: () => objectStore };
        const request = (result: () => unknown) => {
          const req = { result: undefined as unknown };
          later(() => {
            req.result = result();
            tx.oncomplete?.();
          });
          return req;
        };
        const objectStore = {
          get: (key: unknown) => request(() => entries.get(key)),
          put: (value: unknown, key: unknown) => request(() => void entries.set(key, value)),
          clear: () => request(() => entries.clear()),
        };
        return tx;
      },
    };
    const req = { result: db, onupgradeneeded: null as null | (() => void), onsuccess: null as null | (() => void), onerror: null };
    later(() => {
      if (![...stores.keys()].some((key) => key.startsWith(`${name}/`))) req.onupgradeneeded?.();
      req.onsuccess?.();
    });
    return req;
  };
  return { indexedDB: { open }, stores };
}

/** The app modules, loaded once with the two Supabase clients replaced; the module cache is put back afterwards. */
function loadApp() {
  const doubles: Record<string, unknown> = {
    '../../../lib/supabase/server': { createClient: async () => serverClient() },
    '../../../lib/supabase/client': { createClient: () => browserClient() },
  };
  const reloaded = ['../../../app/actions/playlistActions', '../../../hooks/usePlaylistPdfExport', '../../../hooks/useAuth'];
  const paths = [...Object.keys(doubles), ...reloaded].map((id) => load.resolve(id));
  const before = paths.map((path) => load.cache[path]);
  for (const path of paths) delete load.cache[path];
  for (const [id, exports] of Object.entries(doubles)) {
    const path = load.resolve(id);
    load.cache[path] = { id: path, filename: path, loaded: true, exports } as NodeJS.Module;
  }
  try {
    return {
      React: load('react') as typeof import('react'),
      rtl: load('@testing-library/react') as typeof import('@testing-library/react'),
      query: load('@tanstack/react-query') as typeof import('@tanstack/react-query'),
      router: load('next/dist/shared/lib/app-router-context.shared-runtime') as { AppRouterContext: import('react').Context<unknown> },
      locale: load('../../../context/LocaleContext') as typeof import('../../../context/LocaleContext'),
      exportHook: load('../../../hooks/usePlaylistPdfExport') as typeof import('../../../hooks/usePlaylistPdfExport'),
      auth: load('../../../hooks/useAuth') as typeof import('../../../hooks/useAuth'),
    };
  } finally {
    paths.forEach((path, i) => {
      if (before[i]) load.cache[path] = before[i];
      else delete load.cache[path];
    });
  }
}

let app: ReturnType<typeof loadApp> | undefined;

const BROWSER_GLOBALS = ['window', 'document', 'navigator', 'localStorage', 'indexedDB', 'IS_REACT_ACT_ENVIRONMENT'] as const;

/**
 * One browser on one device, signed out, visiting `origin`. The PDF cache lives as long as this object, whoever signs
 * in. Call `close()` after the scenario: it gives Node its own globals back.
 */
export function startPdfExportApp(origin: string) {
  // jsdom ships no types.
  const { JSDOM } = load('jsdom') as { JSDOM: new (html: string, options: { url: string }) => { window: Window & typeof globalThis } };
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: origin });
  const idb = fakeIndexedDb();
  const downloads: Blob[] = [];

  const previous = BROWSER_GLOBALS.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const values: Record<(typeof BROWSER_GLOBALS)[number], unknown> = {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    localStorage: dom.window.localStorage,
    indexedDB: idb.indexedDB,
    IS_REACT_ACT_ENVIRONMENT: true,
  };
  for (const name of BROWSER_GLOBALS) Object.defineProperty(globalThis, name, { value: values[name], configurable: true, writable: true });

  const { createObjectURL, revokeObjectURL } = URL;
  URL.createObjectURL = (blob) => {
    downloads.push(blob as Blob);
    return `blob:${origin}/${downloads.length}`;
  };
  URL.revokeObjectURL = () => {};
  // jsdom does not download: a click on the download link only has to not navigate.
  dom.window.document.addEventListener('click', (event) => event.preventDefault());

  backend.tables = { playlists: [], playlist_items: [] };
  backend.userId = null;
  backend.authListeners.clear();

  const restoreGlobals = () => {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    for (const [name, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete (globalThis as Record<string, unknown>)[name];
    }
    dom.window.close();
  };
  try {
    app ??= loadApp();
  } catch (error) {
    restoreGlobals();
    throw error;
  }
  const { React, rtl, query, router, locale, exportHook, auth } = app;

  const wrapper = ({ children }: { children: import('react').ReactNode }) =>
    React.createElement(
      router.AppRouterContext.Provider,
      { value: { refresh: () => {} } },
      React.createElement(
        query.QueryClientProvider,
        { client: new query.QueryClient() },
        React.createElement(locale.LocaleProvider, null, children)
      )
    );

  return {
    tables: backend.tables,
    /** Everything on the device that was downloaded, oldest first. */
    downloads,
    signIn(userId: string) {
      backend.userId = userId;
    },
    /** Number of PDFs kept on the device, for every user together. */
    cachedPdfs: () => [...idb.stores.values()].reduce((count, store) => count + store.size, 0),
    /** The device's storage as it is now; the returned function puts it back. */
    snapshotStorage() {
      const cache = [...idb.stores].map(([name, store]) => [name, new Map(store)] as const);
      const local = Object.entries({ ...dom.window.localStorage }) as [string, string][];
      return () => {
        for (const [name, entries] of cache) idb.stores.set(name, new Map(entries));
        dom.window.localStorage.clear();
        for (const [key, value] of local) dom.window.localStorage.setItem(key, value);
      };
    },
    /** Presses "Export PDF" on a playlist, with the props its page passes, and returns what was downloaded. */
    async exportPlaylist(playlistId: string): Promise<Blob> {
      const row = backend.tables.playlists.find((p) => p.id === playlistId)!;
      const songCount = backend.tables.playlist_items.filter((i) => i.playlist_id === playlistId).length;
      const hook = rtl.renderHook(
        () => exportHook.usePlaylistPdfExport({ playlistId, title: row.title, description: row.description, songCount }),
        { wrapper }
      );
      const before = downloads.length;
      await rtl.act(() => hook.result.current.exportPdf());
      hook.unmount();
      if (downloads.length !== before + 1) throw new Error(`Export of "${row.title}" downloaded ${downloads.length - before} files`);
      return downloads[before];
    },
    /** Picks another interface language, as the language menu does; it is remembered on the device. */
    switchLanguage(next: Locale) {
      const hook = rtl.renderHook(() => locale.useLocale(), { wrapper });
      rtl.act(() => hook.result.current.setLocaleAndPersist(next));
      hook.unmount();
    },
    /**
     * Signs out on this device. Does not wait any longer than the sign-out: the app may leave the page right after it. `menu` is "Sign out" in the account menu;
     * `elsewhere` is any other end of the session ("Sign out everywhere" in Settings), which only reaches the
     * header as the SIGNED_OUT auth event.
     */
    async signOut(how: 'menu' | 'elsewhere') {
      const hook = rtl.renderHook(() => auth.useAuth({ id: backend.userId!, role: 'member' }), { wrapper });
      await rtl.act(async () => {
        if (how === 'menu') await hook.result.current.logout();
        else await browserClient().auth.signOut();
      });
      hook.unmount();
    },
    close: restoreGlobals,
  };
}

export type PdfExportApp = ReturnType<typeof startPdfExportApp>;
