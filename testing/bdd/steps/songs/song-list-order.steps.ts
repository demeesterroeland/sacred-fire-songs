// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// How the song list is read: the real server page of /songs (`fetchSongsServer`) and the browser's refresh
// (`fetchAllSongs`, the query of `useSongsQuery`). Only the two Supabase clients, the server translator and the
// client component that receives the list are test doubles.
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import type { Song } from '@/lib/songUtils';
import type { SongBddWorld } from '../../support/world';

const load = createRequire(__filename);

/** `max_rows` of supabase/config.toml: one request never returns more, and says nothing about the rest. */
const MAX_ROWS = 1000;

type Row = Record<string, unknown> & { id: string; created_at: string };

interface ListWorld extends SongBddWorld {
  rows?: Row[];
  lists?: { server: Song[]; browser: Song[] };
}

/** PostgREST for the list queries: the asked order, the keyset `or()` filter of the cursor, `limit` and `max_rows`. */
function postgrest(songs: Row[]) {
  return {
    // A signed-in person: the live list. A guest gets the cached public list (#962, `guestSongs.test.ts`).
    auth: {
      getUser: async () => ({ data: { user: { id: 'person' } } }),
      getSession: async () => ({ data: { session: { user: { id: 'person' } } } }),
    },
    from(table: string) {
      let rows: Row[] = table === 'compositions' ? [...songs] : [];
      const orders: { column: 'id' | 'created_at'; ascending: boolean }[] = [];
      let limit = MAX_ROWS;
      const query = {
        select: () => query,
        // `song_views` of a signed-in person (no rows); the list query itself never filters on equality.
        eq: () => query,
        order: (column: 'id' | 'created_at', options?: { ascending?: boolean }) => {
          orders.push({ column, ascending: options?.ascending ?? true });
          return query;
        },
        or: (filter: string) => {
          const cursor = /^created_at\.lt\.(.+?),and\(created_at\.eq\.(.+?),id\.lt\.(.+)\)$/.exec(filter);
          assert.ok(cursor, `unknown filter: ${filter}`);
          const [, before, same, id] = cursor;
          rows = rows.filter((r) => r.created_at < before || (r.created_at === same && r.id < id));
          return query;
        },
        limit: (count: number) => {
          limit = Math.min(count, MAX_ROWS);
          return query;
        },
        then: (resolve: (result: { data: Row[]; error: null }) => unknown) => {
          rows.sort((a, b) => {
            for (const { column, ascending } of orders) {
              if (a[column] !== b[column]) return (a[column] < b[column]) === ascending ? -1 : 1;
            }
            return 0;
          });
          return Promise.resolve({ data: rows.slice(0, limit), error: null }).then(resolve);
        },
      };
      return query;
    },
  };
}

/** Both loaders of the list, with the doubles in the module cache while they run; the cache is put back afterwards. */
async function loadSongLists(songs: Row[]) {
  const client = postgrest(songs);
  const doubles: Record<string, unknown> = {
    '../../../../lib/supabase/server': { createClient: async () => client },
    '../../../../lib/supabase/client': { createClient: () => client },
    '../../../../lib/i18n/server': { getServerT: async () => (key: string) => key },
    '../../../../lib/playlists/favorites': { fetchFavoriteSongIds: async () => new Set<string>(), fetchFavoritesPlaylistId: async () => null },
    '../../../../app/songs/SongsPageContent': { __esModule: true, default: () => null },
  };
  const reloaded = ['../../../../app/songs/page', '../../../../lib/songs/serverQueries', '../../../../lib/songUtils'];
  const paths = [...Object.keys(doubles), ...reloaded].map((id) => load.resolve(id));
  const before = paths.map((path) => load.cache[path]);
  for (const path of paths) delete load.cache[path];
  for (const [id, exports] of Object.entries(doubles)) {
    const path = load.resolve(id);
    load.cache[path] = { id: path, filename: path, loaded: true, exports } as NodeJS.Module;
  }
  try {
    const page = load('../../../../app/songs/page') as typeof import('../../../../app/songs/page');
    const songUtils = load('../../../../lib/songUtils') as typeof import('../../../../lib/songUtils');
    // The page renders <Suspense><SongsPageContent initialSongs={…} /></Suspense>.
    const rendered = (await page.default()) as { props: { children: { props: { initialSongs: Song[] } } } };
    return { server: rendered.props.children.props.initialSongs, browser: await songUtils.fetchAllSongs() };
  } finally {
    paths.forEach((path, i) => {
      if (before[i]) load.cache[path] = before[i];
      else delete load.cache[path];
    });
  }
}

const songId = (n: number) => `song-${String(n).padStart(5, '0')}`;

Given(
  'more songs than one database request returns, several of them created at the same moment',
  function (this: ListWorld) {
    // Stored oldest first, three to a timestamp: newest first with the id as tie-break is exactly the reverse.
    this.rows = Array.from({ length: MAX_ROWS + 5 }, (_, i) => ({
      id: songId(i),
      title: `Song ${i}`,
      original_author: '',
      is_public: true,
      created_at: new Date(Date.UTC(2026, 0, 1, 0, 0, Math.floor(i / 3))).toISOString(),
      song_versions: [],
      song_category_map: [],
    }));
  }
);

When('the song list is loaded, for the server page and again in the browser', async function (this: ListWorld) {
  this.lists = await loadSongLists(this.rows!);
});

Then('every song is in the list', function (this: ListWorld) {
  for (const [where, list] of Object.entries(this.lists!)) {
    assert.equal(new Set(list.map((s) => s.id)).size, this.rows!.length, `${where} list`);
    assert.equal(list.length, this.rows!.length, `${where} list`);
  }
});

Then('songs are ordered by created_at descending, then id descending', function (this: ListWorld) {
  const expected = this.rows!.map((r) => r.id).reverse();
  for (const [where, list] of Object.entries(this.lists!)) {
    assert.deepEqual(list.map((s) => s.id), expected, `${where} list`);
  }
});
