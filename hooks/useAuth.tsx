'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { clearPdfCache } from '@/lib/export/pdfCache';
import { clearSongDraft } from '@/lib/songs/songDraft';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
export type UserRole = 'admin' | 'gatekeeper' | 'musician' | 'member' | 'guest';

export interface AuthUser {
    id: string;
    email?: string;
    role: UserRole;
    full_name?: string;
    avatar_url?: string;
}

type SessionUser = {
    id: string;
    email?: string;
    user_metadata?: { role?: unknown; full_name?: string; avatar_url?: string };
};

/** The user as far as the session alone tells, before the profile is read. */
const userFromSession = (sessionUser: SessionUser): AuthUser => ({
    id: sessionUser.id,
    email: sessionUser.email,
    role: (sessionUser.user_metadata?.role as UserRole) || 'member',
    full_name: sessionUser.user_metadata?.full_name || sessionUser.email?.split('@')[0],
    avatar_url: sessionUser.user_metadata?.avatar_url,
});

/**
 * `initialUser` is the server's view of the session: a user, or `null` for a
 * guest. When the caller has no server view (`undefined`), `loading` starts
 * `true` until the client session resolves, so guest guards don't fire on the
 * first render (#321).
 */
export const useAuth = (initialUser?: AuthUser | null) => {
    const queryClient = useQueryClient();
    const [user, setUser] = useState<AuthUser | null>(initialUser ?? null);
    const [loading, setLoading] = useState(initialUser === undefined);
    // Who the query cache was filled for: a person's id, `null` for a guest, `undefined` while unknown (#966).
    // A ref, not state: the auth listener below lives for the whole mount and must see the latest value.
    const cachedFor = useRef<string | null | undefined>(initialUser === undefined ? undefined : (initialUser?.id ?? null));

    /**
     * #966: the song list sits under one key for guests and members alike. A guest who signs in must get
     * their own list at once, not the cached guest list for the rest of the stale time. Only a real change
     * of person counts: Supabase also sends SIGNED_IN when a tab becomes visible again for the same person,
     * and that must not cost a live query.
     */
    const syncCacheWithPerson = (personId: string | null) => {
        const previous = cachedFor.current;
        cachedFor.current = personId;
        if (personId === null || previous === undefined || previous === personId) return;
        if (previous === null) {
            for (const queryKey of [
                SONG_KEYS.all(),
                SONG_KEYS.allFavorites(),
                SONG_KEYS.allGlobalFilterCounts(),
                SONG_KEYS.allGlobalBrowseCounts(),
            ]) {
                void queryClient.invalidateQueries({ queryKey });
            }
        } else {
            // Person A to person B without a sign-out in between: nothing of A may stay, as after a sign-out.
            queryClient.clear();
            clearSongDraft();
            void clearPdfCache();
        }
    };

    const loadUser = async (signal?: { cancelled: boolean }) => {
        const supabase = createClient();
        const AUTH_TIMEOUT_MS = 5000;

        try {
            // Get session
            const { data: { session } } = await supabase.auth.getSession();
            const sessionUser = session?.user ?? null;

            if (signal?.cancelled) return;

            // The first answer on a page without a server view tells whose cache this is; no change yet.
            if (cachedFor.current === undefined) cachedFor.current = sessionUser?.id ?? null;

            if (sessionUser) {
                // Instantly set basic user state to eliminate header flash
                // Another person (A → B without a sign-out) replaces the user at once: never keep A for B's queries.
                setUser((prev) => (prev && prev.id === sessionUser.id ? prev : userFromSession(sessionUser)));

                // Fetch full DB profile non-blockingly
                const profileResult = await Promise.race([
                    supabase.from('profiles').select('role, full_name, avatar_url').eq('id', sessionUser.id).maybeSingle(),
                    new Promise<never>((_, reject) =>
                        setTimeout(() => reject(new Error('useAuth: profile timeout')), AUTH_TIMEOUT_MS)
                    ),
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                ]).catch(() => null) as any;

                if (signal?.cancelled) return;

                const profile = profileResult?.data;
                setUser({
                    id: sessionUser.id,
                    email: sessionUser.email,
                    role: profile?.role || (sessionUser.user_metadata?.role as UserRole) || 'member',
                    full_name: profile?.full_name || sessionUser.user_metadata?.full_name || sessionUser.email?.split('@')[0],
                    avatar_url: profile?.avatar_url || sessionUser.user_metadata?.avatar_url,
                });
            } else {
                setUser(null);
            }
        } catch (err) {
            if (signal?.cancelled) return;
            console.warn('[useAuth] Auth resolution failed — falling back to guest mode.', err);
            setUser(null);
        }

        if (!signal?.cancelled) setLoading(false);
    };

    // Initialize state and handle auth events
    useEffect(() => {
        const signal = { cancelled: false };
        const supabase = createClient();

        // Listen for Supabase auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (!signal.cancelled) {
                if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
                    const sessionUser = session?.user;
                    if (sessionUser) {
                        syncCacheWithPerson(sessionUser.id);
                        setUser((prev) => (prev && prev.id === sessionUser.id ? prev : userFromSession(sessionUser)));
                    }
                    // Only reload if the state fundamentally changed to avoid unnecessary queries
                    loadUser(signal);
                } else if (event === 'SIGNED_OUT') {
                    cachedFor.current = null;
                    queryClient.clear();
                    // An unsaved Add Song draft must not reach the next person on this device (#607).
                    clearSongDraft();
                    setUser(null);
                    setLoading(false);
                    // Cached playlist PDFs may contain private playlists (#304). Returned, so that `signOut()`
                    // waits for it before "Sign out everywhere" leaves the page.
                    return clearPdfCache();
                }
            }
        });

        // If we didn't get a server user, or if we want to guarantee the profile is fresh, 
        // we can still trigger a background load, but it won't block or flash.
        if (!initialUser) {
            loadUser(signal);
        }

        return () => {
            signal.cancelled = true;
            subscription.unsubscribe();
        };
    }, []);

    const quickLogin = async (email: string) => {
        setLoading(true);
        const supabase = createClient();

        const devPassword = process.env.NEXT_PUBLIC_DEV_TEST_PASSWORD;

        if (!devPassword) {
            console.error('Quick login failed: NEXT_PUBLIC_DEV_TEST_PASSWORD not set in environment.');
            setLoading(false);
            return;
        }

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password: devPassword
        });

        if (error) {
            console.error('Quick login failed:', error.message);
            setLoading(false);
            return;
        }

        await loadUser();
    };

    const logout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();

        cachedFor.current = null;
        queryClient.clear();
        // An unsaved Add Song draft must not reach the next person on this device (#607).
        clearSongDraft();
        // Cached playlist PDFs may contain private playlists (#304).
        await clearPdfCache();
        setUser(null);
    };

    return { user, loading, quickLogin, logout };
};
