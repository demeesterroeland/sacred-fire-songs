// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// @seed: the fixed playlists, the "My Favorites" playlists and the recently viewed songs.
import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { FAVORITES_TITLE } from '@/lib/playlists/favorites';
import { isSmartPlaylist } from '@/lib/playlists/smartPlaylists';
import { PLAYLISTS } from '../../../../scripts/db/random-seeder.mjs';
import { seedDb } from '../../support/db';
import { ACCOUNTS } from '../../support/seededSongs';

interface PlaylistRow {
  id: string;
  title: string;
  items: number;
}

/** The seeded playlists with the fixed ids aaaaaaaa-0001 … aaaaaaaa-0007, in id order. */
async function fixedPlaylists(): Promise<PlaylistRow[]> {
  const ids = [1, 2, 3, 4, 5, 6, 7].map((n) => `aaaaaaaa-000${n}-4000-a000-00000000000${n}`);
  const db = await seedDb();
  const { rows } = await db.query<PlaylistRow>(
    `SELECT p.id, p.title, (SELECT count(*)::int FROM public.playlist_items i WHERE i.playlist_id = p.id) AS items
     FROM public.playlists p WHERE p.id = ANY($1::uuid[]) ORDER BY p.id`,
    [ids]
  );
  return rows;
}

async function fixedPlaylist(title: string): Promise<PlaylistRow> {
  const playlist = (await fixedPlaylists()).find((p) => p.title === title);
  assert.ok(playlist, `no seeded playlist "${title}"`);
  return playlist;
}

Then(
  /^the playlists with ids aaaaaaaa-0001 … aaaaaaaa-0007 exist with the titles "([^"]+)", "([^"]+)", "([^"]+)", "([^"]+)", "([^"]+)", "([^"]+)" and "([^"]+)"$/,
  async function (a: string, b: string, c: string, d: string, e: string, f: string, g: string) {
    assert.deepEqual((await fixedPlaylists()).map((p) => p.title), [a, b, c, d, e, f, g]);
  }
);

Then('{string} is empty', async function (title: string) {
  assert.equal((await fixedPlaylist(title)).items, 0, `songs in "${title}"`);
});

/** A playlist prefers a tag when it holds every song with that tag it may hold, up to its size. */
async function assertPrefers(title: string, tag: string): Promise<void> {
  const playlist = await fixedPlaylist(title);
  const size = PLAYLISTS.find((p) => p.title === title)?.count;
  assert.ok(size, `the seeder fills no playlist "${title}"`);
  assert.equal(playlist.items, size, `songs in "${title}"`);
  const db = await seedDb();
  const { rows } = await db.query<{ inside: number; available: number }>(
    `WITH tagged AS (
       SELECT c.id, c.is_public, c.owner_id FROM public.compositions c
       JOIN public.song_category_map m ON m.song_id = c.id
       JOIN public.categories k ON k.id = m.category_id AND k.slug = $2
     )
     SELECT
       (SELECT count(*)::int FROM public.playlist_items i
        JOIN public.song_versions v ON v.id = i.song_version_id
        WHERE i.playlist_id = $1 AND v.composition_id IN (SELECT id FROM tagged)) AS inside,
       (SELECT count(*)::int FROM tagged t
        WHERE (t.is_public OR t.owner_id = (SELECT owner_id FROM public.playlists WHERE id = $1))
          AND EXISTS (SELECT 1 FROM public.song_versions v WHERE v.composition_id = t.id)) AS available`,
    [playlist.id, tag]
  );
  const { inside, available } = rows[0];
  assert.ok(available > 0, `no song tagged "${tag}" can be in "${title}"`);
  assert.equal(inside, Math.min(available, playlist.items), `songs tagged "${tag}" in "${title}"`);
}

Then(
  '{string} prefers songs tagged {string} and {string} prefers songs tagged {string}',
  async function (first: string, firstTag: string, second: string, secondTag: string) {
    await assertPrefers(first, firstTag);
    await assertPrefers(second, secondTag);
  }
);

Then('the member, the admin and the musician each own a {string} playlist', async function (title: string) {
  assert.equal(title, FAVORITES_TITLE);
  assert.ok(isSmartPlaylist(title));
  const db = await seedDb();
  for (const role of ['member', 'admin', 'musician'] as const) {
    const { rows } = await db.query(
      `SELECT 1 FROM public.playlists p JOIN public.profiles o ON o.id = p.owner_id WHERE o.email = $1 AND p.title = $2`,
      [ACCOUNTS[role], title]
    );
    assert.equal(rows.length, 1, `"${title}" playlists of the ${role}`);
  }
});

Then('the member and the admin have recently viewed songs', async function () {
  const db = await seedDb();
  for (const role of ['member', 'admin'] as const) {
    const { rows } = await db.query(
      `SELECT 1 FROM public.song_views s JOIN public.profiles p ON p.id = s.user_id WHERE p.email = $1`,
      [ACCOUNTS[role]]
    );
    assert.ok(rows.length > 0, `the ${role} has no recently viewed song`);
  }
});
