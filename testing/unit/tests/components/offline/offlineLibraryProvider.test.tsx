// @vitest-environment jsdom
// Story 4.3.6 (#362): inside the offline shell the user, the data and the navigation come from this device. No server is
// asked: with a refusing one, supabase-js would even throw the session away.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { FULL_BATCH, USER_A } from '../../../../support/offlineLibraryFixture';
import { hasLibrary, openLibrary } from '@/lib/offline/libraryStore';
import * as store from '@/lib/offline/libraryStore';
import { SONG_KEYS } from '@/lib/songs/queryKeys';

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  online: { push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), back: vi.fn() },
}));
vi.mock('@/lib/supabase/client', () => ({ createClient: mocks.createClient }));
vi.mock('@/lib/export/pdfCache', () => ({ clearPdfCache: vi.fn(async () => {}) }));
vi.mock('next/navigation', () => ({ useRouter: () => mocks.online, usePathname: () => '/songs' }));

import { OfflineLibraryProvider } from '@/components/offline/OfflineLibraryProvider';
import { useAuth } from '@/hooks/useAuth';
import { useAppRouter } from '@/hooks/useAppRouter';
import { useServerSessionGuard } from '@/hooks/useServerSessionGuard';
import { AudioProvider } from '@/components/song/AudioProvider';

vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (key: string) => key }) }));

const load = vi.fn();

function Probe() {
  const { user, loading, logoutThisDevice } = useAuth();
  const router = useAppRouter();
  useServerSessionGuard(user?.id);
  const { data } = useQuery<{ title: string }[]>({ queryKey: SONG_KEYS.list(), queryFn: async () => [{ title: 'from the server' }] });
  return (
    <>
      <output>{JSON.stringify({ user, loading, songs: data?.map((song) => song.title) })}</output>
      <button onClick={() => router.push('/songs?search=river')}>search</button>
      <button onClick={() => router.push('/songs/add')}>add</button>
      <button onClick={() => router.replace('?sort=author')}>sort</button>
      <button onClick={() => router.refresh()}>refresh</button>
      <button onClick={() => void logoutThisDevice()}>sign out</button>
    </>
  );
}
const show = () => render(<OfflineLibraryProvider load={load}><AudioProvider><Probe /></AudioProvider></OfflineLibraryProvider>);
const state = async () => JSON.parse((await screen.findByRole('status')).textContent!);
const setOnline = (online: boolean) => vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);

beforeEach(() => {
  installFreshIndexedDb();
  window.history.replaceState(null, '', '/songs');
  const signOut = vi.fn(async () => ({ error: null }));
  mocks.createClient.mockReturnValue({
    auth: { signOut, getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) },
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

async function storeLibrary() {
  const library = await openLibrary(USER_A);
  await library.writeBatch({ ...FULL_BATCH, displayName: 'Mia', role: 'gatekeeper', syncedAt: '2026-12-30T12:00:00Z' });
  library.close();
}

describe('with a library', () => {
  beforeEach(storeLibrary);

  it('knows the user of the last sync, also when the session is gone, and asks nobody', async () => {
    show();
    await waitFor(async () => expect((await state()).songs).toEqual(['Draft Song', 'River Song']));
    expect(await state()).toMatchObject({ user: { id: USER_A, full_name: 'Mia', role: 'gatekeeper' }, loading: false });
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it.each([true, false])('searches and filters without a page load (connected: %s)', async (online) => {
    setOnline(online);
    show();
    await state();
    fireEvent.click(screen.getByText('search'));
    expect(window.location.pathname + window.location.search).toBe('/songs?search=river');
    fireEvent.click(screen.getByText('sort'));
    expect(window.location.pathname + window.location.search).toBe('/songs?sort=author');
    fireEvent.click(screen.getByText('refresh'));
    expect(load).not.toHaveBeenCalled();
    for (const method of Object.values(mocks.online)) expect(method).not.toHaveBeenCalled();
  });

  it('gives the server a new chance for a page that is not on this device', async () => {
    setOnline(true);
    show();
    await state();
    fireEvent.click(screen.getByText('add'));
    expect(load).toHaveBeenCalledExactlyOnceWith(`${window.location.origin}/songs/add`);
  });

  it('closes the library after signing out', async () => {
    const library = (await store.openStoredLibrary())!;
    const close = vi.spyOn(library, 'close');
    vi.spyOn(store, 'openStoredLibrary').mockResolvedValue(library);
    show();
    await state();
    await act(async () => fireEvent.click(screen.getByText('sign out')));
    await waitFor(async () => expect((await state()).user).toBeNull());
    expect(close).toHaveBeenCalledOnce();
    cleanup();
    expect(close).toHaveBeenCalledOnce();
  });

  it('shows nothing of the user any more after signing out', async () => {
    show();
    await state();
    await act(async () => fireEvent.click(screen.getByText('sign out')));
    await waitFor(async () => expect((await state()).user).toBeNull());
    expect((await state()).songs).toBeUndefined();
    expect(await hasLibrary()).toBe(false);
  });
});

it('without a library has no user and no songs, and does not ask the server for them', async () => {
  show();
  await waitFor(async () => expect(await state()).toEqual({ user: null, loading: false }));
  fireEvent.click(screen.getByText('search'));
  expect(mocks.online.push).toHaveBeenCalledWith('/songs?search=river');
});
