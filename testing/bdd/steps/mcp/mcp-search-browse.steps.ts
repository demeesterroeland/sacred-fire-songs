// Story 8.1.5 (#711) — testing/bdd/features/mcp/mcp-search-browse.feature
import { After, Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { MCP_PAGE_SIZE } from '@/lib/mcp/pagination';
import { askTool, connectToCatalog, SITE } from '../../../support/mcpSession';
import { profileIdByEmail, seedDb } from '../../support/db';
import { commit, st } from './mcp-endpoint.steps';

interface Found {
  total: number;
  nextCursor: string | null;
  items: { id: string; url: string; languages: string[] }[];
}

interface BrowseState {
  found?: Found;
  song?: { id: string; redirectedFrom?: string };
  /** Song A was linked into song B. */
  oldId?: string;
  songId?: string;
  /** Unique word in the titles of the scenario's songs. */
  marker?: string;
  ids?: { public: string; own: string; other: string };
  songbook?: string;
  answers?: Record<'categories' | 'songbooks' | 'book' | 'artists' | 'resource', string>;
  /** Statements that remove what the scenario stored. */
  cleanUp: [string, unknown[]][];
}
const states = new WeakMap<object, BrowseState>();
const browse = (world: object): BrowseState => {
  let s = states.get(world);
  if (!s) states.set(world, (s = { cleanUp: [] }));
  return s;
};

// ---- @unit: the real tools over an in-memory catalog -----------------------------------------------------------------

const language = (name: string) => ({
  categories: { name, slug: name.toLowerCase(), parent: { name: 'Languages', slug: 'languages' } },
});
const catalogSong = (id: string, title: string, languageName: string, lyrics = 'la la') => ({
  id,
  title,
  aliases: [],
  authors: null,
  original_author: null,
  is_public: true,
  created_at: '2026-01-01T00:00:00Z',
  song_versions: [
    { id: `${id}-v1`, version_kind: 'original', content_chordpro: lyrics, melody_notation: null, song_version_sources: [] },
  ],
  song_translations: [],
  song_category_map: [language(languageName)],
});

Given('public songs in Spanish and English about {string}', async function (this: object, theme: string) {
  assert.equal(theme, 'water');
  st(this).client = await connectToCatalog({
    tables: {
      compositions: [
        catalogSong('es-1', 'Agua viva', 'Spanish'),
        catalogSong('es-2', 'Fuego', 'Spanish'),
        catalogSong('en-1', 'River', 'English', 'agua means water'),
      ],
    },
  });
});

Given('a catalog with {int} songs', async function (this: object, count: number) {
  const songs = Array.from({ length: count }, (_, n) => catalogSong(`id-${1000 + n}`, `Song ${1000 + n}`, 'Spanish'));
  st(this).client = await connectToCatalog({ tables: { compositions: songs } });
});

Given('song A was linked as a version of song B', async function (this: object) {
  const s = browse(this);
  s.oldId = randomUUID();
  s.songId = randomUUID();
  st(this).client = await connectToCatalog({
    tables: {
      compositions: [catalogSong(s.songId, 'Song B', 'Spanish')],
      composition_redirects: [{ old_id: s.oldId, new_id: s.songId }],
    },
  });
});

When(
  'a client calls {string} with query {string} and language {string}',
  async function (this: object, tool: string, query: string, languageTag: string) {
    browse(this).found = await askTool<Found>(st(this).client!, tool, { query, language: languageTag });
  }
);

When('a client asks {string} for {int} results', async function (this: object, tool: string, limit: number) {
  browse(this).found = await askTool<Found>(st(this).client!, tool, { limit });
});

When("a client calls {string} with song A's id", async function (this: object, tool: string) {
  browse(this).song = await askTool<{ id: string }>(st(this).client!, tool, { id: browse(this).oldId! });
});

Then('only matching Spanish songs are returned with their web links', function (this: object) {
  const { found } = browse(this);
  assert.deepEqual(
    found!.items.map(({ id, url }) => ({ id, url })),
    [{ id: 'es-1', url: `${SITE}/songs/es-1` }]
  );
});

Then('at most the page-size cap is returned with a cursor for the next page', function (this: object) {
  const { found } = browse(this);
  assert.equal(found!.items.length, MCP_PAGE_SIZE.max);
  assert.ok(found!.nextCursor);
});

Then('song B is returned', function (this: object) {
  const { song, songId, oldId } = browse(this);
  assert.equal(song!.id, songId);
  assert.equal(song!.redirectedFrom, oldId);
});

// ---- @seed: songs stored for the scenario, read through the real route -----------------------------------------------

After({ tags: '@story-8.1.5 and @seed' }, async function (this: object) {
  for (const [sql, params] of browse(this).cleanUp.reverse()) await commit(sql, params);
});

/** A committed public or private song with one version, in Spanish. */
async function storeSong(world: object, title: string, ownerId: string, isPublic: boolean): Promise<string> {
  const id = randomUUID();
  browse(world).cleanUp.push(['DELETE FROM public.compositions WHERE id = $1', [id]]);
  await commit(
    'INSERT INTO public.compositions (id, title, owner_id, is_public, authors) VALUES ($1, $2, $3, $4, $5)',
    [id, title, ownerId, isPublic, [`${browse(world).marker} Author`]]
  );
  await commit(
    `INSERT INTO public.song_versions (composition_id, content_chordpro, key) VALUES ($1, '[Am]agua', 'Am')`,
    [id]
  );
  await commit(
    `INSERT INTO public.song_category_map (song_id, category_id)
     SELECT $1, id FROM public.categories WHERE slug = 'spanish'`,
    [id]
  );
  return id;
}

const marker = () => `Zq711${randomUUID().slice(0, 8)}`;

Given(
  'a public song, a private song of {string} and one of another member, all in Spanish',
  async function (this: object, email: string) {
    const s = browse(this);
    s.marker = marker();
    const member = await profileIdByEmail(email);
    const db = await seedDb();
    const { rows } = await db.query<{ id: string }>(
      `SELECT id FROM public.profiles WHERE id <> $1 AND role <> 'admin' ORDER BY id LIMIT 1`,
      [member]
    );
    assert.ok(rows[0], 'the seed should hold a second member');
    s.ids = {
      public: await storeSong(this, `${s.marker} public`, rows[0].id, true),
      own: await storeSong(this, `${s.marker} own`, member, false),
      other: await storeSong(this, `${s.marker} other`, rows[0].id, false),
    };
  }
);

Given('an old song id that was linked into the public song', async function (this: object) {
  const s = browse(this);
  s.oldId = randomUUID();
  s.songId = s.ids!.public;
  s.cleanUp.push(['DELETE FROM public.composition_redirects WHERE old_id = $1', [s.oldId]]);
  await commit('INSERT INTO public.composition_redirects (old_id, new_id) VALUES ($1, $2)', [s.oldId, s.songId]);
});

When('the client searches for them in the language {string}', async function (this: object, languageTag: string) {
  const s = browse(this);
  s.found = await askTool<Found>(st(this).client!, 'search_songs', { query: s.marker, language: languageTag });
});

const foundIds = (world: object) => browse(world).found!.items.map(({ id }) => id).sort();

Then("it finds the public song and the member's private song only", function (this: object) {
  const { ids } = browse(this);
  assert.deepEqual(foundIds(this), [ids!.public, ids!.own].sort());
});

Then('it finds the public song only', function (this: object) {
  assert.deepEqual(foundIds(this), [browse(this).ids!.public]);
});

Given('a public song printed in a songbook', async function (this: object) {
  const s = browse(this);
  s.marker = marker();
  s.songbook = s.marker.toLowerCase();
  // Clean-up runs backwards: the book goes after the song, whose sources point to it.
  s.cleanUp.push(['DELETE FROM public.songbooks WHERE id = $1', [s.songbook]]);
  s.songId = await storeSong(this, `${s.marker} printed`, await profileIdByEmail('member@sfs.example'), true);
  await commit('INSERT INTO public.songbooks (id, title) VALUES ($1, $2)', [s.songbook, `${s.marker} book`]);
  await commit(
    `INSERT INTO public.song_version_sources (song_version_id, songbook_id, page, is_primary)
     SELECT id, $2, '7', true FROM public.song_versions WHERE composition_id = $1`,
    [s.songId, s.songbook]
  );
});

When(
  'the client lists categories, songbooks and artists, opens the book and reads the song as a resource',
  async function (this: object) {
    const s = browse(this);
    const client = st(this).client!;
    const ask = async (tool: string, args: Record<string, unknown> = {}) =>
      JSON.stringify(await askTool(client, tool, args));
    const { contents } = await client.readResource({ uri: `sfs://songs/${s.songId}` });
    s.answers = {
      categories: await ask('list_categories'),
      songbooks: await ask('list_songbooks', { limit: 50 }),
      book: await ask('get_songbook', { id: s.songbook }),
      artists: await ask('list_artists', { query: s.marker }),
      resource: (contents[0] as { text: string }).text,
    };
  }
);

Then('each answer holds that song or what it belongs to', function (this: object) {
  const { answers, songId, songbook, marker } = browse(this);
  const categories = JSON.parse(answers!.categories) as {
    categories: { slug: string; children: { slug: string; songCount?: number }[] }[];
  };
  const spanish = categories.categories
    .find((group) => group.slug === 'languages')
    ?.children.find((child) => child.slug === 'spanish');
  assert.ok((spanish?.songCount ?? 0) >= 1, answers!.categories);
  assert.ok(answers!.songbooks.includes(songbook!), answers!.songbooks);
  assert.ok(answers!.book.includes(songId!), answers!.book);
  assert.ok(answers!.artists.includes(`${marker} Author`), answers!.artists);
  const resource = JSON.parse(answers!.resource) as { id: string; versions: { sources: { page: string }[] }[] };
  assert.equal(resource.id, songId);
  assert.equal(resource.versions[0].sources[0].page, '7');
});
