// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// Rule: Playlists and favorites
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { playlistDescription, playlistTitle, safeParse } from '@/lib/validation/schemas';
import { isSmartPlaylist } from '@/lib/playlists/smartPlaylists';
import { fetchFavoriteSongIds } from '@/lib/playlists/favorites';
import { createFakeSupabase } from '../../../support/fakeSupabase';
import type { SongBddWorld } from '../../support/world';

// --- Validation: the schemas the playlist server actions parse with
// (that the actions refuse: testing/unit/tests/lib/playlists/playlistActionRefusals.test.ts) ---

interface PlaylistWorld extends SongBddWorld {
  playlistErrors?: string[];
}

/** "201 characters" in the examples table stands for a title of that length. */
const titleFrom = (cell: string) => {
  const length = /^(\d+) characters$/.exec(cell)?.[1];
  return length ? 'a'.repeat(Number(length)) : cell;
};

When(
  'the title {string} and a description of {int} characters are checked for a playlist',
  function (this: PlaylistWorld, title: string, length: number) {
    this.playlistErrors = [
      safeParse(playlistTitle, titleFrom(title)),
      safeParse(playlistDescription, 'd'.repeat(length)),
    ].flatMap((result) => ('error' in result ? [result.error] : []));
  }
);

const REFUSALS: Record<string, string[]> = {
  valid: [],
  'invalid (blank title)': ['Title required'],
  'invalid (title length)': ['Title too long'],
  'invalid (description)': ['Description too long'],
};

Then(
  /^the result is (valid|invalid \(blank title\)|invalid \(title length\)|invalid \(description\))$/,
  function (this: PlaylistWorld, result: string) {
    assert.deepEqual(this.playlistErrors, REFUSALS[result]);
  }
);

// --- Smart playlists ---

Then(
  '{string}, {string}, {string} and {string} are smart playlists',
  function (a: string, b: string, c: string, d: string) {
    for (const title of [a, b, c, d]) assert.equal(isSmartPlaylist(title), true, title);
  }
);

Then('{string} is not', function (title: string) {
  assert.equal(isSmartPlaylist(title), false, title);
});

// --- Favorites of a member ---

interface FavoritesWorld extends SongBddWorld {
  favoritesTitle?: string;
}

Given('the member owns a playlist titled {string}', function (this: FavoritesWorld, title: string) {
  this.favoritesTitle = title;
});

Then("the songs in it, and no one else's, are the member's favorites", async function (this: FavoritesWorld) {
  // An admin can read another member's "My Favorites" too: only the member's own may count.
  const playlist = (id: string, owner: string, title = this.favoritesTitle) => ({ id, owner_id: owner, title, created_at: '2026-01-01' });
  const { client } = createFakeSupabase({
    tables: {
      playlists: [playlist('theirs', 'admin'), playlist('other', 'member', 'Water Ceremony'), playlist('mine', 'member')],
      playlist_items: [
        { id: 'i1', playlist_id: 'mine', song_version_id: 'version-a' },
        { id: 'i2', playlist_id: 'theirs', song_version_id: 'version-b' },
        { id: 'i3', playlist_id: 'other', song_version_id: 'version-c' },
      ],
      song_versions: ['a', 'b', 'c'].map((x) => ({ id: `version-${x}`, composition_id: `song-${x}` })),
    },
  });
  assert.deepEqual([...(await fetchFavoriteSongIds(client as never, 'member'))], ['song-a']);
});
