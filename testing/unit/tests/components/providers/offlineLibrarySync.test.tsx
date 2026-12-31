// @vitest-environment jsdom
// Story 4.3.4 (#360): the part of the root layout that keeps the offline library going: who is signed in, is Offline
// Mode on, and when is it time to look at the copy again.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { AuthUser } from '@/hooks/useAuth';
import { UserPreferencesProvider, useUserPreferences } from '@/context/UserPreferencesContext';

const auth = vi.hoisted(() => ({ user: null as unknown }));
const library = vi.hoisted(() => ({
  claim: vi.fn(async () => undefined),
  refreshIfStale: vi.fn(async () => undefined),
  wipe: vi.fn(async () => undefined),
  wipeIfSignedOut: vi.fn(async () => undefined),
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: auth.user }) }));
vi.mock('@/lib/offline/librarySync', () => ({ librarySync: library }));

import OfflineLibrarySync, { START_DELAY_MS } from '@/components/providers/OfflineLibrarySync';

const PREFERENCES = 'sacred-fire-songs-preferences';
const MIA: AuthUser = { id: 'u-mia', email: 'mia@sfs.example', role: 'musician', full_name: 'Mia' };
const MIA_AS_OWNER = { id: 'u-mia', displayName: 'Mia', role: 'musician' };

function Preferences() {
  const { preferences, setPreference } = useUserPreferences();
  return (
    <>
      <button onClick={() => setPreference('offlineLibrary', !preferences.offlineLibrary)}>Offline Mode</button>
      <button onClick={() => setPreference('theme', 'light')}>Light</button>
    </>
  );
}
/** Another tab writes its preferences: the browser tells every other tab. */
const fromOtherTab = (preferences: Record<string, unknown>) =>
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: PREFERENCES, newValue: JSON.stringify(preferences) })));
const toggle = () => fireEvent.click(screen.getByText('Offline Mode'));
const page = () => (
  <UserPreferencesProvider>
    <Preferences />
    <OfflineLibrarySync initialUser={null} />
  </UserPreferencesProvider>
);
const settle = () => act(() => vi.advanceTimersByTimeAsync(START_DELAY_MS));

beforeEach(() => {
  vi.useFakeTimers();
  auth.user = MIA;
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('a signed-in user', () => {
  it('claims the device at once and looks for a stale copy after the page had its time', async () => {
    render(page());
    expect(library.claim).toHaveBeenCalledWith(MIA_AS_OWNER);
    expect(library.refreshIfStale).not.toHaveBeenCalled();
    await settle();
    expect(library.refreshIfStale).toHaveBeenCalledExactlyOnceWith(MIA_AS_OWNER);
  });

  it('looks again when the connection returns and when the app comes to the front', async () => {
    render(page());
    await settle();
    act(() => void window.dispatchEvent(new Event('online')));
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(library.refreshIfStale).toHaveBeenCalledTimes(3);
  });

  it('does not look while the device is offline or the app is in the background', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(page());
    await settle();
    online.mockReturnValue(true);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(library.refreshIfStale).not.toHaveBeenCalled();
  });

  it('stops looking after the page is gone', async () => {
    render(page()).unmount();
    await settle();
    act(() => void window.dispatchEvent(new Event('online')));
    expect(library.refreshIfStale).not.toHaveBeenCalled();
  });
});

describe('Offline Mode', () => {
  it('is on for who never chose, and wipes at once when it is turned off', async () => {
    render(page());
    await settle();
    toggle();
    expect(library.wipe).toHaveBeenCalledOnce();
    library.refreshIfStale.mockClear();
    act(() => void window.dispatchEvent(new Event('online')));
    await settle();
    expect(library.refreshIfStale).not.toHaveBeenCalled();
  });

  it('syncs again when it is turned on', async () => {
    localStorage.setItem(PREFERENCES, JSON.stringify({ offlineLibrary: false }));
    render(page());
    await settle();
    expect(library.claim).not.toHaveBeenCalled();
    toggle();
    await settle();
    expect(library.refreshIfStale).toHaveBeenCalledOnce();
  });

  it('follows another tab: off there wipes and stops here, on there starts again', async () => {
    render(page());
    await settle();
    fromOtherTab({ offlineLibrary: false });
    expect(library.wipe).toHaveBeenCalledOnce();
    library.refreshIfStale.mockClear();
    act(() => void window.dispatchEvent(new Event('online')));
    expect(library.refreshIfStale).not.toHaveBeenCalled();
    fromOtherTab({ offlineLibrary: true });
    await settle();
    expect(library.refreshIfStale).toHaveBeenCalledOnce();
  });

  it('is not turned on again by another preference that changes here later', () => {
    render(page());
    fromOtherTab({ offlineLibrary: false });
    fireEvent.click(screen.getByText('Light'));
    expect(JSON.parse(localStorage.getItem(PREFERENCES)!)).toMatchObject({ offlineLibrary: false, theme: 'light' });
  });

  it('ignores what it cannot read from another tab', () => {
    render(page());
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: PREFERENCES, newValue: '{' })));
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: PREFERENCES, newValue: null })));
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'other', newValue: '{"offlineLibrary":false}' })));
    expect(library.wipe).not.toHaveBeenCalled();
  });
});

describe('nobody signed in', () => {
  it('syncs nothing and clears a copy that was left behind', async () => {
    auth.user = null;
    render(page());
    await settle();
    expect(library.wipeIfSignedOut).toHaveBeenCalledOnce();
    expect(library.claim).not.toHaveBeenCalled();
    expect(library.refreshIfStale).not.toHaveBeenCalled();
  });

  it('checks the copy when the user disappears', async () => {
    const { rerender } = render(page());
    auth.user = null;
    rerender(page());
    expect(library.wipeIfSignedOut).toHaveBeenCalledOnce();
  });
});
