// @vitest-environment jsdom
// Story 4.3.4 (#360): signing out with a connection removes the saved library from this device, whatever the server
// says about the session, and also when the library cannot be wiped the person is signed out.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';

const order = vi.hoisted(() => [] as string[]);
const wipe = vi.hoisted(() => vi.fn(async () => void order.push('wipe')));
vi.mock('@/lib/offline/librarySync', () => ({ librarySync: { wipe } }));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: null } }),
      signOut: async () => { order.push('signOut'); return { error: null }; },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  }),
}));
vi.mock('@/lib/export/pdfCache', () => ({ clearPdfCache: vi.fn(async () => {}) }));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (key: string) => key }) }));
vi.mock('@/components/account/settings/DeleteOwnAccount', () => ({ default: () => null }));

import SecuritySettings from '@/components/account/settings/SecuritySettings';
import { useAuth } from '@/hooks/useAuth';

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client: new QueryClient() }, children);
const mia = { id: 'u1', email: 'mia@sfs.example', role: 'musician' as const };

afterEach(() => {
  cleanup();
  order.length = 0;
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe('signing out with a connection', () => {
  it('ends the session, then wipes the library', async () => {
    const { result } = renderHook(() => useAuth(mia), { wrapper });
    await act(() => result.current.logout());
    expect(order).toEqual(['signOut', 'wipe']);
    expect(result.current.user).toBeNull();
  });

  it('still signs out when the library cannot be wiped', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    wipe.mockRejectedValueOnce(new Error('blocked'));
    const { result } = renderHook(() => useAuth(mia), { wrapper });
    await act(() => result.current.logout());
    expect(result.current.user).toBeNull();
  });

  it('"Sign out everywhere" wipes the library before it leaves the page', async () => {
    render(createElement(SecuritySettings, { user: { id: 'u1', email: mia.email } as User }));
    fireEvent.click(screen.getByRole('button', { name: 'settings.security.signOutAll' }));
    await waitFor(() => expect(order).toEqual(['signOut', 'wipe']));
  });
});
