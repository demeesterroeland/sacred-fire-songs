// @vitest-environment jsdom
/** The offline shell (Story 4.3.5, #361): one page for every address, filled from the library on this device. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { FULL_BATCH, USER_A } from '../../../../support/offlineLibraryFixture';
import { openLibrary } from '@/lib/offline/libraryStore';
import { tWithLocale, type TranslationKey } from '@/lib/i18n';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname, useRouter: () => ({}) }));
vi.mock('@/components/offline/OfflineViews', () => ({ OfflineView: () => null })); // offlineViews.test.tsx
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (key: TranslationKey) => tWithLocale('en', key) }),
}));

import { OfflineLibraryProvider } from '@/components/offline/OfflineLibraryProvider';
import { OfflineShell } from '@/components/offline/OfflineShell';

const ID = '11111111-1111-4111-8111-111111111111';
const t = (key: TranslationKey) => tWithLocale('en', key);
const reload = vi.fn();
const assign = vi.fn();

async function storeLibrary() {
  const library = await openLibrary(USER_A);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
  library.close();
}

const setOnline = (online: boolean) => vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);

beforeEach(() => {
  installFreshIndexedDb();
  pathname = '/';
  setOnline(false);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  reload.mockClear();
  assign.mockClear();
});

const show = () => render(<OfflineLibraryProvider><OfflineShell reload={reload} open={assign} /></OfflineLibraryProvider>);

describe('with a stored library', () => {
  it.each([
    ['/', 'home'],
    ['/songs', 'songs'],
    [`/songs/${ID}`, 'song'],
    ['/library/playlists', 'playlists'],
    [`/library/playlists/${ID}`, 'playlist'],
  ])('shows the view of %s', async (path, view) => {
    await storeLibrary();
    pathname = path;
    show();
    expect((await screen.findByTestId('offline-view')).dataset.view).toBe(view);
    expect(screen.queryByText(t('offline.title'))).toBeNull();
  });

  it('says that other pages need a connection and links to the songs', async () => {
    await storeLibrary();
    pathname = '/account';
    show();
    await screen.findByRole('heading', { name: t('offlineShell.onlineOnly.title') });
    expect(screen.getByRole('link', { name: t('offlineShell.onlineOnly.songs') }).getAttribute('href')).toBe('/songs');
  });
});

describe('without a library', () => {
  it('shows the texts of the offline page, and reloads on Try again and when the connection is back', async () => {
    show();
    await screen.findByRole('heading', { name: t('offline.title') });
    screen.getByText(t('offline.description'));
    fireEvent.click(screen.getByRole('button', { name: t('offline.retry') }));
    expect(reload).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => {
      fireEvent(window, new Event('online')); // the page listens a moment after it is shown
      expect(reload.mock.calls.length).toBeGreaterThan(1);
    });
  });

  it('does not claim to be offline when the device is connected', async () => {
    setOnline(true);
    show();
    await screen.findByRole('heading', { name: t('unavailable.title') });
  });
});

describe('links inside the shell', () => {
  function tap(href: string, init: MouseEventInit = {}) {
    const link = document.createElement('a');
    link.href = href;
    document.body.append(link);
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init });
    link.dispatchEvent(event);
    link.remove();
    return event.defaultPrevented;
  }

  it('change the address without a page load while offline', async () => {
    await storeLibrary();
    const push = vi.spyOn(window.history, 'pushState').mockImplementation(() => undefined);
    show();
    await screen.findByTestId('offline-view');
    // The listener is there a moment after the first paint.
    await vi.waitFor(() => expect(tap('/songs')).toBe(true));
    expect(push).toHaveBeenCalledWith(null, '', `${window.location.origin}/songs`);
    expect(assign).not.toHaveBeenCalled();
  });

  it('load the page from the server again when the device is connected', async () => {
    await storeLibrary();
    setOnline(true);
    show();
    await screen.findByTestId('offline-view');
    // The listener is there a moment after the first paint.
    await vi.waitFor(() => expect(tap('/songs')).toBe(true));
    expect(assign).toHaveBeenCalledWith(`${window.location.origin}/songs`);
  });

  it('leave a new tab and other sites to the browser', async () => {
    await storeLibrary();
    show();
    await screen.findByTestId('offline-view');
    expect(tap('/songs', { ctrlKey: true })).toBe(false);
    expect(tap('https://other.example/')).toBe(false);
  });
});
