// @vitest-environment jsdom
// #966: a guest who signs in must see their own song list at once, not the cached guest list.
// A SIGNED_IN for the same person (Supabase sends one when a tab becomes visible again) must not refetch.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';

type Session = { user: { id: string; email: string; user_metadata: Record<string, unknown> } } | null;
type Listener = (event: string, session: Session) => void;

const auth = vi.hoisted(() => ({
    listeners: [] as Array<(event: string, session: unknown) => void>,
    session: null as unknown,
}));

vi.mock('@/lib/supabase/client', () => ({
    createClient: () => ({
        auth: {
            getSession: async () => ({ data: { session: auth.session } }),
            signOut: async () => ({ error: null }),
            onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
                auth.listeners.push(cb);
                return { data: { subscription: { unsubscribe: () => {} } } };
            },
        },
        from: () => ({
            select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }),
        }),
    }),
}));
vi.mock('@/lib/export/pdfCache', () => ({ clearPdfCache: vi.fn(async () => {}) }));

import { useAuth, type AuthUser } from '@/hooks/useAuth';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
import { clearPdfCache } from '@/lib/export/pdfCache';
import { SONG_DRAFT_KEY, writeSongDraft } from '@/lib/songs/songDraft';

const session = (id: string): Session => ({ user: { id, email: `${id}@example.org`, user_metadata: {} } });
const member = (id: string): AuthUser => ({ id, email: `${id}@example.org`, role: 'member' });

/** What Supabase does: every subscribed `useAuth` hears the event. */
function emit(event: string, next: Session) {
    auth.session = next;
    act(() => auth.listeners.forEach((listener) => (listener as Listener)(event, next)));
}

function makeClient() {
    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) =>
        createElement(QueryClientProvider, { client: queryClient }, children);
    return { queryClient, wrapper };
}

function setup(initialUser: AuthUser | null | undefined) {
    const { queryClient, wrapper } = makeClient();
    const view = renderHook(() => useAuth(initialUser), { wrapper });
    return { queryClient, wrapper, ...view };
}

/** One cached copy of everything a person's own list is built from. */
function seedCaches(queryClient: QueryClient, userId?: string) {
    queryClient.setQueryData(SONG_KEYS.list(), [{ id: 'public-song' }]);
    queryClient.setQueryData(SONG_KEYS.favorites(userId), ['public-song']);
    queryClient.setQueryData(SONG_KEYS.globalFilterCounts(userId), { chordsCount: 1 });
    queryClient.setQueryData(SONG_KEYS.globalBrowseCounts(userId), { songbooks: 1 });
}

const keysOf = (userId?: string) => [
    SONG_KEYS.list(),
    SONG_KEYS.favorites(userId),
    SONG_KEYS.globalFilterCounts(userId),
    SONG_KEYS.globalBrowseCounts(userId),
];

function expectInvalidated(queryClient: QueryClient, keys: ReadonlyArray<readonly unknown[]>, invalidated: boolean) {
    for (const key of keys) {
        expect(queryClient.getQueryState(key), JSON.stringify(key)).toBeDefined();
        expect(queryClient.getQueryState(key)?.isInvalidated, JSON.stringify(key)).toBe(invalidated);
    }
}

afterEach(() => {
    cleanup();
    auth.listeners = [];
    auth.session = null;
    localStorage.clear();
    vi.mocked(clearPdfCache).mockClear();
});

describe('useAuth and the cached lists (#966)', () => {
    it('marks the guest list, favourites and counts stale when a guest signs in', () => {
        const { queryClient } = setup(null);
        seedCaches(queryClient);

        emit('SIGNED_IN', session('member-a'));

        expectInvalidated(queryClient, keysOf(), true);
    });

    it('leaves the lists alone when SIGNED_IN repeats for the same signed-in person (tab refocus)', () => {
        const { queryClient } = setup(member('member-a'));
        seedCaches(queryClient, 'member-a');

        emit('SIGNED_IN', session('member-a'));
        emit('TOKEN_REFRESHED', session('member-a'));
        emit('USER_UPDATED', session('member-a'));

        expectInvalidated(queryClient, keysOf('member-a'), false);
    });

    it('leaves the lists alone when the first event of an unknown session arrives', () => {
        const { queryClient } = setup(undefined);
        seedCaches(queryClient, 'member-a');

        emit('SIGNED_IN', session('member-a'));

        expectInvalidated(queryClient, keysOf('member-a'), false);
    });

    it('treats the first guest answer on an unknown session as the start state, so a later sign-in counts', async () => {
        const { queryClient, result } = setup(undefined);
        await waitFor(() => expect(result.current.loading).toBe(false)); // getSession answered: no session
        seedCaches(queryClient);

        emit('SIGNED_IN', session('member-a'));

        expectInvalidated(queryClient, keysOf(), true);
    });

    it('never keeps person A cached data when person B signs in on the same device', () => {
        const { queryClient } = setup(member('member-a'));
        seedCaches(queryClient, 'member-a');

        emit('SIGNED_IN', session('member-b'));

        for (const key of keysOf('member-a')) expect(queryClient.getQueryData(key), JSON.stringify(key)).toBeUndefined();
    });

    it('treats a guest who signs in after signing out as a guest sign-in', () => {
        const { queryClient } = setup(member('member-a'));
        emit('SIGNED_OUT', null);
        seedCaches(queryClient);

        emit('SIGNED_IN', session('member-b'));

        expectInvalidated(queryClient, keysOf(), true);
    });

    it('fetches the list on screen again after a guest signs in, and not after a tab refocus', async () => {
        const { queryClient, wrapper } = makeClient();
        const fetchList = vi.fn(async () => [{ id: 'own-private-song' }]);
        queryClient.setQueryData(SONG_KEYS.list(), [{ id: 'public-song' }]);
        const { result } = renderHook(
            () => {
                useAuth(null);
                return useQuery({ queryKey: SONG_KEYS.list(), queryFn: fetchList, staleTime: 60_000 });
            },
            { wrapper },
        );
        expect(fetchList).not.toHaveBeenCalled();

        emit('SIGNED_IN', session('member-a'));
        await waitFor(() => expect(result.current.data).toEqual([{ id: 'own-private-song' }]));
        expect(fetchList).toHaveBeenCalledTimes(1);

        emit('SIGNED_IN', session('member-a'));
        await act(async () => {});
        expect(fetchList).toHaveBeenCalledTimes(1);
    });
});

describe('useAuth when person B signs in over person A without a sign-out (#966)', () => {
    it('makes B the user at once, not after the profile of B is loaded', () => {
        const { result } = setup(member('member-a'));

        emit('SIGNED_IN', session('member-b'));

        // Queries keyed by `user?.id` (favourites, recordings, notifications) must never run for A while B is signed in.
        expect(result.current.user?.id).toBe('member-b');
    });

    it('keeps the profile of the same person on a repeated event', () => {
        const { result } = setup({ ...member('member-a'), full_name: 'Anna from the profile' });

        emit('TOKEN_REFRESHED', session('member-a'));

        expect(result.current.user?.full_name).toBe('Anna from the profile');
    });

    it('removes the unsaved song draft and the cached PDFs of A, as a sign-out does', () => {
        writeSongDraft({ title: 'Words of A' }, 'member-a');
        setup(member('member-a'));

        emit('SIGNED_IN', session('member-b'));

        expect(localStorage.getItem(SONG_DRAFT_KEY)).toBeNull();
        expect(clearPdfCache).toHaveBeenCalledTimes(1);
    });
});

describe('useAuth when a guest signs in: song pages and takes (#966)', () => {
    it('marks the song detail, the edit form and the takes of a version stale: a guest only saw public ones', () => {
        const { queryClient } = setup(null);
        // Neither key holds a person id: what a guest read stays until someone marks it stale.
        const keys = [SONG_KEYS.detail('song-1'), SONG_KEYS.edit('song-1'), ['song-recordings', 'version-1']];
        for (const key of keys) queryClient.setQueryData(key, { id: 'guest-view' });

        emit('SIGNED_IN', session('member-a'));

        expectInvalidated(queryClient, keys, true);
    });

    it('leaves them alone on a tab refocus of the same person', () => {
        const { queryClient } = setup(member('member-a'));
        const keys = [SONG_KEYS.detail('song-1'), ['song-recordings', 'version-1']];
        for (const key of keys) queryClient.setQueryData(key, { id: 'own-view' });

        emit('SIGNED_IN', session('member-a'));

        expectInvalidated(queryClient, keys, false);
    });
});

describe('useAuth hooks on one query client share what the cache holds (#966)', () => {
    const calls = (spy: { mock: { calls: Array<[{ queryKey?: unknown }?]> } }, key: readonly unknown[]) =>
        spy.mock.calls.filter(([filters]) => JSON.stringify(filters?.queryKey) === JSON.stringify(key)).length;

    it('invalidates once when a guest signs in, however many hooks hear the event', () => {
        const { queryClient, wrapper } = makeClient();
        for (let i = 0; i < 3; i++) renderHook(() => useAuth(null), { wrapper });
        const spy = vi.spyOn(queryClient, 'invalidateQueries');

        emit('SIGNED_IN', session('member-a'));

        // One refetch per key: a second invalidation would cancel the refetch the first one started.
        expect(calls(spy, SONG_KEYS.all())).toBe(1);
        expect(calls(spy, SONG_KEYS.allFavorites())).toBe(1);
    });

    it('clears once when A is replaced by B, however many hooks hear the event', () => {
        const { queryClient, wrapper } = makeClient();
        for (let i = 0; i < 3; i++) renderHook(() => useAuth(member('member-a')), { wrapper });
        const spy = vi.spyOn(queryClient, 'clear');

        emit('SIGNED_IN', session('member-b'));

        expect(spy).toHaveBeenCalledTimes(1);
        expect(clearPdfCache).toHaveBeenCalledTimes(1);
    });

    it('does not take a tab refocus for a sign-in when a hook remounts with the server view of a guest', () => {
        const { queryClient, wrapper } = makeClient();
        const first = renderHook(() => useAuth(null), { wrapper });
        emit('SIGNED_IN', session('member-a'));
        first.unmount();
        renderHook(() => useAuth(null), { wrapper }); // the server view of this render was a guest
        seedCaches(queryClient, 'member-a');

        emit('SIGNED_IN', session('member-a'));

        expectInvalidated(queryClient, keysOf('member-a'), false);
    });
});
