import assert from 'node:assert/strict';
import { After, Given, Then, When } from '@cucumber/cucumber';
import type pg from 'pg';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import type { SongBddWorld } from '../../support/world';
import { profileIdByEmail, seedDb } from '../../support/db';
import { OTHER_MEMBER_ID, SEEDED_EMAILS } from '../admin/access-policies.steps';

/**
 * Steps for testing/bdd/features/songs/song-flags.feature (Story 7.1.1, #551). Fixtures and imports are
 * written by the scenario's superuser connection; app saves run as the real `authenticated` role with
 * auth.uid(), and stay in the scenario's rolled-back transaction so the flags can be read afterwards.
 */

interface SongFlagsState {
  songId: string;
  chordsVersionId?: string;
  lyricsVersionId?: string;
  secondSongId?: string;
}

const states = new WeakMap<SongBddWorld, SongFlagsState>();

function state(world: SongBddWorld): SongFlagsState {
  const s = states.get(world);
  assert.ok(s, 'No song fixture was created');
  return s;
}

/** A write as a signed-in account that is kept (released savepoint), unlike queryAsUser which rolls back. */
async function writeAs(userId: string, sql: string, params: unknown[] = []): Promise<number> {
  const db = await seedDb();
  await db.query('SAVEPOINT song_flags_write');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [
      JSON.stringify({ sub: userId, role: 'authenticated' }),
    ]);
    await db.query('SET LOCAL ROLE authenticated');
    const result = await db.query(sql, params);
    await db.query('RESET ROLE');
    await db.query(`SELECT set_config('request.jwt.claims', '', true)`);
    await db.query('RELEASE SAVEPOINT song_flags_write');
    return result.rowCount ?? 0;
  } catch (error) {
    await db.query('ROLLBACK TO SAVEPOINT song_flags_write');
    throw error;
  }
}

const memberId = () => profileIdByEmail(SEEDED_EMAILS.member);

/** A song as the app's insert leaves it: flags at their defaults, nothing computed by the client. */
async function insertSong(title: string, isPublic = false): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.compositions (title, original_author, owner_id, is_public)
     VALUES ($1, 'BDD Flags', $2, $3) RETURNING id`,
    [title, await memberId(), isPublic]
  );
  return rows[0].id;
}

async function insertVersion(
  songId: string,
  name: string,
  content: string,
  contributorId: string,
  extra: { melody_notation?: string } = {}
): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.song_versions (composition_id, version_name, content_chordpro, contributor_id, melody_notation)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [songId, name, content, contributorId, extra.melody_notation ?? null]
  );
  return rows[0].id;
}

async function flagsOf(songId: string): Promise<{ has_chords: boolean; has_melody: boolean }> {
  const db = await seedDb();
  const { rows } = await db.query<{ has_chords: boolean; has_melody: boolean }>(
    'SELECT has_chords, has_melody FROM public.compositions WHERE id = $1',
    [songId]
  );
  assert.ok(rows[0], 'The song does not exist');
  return rows[0];
}

Given('a song of the member with a chords version and a lyrics-only version', async function (this: SongBddWorld) {
  const songId = await insertSong('BDD Flags Song');
  const member = await memberId();
  const chordsVersionId = await insertVersion(songId, 'Original', '[Am]Fire in the [G]night', member);
  const lyricsVersionId = await insertVersion(songId, 'Simplified', 'Fire in the night', member);
  states.set(this, { songId, chordsVersionId, lyricsVersionId });
});

Given('a second song of the member with a lyrics-only version', async function (this: SongBddWorld) {
  const secondSongId = await insertSong('BDD Flags Second Song');
  await insertVersion(secondSongId, 'Standard', 'Only words here', await memberId());
  state(this).secondSongId = secondSongId;
});

Given('a public song of the member with a lyrics-only version by the other member', async function (this: SongBddWorld) {
  // Public, so the other member can read (and so update) their version; the song itself is the member's.
  const songId = await insertSong('BDD Flags Shared Song', true);
  const lyricsVersionId = await insertVersion(songId, 'Other', 'Words of the other member', OTHER_MEMBER_ID);
  states.set(this, { songId, lyricsVersionId });
});

Given('a song inserted directly in the database without versions', async function (this: SongBddWorld) {
  states.set(this, { songId: await insertSong('BDD Flags Import') });
});

When('the member saves the lyrics-only version', async function (this: SongBddWorld) {
  const s = state(this);
  const changed = await writeAs(
    await memberId(),
    `UPDATE public.song_versions SET content_chordpro = 'Fire in the night, slowly' WHERE id = $1`,
    [s.lyricsVersionId]
  );
  assert.equal(changed, 1, 'The member could not save the version');
});

When('the member deletes the chords version', async function (this: SongBddWorld) {
  const changed = await writeAs(await memberId(), 'DELETE FROM public.song_versions WHERE id = $1', [
    state(this).chordsVersionId,
  ]);
  assert.equal(changed, 1, 'The member could not delete the version');
});

When('the other member adds a YouTube link to their version', async function (this: SongBddWorld) {
  const changed = await writeAs(
    OTHER_MEMBER_ID,
    `UPDATE public.song_versions SET youtube_url = 'https://www.youtube.com/watch?v=x' WHERE id = $1`,
    [state(this).lyricsVersionId]
  );
  assert.equal(changed, 1, 'The other member could not save their version');
});

When('a version with chords and a melody notation is inserted directly in the database', async function (this: SongBddWorld) {
  await insertVersion(state(this).songId, 'Imported', 'C  G  Am\nWords of the import', await memberId(), {
    melody_notation: 'C D E',
  });
});

When('the chords version is moved to the second song directly in the database', async function (this: SongBddWorld) {
  const s = state(this);
  const db = await seedDb();
  await db.query('UPDATE public.song_versions SET composition_id = $1 WHERE id = $2', [s.secondSongId, s.chordsVersionId]);
});

Then(/^the (song|second song)'s (chords|melody) flag is (on|off)$/, async function (this: SongBddWorld, which: string, flag: string, value: string) {
  const s = state(this);
  const songId = which === 'song' ? s.songId : s.secondSongId;
  assert.ok(songId, `No ${which} fixture`);
  const flags = await flagsOf(songId);
  const actual = flag === 'chords' ? flags.has_chords : flags.has_melody;
  assert.equal(actual, value === 'on', `has_${flag} of the ${which}`);
});

// ---------------------------------------------------------------------------------------------------------------
// Concurrent writes (review B1 of PR #792). Two separate connections, committed fixtures: the scenario's
// rolled-back client cannot show what one transaction misses of another. The song is deleted afterwards.

const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

interface ConcurrentState {
  songId: string;
  firstVersionId: string;
  secondVersionId: string;
}

const concurrentStates = new WeakMap<SongBddWorld, ConcurrentState>();

async function withConnection<T>(work: (db: pg.Client) => Promise<T>): Promise<T> {
  const db = localClient({ connectionString: DATABASE_URL });
  await db.connect();
  try {
    return await work(db);
  } finally {
    await db.end();
  }
}

function concurrent(world: SongBddWorld): ConcurrentState {
  const s = concurrentStates.get(world);
  assert.ok(s, 'No committed song fixture was created');
  return s;
}

async function insertCommittedSong(world: SongBddWorld, first: string, second: string): Promise<void> {
  const member = await memberId();
  const ids = await withConnection(async (db) => {
    const song = await db.query<{ id: string }>(
      `INSERT INTO public.compositions (title, original_author, owner_id, is_public)
       VALUES ('BDD Flags Concurrent Song', 'BDD Flags', $1, false) RETURNING id`,
      [member]
    );
    const songId = song.rows[0].id;
    const version = async (name: string, content: string) =>
      (
        await db.query<{ id: string }>(
          `INSERT INTO public.song_versions (composition_id, version_name, content_chordpro, contributor_id)
           VALUES ($1, $2, $3, $4) RETURNING id`,
          [songId, name, content, member]
        )
      ).rows[0].id;
    return { songId, firstVersionId: await version('First', first), secondVersionId: await version('Second', second) };
  });
  concurrentStates.set(world, ids);
}

/**
 * Transaction A runs its write; transaction B starts its write before A commits (it may wait for A's lock), and
 * commits after A. This is the READ COMMITTED interleaving in which B's statement snapshot misses A's write.
 */
async function interleave(a: { sql: string; params: unknown[] }, b: { sql: string; params: unknown[] }): Promise<void> {
  const ca = localClient({ connectionString: DATABASE_URL });
  const cb = localClient({ connectionString: DATABASE_URL });
  await ca.connect();
  await cb.connect();
  try {
    await ca.query('BEGIN');
    await cb.query('BEGIN');
    await ca.query(a.sql, a.params);
    const pendingB = cb.query(b.sql, b.params);
    // Give B time to take its snapshot (and to block on A's lock, if any) before A commits.
    await new Promise((resolve) => setTimeout(resolve, 500));
    await ca.query('COMMIT');
    await pendingB;
    await cb.query('COMMIT');
  } finally {
    await ca.end();
    await cb.end();
  }
}

After({ tags: '@concurrent' }, async function (this: SongBddWorld) {
  const s = concurrentStates.get(this);
  if (!s) return;
  await withConnection((db) => db.query('DELETE FROM public.compositions WHERE id = $1', [s.songId]));
});

Given('a committed song with a chords version and a lyrics-only version', async function (this: SongBddWorld) {
  await insertCommittedSong(this, '[Am]Fire in the [G]night', 'Fire in the night');
});

Given('a committed song with two chords versions', async function (this: SongBddWorld) {
  await insertCommittedSong(this, '[Am]Fire in the [G]night', '[C]Water of [F]life');
});

When(
  'at the same time one person removes the chords from the chords version and another adds chords to the lyrics-only version',
  async function (this: SongBddWorld) {
    const s = concurrent(this);
    await interleave(
      { sql: `UPDATE public.song_versions SET content_chordpro = 'Fire in the night' WHERE id = $1`, params: [s.firstVersionId] },
      { sql: `UPDATE public.song_versions SET content_chordpro = '[D]Fire in the [E]night' WHERE id = $1`, params: [s.secondVersionId] }
    );
  }
);

When('at the same time two people each delete one of the versions', async function (this: SongBddWorld) {
  const s = concurrent(this);
  await interleave(
    { sql: 'DELETE FROM public.song_versions WHERE id = $1', params: [s.firstVersionId] },
    { sql: 'DELETE FROM public.song_versions WHERE id = $1', params: [s.secondVersionId] }
  );
});

When('at the same time two people each remove the chords from one of the versions', async function (this: SongBddWorld) {
  const s = concurrent(this);
  await interleave(
    { sql: `UPDATE public.song_versions SET content_chordpro = 'Fire in the night' WHERE id = $1`, params: [s.firstVersionId] },
    { sql: `UPDATE public.song_versions SET content_chordpro = 'Water of life' WHERE id = $1`, params: [s.secondVersionId] }
  );
});

Then(/^the committed song's (chords|melody) flag is (on|off)$/, async function (this: SongBddWorld, flag: string, value: string) {
  const s = concurrent(this);
  const { rows } = await withConnection((db) =>
    db.query<{ has_chords: boolean; has_melody: boolean }>('SELECT has_chords, has_melody FROM public.compositions WHERE id = $1', [s.songId])
  );
  assert.ok(rows[0], 'The song does not exist');
  assert.equal(flag === 'chords' ? rows[0].has_chords : rows[0].has_melody, value === 'on', `has_${flag} of the song`);
});
