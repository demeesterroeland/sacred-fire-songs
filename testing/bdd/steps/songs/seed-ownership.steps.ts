// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// @seed: who owns the seeded songs and how many are private drafts.
import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { executeFilter } from '@/lib/declarative-filter/engine';
import { songFilterConfig } from '@/lib/songs/filterConfig';
import { mapCompositionToSong } from '@/lib/songs/queries';
import { ACCOUNTS, assertAbout, generatedSongs, seededSongs } from '../../support/seededSongs';

Then(
  'songs are owned by the admin, the musician, the member and the gatekeeper accounts, and some songs have no owner',
  async function () {
    const owners = new Set((await seededSongs()).map((s) => s.owner));
    for (const role of ['admin', 'musician', 'member', 'gatekeeper'] as const) {
      assert.ok(owners.has(ACCOUNTS[role]), `no song is owned by the ${role}`);
    }
    assert.ok(owners.has(null), 'every song has an owner');
  }
);

Then('about {int}% of the randomly generated songs are private drafts', async function (percent: number) {
  const songs = (await generatedSongs()).map((s) =>
    mapCompositionToSong({
      id: s.id,
      title: s.title,
      original_author: s.author,
      is_public: s.is_public,
      created_at: '2026-01-01T00:00:00Z',
      song_versions: [],
      song_category_map: [],
    })
  );
  // The "Drafts" filter of the song list decides what a draft is.
  const drafts = executeFilter(songs, songFilterConfig, { status: 'draft' }).filteredItems;
  assertAbout(drafts.length, songs.length, percent / 100, 'private drafts');
});
