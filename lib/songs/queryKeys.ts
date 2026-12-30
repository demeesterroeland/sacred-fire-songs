/**
 * Centralised React Query key definitions for songs.
 * Import these everywhere — never hardcode string arrays inline.
 *
 * invalidateQueries({ queryKey: SONG_KEYS.all() }) invalidates every song list.
 * invalidateQueries({ queryKey: SONG_KEYS.detail(id) }) invalidates one song's detail + edit.
 */
/** How long the song list stays fresh. Shared by every `SONG_KEYS.list()` consumer, so they agree on when to refetch. */
export const SONGS_STALE_TIME = 60_000;

export const SONG_KEYS = {
    /** Matches ['songs', 'all'] — the main songs list */
    list: () => ['songs', 'all'] as const,

    /** Prefix that matches ALL ['songs', *] keys in one call */
    all: () => ['songs'] as const,

    /** Prefix that matches every song's detail, edit and redirect keys (`['song', *]`) */
    allDetails: () => ['song'] as const,

    /** Prefix that matches the takes of every version (`['song-recordings', *]`): a guest only reads public takes */
    allRecordings: () => ['song-recordings'] as const,

    /** Individual song detail */
    detail: (id: string) => ['song', id] as const,

    /** Where an old song id leads after it was linked as a version of another song (Story 6.2.9) */
    redirect: (id: string) => ['song', id, 'redirect'] as const,

    /** Song edit form */
    edit: (id: string) => ['song', id, 'edit'] as const,

    /** User's favorite composition IDs */
    favorites: (userId?: string) => ['favorites', userId] as const,

    /** Prefix that matches ALL ['favorites', *] keys */
    allFavorites: () => ['favorites'] as const,

    /** Taxonomy / category tree */
    taxonomy: () => ['taxonomy'] as const,

    /** Global filter counts (chords, melody, mine, favorites) used in GlobalSearchModal */
    globalFilterCounts: (userId?: string) => ['global-filter-counts', userId] as const,

    /** Prefix that matches ALL ['global-filter-counts', *] keys */
    allGlobalFilterCounts: () => ['global-filter-counts'] as const,

    /** Global songbook & language browse filter counts used in GlobalSearchModal (Story 6.2.25, #570) */
    globalBrowseCounts: (userId?: string) => ['global-browse-counts', userId ?? 'guest'] as const,

    /** Prefix that matches ALL ['global-browse-counts', *] keys */
    allGlobalBrowseCounts: () => ['global-browse-counts'] as const,
} as const;

/**
 * React Query key definitions for playlists.
 */
export const PLAYLIST_KEYS = {
    /** All user-created playlists (excludes smart playlists) for a user */
    list: (userId: string) => ['playlists', userId] as const,

    /** Playlist IDs that contain a given composition */
    containingComposition: (compositionId: string) => ['playlists', 'containing', compositionId] as const,
} as const;
