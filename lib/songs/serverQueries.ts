import { countSharedTakes } from '@/lib/library/sharedByMe';
import { createClient } from "@/lib/supabase/server";
import type { Song } from "@/lib/songUtils";
import type { TaxonomyNode } from "@/lib/taxonomyUtils";
import { buildCategoryTree, CATEGORY_SELECT, type CategoryRecord } from "@/lib/taxonomy/categoryTree";
import { songsQuery, fetchAllSongRows, mapCompositionToSong, recentlyAddedQuery, RECENTLY_ADDED_LIMIT, type CompositionRow } from './queries';
import type { SupabaseClient } from "@supabase/supabase-js";
import { aggregateArtists, type ArtistRow, type ArtistSummary } from "./artistIndex";
import { recentViewsQuery } from "./recentViews";
import { fetchFavoriteSongIds, fetchFavoritesPlaylistId } from "@/lib/playlists/favorites";
import { getGuestSongs, getPublicSongCounts } from "./guestSongs";

const PAGE_SIZE = 20;

async function fetchFavoriteIds(supabase: SupabaseClient, knownUser?: { id: string } | null) {
    // A caller that already asked the auth server passes the answer: `getUser()` is a request each time.
    const user = knownUser !== undefined ? knownUser : (await supabase.auth.getUser()).data.user;
    if (!user) return new Set<string>();

    return fetchFavoriteSongIds(supabase, user.id);
}

/**
 * Server-side version of fetchSongs — uses the server Supabase client (cookie-aware).
 * Only import this from Server Components or Server Actions.
 */
export async function fetchSongsServer(limit?: number): Promise<Song[]> {
    const supabase = await createClient();

    // #962: the whole list for a guest is the same for everyone, so it comes from the server cache (public songs only,
    // read without cookies). A signed-in person always reads live: their own and private songs are not in the cache.
    const { data: { user } } = await supabase.auth.getUser();
    if (!limit) {
        if (!user) {
            try {
                return await getGuestSongs();
            } catch (error) {
                console.error('fetchSongsServer guest cache error:', error);
                return [];
            }
        }
    }

    const [songsResult, favoriteIds] = await Promise.all([
        // No limit = the whole catalog, in pages (PostgREST caps one request at max_rows, #521).
        limit ? songsQuery(supabase, { limit }) : fetchAllSongRows(supabase),
        fetchFavoriteIds(supabase, user),
    ]);

    if (songsResult.error) {
        console.error('fetchSongsServer query error:', songsResult.error);
        return [];
    }

    return songsResult.data.map(item => mapCompositionToSong(item, favoriteIds));
}

/**
 * Paginated server-side fetch for infinite scroll.
 */
export async function fetchSongsPageServer(cursor?: string): Promise<{
    songs: Song[];
    nextCursor: string | null;
    totalCount: number;
}> {
    const supabase = await createClient();

    const [songsResult, favoriteIds, countResult] = await Promise.all([
        songsQuery(supabase, { limit: PAGE_SIZE, cursor }),
        fetchFavoriteIds(supabase),
        supabase.from('compositions').select('id', { count: 'exact', head: true }),
    ]);

    if (songsResult.error) {
        console.error('fetchSongsPageServer error:', songsResult.error);
        return { songs: [], nextCursor: null, totalCount: 0 };
    }

    const songs = songsResult.data.map(item => mapCompositionToSong(item, favoriteIds));
    const nextCursor = songs.length === PAGE_SIZE
        ? `${songs[songs.length - 1].createdAt}::${songs[songs.length - 1].id}`
        : null;

    return { songs, nextCursor, totalCount: countResult.count ?? 0 };
}

/**
 * Fetches songs in the authenticated user's "My Favorites" playlist.
 * Returns an empty array if the user is not authenticated or has no favorites.
 * Only import this from Server Components or Server Actions.
 */
/**
 * Number of public songs, for the search placeholder "Search 1000+ songs" (#657). Public only, so every visitor sees
 * the same number. Null when the count fails; the placeholder then shows no number.
 */
export async function getPublicSongCount(): Promise<number | null> {
    // #962: asked on every page, the same for everyone: from the server cache, not one count query per page view.
    try {
        return (await getPublicSongCounts()).total;
    } catch (error) {
        console.error('getPublicSongCount error:', error);
        return null;
    }
}

export async function fetchFavoriteSongsServer(): Promise<Song[]> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return [];

    const playlistId = await fetchFavoritesPlaylistId(supabase, user.id);

    if (!playlistId) return [];

    const { data, error } = await supabase
        .from('playlist_items')
        .select(`
            order_index,
            song_versions(
                key,
                content_chordpro,
                melody_notation,
                compositions(
                    id,
                    title,
                    original_author,
                    is_public,
                    has_chords,
                    has_melody,
                    owner_id,
                    created_at,
                    song_category_map(
                        categories(
                            name,
                            slug,
                            parent:parent_id(name, slug)
                        )
                    )
                )
            )
        `)
        .eq('playlist_id', playlistId)
        .order('order_index');

    if (error || !data) return [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data as any[]).flatMap((item) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const version = item.song_versions as any;
        if (!version) return [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const composition = version.compositions as any;
        if (!composition) return [];

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rawCategories = (composition.song_category_map as any[]) || [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const categories = rawCategories.map((mapItem: any) => {
            const cat = mapItem.categories;
            return {
                name: cat.name,
                slug: cat.slug,
                parent: cat.parent?.name || null,
                parentSlug: cat.parent?.slug || null,
            };
        });

        return [{
            id: composition.id,
            title: composition.title,
            author: composition.original_author || 'Unknown',
            songKey: version.key || null,
            content: version.content_chordpro || '',
            melodyNotation: version.melody_notation || '',
            ownerId: composition.owner_id,
            isPublic: composition.is_public ?? true,
            hasChords: composition.has_chords ?? false,
            hasMelody: composition.has_melody ?? false,
            createdAt: composition.created_at,
            color: 'red',
            categories,
        } as Song];
    });
}

export interface LibrarySummary {
    favoritesCount: number;
    draftsCount: number;
    mySongsCount: number;
    /** Songs I can read that have at least one take of mine (the list /songs?myRecordings=true shows). */
    recordingsCount: number;
    /** Takes other members shared with me. */
    sharedWithMeCount: number;
    /** My takes that I shared with at least one member. */
    sharedByMeCount: number;
}

/**
 * Fetch aggregate counts for the home page "Your Library" summary (Story 6.1.36: personal items only).
 * Only import from Server Components or Server Actions.
 */
export async function getLibrarySummary(userId: string): Promise<LibrarySummary> {
    const supabase = await createClient();

    // Favorites count
    let favoritesCount = 0;
    const favPlaylistId = await fetchFavoritesPlaylistId(supabase, userId);
    if (favPlaylistId) {
        const { count } = await supabase
            .from('playlist_items')
            .select('id', { count: 'exact', head: true })
            .eq('playlist_id', favPlaylistId);
        favoritesCount = count ?? 0;
    }

    const [mySongs, drafts, recordings, sharedWithMe, sharedByMe] = await Promise.all([
        // My songs count (songs I own)
        supabase
            .from('compositions')
            .select('id', { count: 'exact', head: true })
            .eq('owner_id', userId),
        // Drafts count: my own non-public songs. RLS lets an admin read every draft, so filter on the owner too.
        supabase
            .from('compositions')
            .select('id', { count: 'exact', head: true })
            .eq('is_public', false)
            .eq('owner_id', userId),
        // Songs with my takes, counted like the list it opens (/songs?myRecordings=true): one per song, and only
        // songs I can read. Public takes of others are readable too, so filter on the owner.
        supabase
            .from('user_recordings')
            .select('song_versions!inner(composition_id, compositions!inner(id))')
            .eq('user_id', userId),
        // Takes shared with me.
        supabase
            .from('recording_shares')
            .select('id', { count: 'exact', head: true })
            .eq('shared_with_user_id', userId),
        // Shares of my own takes; one take shared with several members counts once.
        supabase
            .from('recording_shares')
            .select('recording_id, user_recordings!inner(user_id)')
            .eq('user_recordings.user_id', userId),
    ]);

    return {
        favoritesCount,
        draftsCount: drafts.count ?? 0,
        mySongsCount: mySongs.count ?? 0,
        recordingsCount: new Set(
            ((recordings.data ?? []) as unknown as { song_versions: { composition_id: string } | null }[])
                .map((r) => r.song_versions?.composition_id)
                .filter(Boolean),
        ).size,
        sharedWithMeCount: sharedWithMe.count ?? 0,
        sharedByMeCount: countSharedTakes((sharedByMe.data ?? []) as { recording_id: string }[]),
    };
}

/**
 * Fetch recently viewed songs for a user.
 */
export async function getRecentlyViewed(userId: string, limit = 10): Promise<Song[]> {
    const supabase = await createClient();

    const { data: views } = await supabase
        .from('song_views')
        .select('song_id, viewed_at')
        .eq('user_id', userId)
        .order('viewed_at', { ascending: false })
        .limit(limit);

    if (!views?.length) return [];

    const songIds = views.map(v => v.song_id);
    const [songsResult, favoriteIds] = await Promise.all([
        songsQuery(supabase, { songIds }),
        fetchFavoriteIds(supabase),
    ]);

    if (songsResult.error) return [];

    // Maintain viewed_at order
    const songMap = new Map(songsResult.data.map(s => [s.id, s]));
    return songIds
        .map(id => songMap.get(id))
        .filter(Boolean)
        .map(item => mapCompositionToSong(item!, favoriteIds));
}

/**
 * Lightweight fetch of recently viewed songs — only id, title, author.
 * Skips category joins and favorites lookup for faster page loads.
 */
export async function getRecentlyViewedLight(userId: string, limit = 50): Promise<Pick<Song, 'id' | 'title' | 'author'>[]> {
    const supabase = await createClient();

    const { data, error } = await recentViewsQuery(supabase, userId, limit);

    if (error || !data) return [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data as any[])
        .map(row => row.compositions)
        .filter(Boolean)
        .map(c => ({
            id: c.id,
            title: c.title,
            author: c.original_author || 'Unknown',
        }));
}

/**
 * Count total recently viewed songs for a user.
 */
export async function getRecentlyViewedCount(userId: string): Promise<number> {
    const supabase = await createClient();
    const { count } = await supabase
        .from('song_views')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);
    return count ?? 0;
}

/**
 * Fetch songs from the last 30 days that the user has never viewed: public songs and the user's own.
 * Filtered explicitly, not by RLS alone: RLS lets an admin read every private song, and the New tab must not list
 * other members' drafts (review of PR #482).
 */
export async function getUnviewedSongs(userId: string, limit = 20): Promise<Song[]> {
    const supabase = await createClient();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    // Get all song IDs the user has viewed
    const { data: viewedIds } = await supabase
        .from('song_views')
        .select('song_id')
        .eq('user_id', userId);
    const viewedSet = new Set((viewedIds ?? []).map(v => v.song_id));

    const { data: recentSongs, error } = await supabase
        .from('compositions')
        .select('id')
        .or(`is_public.eq.true,owner_id.eq.${userId}`)
        .gte('created_at', thirtyDaysAgo)
        .order('created_at', { ascending: false });

    if (error || !recentSongs?.length) return [];

    // Filter out viewed songs and apply limit
    const unviewedIds = recentSongs
        .filter(c => !viewedSet.has(c.id))
        .slice(0, limit)
        .map(c => c.id);

    if (unviewedIds.length === 0) return [];

    const [songsResult, favoriteIds] = await Promise.all([
        songsQuery(supabase, { songIds: unviewedIds }),
        fetchFavoriteIds(supabase),
    ]);

    if (songsResult.error) return [];
    return songsResult.data.map(item => mapCompositionToSong(item, favoriteIds));
}

/**
 * Fetch all song IDs that a user has viewed (for client-side "new" filtering).
 */
export async function getViewedSongIds(userId: string): Promise<string[]> {
    const supabase = await createClient();
    const { data } = await supabase
        .from('song_views')
        .select('song_id')
        .eq('user_id', userId);
    return (data ?? []).map(v => v.song_id);
}

/**
 * Server-side version of fetchCategoryTree — uses the server Supabase client.
 * Only import this from Server Components or Server Actions.
 */
export async function fetchCategoryTreeServer(): Promise<TaxonomyNode[]> {
    const supabase = await createClient();

    const { data: categories, error } = await supabase
        .from('categories')
        .select(CATEGORY_SELECT)
        .order('name');

    if (error) {
        console.error('Error fetching categories:', JSON.stringify(error, null, 2));
        return [];
    }

    if (!categories) return [];

    return buildCategoryTree(categories as unknown as CategoryRecord[]);
}

/* ── Artists aggregation ─────────────────────────────────── */

export type { ArtistSummary } from './artistIndex';

/**
 * Aggregates unique authors from all compositions (public + drafts) with song counts and first 5 song titles.
 * Names come from `authors` and `original_author`, like the author filter (Story 6.2.12, #515); see `aggregateArtists`.
 */
export async function fetchArtistsServer(): Promise<ArtistSummary[]> {
    const supabase = await createClient();

    const { data: rows, error } = await supabase
        .from('compositions')
        .select('title, original_author, authors')
        .limit(5000);

    if (error) {
        console.error('fetchArtistsServer error:', error);
        return [];
    }

    return aggregateArtists((rows ?? []) as ArtistRow[]);
}

/**
 * The newest public songs, for the "Recently added" row on Home (Story 6.1.28 / G6.3, #412).
 * Guests only ever receive public songs from RLS; the query also filters on `is_public` so a signed-in
 * owner's drafts never show up. Only import this from Server Components or Server Actions.
 */
export async function getRecentlyAddedSongs(limit = RECENTLY_ADDED_LIMIT): Promise<Song[]> {
    const supabase = await createClient();
    const { data, error } = await recentlyAddedQuery(supabase, limit);

    if (error || !data) {
        console.error('getRecentlyAddedSongs error:', error);
        return [];
    }
    // The select string is a literal, so PostgREST's parser infers nested relations as arrays; the shape is a CompositionRow.
    return (data as unknown as CompositionRow[]).map(item => mapCompositionToSong(item));
}
