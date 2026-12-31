// @vitest-environment jsdom
// Story 4.3.7 (#363): signing out while offline warns first. Cancel keeps everything; confirm signs out on this device
// and wipes the saved library, and says so when it could not. Online sign-out is unchanged (L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const auth = vi.hoisted(() => ({
  logout: vi.fn(async () => undefined),
  logoutThisDevice: vi.fn(async () => ({ signedOut: true, libraryWiped: true })),
}));
const refresh = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (k: string) => dict[k] ?? k }),
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/songs',
  useRouter: () => ({ push: vi.fn(), refresh }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'ana-1', full_name: 'Ana', role: 'member' }, loading: false, ...auth }),
}));
vi.mock('@/context/UserPreferencesContext', () => ({
  useUserPreferences: () => ({ preferences: { theme: 'dark' }, setPreference: vi.fn() }),
}));
vi.mock('@/hooks/useNotificationsQuery', () => ({ useNotificationsQuery: () => ({ data: [] }) }));
vi.mock('@/hooks/useOpenSuggestionCount', () => ({ useOpenSuggestionCount: () => ({ data: 0 }) }));
vi.mock('@/components/common/navigation/LanguageSwitcher', () => ({ LanguageSwitcher: () => null }));
vi.mock('sonner', () => ({ toast }));

import { UserProfile } from '@/components/common/navigation/UserProfile';

const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];
const onLogout = vi.fn();
const clickSignOut = (forced: ConnectionState) => {
  render(<OfflineModeProvider forced={forced}><UserProfile onLogout={onLogout} /></OfflineModeProvider>);
  fireEvent.click(screen.getByRole('button', { name: dict['userMenu.trigger'] }));
  fireEvent.click(screen.getByRole('button', { name: dict['userMenu.signOut'] }));
};

afterEach(() => {
  cleanup();
  Object.values(auth).forEach((fn) => fn.mockClear());
  auth.logoutThisDevice.mockResolvedValue({ signedOut: true, libraryWiped: true });
  refresh.mockClear();
  onLogout.mockClear();
  toast.error.mockClear();
});

describe('signing out online', () => {
  it('signs out at once, as before', async () => {
    clickSignOut('online');
    await waitFor(() => expect(auth.logout).toHaveBeenCalledTimes(1));
    expect(auth.logoutThisDevice).not.toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });
});

describe.each(OFFLINE_STATES)('signing out while %s', (forced) => {
  it('asks first, and signs nothing out yet', () => {
    clickSignOut(forced);
    const dialog = screen.getByRole('alertdialog');
    expect(dialog.textContent).toContain(dict['offlineMode.signOut.title']);
    expect(dialog.textContent).toContain(dict['offlineMode.signOut.body']);
    expect(auth.logout).not.toHaveBeenCalled();
    expect(auth.logoutThisDevice).not.toHaveBeenCalled();
  });

  it('keeps the session and the library when you cancel', async () => {
    clickSignOut(forced);
    fireEvent.click(screen.getByRole('button', { name: dict['common.cancel'] }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(auth.logout).not.toHaveBeenCalled();
    expect(auth.logoutThisDevice).not.toHaveBeenCalled();
    expect(onLogout).not.toHaveBeenCalled();
  });

  it('signs out on this device and wipes the library when you confirm', async () => {
    clickSignOut(forced);
    fireEvent.click(screen.getByRole('button', { name: dict['offlineMode.signOut.confirm'] }));
    await waitFor(() => expect(auth.logoutThisDevice).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onLogout).toHaveBeenCalledTimes(1));
    expect(auth.logout).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    // A refresh asks the server, which is not there.
    expect(refresh).not.toHaveBeenCalled();
  });

  it('tells you when the library could not be wiped, and does not claim it was', async () => {
    auth.logoutThisDevice.mockResolvedValue({ signedOut: true, libraryWiped: false });
    clickSignOut(forced);
    fireEvent.click(screen.getByRole('button', { name: dict['offlineMode.signOut.confirm'] }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(dict['offlineMode.signOut.wipeFailed']));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('stays open and says so when the session is still on the device', async () => {
    auth.logoutThisDevice.mockResolvedValue({ signedOut: false, libraryWiped: false });
    clickSignOut(forced);
    fireEvent.click(screen.getByRole('button', { name: dict['offlineMode.signOut.confirm'] }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain(dict['offlineMode.signOut.failed']);
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(onLogout).not.toHaveBeenCalled();
  });
});
