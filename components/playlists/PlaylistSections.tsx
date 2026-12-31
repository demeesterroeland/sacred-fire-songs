'use client';

import { Globe, Lock, Users } from 'lucide-react';
import { LibrarySubpageHeading } from '@/components/library/LibrarySubpageHeading';
import { CreatePlaylistInput } from '@/components/playlists/CreatePlaylistInput';
import { PlaylistCard } from '@/components/playlists/PlaylistCard';
import { PublicPlaylistCard } from '@/components/playlists/PublicPlaylistCard';
import { PLAYLIST_LIST } from '@/components/playlists/playlistRow';
import { SongCountSubtitle } from '@/components/playlists/SongCountSubtitle';
import { useLocale } from '@/context/LocaleContext';
import type { SongCounts } from '@/lib/library/summary';

export interface PlaylistRow {
    id: string;
    title: string;
    description: string | null;
    is_public?: boolean | null;
    counts: SongCounts;
    songTitles: string[];
}

/** Public playlists of other people (or every public playlist, for a guest). */
export function OtherPublicPlaylists({ title, playlists }: { title: string; playlists: PlaylistRow[] }) {
    if (playlists.length === 0) return null;
    return (
        <section data-testid="other-public-playlists">
            <LibrarySubpageHeading icon={Users} title={title} count={playlists.length} />
            <div className={PLAYLIST_LIST}>
                {playlists.map(playlist => (
                    <PublicPlaylistCard
                        key={playlist.id}
                        id={playlist.id}
                        title={playlist.title}
                        description={playlist.description}
                        songCount={playlist.counts.total}
                        songTitles={playlist.songTitles}
                    />
                ))}
            </div>
        </section>
    );
}

/** The user's own playlists of one kind (private or public), with the ⋯ menu and PDF export. */
function OwnPlaylists({ playlists, emptyLabel }: { playlists: PlaylistRow[]; emptyLabel: string }) {
    const { t } = useLocale();
    if (playlists.length === 0) return <p className="text-meta text-fg-muted italic py-2">{emptyLabel}</p>;
    return (
        <div className={PLAYLIST_LIST}>
            {playlists.map(playlist => (
                <PlaylistCard
                    key={playlist.id}
                    id={playlist.id}
                    title={playlist.title}
                    isPublic={playlist.is_public ?? false}
                    description={playlist.description ?? null}
                    subtitle={<SongCountSubtitle counts={playlist.counts} emptyLabel={t('librarySummary.mySongs.empty')} />}
                    songTitles={playlist.songTitles}
                />
            ))}
        </div>
    );
}

/** The Playlists tab of a member (validation 4), online and from the library on this device (Story 4.3.6, #362). */
export function PlaylistSections({ own, others }: { own: PlaylistRow[]; others: PlaylistRow[] }) {
    const { t } = useLocale();
    const privatePlaylists = own.filter(playlist => !playlist.is_public);
    const publicPlaylists = own.filter(playlist => playlist.is_public);
    return (
        <div className="space-y-8">
            <section data-testid="your-private-playlists">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <LibrarySubpageHeading icon={Lock} title={t('playlists.myPrivatePlaylists')} count={privatePlaylists.length} className="" />
                    <CreatePlaylistInput />
                </div>
                <OwnPlaylists playlists={privatePlaylists} emptyLabel={t('playlists.emptyPrivateHint')} />
            </section>

            <section data-testid="your-public-playlists">
                <LibrarySubpageHeading icon={Globe} title={t('playlists.myPublicPlaylists')} count={publicPlaylists.length} />
                <OwnPlaylists playlists={publicPlaylists} emptyLabel={t('playlists.emptyPublicHint')} />
            </section>

            <OtherPublicPlaylists title={t('playlists.otherPublicPlaylists')} playlists={others} />
        </div>
    );
}
