// @vitest-environment jsdom
// Story 4.3.6 (#362): the pages of the offline shell, built from the library on this device with the components of the
// online app (L3). The store, the queries, the filters and the pages are the real ones; there is no server.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { DRAFT_SONG, FULL_BATCH, RIVER_SONG, USER_A, USER_B } from '../../../../support/offlineLibraryFixture';
import { followHistory } from '../../../../support/shellNavigation';
import { openLibrary, type StoredSong } from '@/lib/offline/libraryStore';
import { tWithLocale, type TranslationKey } from '@/lib/i18n';

vi.mock('next/navigation', async () => (await import('../../../../support/shellNavigation')).shellNavigation);
const createClient = vi.hoisted(() => vi.fn(() => { throw new Error('asked the server'); }));
vi.mock('@/lib/supabase/client', () => ({ createClient }));
vi.mock('@/context/LocaleContext', async () => {
  const { tWithLocale: translate } = await import('@/lib/i18n');
  const locale = { locale: 'en', t: (key: TranslationKey, params?: Record<string, string>) => translate('en', key, params) };
  return { useLocale: () => locale };
});

import { OfflineShell } from '@/components/offline/OfflineShell';
import { OfflineLibraryProvider } from '@/components/offline/OfflineLibraryProvider';
import { OfflineModeProvider } from '@/context/OfflineModeContext';
import { SidebarProvider } from '@/context/SidebarContext';
import { UserPreferencesProvider } from '@/context/UserPreferencesContext';
import { AudioProvider } from '@/components/song/AudioProvider';

const t = (key: TranslationKey, params?: Record<string, string>) => tWithLocale('en', key, params);
const id = (n: number) => `11111111-1111-4111-8111-${String(n).padStart(12, '0')}`;
const RIVER = { ...RIVER_SONG, id: id(1) } as StoredSong;
const DRAFT = { ...DRAFT_SONG, id: id(2) } as StoredSong;
const ICARO = { ...DRAFT_SONG, id: id(3), title: 'Icaro', authors: ['Second Author', 'Third Author'], original_author: 'Second Author', owner_id: USER_B, is_public: true, created_at: '2026-09-01T10:00:00Z' } as StoredSong;
const PLAYLIST = id(20);
const item = (n: number, song: StoredSong, order_index: number) => ({
  id: `item-${n}`, song_version_id: song.song_versions![0].id, composition_id: song.id, order_index, transposition_override: null,
});

let stopFollowing: () => void;
beforeEach(async () => {
  installFreshIndexedDb();
  stopFollowing = followHistory();
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  const library = await openLibrary(USER_A);
  await library.writeBatch({
    ...FULL_BATCH,
    songs: [RIVER, DRAFT, ICARO],
    playlists: [
      { id: PLAYLIST, title: 'Full Moon', description: 'By the fire', is_public: false, owner_id: USER_A, created_at: '2026-11-05T10:00:00Z', items: [item(1, RIVER, 0), item(2, ICARO, 1), item(3, { ...RIVER, id: id(99) }, 2)] },
      { id: id(21), title: 'Songs of Ben', description: null, is_public: true, owner_id: USER_B, created_at: '2026-11-04T10:00:00Z', items: [item(4, ICARO, 0)] },
    ],
    favoriteIds: [RIVER.id],
    recentlyViewedIds: [ICARO.id, RIVER.id],
    displayName: 'Mia',
    role: 'musician',
    syncedAt: '2026-12-30T12:00:00Z',
  });
  library.close();
});
afterEach(() => {
  cleanup();
  expect(createClient).not.toHaveBeenCalled();
  stopFollowing();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

async function show(address: string) {
  window.history.replaceState(null, '', address);
  render(
    <OfflineModeProvider shell>
      <UserPreferencesProvider>
        <SidebarProvider>
          <OfflineLibraryProvider>
            <AudioProvider>
              <OfflineShell />
            </AudioProvider>
          </OfflineLibraryProvider>
        </SidebarProvider>
      </UserPreferencesProvider>
    </OfflineModeProvider>
  );
  return screen.findByTestId('offline-view');
}
const rows = () => screen.queryAllByTestId('song-row').map((row) => (row.querySelector('h3, [data-testid="list-row-title"]') ?? row).textContent);

describe('the song list', () => {
  it('shows every stored song in a card, with my favourites marked', async () => {
    await show('/songs');
    await waitFor(() => expect(rows()).toEqual(['Draft Song', 'Icaro', 'River Song']));
    const river = screen.getAllByTestId('song-row')[2];
    await waitFor(() => expect(within(river).getByRole('button', { name: t('songCard.removeFavorite') })).toBeTruthy());
    expect(within(river).getByRole('link').getAttribute('href')).toBe(`/songs/${RIVER.id}`);
  });

  it.each([
    ['an alias', 'search=the+river', ['River Song']],
    ['any author', 'search=third+author', ['Icaro']],
    ['the title in a songbook', 'search=big+river', ['River Song']],
    ['a songbook', 'songbook=book-b', ['River Song']],
    ['a language', 'language=spanish', ['River Song']],
    ['my favourites', 'favorites=true', ['River Song']],
    ['my drafts', 'status=draft&mine=true', ['Draft Song']],
    ['nothing, newest first', 'sort=newest', ['Draft Song', 'River Song', 'Icaro']],
  ])('finds by %s', async (_name, search, titles) => {
    await show(`/songs?${search}`);
    await waitFor(() => expect(rows()).toEqual(titles));
  });

  it('follows the address when a filter changes', async () => {
    await show('/songs?favorites=true');
    await waitFor(() => expect(rows()).toEqual(['River Song']));
    fireEvent.click(await screen.findByRole('button', { name: t('songs.clearFilters') }));
    await waitFor(() => expect(rows()).toHaveLength(3));
  });
});

describe('a song', () => {
  it('shows its words, version switch, language switch, tools and source', async () => {
    await show(`/songs/${RIVER.id}`);
    await screen.findAllByText('River Song');
    await waitFor(() => expect(document.body.textContent).toContain('River original'));
    expect(document.body.textContent).toContain('Songbook A');
    const versions = await screen.findByTestId('song-version-switch');
    fireEvent.click([...versions.querySelectorAll('button, input')].at(-1)!);
    await waitFor(() => expect(document.body.textContent).toContain('River variant'));
    expect(window.location.search).toBe('?version=river-variant');
  });

  it('opens a translation from its address', async () => {
    await show(`/songs/${RIVER.id}?lang=nl&view=translation`);
    await waitFor(() => expect(document.body.textContent).toContain('De rivier'));
  });

  it('that is not stored says so and leads to the songs', async () => {
    await show(`/songs/${id(99)}`);
    await screen.findByRole('heading', { name: 'This song is not saved on this device' });
    expect(screen.getByRole('link', { name: t('offlineShell.onlineOnly.songs') }).getAttribute('href')).toBe('/songs');
  });

  it('opens from the list without a page load, and another one after it', async () => {
    await show('/songs');
    fireEvent.click(await screen.findByRole('link', { name: t('songCard.view', { title: 'River Song' }) }));
    await waitFor(() => expect(document.body.textContent).toContain('River original'));
    act(() => window.history.pushState(null, '', `/songs/${DRAFT.id}`));
    await waitFor(() => expect(document.body.textContent).toContain('Draft words'));
  });
});

describe('home', () => {
  it('shows my counts, what I viewed last, the newest songs and the categories', async () => {
    await show('/');
    const counts = await screen.findByTestId('library-summary');
    const count = (key: string) => counts.querySelector(`[data-key="${key}"]`)?.textContent;
    await waitFor(() => expect(count('favorites')).toMatch(/^1/));
    expect(count('drafts')).toMatch(/^1/);
    expect(count('mySongs')).toMatch(/^2/);
    expect(count('recordings')).toBeUndefined();
    const viewed = await screen.findByTestId('recently-viewed');
    expect(within(viewed).getAllByTestId('song-row').map((row) => row.querySelector('h3')?.textContent)).toEqual(['Icaro', 'River Song']);
    expect(within(await screen.findByTestId('recently-added')).queryByText('Draft Song')).toBeNull();
    expect(await screen.findByRole('link', { name: /Spanish/ })).toBeTruthy();
  });
});

describe('the library', () => {
  it('lists my playlists and those of others', async () => {
    await show('/library/playlists');
    expect(within(await screen.findByTestId('your-private-playlists')).getByText('Full Moon')).toBeTruthy();
    expect(within(screen.getByTestId('other-public-playlists')).getByText('Songs of Ben')).toBeTruthy();
  });

  it('opens a playlist with its songs in order, also when one of them is not on this device', async () => {
    await show(`/library/playlists/${PLAYLIST}`);
    await screen.findByRole('heading', { name: /Full Moon/ });
    const links = screen.getAllByTestId('song-row').map((row) => row.querySelector('a')?.getAttribute('href'));
    expect(links).toEqual([RIVER.id, ICARO.id, id(99)].map((song) => `/songs/${song}`));
    expect(screen.getByText('This song is not saved on this device')).toBeTruthy();
  });

  it('says when a playlist is not stored', async () => {
    await show(`/library/playlists/${id(98)}`);
    await screen.findByRole('heading', { name: 'This playlist is not saved on this device' });
  });

  it('shows what I viewed last under History', async () => {
    await show('/library/recently-viewed');
    await waitFor(() => expect(screen.getAllByTestId('song-row')).toHaveLength(2));
    expect(screen.getAllByTestId('song-row')[0].textContent).toContain('Icaro');
  });

  it('shows as many songs under History as online', async () => {
    const songs = Array.from({ length: 51 }, (_, i) => ({ ...RIVER, id: id(100 + i), title: `Viewed ${i}` }));
    const library = await openLibrary(USER_A);
    await library.writeBatch({ songs, recentlyViewedIds: songs.map((song) => song.id) });
    library.close();
    await show('/library/recently-viewed');
    await waitFor(() => expect(screen.getAllByTestId('song-row')).toHaveLength(50));
  });
});
