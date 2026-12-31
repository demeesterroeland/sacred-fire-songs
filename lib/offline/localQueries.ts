/**
 * The data of the offline views (Story 4.3.6, #362). The pages, the header and the search ask for their data with React
 * Query; in the offline shell this client answers the same questions from the library on this device. So the components
 * are the ones of the online app, and whatever has no answer here stays empty instead of asking the server.
 */
import { QueryClient } from '@tanstack/react-query';
import type { SongCounts } from '@/lib/library/summary';
import type { PickerPlaylist } from '@/lib/playlists/pickerQueries';
import { browseOptions, type SearchFilterCountRow } from '@/lib/songs/browseFilters';
import { PLAYLIST_KEYS, SONG_KEYS } from '@/lib/songs/queryKeys';
import type { Song } from '@/lib/songUtils';
import type { TaxonomyNode } from '@/lib/taxonomyUtils';
import type { OfflineLibrary, PlaylistSummary, StoredCategory } from './libraryStore';

/** What only the offline views ask: online the server reads these while it builds the page. */
export const LOCAL_KEYS = {
  recentlyViewed: () => ['offline', 'recently-viewed'] as const,
  playlists: () => ['offline', 'playlists'] as const,
  playlist: (id: string) => ['offline', 'playlist', id] as const,
} as const;

export type LocalPlaylist = PlaylistSummary & { counts: SongCounts; songTitles: string[] };

/** The tree of `fetchCategoryTree`, with the songs counted on this device. */
function categoryTreeOf(categories: readonly StoredCategory[], songs: readonly Song[]): TaxonomyNode[] {
  const counts = new Map<string, number>();
  for (const { slug } of songs.flatMap((song) => song.categories)) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  const sorted = [...categories].sort((a, b) => a.name.localeCompare(b.name));
  const under = (parent: string | null): TaxonomyNode[] =>
    sorted
      .filter((category) => category.parent_id === parent)
      .map(({ id, name, slug }) => ({
        id, name, slug, emoji: null, icon_name: null, song_count: counts.get(slug) ?? 0, children: parent === null ? under(id) : [],
      }));
  return under(null);
}

/** The rows of `fn_search_filter_counts()`. */
function browseCountsOf(songs: readonly Song[]): SearchFilterCountRow[] {
  const { songbooks, languages } = browseOptions(songs, songs, {});
  const rows = (kind: string, options: typeof songbooks) =>
    options.map(({ value, label, count }) => ({ kind, value, label, song_count: count }));
  return [...rows('songbook', songbooks), ...rows('language', languages)];
}

type Answer = () => Promise<unknown>;

/** Every query of the page passes through `defaultQueryOptions`, so no question can slip through to the server. */
function clientWith(answerTo: (key: readonly unknown[]) => Answer | undefined): QueryClient {
  class LocalQueryClient extends QueryClient {
    override defaultQueryOptions(options: never): never {
      const asked = options as { queryKey: readonly unknown[]; enabled?: unknown; _defaulted?: boolean };
      if (asked._defaulted) return options;
      const answer = answerTo(asked.queryKey);
      return super.defaultQueryOptions({
        ...asked,
        queryFn: answer ?? (() => Promise.reject(new Error('Not in the offline library'))),
        enabled: answer ? asked.enabled : false,
        networkMode: 'always',
        staleTime: Infinity,
        retry: false,
        refetchInterval: false,
        refetchOnMount: true,
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        initialData: undefined,
        placeholderData: undefined,
      } as never) as never;
    }
  }
  return new LocalQueryClient();
}

/** For the shell without a library, for example after signing out there: nothing has an answer. */
export const createSilentQueryClient = (): QueryClient => clientWith(() => undefined);

export function createLocalQueryClient(library: OfflineLibrary, user: { id: string; role: string }): QueryClient {
  // Read once: the shell never changes the library, and several answers need every song.
  let songList: Promise<Song[]> | undefined;
  const songs = () => (songList ??= library.getSongs());
  const songsById = async () => new Map((await songs()).map((song) => [song.id, song]));

  const localPlaylists = async (): Promise<LocalPlaylist[]> => {
    const [playlists, byId] = await Promise.all([library.getPlaylists(), songsById()]);
    return playlists.map((playlist) => {
      // A song can be missing when the copy is partial: it counts, but nothing is known about it.
      const known = playlist.songIds.flatMap((id) => byId.get(id) ?? []);
      const publicSongs = known.filter((song) => song.isPublic).length;
      return {
        ...playlist,
        counts: { total: playlist.itemCount, public: publicSongs, draft: known.length - publicSongs },
        songTitles: known.map((song) => song.title),
      };
    });
  };

  const isCurator = user.role === 'admin' || user.role === 'gatekeeper';
  const pickerPlaylists = async (): Promise<PickerPlaylist[]> =>
    (await library.getPlaylists()).filter((playlist) => playlist.owner_id === user.id || (isCurator && playlist.is_public));

  const filterCounts = async () => {
    const [all, favorites] = await Promise.all([songs(), library.getFavoriteIds()]);
    return {
      chordsCount: all.filter((song) => song.hasChords).length,
      melodyCount: all.filter((song) => song.hasMelody).length,
      mineCount: all.filter((song) => song.ownerId === user.id).length,
      favoritesCount: favorites.length,
    };
  };

  const fixed: [readonly unknown[], Answer][] = [
    [SONG_KEYS.list(), songs],
    [SONG_KEYS.taxonomy(), async () => categoryTreeOf(...(await Promise.all([library.getCategories(), songs()])))],
    [SONG_KEYS.favorites(user.id), async () => new Set(await library.getFavoriteIds())],
    [SONG_KEYS.globalFilterCounts(user.id), filterCounts],
    [SONG_KEYS.globalBrowseCounts(user.id), async () => browseCountsOf(await songs())],
    [PLAYLIST_KEYS.list(user.id), pickerPlaylists],
    [LOCAL_KEYS.playlists(), localPlaylists],
    [
      LOCAL_KEYS.recentlyViewed(),
      async () => {
        const [ids, byId] = await Promise.all([library.getRecentlyViewedIds(), songsById()]);
        return ids.flatMap((id) => byId.get(id) ?? []);
      },
    ],
  ];
  const byKey = new Map(fixed.map(([key, answer]) => [JSON.stringify(key), answer]));

  /** The answer to this question, or undefined when the library has none. */
  function answerTo(key: readonly unknown[]): Answer | undefined {
    const known = byKey.get(JSON.stringify(key));
    if (known) return known;
    const id = key[key.length - 1];
    if (typeof id !== 'string') return undefined;
    const matches = (candidate: readonly unknown[]) => JSON.stringify(candidate) === JSON.stringify(key);
    if (matches(SONG_KEYS.detail(id))) return () => library.getSong(id);
    if (matches(LOCAL_KEYS.playlist(id))) return () => library.getPlaylist(id);
    if (matches(PLAYLIST_KEYS.containingComposition(id))) {
      return async () =>
        new Set((await library.getPlaylists()).filter((playlist) => playlist.songIds.includes(id)).map((playlist) => playlist.id));
    }
    return undefined;
  }

  return clientWith(answerTo);
}
