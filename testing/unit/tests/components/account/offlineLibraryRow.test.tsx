// @vitest-environment jsdom
// Story 4.3.4 (#360): the "Offline Mode" row in Preferences: a switch, what is saved on this device, and "Sync now" (L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import { DICTIONARIES, SUPPORTED_LOCALES, tWithLocale } from '@/lib/i18n';
import type { LibraryStatus } from '@/lib/offline/librarySync';

const mocks = vi.hoisted(() => ({
  status: undefined as unknown,
  syncNow: vi.fn(async () => undefined),
  setPreference: vi.fn(),
  offlineLibrary: true,
  user: null as unknown,
}));
vi.mock('@/lib/offline/librarySync', () => ({
  IDLE: { syncing: false, meta: null, failed: false },
  librarySync: { getStatus: () => mocks.status, subscribe: () => () => undefined, syncNow: mocks.syncNow },
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (key: string, params?: Record<string, string | number>) => tWithLocale('en', key as never, params) }),
}));
vi.mock('@/context/UserPreferencesContext', () => ({
  useUserPreferences: () => ({ preferences: { offlineLibrary: mocks.offlineLibrary }, setPreference: mocks.setPreference }),
}));

import OfflineLibraryRow from '@/components/account/settings/OfflineLibraryRow';

const META = {
  ownerUserId: 'u1', displayName: 'Mia', role: 'musician', schemaVersion: 2, partial: null,
  syncedAt: '2026-12-31T12:00:00Z', songCount: 4412, bytesApprox: 6_340_000,
};
const mount = (status: Partial<LibraryStatus> = {}, connection: ConnectionState = 'online') => {
  mocks.status = { syncing: false, meta: META, failed: false, ...status };
  return render(<OfflineModeProvider forced={connection}><OfflineLibraryRow /></OfflineModeProvider>);
};
const modeSwitch = () => screen.getByRole('switch', { name: 'Offline Mode' }) as HTMLButtonElement;
const syncButton = () => screen.queryByRole('button', { name: 'Sync now' }) as HTMLButtonElement | null;

beforeEach(() => {
  mocks.offlineLibrary = true;
  mocks.user = { id: 'u1', role: 'musician', full_name: 'Mia' };
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Offline Mode in Preferences', () => {
  it('shows when the last sync was, how many songs there are and how much room they take', () => {
    mount();
    const text = screen.getByRole('status').textContent;
    expect(text).toMatch(/Last synced Dec 31, 2026.* · 4,412 songs · 6\.3 MB/);
  });

  it('syncs on "Sync now"', () => {
    mount();
    fireEvent.click(syncButton()!);
    expect(mocks.syncNow).toHaveBeenCalledExactlyOnceWith({ id: 'u1', displayName: 'Mia', role: 'musician' });
  });

  it('cannot sync before it knows who is signed in', () => {
    mocks.user = null;
    mount();
    expect(syncButton()?.disabled).toBe(true);
  });

  it('says that it is busy and does not start twice', () => {
    mount({ syncing: true });
    expect(screen.getByRole('status').textContent).toContain('Saving your songs on this device');
    expect(syncButton()?.disabled).toBe(true);
  });

  it.each([
    ['nothing is saved yet', { meta: { ...META, syncedAt: null } }, 'Nothing is saved on this device yet'],
    ['the copy is unknown', { meta: null }, 'Nothing is saved on this device yet'],
    ['the device is full', { meta: { ...META, partial: 'storage-full' as const } }, 'only the songs in your playlists are saved'],
    ['the first sync was cut short', { meta: { ...META, partial: 'interrupted' as const } }, 'cut short: some songs may be missing'],
    ['the last sync failed', { failed: true }, 'Syncing did not work'],
  ])('says so when %s', (_name, status, text) => {
    mount(status);
    expect(screen.getByRole('status').textContent).toContain(text);
  });

  it('turns off with the switch, and then shows no sync any more', () => {
    mount();
    expect(modeSwitch().getAttribute('aria-checked')).toBe('true');
    fireEvent.click(modeSwitch());
    expect(mocks.setPreference).toHaveBeenCalledWith('offlineLibrary', false);
    cleanup();
    mocks.offlineLibrary = false;
    mount();
    expect(modeSwitch().getAttribute('aria-checked')).toBe('false');
    expect(syncButton()).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it.each(['offline', 'server-unreachable'] as const)('is greyed out when %s: turning it off would remove songs that cannot come back', (connection) => {
    mount({}, connection);
    for (const control of [modeSwitch(), syncButton()!]) {
      expect(control.disabled).toBe(true);
      expect(control.getAttribute('title')).toBe('Not available offline');
      fireEvent.click(control);
    }
    expect(mocks.setPreference).not.toHaveBeenCalled();
    expect(mocks.syncNow).not.toHaveBeenCalled();
  });

  it('has its texts in every language, with the same blanks', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const dict = DICTIONARIES[locale] as Record<string, string>;
      for (const blank of ['{time}', '{count}', '{size}']) expect(dict['settings.prefs.offlineMode.status']).toContain(blank);
    }
  });
});
