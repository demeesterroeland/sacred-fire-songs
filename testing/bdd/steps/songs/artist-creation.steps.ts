import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { profileIdByEmail, queryAsAnon, seedDb } from '../../support/db';
import { SEEDED_EMAILS } from '../admin/access-policies.steps';

/**
 * Steps for testing/bdd/features/songs/artist-creation.feature (Story 7.1.12, #751). Fixtures are written by the
 * scenario's superuser connection; the save runs as the seeded member (row-level security applies) inside the
 * scenario's rolled-back transaction.
 */

interface ArtistState {
  songId: string;
  /** The artists linked to the song after the save: id and name. */
  linked?: { id: string; name: string; slug: string }[];
  /** Fixture artists by name. */
  fixtures: Map<string, string>;
  error?: unknown;
}

const states = new WeakMap<object, ArtistState>();
function state(world: object): ArtistState {
  const s = states.get(world);
  assert.ok(s, 'Background did not create the song');
  return s;
}

async function artistsParentId(): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(`SELECT id FROM public.categories WHERE slug = 'artists'`);
  if (rows[0]) return rows[0].id;
  const inserted = await db.query<{ id: string }>(
    `INSERT INTO public.categories (name, slug, emoji) VALUES ('Artists', 'artists', '👤') RETURNING id`
  );
  return inserted.rows[0].id;
}

/** The artist `name` under Artists: the seeded one when it exists (exact name), otherwise a new fixture. */
async function createArtist(world: object, name: string, slug: string): Promise<void> {
  const db = await seedDb();
  const parentId = await artistsParentId();
  const existing = await db.query<{ id: string }>(
    'SELECT id FROM public.categories WHERE parent_id = $1 AND name = $2',
    [parentId, name]
  );
  if (existing.rows[0]) {
    state(world).fixtures.set(name, existing.rows[0].id);
    return;
  }
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.categories (name, slug, emoji, parent_id) VALUES ($1, $2, '👤', $3) RETURNING id`,
    [name, slug, parentId]
  );
  state(world).fixtures.set(name, rows[0].id);
}

Given('the member owns a song without artists', async function (this: object) {
  const db = await seedDb();
  const owner = await profileIdByEmail(SEEDED_EMAILS.member);
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('BDD artist song', $1, false) RETURNING id`,
    [owner]
  );
  states.set(this, { songId: rows[0].id, fixtures: new Map() });
});

Given('the artists {string} and {string}', async function (this: object, a: string, b: string) {
  await createArtist(this, a, 'artist-bdd-751-a');
  await createArtist(this, b, 'artist-bdd-751-b');
});

Given('the artist {string} exists with the slug {string}', async function (this: object, name: string, slug: string) {
  await createArtist(this, name, slug);
});

Given('the artist {string} exists', async function (this: object, name: string) {
  await createArtist(this, name, `artist-bdd-751-${Buffer.from(name).toString('hex')}`);
});

/**
 * Saves the song's artists the way the song form does: find or create the artist categories, then link them.
 * Runs in a savepoint as the member, so row-level security applies; the outcome is read before rolling back.
 */
When('the member saves the song with the artist {string}', async function (this: object, name: string) {
  const s = state(this);
  const db = await seedDb();
  const member = await profileIdByEmail(SEEDED_EMAILS.member);
  await db.query('SAVEPOINT artist_save');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [
      JSON.stringify({ sub: member, role: 'authenticated' }),
    ]);
    await db.query('SET LOCAL ROLE authenticated');
    const ids = await db.query<{ ids: string[] }>('SELECT public.fn_ensure_artist_categories($1::text[]) AS ids', [
      [name],
    ]);
    await db.query(
      'INSERT INTO public.song_category_map (song_id, category_id) SELECT $1, unnest($2::uuid[])',
      [s.songId, ids.rows[0].ids]
    );
    const linked = await db.query<{ id: string; name: string; slug: string }>(
      `SELECT c.id, c.name, c.slug FROM public.song_category_map m JOIN public.categories c ON c.id = m.category_id
        WHERE m.song_id = $1 ORDER BY c.name`,
      [s.songId]
    );
    s.linked = linked.rows;
  } catch (error) {
    s.error = error;
  } finally {
    await db.query('ROLLBACK TO SAVEPOINT artist_save');
  }
});

When('a guest asks for the artist {string}', async function (this: object, name: string) {
  const s = state(this);
  try {
    await queryAsAnon('SELECT public.fn_ensure_artist_categories($1::text[]) AS ids', [[name]]);
  } catch (error) {
    s.error = error;
  }
});

Then('the song lists exactly the artist {string}', function (this: object, name: string) {
  const s = state(this);
  assert.deepEqual(
    s.linked?.map((a) => a.name),
    [name],
    `the save failed: ${(s.error as Error | undefined)?.message ?? 'no error'}`
  );
});

Then('the artist {string} is not linked to the song', function (this: object, name: string) {
  const s = state(this);
  const fixtureId = s.fixtures.get(name);
  assert.ok(fixtureId, `no fixture artist ${name}`);
  assert.ok(!s.linked?.some((a) => a.id === fixtureId), `${name} was linked`);
});

Then('there is still one artist named like {string}', function (this: object, name: string) {
  const s = state(this);
  assert.deepEqual(
    s.linked?.map((a) => a.id),
    [s.fixtures.get(name)],
    'the existing artist was not reused'
  );
});

Then("the new artist's slug starts with {string}", function (this: object, prefix: string) {
  const s = state(this);
  const artist = s.linked?.[0];
  assert.ok(artist, 'no artist linked');
  assert.ok(artist.slug.startsWith(prefix), `slug ${artist.slug} does not start with ${prefix}`);
});

Then("the new artist's slug is the same when the name is saved again", async function (this: object) {
  const s = state(this);
  const first = s.linked?.[0];
  assert.ok(first, 'no artist linked');
  assert.match(first.slug, /^artist-[a-z0-9-]+$/, `slug ${first.slug} is not a URL-friendly artist slug`);
  // Saved again from scratch (the first save was rolled back), the name gets the same slug.
  const db = await seedDb();
  const member = await profileIdByEmail(SEEDED_EMAILS.member);
  await db.query('SAVEPOINT artist_again');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [
      JSON.stringify({ sub: member, role: 'authenticated' }),
    ]);
    await db.query('SET LOCAL ROLE authenticated');
    // Two statements: a statement does not see rows inserted by a function it calls.
    const ids = await db.query<{ ids: string[] }>('SELECT public.fn_ensure_artist_categories($1::text[]) AS ids', [
      [first.name],
    ]);
    const { rows } = await db.query<{ slug: string }>('SELECT slug FROM public.categories WHERE id = $1', [
      ids.rows[0].ids[0],
    ]);
    assert.equal(rows[0]?.slug, first.slug);
  } finally {
    await db.query('ROLLBACK TO SAVEPOINT artist_again');
  }
});

Then('the request is refused', function (this: object) {
  const s = state(this);
  assert.equal((s.error as { code?: string } | undefined)?.code, '42501', `expected a refusal, got ${String(s.error)}`);
});
