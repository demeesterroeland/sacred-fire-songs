// Story 8.1.7 (#713) — testing/bdd/features/mcp/mcp-library.feature
import { After, Given, Then, When } from '@cucumber/cucumber';
import type { Client } from '@modelcontextprotocol/sdk/client/index.js';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import type pg from 'pg';
import { POST } from '@/app/api/mcp/route';
import { hashPatToken } from '@/lib/mcp/token';
import { isLocalUrl, localClient, LOCAL_DATABASE_URL } from '../../../../scripts/db/lib/localDatabase.mjs';
import { connectMcpClient } from '../../../support/mcpClient';

type Answer = { isError: boolean; text: string; status?: number };
interface LibraryState {
  me?: string;
  other?: string;
  client?: Client;
  answer?: Answer;
  /** Names used in the feature → ids in the database. */
  songs: Map<string, string>;
  playlists: Map<string, string>;
  /** Accounts made for the scenario, removed after it. */
  accounts: string[];
  env?: Record<string, string | undefined>;
}
const states = new WeakMap<object, LibraryState>();
const st = (world: object): LibraryState => {
  let s = states.get(world);
  if (!s) states.set(world, (s = { songs: new Map(), playlists: new Map(), accounts: [] }));
  return s;
};

const names = (list: string) => list.split(',').map((name) => name.trim()).filter(Boolean);

/** Commits: the API reads over its own connection and cannot see a rolled-back transaction. */
async function db<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
  const client = localClient({ connectionString: process.env.DATABASE_URL ?? LOCAL_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query<T>(sql, params)).rows;
  } finally {
    await client.end();
  }
}

const ENABLED_ENV = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'MCP_ENABLED'];

function enableMcp(s: LibraryState): void {
  s.env ??= Object.fromEntries(ENABLED_ENV.map((name) => [name, process.env[name]]));
  const local = (name: string): string => {
    const value = process.env[name];
    assert.ok(value, `${name} must be set for the MCP @seed scenarios (see TESTING.md, "Run the tests")`);
    return value;
  };
  const url = local('NEXT_PUBLIC_SUPABASE_URL_DEV');
  assert.ok(isLocalUrl(url), 'the MCP @seed scenarios only use a Supabase API on this machine');
  local('SUPABASE_SECRET_KEY');
  local('SUPABASE_JWT_SECRET');
  process.env.NEXT_PUBLIC_SUPABASE_URL = url;
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = local('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV');
  process.env.MCP_ENABLED = 'true';
}

async function account(s: LibraryState, role: string): Promise<string> {
  const id = randomUUID();
  s.accounts.push(id);
  await db(
    `INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, created_at, updated_at)
     VALUES ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, now(), now(), now())`,
    [id, `bdd-713-${id}@sfs.example`]
  );
  await db(
    `INSERT INTO public.profiles (id, email, role) VALUES ($1, $2, $3)
     ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role`,
    [id, `bdd-713-${id}@sfs.example`, role]
  );
  return id;
}

const otherMember = async (s: LibraryState) => (s.other ??= await account(s, 'member'));

/** The id of the public song `title` (another member's), made once per scenario with one version. */
async function song(s: LibraryState, title: string): Promise<string> {
  const known = s.songs.get(title);
  if (known) return known;
  const owner = await otherMember(s);
  const [{ id }] = await db<{ id: string }>(
    `INSERT INTO public.compositions (title, owner_id, is_public) VALUES ($1, $2, true) RETURNING id`,
    [title, owner]
  );
  await db(`INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id) VALUES ($1, 'bdd', $2)`, [
    id,
    owner,
  ]);
  s.songs.set(title, id);
  return id;
}

async function playlist(s: LibraryState, owner: string, name: string, isPublic: boolean, songs: string[]): Promise<void> {
  const [{ id }] = await db<{ id: string }>(
    `INSERT INTO public.playlists (owner_id, title, is_public) VALUES ($1, $2, $3) RETURNING id`,
    [owner, name, isPublic]
  );
  s.playlists.set(name, id);
  for (const [index, title] of songs.entries()) {
    await db(
      `INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
       SELECT $1, v.id, $3 FROM public.song_versions v WHERE v.composition_id = $2`,
      [id, await song(s, title), index]
    );
  }
}

async function call(s: LibraryState, name: string, args: Record<string, unknown> = {}): Promise<Answer> {
  try {
    const result = await s.client!.callTool({ name, arguments: args });
    s.answer = { isError: result.isError === true, text: (result.content as { text: string }[])[0].text };
  } catch (error) {
    // The SDK client throws for an HTTP refusal (401, 403).
    s.answer = { isError: true, text: (error as Error).message, status: (error as { code?: number }).code };
  }
  return s.answer;
}

/** The data of the last answer, which must not be an error. */
function data<T>(s: LibraryState): T {
  assert.equal(s.answer!.isError, false, s.answer!.text);
  return JSON.parse(s.answer!.text) as T;
}

type ListedPlaylist = { id: string; name: string; owned_by_me: boolean };
type OpenPlaylist = {
  playlist: { id: string; name: string; visibility: string; owned_by_me: boolean; url: string };
  items: { song_id: string | null; title: string | null }[];
};

After({ tags: '@mcp-library' }, async function (this: object) {
  const s = st(this);
  for (const [name, value] of Object.entries(s.env ?? {})) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  if (!s.accounts.length) return;
  // Songs first (no cascade from profiles); playlists, tokens and views go with the account.
  await db('DELETE FROM public.compositions WHERE owner_id = ANY($1)', [s.accounts]);
  await db('DELETE FROM public.profiles WHERE id = ANY($1)', [s.accounts]);
  await db('DELETE FROM auth.users WHERE id = ANY($1)', [s.accounts]);
});

Given(
  /^a library (member|admin) whose client has the scopes "([^"]+)"$/,
  async function (this: object, role: string, scopes: string) {
    const s = st(this);
    enableMcp(s);
    s.me = await account(s, role);
    const token = `sfs_pat_${randomBytes(24).toString('hex')}`;
    await db(
      `INSERT INTO public.personal_access_tokens (owner_id, name, token_hash, token_prefix, scopes, expires_at)
       VALUES ($1, 'BDD 8.1.7', $2, left($3, 16), $4, now() + interval '1 day')`,
      [s.me, hashPatToken(token), token, names(scopes)]
    );
    s.client = await connectMcpClient(POST, token);
  }
);

Given('my playlist {string} holds the songs {string}', async function (this: object, name: string, songs: string) {
  const s = st(this);
  await playlist(s, s.me!, name, false, names(songs));
});

Given(
  /^another member has the (public|private) playlist "([^"]+)" with the songs "([^"]+)"$/,
  async function (this: object, visibility: string, name: string, songs: string) {
    const s = st(this);
    await playlist(s, await otherMember(s), name, visibility === 'public', names(songs));
  }
);

When('the client lists the playlists', async function (this: object) {
  await call(st(this), 'list_playlists', { limit: 50 });
});

/** The listed playlists that this scenario made; the seed may hold public playlists of its own. */
function listed(s: LibraryState): ListedPlaylist[] {
  const ids = new Set(s.playlists.values());
  return data<{ items: ListedPlaylist[] }>(s).items.filter((item) => ids.has(item.id));
}

Then('of those playlists it gets {string}', function (this: object, expected: string) {
  assert.deepEqual(listed(st(this)).map((item) => item.name).sort(), names(expected).sort());
});

Then('{string} is mine and {string} is read-only', function (this: object, mine: string, shared: string) {
  const byName = new Map(listed(st(this)).map((item) => [item.name, item.owned_by_me]));
  assert.equal(byName.get(mine), true);
  assert.equal(byName.get(shared), false);
});

When('the client opens the playlist {string}', async function (this: object, name: string) {
  const s = st(this);
  await call(s, 'get_playlist', { playlist_id: s.playlists.get(name) });
});

Then('it gets the songs {string} in that order', function (this: object, expected: string) {
  assert.deepEqual(data<OpenPlaylist>(st(this)).items.map((item) => item.title), names(expected));
});

Then('the answer links to the playlist {string}', function (this: object, name: string) {
  const s = st(this);
  const { url } = data<OpenPlaylist>(s).playlist;
  assert.ok(url.endsWith(`/library/playlists/${s.playlists.get(name)}`), url);
});

Then('the tool answers {string}', function (this: object, text: string) {
  const { answer } = st(this);
  assert.deepEqual({ isError: answer!.isError, text: answer!.text }, { isError: true, text });
});

// ---- create_playlist ------------------------------------------------------------------------------------------------

/** Calls create_playlist and remembers the id of the new playlist under its name. */
async function create(s: LibraryState, args: { name: string; description?: string; visibility?: string }): Promise<void> {
  const answer = await call(s, 'create_playlist', args);
  if (!answer.isError) s.playlists.set(args.name, (JSON.parse(answer.text) as OpenPlaylist).playlist.id);
}

const myPlaylists = (s: LibraryState) =>
  db<{ title: string; description: string | null; is_public: boolean }>(
    'SELECT title, description, is_public FROM public.playlists WHERE owner_id = $1 ORDER BY title',
    [s.me]
  );

When('the client creates the playlist {string}', async function (this: object, name: string) {
  await create(st(this), { name });
});

When(
  'the client creates the playlist {string} described as {string}',
  async function (this: object, name: string, description: string) {
    await create(st(this), { name, description });
  }
);

When('the client creates a public playlist {string}', async function (this: object, name: string) {
  await create(st(this), { name, visibility: 'public' });
});

Then(
  'I have a private playlist {string} described as {string}',
  async function (this: object, name: string, description: string) {
    assert.deepEqual(await myPlaylists(st(this)), [{ title: name, description, is_public: false }]);
  }
);

Then('{string} is stored as public', async function (this: object, name: string) {
  assert.equal((await myPlaylists(st(this))).find((row) => row.title === name)?.is_public, true);
});

Then('the call is refused for its scope', function (this: object) {
  const { answer } = st(this);
  assert.equal(answer!.status, 403, answer!.text);
  assert.match(answer!.text, /insufficient scope/);
});

Then('I have no playlist', async function (this: object) {
  assert.deepEqual(await myPlaylists(st(this)), []);
});

// ---- add_to_playlist ------------------------------------------------------------------------------------------------

Given('the songs {string} exist', async function (this: object, titles: string) {
  for (const title of names(titles)) await song(st(this), title);
});

const songIds = (s: LibraryState, titles: string) => names(titles).map((title) => s.songs.get(title)!);

/** Calls a tool that changes the songs of one of the scenario's playlists. */
const change = (s: LibraryState, tool: string, name: string, song_ids: string[]) =>
  call(s, tool, { playlist_id: s.playlists.get(name), song_ids });

When('the client adds {string} to {string}', async function (this: object, titles: string, name: string) {
  const s = st(this);
  await change(s, 'add_to_playlist', name, songIds(s, titles));
});

When('the client adds {string} and an unknown song to {string}', async function (this: object, titles: string, name: string) {
  const s = st(this);
  await change(s, 'add_to_playlist', name, [...songIds(s, titles), randomUUID()]);
});

/** The titles in the playlist, as the database holds them. */
const storedSongs = async (s: LibraryState, name: string) =>
  (
    await db<{ title: string }>(
      `SELECT c.title FROM public.playlist_items i
         JOIN public.song_versions v ON v.id = i.song_version_id
         JOIN public.compositions c ON c.id = v.composition_id
        WHERE i.playlist_id = $1 ORDER BY i.order_index, i.created_at`,
      [s.playlists.get(name)]
    )
  ).map((row) => row.title);

Then('I have a private playlist {string} holding {string}', async function (this: object, name: string, titles: string) {
  const s = st(this);
  const mine = (await myPlaylists(s)).find((row) => row.title === name);
  assert.equal(mine?.is_public, false);
  assert.deepEqual(await storedSongs(s, name), names(titles));
});

Then('{string} still holds {string}', async function (this: object, name: string, titles: string) {
  assert.deepEqual(await storedSongs(st(this), name), names(titles));
});

// ---- remove_from_playlist -------------------------------------------------------------------------------------------

When('the client removes {string} from {string}', async function (this: object, titles: string, name: string) {
  const s = st(this);
  await change(s, 'remove_from_playlist', name, songIds(s, titles));
});

// ---- reorder_playlist -----------------------------------------------------------------------------------------------

When('the client reorders {string} as {string}', async function (this: object, name: string, titles: string) {
  const s = st(this);
  await change(s, 'reorder_playlist', name, songIds(s, titles));
});

// ---- favourites -----------------------------------------------------------------------------------------------------

const setFavorite = (s: LibraryState, title: string, favorite: boolean) =>
  call(s, 'set_favorite', { song_id: s.songs.get(title), favorite });

When('the client marks {string} as a favourite', async function (this: object, title: string) {
  await setFavorite(st(this), title, true);
});

When('the client unmarks {string} as a favourite', async function (this: object, title: string) {
  await setFavorite(st(this), title, false);
});

When('the client lists the favourites', async function (this: object) {
  await call(st(this), 'list_favorites');
});

Then('the favourites are {string}', function (this: object, titles: string) {
  assert.deepEqual(data<{ items: { title: string }[] }>(st(this)).items.map((item) => item.title), names(titles));
});

Then('the answer links to my favourites', async function (this: object) {
  const s = st(this);
  const rows = await db<{ id: string }>(`SELECT id FROM public.playlists WHERE owner_id = $1 AND title = 'My Favorites'`, [
    s.me,
  ]);
  assert.equal(rows.length, 1);
  const { url } = data<OpenPlaylist>(s).playlist;
  assert.ok(url.endsWith(`/library/playlists/${rows[0].id}`), url);
});

// ---- recently_viewed ------------------------------------------------------------------------------------------------

async function view(s: LibraryState, userId: string, title: string, minutesAgo: number): Promise<void> {
  await db(
    `INSERT INTO public.song_views (user_id, song_id, viewed_at) VALUES ($1, $2, now() - make_interval(mins => $3))`,
    [userId, await song(s, title), minutesAgo]
  );
}

Given('I viewed {string} and later {string}', async function (this: object, first: string, later: string) {
  const s = st(this);
  await view(s, s.me!, first, 20);
  await view(s, s.me!, later, 10);
});

Given('another member viewed {string}', async function (this: object, title: string) {
  const s = st(this);
  await view(s, await otherMember(s), title, 1);
});

When('the client asks what I viewed recently', async function (this: object) {
  await call(st(this), 'recently_viewed');
});

Given('{string} is no longer public', async function (this: object, title: string) {
  await db('UPDATE public.compositions SET is_public = false WHERE id = $1', [st(this).songs.get(title)]);
});

Then('it gets the songs {string} followed by one song without a title', function (this: object, expected: string) {
  assert.deepEqual(data<OpenPlaylist>(st(this)).items.map((item) => item.title), [...names(expected), null]);
});
