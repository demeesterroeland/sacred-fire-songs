'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { clearPdfCache } from '@/lib/export/pdfCache';
import { clearSongDraft } from '@/lib/songs/songDraft';
import { adoptCacheOwner, setCacheOwnerToGuest, syncCacheOwner } from '@/lib/auth/queryCacheOwner';
import { librarySync } from '@/lib/offline/librarySync';
import { useShellLibrary } from '@/context/ShellLibraryContext';
import { signOutThisDeviceInBrowser } from '@/lib/offline/offlineSignOut';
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
 *
 * In the offline shell the user is the owner of the library on this device, and the session is left alone: a server that
 * refuses this device would make the client throw it away (#362).
 */
export const useAuth = (initialUser?: AuthUser | null) => {
    const queryClient = useQueryClient();
    const shell = useShellLibrary();
    const [user, setUser] = useState<AuthUser | null>(initialUser ?? null);
    const [loading, setLoading] = useState(initialUser === undefined);
    /** #966: a change of person is noticed once per query client, see `lib/auth/queryCacheOwner.ts`. */
    const syncCacheWithPerson = (personId: string) => {
        if (syncCacheOwner(queryClient, personId) !== 'person-switched') return;
        // Person A to person B without a sign-out in between: nothing of A may stay, as after a sign-out.
        clearSongDraft();
        void clearPdfCache();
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
            adoptCacheOwner(queryClient, sessionUser?.id ?? null);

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
        if (shell) return;
        const signal = { cancelled: false };
        const supabase = createClient();
        // The server's view says whose cache this is; a hook that mounts later does not overwrite what is known.
        if (initialUser !== undefined) adoptCacheOwner(queryClient, initialUser?.id ?? null);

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
                    setCacheOwnerToGuest(queryClient);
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
        // The songs saved on this device (#360). When it fails, the next page without a session tries again.
        await librarySync.wipe().catch((error) => console.error('[offline library] wipe failed', error));

        setCacheOwnerToGuest(queryClient);
        queryClient.clear();
        // An unsaved Add Song draft must not reach the next person on this device (#607).
        clearSongDraft();
        // Cached playlist PDFs may contain private playlists (#304).
        await clearPdfCache();
        setUser(null);
    };

    /**
     * Signing out while offline (Story 4.3.7, #363): ends the session on this device only (no request has to
     * succeed), wipes the saved library, and says what really happened. The auth listener above clears the rest.
     */
    const logoutThisDevice = async () => {
        const supabase = createClient();
        const result = await signOutThisDeviceInBrowser((options) => supabase.auth.signOut(options));
        if (result.signedOut) {
            setCacheOwnerToGuest(queryClient);
            queryClient.clear();
            clearSongDraft();
            await clearPdfCache().catch(() => undefined);
            setUser(null);
            shell?.leave();
        }
        return result;
    };

    return { user: shell ? shell.user : user, loading: !shell && loading, quickLogin, logout, logoutThisDevice };
};
