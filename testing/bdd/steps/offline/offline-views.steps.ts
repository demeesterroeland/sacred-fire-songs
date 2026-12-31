/**
 * Steps of Story 4.3.6 (#362), the offline views, in testing/bdd/features/offline/offline-library.feature. They ask
 * what the pages ask, through the query client of the offline shell, on the real store (fake-indexeddb). That the pages
 * show it is proven with the real components in testing/unit/tests/components/offline/offlineViews.test.tsx.
 */
import { After, Given, Then, When } from '@cucumber/cucumber';
import type { World } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { QueryObserver, type QueryClient } from '@tanstack/react-query';
import { DICTIONARIES } from '@/lib/i18n';
import { executeFilter } from '@/lib/declarative-filter/engine';
import { openLibrary, openStoredLibrary, type OfflineLibrary, type PlaylistDetail, type StoredSong } from '@/lib/offline/libraryStore';
import { createLocalQueryClient, LOCAL_KEYS, type LocalPlaylist } from '@/lib/offline/localQueries';
import { resolveShellView } from '@/lib/offline/shellView';
import { transposeChordPro } from '@/lib/reader/transpose';
import { applyBrowseFilters } from '@/lib/songs/browseFilters';
import { songFilterConfig, type SongFilterState } from '@/lib/songs/filterConfig';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
import type { Song } from '@/lib/songUtils';
import { FULL_BATCH, USER_A } from '../../../support/offlineLibraryFixture';

type ViewWorld = World & { library: OfflineLibrary; queries: QueryClient; asked: number; songs: Song[]; song: StoredSong | null };

/** What a page gets for its question; its own way to the server is counted. */
async function ask<T>(world: ViewWorld, queryKey: readonly unknown[]): Promise<T | undefined> {
  const observer = new QueryObserver(world.queries, {
    queryKey,
    queryFn: async () => {
      world.asked += 1;
      return null;
    },
  });
  return new Promise((resolve, reject) => {
    const look = () => {
      const { fetchStatus, data, error } = observer.getCurrentResult();
      if (fetchStatus !== 'idle') return;
      stop();
      if (error) reject(error);
      else resolve(data as T | undefined);
    };
    const stop = observer.subscribe(look);
    look();
  });
}

Given('my library is stored and the offline shell reads it', async function (this: ViewWorld) {
  const written = await openLibrary(USER_A);
  await written.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
  written.close();
  const library = await openStoredLibrary();
  assert.ok(library);
  this.library = library;
  this.queries = createLocalQueryClient(library, { id: USER_A, role: 'musician' });
  this.asked = 0;
});

After(function (this: ViewWorld) {
  this.queries?.clear();
  this.library?.close();
});

When('I open the song list {string} in the shell', async function (this: ViewWorld, address: string) {
  assert.equal(resolveShellView(address).view, 'songs');
  this.songs = (await ask<Song[]>(this, SONG_KEYS.list())) ?? [];
});

Then('I see all stored songs with their author, key, categories and my favourites', async function (this: ViewWorld) {
  assert.deepEqual(this.songs.map((song) => song.title), ['Draft Song', 'River Song']);
  const river = this.songs[1];
  assert.deepEqual([river.author, river.songKey, river.categories[0].name], ['Author One', 'Em', 'Spanish']);
  assert.deepEqual(await ask(this, SONG_KEYS.favorites(USER_A)), new Set(['song-river']));
});

Then('search, songbook, language and sort give the same songs as online', function (this: ViewWorld) {
  const none = { status: 'all', search: '', tags: [], chords: false, melody: false } as unknown as SongFilterState;
  const found = (search: string) => executeFilter(this.songs, songFilterConfig, { ...none, search }).filteredItems.map((song) => song.title);
  // An alias, the title in a songbook, an author: what the online list finds too.
  for (const text of ['the river', 'big river', 'author one']) assert.deepEqual(found(text), ['River Song'], text);
  const browsed = (choice: { songbook?: string; language?: string }) => applyBrowseFilters(this.songs, choice).map((song) => song.title);
  assert.deepEqual(browsed({ songbook: 'book-b' }), ['River Song']);
  assert.deepEqual(browsed({ language: 'spanish' }), ['River Song']);
  assert.ok(this.songs.every((song) => !Number.isNaN(Date.parse(song.createdAt))), 'every song can be sorted by date');
});

Then('no request goes to the server', function (this: ViewWorld) {
  assert.equal(this.asked, 0);
});

When('I open a stored song in the shell', async function (this: ViewWorld) {
  this.song = (await ask<StoredSong | null>(this, SONG_KEYS.detail('song-river'))) ?? null;
});

Then('I have its lyrics and chords, can switch versions and transpose', function (this: ViewWorld) {
  const versions = this.song?.song_versions ?? [];
  assert.deepEqual(versions.map((version) => version.id), ['river-original', 'river-variant']);
  assert.equal(transposeChordPro(versions[0].content_chordpro ?? '', 2, { key: versions[0].key }), '[F#m]River original');
  assert.equal(this.song?.song_translations?.[0].language, 'nl');
});

Then('the takes of the song stay empty without a request to the server', async function (this: ViewWorld) {
  assert.equal(await ask(this, ['song-recordings', 'river-original']), undefined);
  assert.equal(this.asked, 0);
});

When('I open a song that is not stored in the shell', async function (this: ViewWorld) {
  this.song = (await ask<StoredSong | null>(this, SONG_KEYS.detail('song-gone'))) ?? null;
});

Then('I see {string} with a link to the song list', function (this: ViewWorld, message: string) {
  assert.equal(this.song, null);
  assert.equal((DICTIONARIES.en as Record<string, string>)['offlineShell.songMissing.title'], message);
  const views = readFileSync(path.resolve(__dirname, '../../../../components/offline/OfflineViews.tsx'), 'utf8');
  assert.match(views, /songMissing\.title[\s\S]{0,200}href="\/songs"/);
});

When('I open "\\/" or "\\/library\\/playlists" in the shell', function () {
  assert.equal(resolveShellView('/').view, 'home');
  assert.equal(resolveShellView('/library/playlists').view, 'playlists');
});

Then('I see my favourites, drafts, recently viewed and playlists from the local copy', async function (this: ViewWorld) {
  const titles = (songs: Song[] | undefined) => songs?.map((song) => song.title);
  const songs = await ask<Song[]>(this, SONG_KEYS.list());
  assert.deepEqual(await ask(this, SONG_KEYS.favorites(USER_A)), new Set(['song-river']));
  assert.deepEqual(titles(songs?.filter((song) => !song.isPublic && song.ownerId === USER_A)), ['Draft Song']);
  assert.deepEqual(titles(await ask<Song[]>(this, LOCAL_KEYS.recentlyViewed())), ['Draft Song', 'River Song']);
  const playlists = await ask<LocalPlaylist[]>(this, LOCAL_KEYS.playlists());
  assert.deepEqual(playlists?.map(({ title, counts }) => [title, counts.total]), [['Full Moon', 2], ['Old Evening', 0]]);
  const moon = await ask<PlaylistDetail>(this, LOCAL_KEYS.playlist('pl-moon'));
  assert.deepEqual(moon?.items.map((item) => item.song?.title), ['River Song', 'Draft Song']);
  assert.equal(this.asked, 0);
});
