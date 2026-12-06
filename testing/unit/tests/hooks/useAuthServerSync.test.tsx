// @vitest-environment jsdom
// Bug #777: when the server clears a suspended user's session (proxy clears cookies and RootLayout
// passes initialUser=null), useAuth must reset the user immediately and sign out locally so the
// header avatar, sibling useAuth() callers, caches and drafts clear without requiring a refresh.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const authState = vi.hoisted(() => ({
  listeners: new Set<(event: string) => void>(),
  sessionUser: null as null | { id: string; email?: string; user_metadata?: Record<string, unknown> },
  signOut: vi.fn(),
  clearPdfCache: vi.fn(async () => {}),
}));

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: authState.sessionUser ? { user: authState.sessionUser } : null } }),
      signOut: (opts?: { scope?: string }) => authState.signOut(opts),
      onAuthStateChange: (cb: (event: string) => void) => {
        authState.listeners.add(cb);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                authState.listeners.delete(cb);
              },
            },
          },
        };
      },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null }),
        }),
      }),
    }),
  }),
}));

vi.mock('@/lib/export/pdfCache', () => ({
  clearPdfCache: () => authState.clearPdfCache(),
}));

import { useAuth, type AuthUser } from '@/hooks/useAuth';
import { SONG_DRAFT_KEY, writeSongDraft } from '@/lib/songs/songDraft';

const SERVER_USER: AuthUser = {
  id: 'u1',
  email: 'member@sfs.example',
  role: 'member',
  full_name: 'Member User',
};

let queryClient: QueryClient;

function wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  queryClient = new QueryClient();
  authState.listeners.clear();
  authState.sessionUser = null;
  authState.signOut.mockImplementation(async () => {
    authState.sessionUser = null;
    for (const cb of authState.listeners) cb('SIGNED_OUT');
    return { error: null };
  });
  authState.signOut.mockClear();
  authState.clearPdfCache.mockClear();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  queryClient.clear();
});

describe('useAuth server session sync (#777)', () => {
  it('clears user, sibling useAuth hooks, query cache, PDF cache and drafts when initialUser becomes null', async () => {
    authState.sessionUser = { id: SERVER_USER.id, email: SERVER_USER.email };
    queryClient.setQueryData(['private-data'], { secret: true });
    writeSongDraft({ title: 'Unsaved' }, SERVER_USER.id);

    const sibling = renderHook(() => useAuth(), { wrapper });
    const header = renderHook(({ initial }: { initial?: AuthUser | null }) => useAuth(initial), {
      initialProps: { initial: SERVER_USER as AuthUser | null },
      wrapper,
    });

    await act(async () => {});
    expect(sibling.result.current.user?.id).toBe(SERVER_USER.id);
    expect(header.result.current.user).toEqual(SERVER_USER);

    await act(async () => {
      header.rerender({ initial: null });
    });

    expect(header.result.current.user).toBeNull();
    expect(sibling.result.current.user).toBeNull();
    expect(authState.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(authState.clearPdfCache).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(['private-data'])).toBeUndefined();
    expect(localStorage.getItem(SONG_DRAFT_KEY)).toBeNull();
  });

  it('does not call local signOut when mounted directly as a guest', async () => {
    const { result } = renderHook(() => useAuth(null), { wrapper });

    await act(async () => {});

    expect(result.current.user).toBeNull();
    expect(authState.signOut).not.toHaveBeenCalled();
    expect(authState.clearPdfCache).not.toHaveBeenCalled();
  });

  it('updates user when initialUser changes from null to a signed-in user without signing out', async () => {
    const { result, rerender } = renderHook(
      ({ initial }: { initial?: AuthUser | null }) => useAuth(initial),
      { initialProps: { initial: null as AuthUser | null }, wrapper },
    );

    expect(result.current.user).toBeNull();

    await act(async () => {
      rerender({ initial: SERVER_USER });
    });

    expect(result.current.user).toEqual(SERVER_USER);
    expect(authState.signOut).not.toHaveBeenCalled();
  });
});
