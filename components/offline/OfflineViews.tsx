'use client';

/**
 * The pages of the offline shell (Story 4.3.6, #362): the components of the online app, with data from the library on
 * this device (`lib/offline/localQueries.ts`). Online the server reads some of that data while it builds the page, so
 * these views ask for it themselves.
 */
import { useQuery } from '@tanstack/react-query';
import LibraryLayout from '@/app/library/layout';
import SongDetailPage from '@/app/songs/[id]/page';
import SongsPageContent from '@/app/songs/SongsPageContent';
import CategoryGrid from '@/components/home/CategoryGrid';
import { HomeSongs } from '@/components/home/HomeSongs';
import LibrarySummary from '@/components/home/LibrarySummary';
import RecentlyAdded from '@/components/home/RecentlyAdded';
import { RecentlyViewedSongs } from '@/components/library/RecentlyViewedSongs';
import { OfflineMessage } from '@/components/offline/OfflineMessage';
import { PlaylistDetailClient } from '@/components/playlists/PlaylistDetailClient';
import { PlaylistDetailHeader } from '@/components/playlists/PlaylistDetailHeader';
import { PlaylistSections } from '@/components/playlists/PlaylistSections';
import { AppLink as Link } from '@/components/ui/app-link';
import { Button } from '@/components/ui/button';
import { ShellSongContext, useShellLibrary } from '@/context/ShellLibraryContext';
import { useLocale } from '@/context/LocaleContext';
import { LOCAL_KEYS, type LocalPlaylist } from '@/lib/offline/localQueries';
import type { PlaylistDetail, StoredSong } from '@/lib/offline/libraryStore';
import type { ShellView } from '@/lib/offline/shellView';
import { RECENTLY_ADDED_LIMIT } from '@/lib/songs/queries';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
import type { Song } from '@/lib/songUtils';

const useLocal = <T,>(queryKey: readonly unknown[]) => useQuery<T>({ queryKey });

type Loaded<T> = { data: T | undefined; isError: boolean };

/** Nothing while the library is read (a moment), and a way out when that fails. */
function WhenRead<T>({ query, children }: { query: Loaded<T>; children: (data: T) => React.ReactNode }) {
  const { t } = useLocale();
  if (query.isError) {
    return (
      <OfflineMessage title={t('unavailable.title')} description={t('unavailable.description')}>
        <Button size="lg" onClick={() => window.location.reload()}>
          {t('offline.retry')}
        </Button>
      </OfflineMessage>
    );
  }
  return query.data === undefined ? null : children(query.data);
}

function OfflineSongs() {
  const songs = useLocal<Song[]>(SONG_KEYS.list());
  const viewed = useLocal<Song[]>(LOCAL_KEYS.recentlyViewed());
  return (
    <WhenRead query={songs}>
      {(list) => (
        <SongsPageContent initialSongs={list} initialTaxonomy={[]} initialViewedSongIds={viewed.data?.map((song) => song.id)} />
      )}
    </WhenRead>
  );
}

function OfflineSong({ id }: { id: string }) {
  const { t } = useLocale();
  // The same question as the song page asks: that one finds the answer ready.
  const song = useLocal<StoredSong | null>(SONG_KEYS.detail(id));
  return (
    <WhenRead query={song}>
      {(found) =>
        found ? (
          <ShellSongContext.Provider value={id}>
            <SongDetailPage />
          </ShellSongContext.Provider>
        ) : (
          <OfflineMessage title={t('offlineShell.songMissing.title')} description={t('offlineShell.songMissing.description')}>
            <Button asChild size="lg">
              <Link href="/songs">{t('offlineShell.onlineOnly.songs')}</Link>
            </Button>
          </OfflineMessage>
        )
      }
    </WhenRead>
  );
}

/** Home as a member sees it online, without the counts of recordings (not on this device), plus what was viewed last. */
function OfflineHome() {
  const { t } = useLocale();
  const songs = useLocal<Song[]>(SONG_KEYS.list());
  const viewed = useLocal<Song[]>(LOCAL_KEYS.recentlyViewed());
  const me = useShellLibrary()?.user.id;
  const favorites = useLocal<Set<string>>(SONG_KEYS.favorites(me));
  return (
    <WhenRead query={songs}>
      {(list) => {
        const mine = list.filter((song) => song.ownerId === me);
        return (
          <div className="flex-1 min-h-0 bg-bg overflow-y-auto">
            <div className="p-4 md:p-8 space-y-10 max-w-7xl mx-auto">
              <div className="space-y-6">
                <LibrarySummary
                  favoritesCount={favorites.data?.size ?? 0}
                  draftsCount={mine.filter((song) => !song.isPublic).length}
                  mySongsCount={mine.length}
                />
                <HomeSongs
                  name="recently-viewed"
                  heading={t('recentlyViewed.section')}
                  allHref="/library/recently-viewed"
                  allLabel={t('recentlyViewed.viewAll')}
                  songs={(viewed.data ?? []).slice(0, RECENTLY_ADDED_LIMIT)}
                />
                <RecentlyAdded songs={list.filter((song) => song.isPublic).slice(0, RECENTLY_ADDED_LIMIT)} />
              </div>
              <section>
                <p className="text-meta font-semibold text-fg-muted mb-4">{t('explore.categories.heading')}</p>
                <CategoryGrid />
              </section>
            </div>
          </div>
        );
      }}
    </WhenRead>
  );
}

/** As many playlists of others as the online page shows. */
const OTHERS_SHOWN = 20;

function OfflinePlaylists() {
  const me = useShellLibrary()?.user.id;
  const playlists = useLocal<LocalPlaylist[]>(LOCAL_KEYS.playlists());
  return (
    <WhenRead query={playlists}>
      {(all) => (
        <PlaylistSections
          own={all.filter((playlist) => playlist.owner_id === me)}
          others={all.filter((playlist) => playlist.owner_id !== me && playlist.is_public).slice(0, OTHERS_SHOWN)}
        />
      )}
    </WhenRead>
  );
}

function OfflinePlaylist({ id }: { id: string }) {
  const { t } = useLocale();
  const me = useShellLibrary()?.user.id;
  const playlist = useLocal<PlaylistDetail | null>(LOCAL_KEYS.playlist(id));
  return (
    <WhenRead query={playlist}>
      {(found) => {
        if (!found) {
          return (
            <OfflineMessage title={t('offlineShell.playlistMissing.title')} description={t('offlineShell.playlistMissing.description')}>
              <Button asChild size="lg">
                <Link href="/library/playlists">{t('offlineShell.playlistMissing.playlists')}</Link>
              </Button>
            </OfflineMessage>
          );
        }
        const isOwner = found.owner_id === me;
        return (
          <div className="space-y-6">
            <PlaylistDetailHeader
              playlistId={id}
              initialTitle={found.title}
              initialIsPublic={found.is_public ?? false}
              initialDescription={found.description}
              songCount={found.items.length}
              isOwner={isOwner}
              isLoggedIn
            />
            <PlaylistDetailClient
              playlistId={id}
              initialItems={found.items.map((item) => ({
                id: item.id,
                songId: item.composition_id,
                songTitle: item.song?.title ?? t('offlineShell.songMissing.title'),
                songAuthor: item.song?.original_author ?? '',
              }))}
              isOwner={isOwner}
            />
          </div>
        );
      }}
    </WhenRead>
  );
}

/** As many songs as the online page shows. */
const HISTORY_SHOWN = 50;

function OfflineHistory() {
  const viewed = useLocal<Song[]>(LOCAL_KEYS.recentlyViewed());
  return <WhenRead query={viewed}>{(songs) => <RecentlyViewedSongs songs={songs.slice(0, HISTORY_SHOWN)} />}</WhenRead>;
}

export function OfflineView(shown: Exclude<ShellView, { view: 'none' }>) {
  switch (shown.view) {
    case 'home':
      return <OfflineHome />;
    case 'songs':
      return <OfflineSongs />;
    case 'song':
      // Another song starts afresh, like another address does online.
      return <OfflineSong key={shown.id} id={shown.id} />;
    default:
      return (
        <LibraryLayout>
          {shown.view === 'playlists' && <OfflinePlaylists />}
          {shown.view === 'playlist' && <OfflinePlaylist key={shown.id} id={shown.id} />}
          {shown.view === 'history' && <OfflineHistory />}
        </LibraryLayout>
      );
  }
}
