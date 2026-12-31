/**
 * Steps of Story 4.3.3 (#359), the local library store, in testing/bdd/features/offline/offline-library.feature.
 * The Before hook of offline-library.steps.ts gives every scenario an empty IndexedDB.
 */
import { Given, Then, When } from '@cucumber/cucumber';
import type { World } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION, openLibrary, wipeLibrary, type OfflineLibrary, type StoredSong } from '@/lib/offline/libraryStore';
import type { VersionSourceRow } from '@/lib/songs/versionSources';
import { mapCompositionToSong } from '@/lib/songs/queries';
import { countRows, createOldLibrary } from '../../support/offlineLibraryHarness';
import { DRAFT_SONG, FULL_BATCH, RIVER_SONG, USER_A, USER_B } from '../../../support/offlineLibraryFixture';

type StoreWorld = World & { library: OfflineLibrary; previous: OfflineLibrary; answers: Answers };

interface Answers {
  songs: Awaited<ReturnType<OfflineLibrary['getSongs']>>;
  song: StoredSong | null;
  playlists: Awaited<ReturnType<OfflineLibrary['getPlaylists']>>;
  playlist: Awaited<ReturnType<OfflineLibrary['getPlaylist']>>;
}

const USERS: Record<string, string> = { A: USER_A, B: USER_B };
const SYNCED_AT = '2026-12-30T12:00:00Z';

async function syncedLibrary(userId: string) {
  const library = await openLibrary(userId);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: SYNCED_AT });
  return library;
}

Given('the local library belongs to user {string}', async function (this: StoreWorld, name: string) {
  this.previous = await syncedLibrary(USERS[name]);
});

When('the store is opened for user {string}', async function (this: StoreWorld, name: string) {
  this.library = await openLibrary(USERS[name]);
});

Then('the store is wiped before anything is written or read for {string}', async function (this: StoreWorld, name: string) {
  const meta = await this.library.getMeta();
  assert.equal(meta?.ownerUserId, USERS[name]);
  assert.equal(meta?.syncedAt, null);
  assert.deepEqual(await this.library.getFavoriteIds(), []);
  await assert.rejects(this.previous.getFavoriteIds(), /another user/);
});

Given(
  'a stored library with songs, categories, playlists with items, favourite ids and recently viewed ids',
  async function (this: StoreWorld) {
    this.library = await syncedLibrary(USER_A);
  }
);

When('the offline UI asks for songs, a song by id, playlists or a playlist by id', async function (this: StoreWorld) {
  this.answers = {
    songs: await this.library.getSongs(),
    song: await this.library.getSong(RIVER_SONG.id),
    playlists: await this.library.getPlaylists(),
    playlist: await this.library.getPlaylist('pl-moon'),
  };
});

Then('it gets the list-card shape \\(as produced by mapCompositionToSong) for lists', function (this: StoreWorld) {
  const favourites = new Set(['song-river']);
  assert.deepEqual(this.answers.songs, [DRAFT_SONG, RIVER_SONG].map((row) => mapCompositionToSong(row, favourites)));
  assert.deepEqual(this.answers.playlists.map((p) => p.title), ['Full Moon', 'Old Evening']);
});

Then(
  'the detail shape the song page reads \\(SONG_SELECT: versions, sources, translations) for a song by id',
  function (this: StoreWorld) {
    assert.deepEqual(this.answers.song?.song_versions?.map((v) => v.id), ['river-original', 'river-variant']);
    assert.deepEqual(this.answers.song?.song_translations, RIVER_SONG.song_translations);
  }
);

Then('a playlist returns its items in order_index order with transposition overrides', function (this: StoreWorld) {
  assert.deepEqual(
    this.answers.playlist?.items.map((i) => [i.song_version_id, i.transposition_override]),
    [['river-variant', -2], ['draft-original', null]]
  );
});

Given('a stored song with versions from different songbooks and a translation', async function (this: StoreWorld) {
  this.library = await openLibrary(USER_A);
  await this.library.writeBatch({ songs: [RIVER_SONG] });
});

When('the offline UI asks for the song by id', async function (this: StoreWorld) {
  this.answers = { songs: [], playlists: [], playlist: null, song: await this.library.getSong(RIVER_SONG.id) };
});

Then('each version carries its songbook, page, compiler, key, capo and beats', function (this: StoreWorld) {
  const facts = this.answers.song?.song_versions?.map((version) => {
    const source = version.song_version_sources?.[0] as VersionSourceRow;
    const book = Array.isArray(source.songbooks) ? source.songbooks[0] : source.songbooks;
    return [book?.title, source.page, book?.compiler, version.key, version.capo, version.beats];
  });
  assert.deepEqual(facts, [
    ['Songbook A', '38', 'Compiler A', 'Em', 0, '8y4'],
    ['Songbook B', '12', 'Compiler B', 'G', 2, '4'],
  ]);
});

Then('the translations of the song are available for the language switch', function (this: StoreWorld) {
  assert.deepEqual(this.answers.song?.song_translations?.map((tr) => [tr.language, tr.lyrics]), [['nl', 'De rivier']]);
});

When('the library is wiped', async function () {
  await wipeLibrary();
});

Then('all object stores and the meta record are empty', async function () {
  const counts = await countRows(LIBRARY_DB_NAME);
  assert.equal(Object.keys(counts).length, 8);
  assert.deepEqual(Object.values(counts).filter((count) => count > 0), []);
});

Given('a library stored with an older schema version', async function () {
  await createOldLibrary(LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION - 1, USER_A);
});

When('the app opens the store with a newer schema version', async function (this: StoreWorld) {
  this.library = await openLibrary(USER_A);
});

Then('the old copy is discarded and a full sync is requested', async function (this: StoreWorld) {
  assert.equal(this.library.needsFullSync, true);
  assert.deepEqual(await this.library.getSongs(), []);
  assert.equal('oldStore' in (await countRows(LIBRARY_DB_NAME)), false);
});
