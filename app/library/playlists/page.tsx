import { createClient } from '@/lib/supabase/server';
import { OtherPublicPlaylists, PlaylistSections } from '@/components/playlists/PlaylistSections';
import { getServerT } from '@/lib/i18n/server';
import GuestGate from '@/components/common/GuestGate';
import { FAVORITES_TITLE } from '@/lib/playlists/favorites';
import type { SongCounts } from '@/lib/library/summary';

type PublicPlaylist = { id: string; title: string; description: string | null; owner_id: string };


/**
 * Library · Playlists tab (validation 4): your private playlists, your public playlists and other people's public
 * playlists. Smart playlists, History and New have their own tabs.
 */
export default async function PlaylistsPage() {
    const t = await getServerT();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Other members' public playlists: filtered in the query, so your own recent public lists cannot crowd them out.
    let publicQuery = supabase
        .from('playlists')
        .select('id, title, description, owner_id')
        .eq('is_public', true);
    if (user) publicQuery = publicQuery.neq('owner_id', user.id);
    const { data: publicRows } = await publicQuery
        .order('created_at', { ascending: false })
        .limit(20);
    const publicPlaylists: PublicPlaylist[] = publicRows ?? [];

    const publicIds = publicPlaylists.map(p => p.id);
    const publicSongCounts: Record<string, number> = {};
    const publicSongTitles: Record<string, string[]> = {};
    if (publicIds.length > 0) {
        const { data: pubItems } = await supabase
            .from('playlist_items')
            .select('playlist_id, order_index, song_versions(compositions(title))')
            .in('playlist_id', publicIds)
            .order('order_index', { ascending: true });
        for (const item of pubItems ?? []) {
            const sid = item.playlist_id;
            publicSongCounts[sid] = (publicSongCounts[sid] ?? 0) + 1;
            const title = (item.song_versions as unknown as { compositions: { title: string } } | null)?.compositions?.title;
            if (title) (publicSongTitles[sid] ??= []).push(title);
        }
    }

    const others = publicPlaylists.map((playlist) => ({
        ...playlist,
        counts: { total: publicSongCounts[playlist.id] ?? 0, public: 0, draft: 0 },
        songTitles: publicSongTitles[playlist.id] ?? [],
    }));

    if (!user) {
        return (
            <div className="space-y-8">
                {/* Smart playlists live on /library/smart; this tab asks a guest to sign in to make playlists. */}
                <GuestGate feature="newPlaylist" next="/library/playlists" />
                <OtherPublicPlaylists title={t('playlists.publicPlaylists')} playlists={others} />
            </div>
        );
    }

    const { data: playlists } = await supabase
        .from('playlists')
        .select('id, title, description, is_public, created_at')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });
    const own = (playlists ?? []).filter(s => s.title !== FAVORITES_TITLE);

    const songCounts: Record<string, SongCounts> = {};
    const songTitles: Record<string, string[]> = {};
    const ownIds = own.map(s => s.id);
    if (ownIds.length > 0) {
        const { data: items } = await supabase
            .from('playlist_items')
            .select('playlist_id, order_index, song_versions(compositions(title, is_public))')
            .in('playlist_id', ownIds)
            .order('order_index', { ascending: true });
        for (const item of items ?? []) {
            const sid = item.playlist_id;
            const counts = (songCounts[sid] ??= { total: 0, public: 0, draft: 0 });
            counts.total++;
            const comp = (item.song_versions as unknown as { compositions: { is_public: boolean; title: string } } | null)?.compositions;
            if (comp?.is_public === true) counts.public++;
            else counts.draft++;
            if (comp?.title) (songTitles[sid] ??= []).push(comp.title);
        }
    }

    return (
        <PlaylistSections
            own={own.map((playlist) => ({
                ...playlist,
                counts: songCounts[playlist.id] ?? { total: 0, public: 0, draft: 0 },
                songTitles: songTitles[playlist.id] ?? [],
            }))}
            others={others}
        />
    );
}
