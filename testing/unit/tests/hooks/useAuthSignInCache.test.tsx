// @vitest-environment jsdom
// #966: a guest who signs in must see their own song list at once, not the cached guest list.
// A SIGNED_IN for the same person (Supabase sends one when a tab becomes visible again) must not refetch.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

type Session = { user: { id: string; email: string; user_metadata: Record<string, unknown> } } | null;

const auth = vi.hoisted(() => ({
    listener: undefined as undefined | ((event: string, session: unknown) => void),
}));

vi.mock('@/lib/supabase/client', () => ({
    createClient: () => ({
        auth: {
            getSession: async () => ({ data: { session: null } }),
            signOut: async () => ({ error: null }),
            onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
                auth.listener = cb;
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

const session = (id: string): Session => ({ user: { id, email: `${id}@example.org`, user_metadata: {} } });
const member = (id: string): AuthUser => ({ id, email: `${id}@example.org`, role: 'member' });

function setup(initialUser: AuthUser | null) {
    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) =>
        createElement(QueryClientProvider, { client: queryClient }, children);
    renderHook(() => useAuth(initialUser), { wrapper });
    return queryClient;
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

const stale = (queryClient: QueryClient, key: readonly unknown[]) =>
    queryClient.getQueryState(key)?.isInvalidated ?? true;

afterEach(() => {
    cleanup();
    auth.listener = undefined;
});

describe('useAuth and the cached lists (#966)', () => {
    it('marks the guest list, favourites and counts stale when a guest signs in', () => {
        const queryClient = setup(null);
        seedCaches(queryClient);

        act(() => auth.listener?.('SIGNED_IN', session('member-a')));

        for (const key of keysOf()) expect(stale(queryClient, key), JSON.stringify(key)).toBe(true);
    });

    it('leaves the lists alone when SIGNED_IN repeats for the same signed-in person (tab refocus)', () => {
        const queryClient = setup(member('member-a'));
        seedCaches(queryClient, 'member-a');

        act(() => auth.listener?.('SIGNED_IN', session('member-a')));
        act(() => auth.listener?.('TOKEN_REFRESHED', session('member-a')));

        for (const key of keysOf('member-a')) expect(stale(queryClient, key), JSON.stringify(key)).toBe(false);
    });

    it('leaves the lists alone when the first event of an unknown session arrives', () => {
        const queryClient = new QueryClient();
        const wrapper = ({ children }: { children: ReactNode }) =>
            createElement(QueryClientProvider, { client: queryClient }, children);
        renderHook(() => useAuth(), { wrapper });
        seedCaches(queryClient, 'member-a');

        act(() => auth.listener?.('SIGNED_IN', session('member-a')));

        for (const key of keysOf('member-a')) expect(stale(queryClient, key), JSON.stringify(key)).toBe(false);
    });

    it('never keeps person A cached data when person B signs in on the same device', () => {
        const queryClient = setup(member('member-a'));
        seedCaches(queryClient, 'member-a');

        act(() => auth.listener?.('SIGNED_IN', session('member-b')));

        for (const key of keysOf('member-a')) expect(queryClient.getQueryData(key), JSON.stringify(key)).toBeUndefined();
    });

    it('treats a guest who signs in after signing out as a guest sign-in', () => {
        const queryClient = setup(member('member-a'));
        act(() => auth.listener?.('SIGNED_OUT', null));
        seedCaches(queryClient);

        act(() => auth.listener?.('SIGNED_IN', session('member-b')));

        for (const key of keysOf()) expect(stale(queryClient, key), JSON.stringify(key)).toBe(true);
    });
});
