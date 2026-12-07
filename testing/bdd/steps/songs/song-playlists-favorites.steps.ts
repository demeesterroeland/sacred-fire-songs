// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// Rule: Playlists and favorites
import { After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { playlistDescription, playlistTitle, safeParse } from '@/lib/validation/schemas';
import { isSmartPlaylist } from '@/lib/playlists/smartPlaylists';
import { FAVORITES_TITLE, fetchFavoritesPlaylistId } from '@/lib/playlists/favorites';
import { mapCompositionToSong } from '@/lib/songs/queries';
import { useGuestFavorites } from '@/hooks/useGuestFavorites';
import { createFakeSupabase } from '../../../support/fakeSupabase';
import type { SongBddWorld } from '../../support/world';

// --- Validation: the schemas the playlist server actions parse with ---

interface PlaylistWorld extends SongBddWorld {
  playlistErrors?: string[];
}

/** "201 characters" in the examples table stands for a title of that length. */
const titleFrom = (cell: string) => {
  const length = /^(\d+) characters$/.exec(cell)?.[1];
  return length ? 'a'.repeat(Number(length)) : cell;
};

When(
  'a playlist is saved with title {string} and a description of {int} characters',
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
  storageKey?: string;
  guest?: Awaited<ReturnType<typeof renderGuestFavorites>>;
}

const row = (id: string) => ({
  id,
  title: id,
  original_author: null,
  is_public: true,
  created_at: '2026-01-01T00:00:00Z',
  song_versions: [],
  song_category_map: [],
});

Given('the member owns a playlist titled {string}', function (this: FavoritesWorld, title: string) {
  this.favoritesTitle = title;
});

Then('songs in it are mapped with isFavorite true', async function (this: FavoritesWorld) {
  assert.equal(this.favoritesTitle, FAVORITES_TITLE);
  // An admin can read another member's "My Favorites" too: only the member's own may count.
  const { client } = createFakeSupabase({
    tables: {
      playlists: [
        { id: 'theirs', owner_id: 'admin', title: this.favoritesTitle, created_at: '2025-01-01' },
        { id: 'mine', owner_id: 'member', title: this.favoritesTitle, created_at: '2026-01-01' },
      ],
    },
  });
  const playlistId = await fetchFavoritesPlaylistId(client as never, 'member');
  assert.equal(playlistId, 'mine');

  const songsInPlaylist: Record<string, string[]> = { mine: ['song-a'], theirs: ['song-b'] };
  const favoriteIds = new Set(songsInPlaylist[playlistId!]);
  assert.deepEqual(
    ['song-a', 'song-b'].map((id) => mapCompositionToSong(row(id), favoriteIds).isFavorite),
    [true, false]
  );
});

// --- Favorites of a guest: the real hook, in a jsdom window ---

const DOM_GLOBALS = ['window', 'document', 'localStorage', 'IS_REACT_ACT_ENVIRONMENT'] as const;
let restoreGlobals: (() => void) | undefined;

function openBrowser() {
  const dom = new JSDOM('<!doctype html><body></body>', { url: 'http://localhost/' });
  const before = DOM_GLOBALS.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const values = [dom.window, dom.window.document, dom.window.localStorage, true];
  DOM_GLOBALS.forEach((name, i) =>
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: values[i] })
  );
  restoreGlobals = () => {
    for (const [name, descriptor] of before) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete (globalThis as Record<string, unknown>)[name];
    }
    dom.window.close();
  };
}

/** Loaded after the window exists: React looks for a DOM when it is imported. */
async function renderGuestFavorites() {
  const { renderHook, act, cleanup } = await import('@testing-library/react');
  return { mount: () => renderHook(() => useGuestFavorites()), act, cleanup };
}

After({ tags: '@useGuestFavorites' }, function (this: FavoritesWorld) {
  this.guest?.cleanup();
  restoreGlobals?.();
  restoreGlobals = undefined;
});

Given('a guest', async function (this: FavoritesWorld) {
  openBrowser();
  this.guest = await renderGuestFavorites();
});

Then('favorites are stored under the localStorage key {string}', function (this: FavoritesWorld, key: string) {
  const { mount, act } = this.guest!;
  const hook = mount();
  act(() => void hook.result.current.toggle('song-a'));
  assert.equal(localStorage.getItem(key), JSON.stringify(['song-a']));
  // A new visit reads them back from that key.
  assert.deepEqual(mount().result.current.getAll(), ['song-a']);
  this.storageKey = key;
});

Then('toggling adds and removes ids, and corrupt JSON yields an empty list', function (this: FavoritesWorld) {
  const { mount, act } = this.guest!;
  const key = this.storageKey!;
  const hook = mount();
  act(() => void hook.result.current.toggle('song-b'));
  assert.deepEqual(hook.result.current.getAll(), ['song-a', 'song-b']);
  act(() => void hook.result.current.toggle('song-a'));
  assert.deepEqual(hook.result.current.getAll(), ['song-b']);
  assert.equal(localStorage.getItem(key), JSON.stringify(['song-b']));

  localStorage.setItem(key, '{not json');
  assert.deepEqual(mount().result.current.getAll(), []);
});
