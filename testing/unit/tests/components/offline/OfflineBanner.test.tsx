// @vitest-environment jsdom
// Story 4.3.7 (#363): the banner that says the app is offline, and since when the saved library is from.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES, LOCALE_DATE_TAGS, type Locale } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import OfflineBanner from '@/components/offline/OfflineBanner';

const locale = vi.hoisted(() => ({ current: 'en' as Locale }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: locale.current,
    t: (key: string, params?: Record<string, string>) =>
      Object.entries(params ?? {}).reduce(
        (text, [name, value]) => text.replace(`{${name}}`, value),
        (DICTIONARIES[locale.current] as Record<string, string>)[key] ?? key,
      ),
  }),
}));

const store = vi.hoisted(() => ({
  open: vi.fn(),
  close: vi.fn(),
}));
vi.mock('@/lib/offline/libraryStore', () => ({ openStoredLibrary: () => store.open() }));

const SYNCED_AT = '2026-12-15T12:00:00.000Z';

const storedLibrary = (syncedAt: string | null = SYNCED_AT) => ({
  getMeta: async () => ({ syncedAt }),
  close: store.close,
});

function setOnLine(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value });
}

const mount = (forced?: ConnectionState) =>
  render(<OfflineModeProvider forced={forced}><OfflineBanner /></OfflineModeProvider>);

beforeEach(() => {
  store.open.mockReset().mockResolvedValue(storedLibrary());
  store.close.mockReset();
});

afterEach(() => {
  cleanup();
  setOnLine(true);
  locale.current = 'en';
});

describe('OfflineBanner', () => {
  it('shows nothing while online, and never touches the stored library', async () => {
    mount('online');
    expect(screen.queryByRole('status')).toBeNull();
    await act(async () => {});
    expect(store.open).not.toHaveBeenCalled();
  });

  it('says offline and when the library was saved', async () => {
    mount('offline');
    const text = await screen.findByText(/^Offline · library saved /);
    expect(text.textContent).toMatch(/Dec.*2026/);
    expect(screen.getByRole('status')).toBe(text.closest('[role="status"]'));
  });

  it('writes the time the way the language of the user does', async () => {
    locale.current = 'nl';
    mount('offline');
    const text = await screen.findByText(/^Offline · bibliotheek opgeslagen /);
    const expected = new Intl.DateTimeFormat(LOCALE_DATE_TAGS.nl, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(SYNCED_AT));
    expect(text.textContent).toBe(`Offline · bibliotheek opgeslagen ${expected}`);
  });

  it('says only "Offline" without a stored copy', async () => {
    store.open.mockResolvedValue(null);
    mount('offline');
    await waitFor(() => expect(store.open).toHaveBeenCalled());
    expect(screen.getByRole('status').textContent).toBe('Offline');
  });

  it('says only "Offline" when the stored copy cannot be read', async () => {
    store.open.mockRejectedValue(new Error('blocked'));
    mount('offline');
    await waitFor(() => expect(store.open).toHaveBeenCalled());
    expect(screen.getByRole('status').textContent).toBe('Offline');
  });

  it('closes the handle on the stored copy', async () => {
    mount('offline');
    await screen.findByText(/library saved/);
    expect(store.close).toHaveBeenCalledTimes(1);
  });

  it('says there is no connection to the server, in English and Dutch', async () => {
    mount('server-unreachable');
    expect((await screen.findByRole('status')).textContent).toBe('No connection to the server, you see your saved songs');
    cleanup();
    locale.current = 'nl';
    mount('server-unreachable');
    expect((await screen.findByRole('status')).textContent).toBe('Geen verbinding met de server, je ziet je opgeslagen liederen');
  });

  it('appears when the connection drops and disappears when it is back', async () => {
    mount();
    expect(screen.queryByRole('status')).toBeNull();
    await act(async () => {
      setOnLine(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(await screen.findByText(/^Offline · library saved /)).toBeTruthy();
    await act(async () => {
      setOnLine(true);
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.queryByRole('status')).toBeNull();
  });
});
