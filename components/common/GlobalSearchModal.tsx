'use client';

import { useState, useCallback, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { useAppRouter } from '@/hooks/useAppRouter';
import { useQuery } from '@tanstack/react-query';
import { useSidebar } from '@/context/SidebarContext';
import { useLocale } from '@/context/LocaleContext';
import { useAuth } from '@/hooks/useAuth';
import { fetchCategoryTree } from '@/lib/taxonomyUtils';
import { fetchBrowseFilterCounts } from '@/lib/songs/browseCounts';
import { browseOptionsFromRows } from '@/lib/songs/browseFilters';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
import SearchFiltersModal from '@/components/library/SearchFiltersModal';
import type { SongFilterState } from '@/lib/songs/filterConfig';
import { useRecordingsQuery } from '@/hooks/useRecordingsQuery';
import { useGlobalFilterCounts } from '@/hooks/useGlobalFilterCounts';

type SortByType = 'title' | 'author' | 'newest';

/**
 * Global search modal rendered in the layout for non-/songs pages.
 * Manages local filter state and navigates to /songs with query params on submit.
 * On /songs, the page's own SearchFiltersModal takes over.
 */
export default function GlobalSearchModal() {
    const pathname = usePathname();
    const router = useAppRouter();
    const { user } = useAuth();
    const { searchFiltersOpen, setSearchFiltersOpen } = useSidebar();

    // Don't render on /songs — that page has its own modal with live filtering
    const isOnSongsPage = pathname === '/songs';
    if (isOnSongsPage) return null;

    return (
        <GlobalSearchModalInner
            isOpen={searchFiltersOpen}
            onClose={() => setSearchFiltersOpen(false)}
            isAuthenticated={!!user}
            router={router}
            userId={user?.id}
        />
    );
}

function GlobalSearchModalInner({
    isOpen,
    onClose,
    isAuthenticated,
    router,
    userId,
}: {
    isOpen: boolean;
    onClose: () => void;
    isAuthenticated: boolean;
    router: ReturnType<typeof useAppRouter>;
    userId?: string;
}) {
    const { locale } = useLocale();

    // Fetch taxonomy client-side (cached by React Query)
    const { data: taxonomy = [] } = useQuery({
        queryKey: SONG_KEYS.taxonomy(),
        queryFn: fetchCategoryTree,
        staleTime: 5 * 60_000,
        enabled: isOpen, // only fetch when modal is open
    });

    // Fetch songbook & language counts only while open (Story 6.2.25 / G5.8, #570)
    const { data: browseCountRows = [] } = useQuery({
        queryKey: SONG_KEYS.globalBrowseCounts(userId),
        queryFn: () => fetchBrowseFilterCounts(),
        staleTime: 5 * 60_000,
        enabled: isOpen,
    });

    const browseOptions = useMemo(
        () => browseOptionsFromRows(browseCountRows, locale),
        [browseCountRows, locale]
    );

    // Personal recordings count — lightweight query, just the composition IDs
    const { userRecordingCompositionIds } = useRecordingsQuery(userId);
    const recordingsCount = userRecordingCompositionIds.size || undefined;

    // All other filter counts — parallel COUNT queries, no full song list needed
    const { chordsCount, melodyCount, favoritesCount, mineCount } = useGlobalFilterCounts(userId);

    // Local filter state (not URL-synced)
    const [localSearch, setLocalSearch] = useState('');
    const [sortBy, setSortBy] = useState<SortByType>('title');
    const [state, setState] = useState<SongFilterState>({
        status: userId ? 'all' : 'public',
        search: '',
        category: undefined,
        tags: [],
        chords: false,
        melody: false,
        myRecordings: false,
        favorites: false,
        mine: false,
        new: false,
        artist: '',
        songbook: undefined,
        language: undefined,
    });

    const setFilter = useCallback(<K extends keyof SongFilterState>(key: K, value: SongFilterState[K]) => {
        setState(prev => ({ ...prev, [key]: value }));
    }, []);

    const resetFilters = useCallback(() => {
        setState({
            status: userId ? 'all' : 'public',
            search: '',
            category: undefined,
            tags: [],
            chords: false,
            melody: false,
            myRecordings: false,
            favorites: false,
            mine: false,
            new: false,
            artist: '',
            songbook: undefined,
            language: undefined,
        });
    }, [userId]);

    const hasActiveFilters = !!(
        state.category ||
        (state.tags?.length ?? 0) > 0 ||
        state.songbook ||
        state.language ||
        state.chords ||
        state.melody ||
        state.myRecordings ||
        state.favorites ||
        state.mine ||
        state.new ||
        (userId && state.status !== 'all')
    );

    // "Show results" → build URL and navigate to /songs
    const handleSubmit = useCallback(() => {
        const params = new URLSearchParams();
        if (localSearch.trim()) params.set('search', localSearch.trim());
        if (state.category) params.set('category', state.category);
        if (state.tags?.length) params.set('tag', state.tags.join(','));
        if (state.songbook) params.set('songbook', state.songbook);
        if (state.language) params.set('language', state.language);
        if (state.status !== 'all' && state.status !== (userId ? 'all' : 'public')) {
            params.set('status', state.status);
        }
        if (state.chords) params.set('chords', 'true');
        if (state.melody) params.set('melody', 'true');
        if (state.myRecordings) params.set('myRecordings', 'true');
        if (state.favorites) params.set('favorites', 'true');
        if (state.mine) params.set('mine', 'true');
        if (state.new) params.set('new', 'true');
        if (sortBy !== 'title') params.set('sort', sortBy);

        const qs = params.toString();
        router.push(qs ? `/songs?${qs}` : '/songs');
        onClose();
    }, [localSearch, state, sortBy, userId, router, onClose]);

    return (
        <SearchFiltersModal
            isOpen={isOpen}
            onClose={onClose}
            onSubmit={handleSubmit}
            state={state}
            setFilter={setFilter}
            resetFilters={resetFilters}
            sortBy={sortBy}
            setSortBy={setSortBy}
            taxonomy={taxonomy}
            chordsCount={chordsCount}
            melodyCount={melodyCount}
            favoritesCount={favoritesCount}
            mineCount={mineCount}
            recordingsCount={recordingsCount}
            browseOptions={browseOptions}
            hasActiveFilters={hasActiveFilters}
            isAuthenticated={isAuthenticated}
            localSearch={localSearch}
            setLocalSearch={setLocalSearch}
        />
    );
}
