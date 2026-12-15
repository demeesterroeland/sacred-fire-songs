// Story 8.1.6 (#712) — testing/bdd/features/mcp/mcp-song-version.feature
import { After, Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { callSongTool } from '../../../support/mcpSongSession';
import { profileIdByEmail, seedDb } from '../../support/db';
import { callTool, commit, st } from './mcp-endpoint.steps';

const SONG_ID = '11111111-1111-1111-1111-111111111111';
const SONG = {
  [SONG_ID]: {
    title: 'Agua de estrellas',
    song_versions: [
      {
        id: '22222222-2222-2222-2222-222222222222',
        key: 'G',
        capo: 0,
        content_chordpro: '{title: Agua de estrellas}\n{start_of_chorus}\n[G]Agua [C]de [D]luz\n{end_of_chorus}',
      },
    ],
  },
};

interface VersionState {
  songs?: Record<string, unknown>;
  content?: string;
  /** The role of the token owner; without it the client has no token. */
  role?: string;
  refusal?: string;
  version?: { songId: string; versionId: string };
  views?: string[];
  redirects?: Record<string, string>;
  answer?: Record<string, unknown>;
}
const states = new WeakMap<object, VersionState>();
const state = (world: object): VersionState => {
  let s = states.get(world);
  if (!s) states.set(world, (s = {}));
  return s;
};

// ---- @unit -----------------------------------------------------------------------------------------------------------

Given('a public song in G with chords G C D', function (this: object) {
  state(this).songs = SONG;
});

async function askVersion(world: object, name: string, args: Record<string, unknown>): Promise<void> {
  const s = state(world);
  const { isError, text } = await callSongTool(s.songs!, name, { id: SONG_ID, ...args }, s.role);
  assert.equal(isError, false, text);
  s.content = (JSON.parse(text) as { content: string }).content;
}

Given('the client belongs to a user with the role {string}', function (this: object, role: string) {
  state(this).role = role;
});

When('that client asks to transpose by {int} semitones', async function (this: object, semitones: number) {
  const s = state(this);
  const { isError, text } = await callSongTool(s.songs!, 'get_song_version', { id: SONG_ID, transpose: semitones }, s.role);
  assert.equal(isError, true, text);
  s.refusal = text;
});

Given('a client without a token', function (this: object) {
  delete state(this).role;
});

Then('the transpose is refused as {string}', function (this: object, code: string) {
  assert.ok(state(this).refusal!.startsWith(`${code}: `), state(this).refusal);
});

When('a client calls {string} with transpose to {string}', async function (this: object, name: string, key: string) {
  await askVersion(this, name, { transpose: key });
});

When('a client calls {string} with format {string}', async function (this: object, name: string, format: string) {
  await askVersion(this, name, { format });
});

When(
  'a client calls {string} with transpose to {string} and a capo on fret {int}',
  async function (this: object, name: string, key: string, capo: number) {
    await askVersion(this, name, { transpose: key, capo });
  }
);

Then(/^the chords are ([A-G][^ ]*) ([A-G][^ ]*) ([A-G][^ ]*)$/, function (this: object, one: string, two: string, three: string) {
  const chords = [...state(this).content!.matchAll(/\[([^\]]+)\]/g)].map((match) => match[1]);
  assert.deepEqual(chords, [one, two, three]);
});

Then('the result contains no chords or ChordPro directives', function (this: object) {
  assert.equal(state(this).content, 'Chorus\nAgua de luz');
});

const OLD_SONG_ID = '55555555-5555-5555-5555-555555555555';

Given('an old song id that was linked into that song', function (this: object) {
  state(this).redirects = { [OLD_SONG_ID]: SONG_ID };
});

When('a client calls {string} with that old id', async function (this: object, name: string) {
  const s = state(this);
  const { isError, text } = await callSongTool(s.songs!, name, { id: OLD_SONG_ID }, null, s.redirects);
  assert.equal(isError, false, text);
  s.answer = JSON.parse(text) as Record<string, unknown>;
});

Then('it gets the lyrics of that song, which says it was redirected from the old id', function (this: object) {
  const { id, redirectedFrom, content } = state(this).answer!;
  assert.deepEqual({ id, redirectedFrom }, { id: SONG_ID, redirectedFrom: OLD_SONG_ID });
  assert.match(content as string, /Agua/);
});

// ---- @seed -----------------------------------------------------------------------------------------------------------

After({ tags: '@story-8.1.6 and @seed' }, async function (this: object) {
  const s = st(this);
  for (const [name, value] of Object.entries(s.env ?? {})) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  if (s.tokenHash) await commit('DELETE FROM public.personal_access_tokens WHERE token_hash = $1', [s.tokenHash]);
});

async function seededVersion(world: object, where: string, params: unknown[] = []) {
  const db = await seedDb();
  const { rows } = await db.query<{ songId: string; versionId: string }>(
    `SELECT c.id AS "songId", v.id AS "versionId"
       FROM public.compositions c JOIN public.song_versions v ON v.composition_id = c.id
      WHERE ${where} ORDER BY c.id, v.id LIMIT 1`,
    params
  );
  assert.ok(rows[0], `the seed should hold a version where ${where}`);
  return (state(world).version = rows[0]);
}

const uriOf = ({ songId, versionId }: { songId: string; versionId: string }) =>
  `sfs://songs/${songId}/versions/${versionId}`;

When('the client asks for a version of a private song of another member', async function (this: object) {
  const { songId, versionId } = await seededVersion(this, 'NOT c.is_public AND c.owner_id <> $1', [
    await profileIdByEmail('member@sfs.example'),
  ]);
  st(this).answer = await callTool(st(this).client!, 'get_song_version', { id: songId, versionId });
});

Then('the resource of that version is {string}', async function (this: object, message: string) {
  await assert.rejects(st(this).client!.readResource({ uri: uriOf(state(this).version!) }), {
    message: `MCP error -32602: ${message}`,
  });
});

/** Committed rows, so a view written over the API would show. */
async function viewsOf(email: string): Promise<string[]> {
  const db = await seedDb();
  const { rows } = await db.query<{ view: string }>(
    `SELECT song_id || ' ' || viewed_at AS view FROM public.song_views WHERE user_id = $1 ORDER BY 1`,
    [await profileIdByEmail(email)]
  );
  return rows.map(({ view }) => view);
}

When('the client asks for a public song transposed by {int} semitones', async function (this: object, semitones: number) {
  const { songId, versionId } = await seededVersion(this, "c.is_public AND v.content_chordpro LIKE '%[%'");
  st(this).answer = await callTool(st(this).client!, 'get_song_version', { id: songId, versionId, transpose: semitones });
});

Then('the transposed song is given', function (this: object) {
  assert.equal(st(this).answer!.isError, false, st(this).answer!.text);
});

When('the client reads a version of a public song as a tool, a resource and a prompt', async function (this: object) {
  const s = state(this);
  const { client } = st(this);
  s.views = await viewsOf('member@sfs.example');
  const version = await seededVersion(this, 'c.is_public');
  const answer = await callTool(client!, 'get_song_version', { id: version.songId, versionId: version.versionId });
  assert.equal(answer.isError, false, answer.text);
  assert.ok((await client!.readResource({ uri: uriOf(version) })).contents.length === 1);
  const prompt = await client!.getPrompt({ name: 'explain_song', arguments: { id: version.songId } });
  assert.equal(prompt.messages.length, 1);
});

Then('the recently viewed songs of {string} are unchanged', async function (this: object, email: string) {
  assert.deepEqual(await viewsOf(email), state(this).views);
});
