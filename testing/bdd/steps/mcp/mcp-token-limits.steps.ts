// Story 8.1.7 (#713) — testing/bdd/features/mcp/mcp-token-limits.feature
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';

/** The rows of the scenario: another member's things (`other`) and the token owner's own ones (`mine`). */
type Fixture = {
  me: string; other: string; song: string; version: string; theirPlaylist: string; myPlaylist: string;
  myDraft: string; mySong: string; myRecording: string;
};

/** Each change returns the rows it changed. */
const CHANGES: Record<string, (f: Fixture) => string> = {
  "rename another member's public playlist": (f) =>
    `UPDATE public.playlists SET title = 'Changed' WHERE id = '${f.theirPlaylist}' RETURNING id`,
  "add a song to another member's playlist": (f) =>
    `INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
     VALUES ('${f.theirPlaylist}', '${f.version}', 0) RETURNING id`,
  "add a song to another member's public playlist": (f) =>
    `INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
     VALUES ('${f.theirPlaylist}', '${f.version}', 0) RETURNING id`,
  "change another member's name": (f) => `UPDATE public.profiles SET full_name = 'Changed' WHERE id = '${f.other}' RETURNING id`,
  "change another member's notifications": (f) =>
    `UPDATE public.profiles SET email_notifications = NOT email_notifications WHERE id = '${f.other}' RETURNING id`,
  'publish their own song': (f) => `UPDATE public.compositions SET is_public = true WHERE id = '${f.myDraft}' RETURNING id`,
  'unpublish their own song': (f) => `UPDATE public.compositions SET is_public = false WHERE id = '${f.mySong}' RETURNING id`,
  'rename their own recording': (f) =>
    `UPDATE public.user_recordings SET recording_name = 'Changed' WHERE id = '${f.myRecording}' RETURNING id`,
  'publish their own recording': (f) =>
    `UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = true
      WHERE id = '${f.myRecording}' RETURNING id`,
  'share their own recording': (f) =>
    `INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES ('${f.myRecording}', '${f.other}') RETURNING id`,
  'delete their own recording': (f) => `DELETE FROM public.user_recordings WHERE id = '${f.myRecording}' RETURNING id`,
  'delete their own playlist': (f) => `DELETE FROM public.playlists WHERE id = '${f.myPlaylist}' RETURNING id`,
};

type State = { me?: string; sql?: string; changed?: number };
const states = new WeakMap<object, State>();
const st = (world: object): State => {
  let s = states.get(world);
  if (!s) states.set(world, (s = {}));
  return s;
};

async function fixture(me: string, change: string): Promise<Fixture> {
  const db = await seedDb();
  const one = async (sql: string, params: unknown[]) => (await db.query<{ id: string }>(sql, params)).rows[0].id;
  const other = await profileIdByEmail('expert@sfs.example');
  const songOf = (owner: string, isPublic: boolean) =>
    one(`INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('BDD 713', $1, $2) RETURNING id`, [owner, isPublic]);
  const song = await songOf(other, true);
  const version = await one(
    `INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id) VALUES ($1, 'bdd', $2) RETURNING id`,
    [song, other]
  );
  const playlist = (owner: string, isPublic: boolean) =>
    one(`INSERT INTO public.playlists (owner_id, title, is_public) VALUES ($1, 'BDD 713', $2) RETURNING id`, [owner, isPublic]);
  const mySong = await songOf(me, true);
  const myVersion = await one(
    `INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id) VALUES ($1, 'bdd', $2) RETURNING id`,
    [mySong, me]
  );
  const myRecording = await one(
    `INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path)
     VALUES ($1, $2, 'BDD 713', $3) RETURNING id`,
    // The file of a recording is in its owner's folder (#753).
    [me, myVersion, `${me}/bdd-713.webm`]
  );
  return {
    me,
    other,
    song,
    version,
    theirPlaylist: await playlist(other, change.includes('public')),
    myPlaylist: await playlist(me, false),
    myDraft: await songOf(me, false),
    mySong,
    myRecording,
  };
}

/** Runs `sql` with the claims a token session carries (`sfs_pat`), as the Supabase API would. */
async function queryAsToken(userId: string, sql: string): Promise<unknown[]> {
  const db = await seedDb();
  await db.query('SAVEPOINT as_token');
  try {
    const claims = {
      sub: userId,
      role: 'authenticated',
      sfs_pat: { id: '71300000-0000-4000-8000-0000000000bd', scopes: ['songs:read', 'library:read', 'library:write', 'songs:write'] },
    };
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)]);
    await db.query('SET LOCAL ROLE authenticated');
    return (await db.query(sql)).rows;
  } finally {
    await db.query('ROLLBACK TO SAVEPOINT as_token');
  }
}

Given('{string} uses an access token with every scope', async function (email: string) {
  st(this).me = await profileIdByEmail(email);
});

When(/^that token session tries to (.+)$/, async function (change: string) {
  const s = st(this);
  assert.ok(CHANGES[change], `unknown change "${change}"`);
  s.sql = CHANGES[change](await fixture(s.me!, change));
  try {
    s.changed = (await queryAsToken(s.me!, s.sql)).length;
  } catch (error) {
    // 42501: row-level security or a guard refused the write.
    assert.equal((error as { code?: string }).code, '42501', (error as Error).message);
    s.changed = 0;
  }
});

Then('nothing is changed', function () {
  assert.equal(st(this).changed, 0);
});

Then('the same change still works for {string} in the browser', async function (email: string) {
  const changed = await queryAsUser(await profileIdByEmail(email), st(this).sql!);
  assert.equal(changed.length, 1);
});
