import type { QueryClient } from '@tanstack/react-query';
import { SONG_KEYS } from '@/lib/songs/queryKeys';

/**
 * #966: whose data a query cache holds. Several `useAuth` hooks (header, menu, search, song list) hear every
 * auth event on one page, so this lives per `QueryClient`, not per hook: a change of person is handled once,
 * and a hook that mounts later (a remount, a new page) cannot take a tab refocus for a sign-in.
 * A person's id, `null` for a guest; no entry while unknown.
 */
const owners = new WeakMap<QueryClient, string | null>();

export type CacheOwnerChange = 'same' | 'guest-signed-in' | 'person-switched';

/** The start state: only used while nothing is known yet (the server view, or the first session answer). */
export function adoptCacheOwner(queryClient: QueryClient, owner: string | null): void {
    if (!owners.has(queryClient)) owners.set(queryClient, owner);
}

/** After a sign-out the cache is empty and belongs to a guest. */
export function setCacheOwnerToGuest(queryClient: QueryClient): void {
    owners.set(queryClient, null);
}

/**
 * Records who is signed in now. A guest who signs in marks the song list and everything built from the
 * person's rights stale (the song list sits under one key for guests and members, so the guest list would
 * otherwise stay for the rest of the stale time). Person A to person B clears the whole cache. The same
 * person again (Supabase sends SIGNED_IN when a tab becomes visible again) changes nothing and costs no query.
 */
export function syncCacheOwner(queryClient: QueryClient, personId: string): CacheOwnerChange {
    const known = owners.has(queryClient);
    const previous = owners.get(queryClient);
    owners.set(queryClient, personId);
    if (!known || previous === personId) return 'same';
    if (previous === null) {
        for (const queryKey of [
            SONG_KEYS.all(),
            SONG_KEYS.allFavorites(),
            SONG_KEYS.allGlobalFilterCounts(),
            SONG_KEYS.allGlobalBrowseCounts(),
            // Song pages and takes carry no person id in their key: a guest read the public part only.
            SONG_KEYS.allDetails(),
            SONG_KEYS.allRecordings(),
        ]) {
            void queryClient.invalidateQueries({ queryKey });
        }
        return 'guest-signed-in';
    }
    queryClient.clear();
    return 'person-switched';
}
