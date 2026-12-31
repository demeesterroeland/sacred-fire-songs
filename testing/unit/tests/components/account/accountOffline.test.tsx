// @vitest-environment jsdom
// Story 4.3.7 (#363): offline the account saves (profile, password, sign out everywhere, e-mail notifications,
// access tokens, delete account) are greyed out with the hint and do nothing; settings that live on the device stay usable (L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const supabase = vi.hoisted(() => ({
  updateUser: vi.fn(async () => ({ error: null })),
  signOut: vi.fn(async () => ({ error: null })),
  update: vi.fn(),
  eq: vi.fn(async () => ({ error: null })),
}));
const actions = vi.hoisted(() => ({
  createAccessTokenAction: vi.fn(async () => ({ ok: false, error: 'failed' })),
  revokeAccessTokenAction: vi.fn(async () => ({ ok: true })),
  adminRevokeAccessTokenAction: vi.fn(async () => ({ ok: true })),
  requestAccountDeletionAction: vi.fn(async () => ({ ok: false, code: 'failed' })),
}));
const notifications = vi.hoisted(() => ({
  getEmailNotificationsEnabled: vi.fn(async () => true),
  setEmailNotificationsEnabled: vi.fn(async () => undefined),
  markNotificationsRead: vi.fn(async () => undefined),
}));
const prefs = vi.hoisted(() => ({ setPreference: vi.fn() }));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(p?.[n] ?? '')),
  }),
}));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: { updateUser: supabase.updateUser, signOut: supabase.signOut },
    from: () => ({ update: (...args: unknown[]) => { supabase.update(...args); return { eq: supabase.eq }; } }),
  }),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/app/actions/accessTokens', () => actions);
vi.mock('@/app/actions/adminAccessTokens', () => actions);
vi.mock('@/app/actions/accountDeletion', () => actions);
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/useWakeLock', () => ({ useWakeLock: () => ({ isSupported: true }) }));
vi.mock('@/components/common/navigation/LanguageSwitcher', () => ({ LanguageSwitcher: () => <button type="button">language</button> }));
vi.mock('@/context/UserPreferencesContext', () => ({
  useUserPreferences: () => ({
    preferences: { theme: 'system', keepScreenAwake: false, autoHideBottomNav: false },
    setPreference: prefs.setPreference,
  }),
}));
vi.mock('@/lib/notifications/queries', async (orig) => ({ ...(await orig<object>()), ...notifications }));

import ProfileSettings from '@/components/account/settings/ProfileSettings';
import SecuritySettings from '@/components/account/settings/SecuritySettings';
import PreferencesSettings from '@/components/account/settings/PreferencesSettings';
import AccessTokensSettings from '@/components/account/settings/AccessTokensSettings';
import AccessTokenList from '@/components/account/settings/AccessTokenList';
import DeleteAccountDialog from '@/components/account/DeleteAccountDialog';

const HINT = 'Not available offline';
const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];
const user = { id: 'u1', email: 'mia@sfs.example' } as User;
const mount = (forced: ConnectionState, ui: React.ReactNode) => render(<OfflineModeProvider forced={forced}>{ui}</OfflineModeProvider>);
const greyedOut = (element: HTMLElement) => {
  expect((element as HTMLButtonElement).disabled).toBe(true);
  expect(element.getAttribute('title')).toBe(HINT);
};

// Radix (the scope checkboxes) measures with ResizeObserver, which jsdom lacks.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  Object.values(supabase).forEach((fn) => fn.mockClear());
  Object.values(actions).forEach((fn) => fn.mockClear());
  Object.values(notifications).forEach((fn) => fn.mockClear());
  prefs.setPreference.mockClear();
});

describe('profile settings', () => {
  const save = () => screen.getByRole('button', { name: dict['settings.profile.save'] });
  const rename = () => fireEvent.change(screen.getByLabelText(dict['settings.profile.displayName']), { target: { value: 'Mia B' } });

  it('saves the display name online', async () => {
    mount('online', <ProfileSettings user={user} profile={{ full_name: 'Mia' }} />);
    rename();
    expect((save() as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(save());
    await waitFor(() => expect(supabase.update).toHaveBeenCalledWith({ full_name: 'Mia B' }));
  });

  it.each(OFFLINE_STATES)('greys out the save button when %s', (forced) => {
    mount(forced, <ProfileSettings user={user} profile={{ full_name: 'Mia' }} />);
    rename();
    greyedOut(save());
    fireEvent.click(save());
    expect(supabase.update).not.toHaveBeenCalled();
  });
});

describe('security settings', () => {
  const fillPasswords = () => {
    for (const id of ['security-new-password', 'security-confirm-password']) {
      fireEvent.change(document.getElementById(id) as HTMLInputElement, { target: { value: 'My-own#Pass-2026' } });
    }
  };

  it.each(OFFLINE_STATES)('greys out changing the password and signing out everywhere when %s', (forced) => {
    mount(forced, <SecuritySettings user={user} />);
    fillPasswords();
    const update = screen.getByRole('button', { name: dict['settings.security.updatePassword'] });
    const all = screen.getByRole('button', { name: dict['settings.security.signOutAll'] });
    greyedOut(update);
    greyedOut(all);
    fireEvent.click(update);
    fireEvent.click(all);
    expect(supabase.updateUser).not.toHaveBeenCalled();
    expect(supabase.signOut).not.toHaveBeenCalled();
  });

  it('keeps both online', () => {
    mount('online', <SecuritySettings user={user} />);
    fillPasswords();
    expect((screen.getByRole('button', { name: dict['settings.security.updatePassword'] }) as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByRole('button', { name: dict['settings.security.signOutAll'] }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('preferences', () => {
  it.each(OFFLINE_STATES)('greys out the e-mail notifications switch but keeps theme, keep-awake and auto-hide usable when %s', async (forced) => {
    mount(forced, <PreferencesSettings />);
    const email = (await screen.findByRole('switch', { name: dict['settings.prefs.emailNotifications'] })) as HTMLButtonElement;
    await waitFor(() => expect(notifications.getEmailNotificationsEnabled).toHaveBeenCalled());
    expect(email.disabled).toBe(true);
    expect(email.getAttribute('title')).toBe(HINT);
    fireEvent.click(email);
    expect(notifications.setEmailNotificationsEnabled).not.toHaveBeenCalled();

    const awake = screen.getByRole('switch', { name: dict['settings.prefs.keepAwake'] }) as HTMLButtonElement;
    const autoHide = screen.getByRole('switch', { name: dict['settings.prefs.autoHideNav'] }) as HTMLButtonElement;
    expect(awake.disabled).toBe(false);
    expect(autoHide.disabled).toBe(false);
    fireEvent.click(autoHide);
    fireEvent.click(screen.getByRole('button', { name: dict['theme.dark'] }));
    expect(prefs.setPreference).toHaveBeenCalledWith('autoHideBottomNav', true);
    expect(prefs.setPreference).toHaveBeenCalledWith('theme', 'dark');
    expect(screen.getByRole('button', { name: 'language' })).toBeTruthy();
  });

  it('switches e-mail notifications online', async () => {
    mount('online', <PreferencesSettings />);
    const email = (await screen.findByRole('switch', { name: dict['settings.prefs.emailNotifications'] })) as HTMLButtonElement;
    await waitFor(() => expect(email.disabled).toBe(false));
    fireEvent.click(email);
    await waitFor(() => expect(notifications.setEmailNotificationsEnabled).toHaveBeenCalledWith('u1', false));
  });
});

describe('access tokens', () => {
  const token = {
    id: 't1', name: 'Assistant', prefix: 'sfs_ab', scopes: ['songs:read'], createdAt: '2026-12-01T00:00:00Z',
    expiresAt: '2999-01-01T00:00:00Z', lastUsedAt: null, revokedAt: null,
  };

  it.each(OFFLINE_STATES)('greys out creating a token when %s', (forced) => {
    mount(forced, <AccessTokensSettings tokens={[]} />);
    fireEvent.change(screen.getByLabelText(dict['settings.tokens.name']), { target: { value: 'My assistant' } });
    const create = screen.getByRole('button', { name: dict['settings.tokens.create'] });
    greyedOut(create);
    fireEvent.submit(create.closest('form') as HTMLFormElement);
    expect(actions.createAccessTokenAction).not.toHaveBeenCalled();
  });

  it('creates a token online', async () => {
    mount('online', <AccessTokensSettings tokens={[]} />);
    fireEvent.change(screen.getByLabelText(dict['settings.tokens.name']), { target: { value: 'My assistant' } });
    fireEvent.click(screen.getByRole('button', { name: dict['settings.tokens.create'] }));
    await waitFor(() => expect(actions.createAccessTokenAction).toHaveBeenCalledTimes(1));
  });

  it.each(OFFLINE_STATES)('greys out revoking a token when %s', (forced) => {
    mount(forced, <AccessTokenList tokens={[token]} />);
    greyedOut(screen.getByRole('button', { name: `Revoke ${token.name}` }));
  });
});

describe('delete account', () => {
  const dialog = () =>
    <DeleteAccountDialog userId="u1" email="mia@sfs.example" label="Delete my account" title="Delete" intro="intro" details={[]} onRequested={vi.fn()} testId="delete-own-account" />;

  it('opens the dialog online', () => {
    mount('online', dialog());
    expect((screen.getByTestId('delete-own-account') as HTMLButtonElement).disabled).toBe(false);
  });

  it.each(OFFLINE_STATES)('greys out the delete button when %s', (forced) => {
    mount(forced, dialog());
    greyedOut(screen.getByTestId('delete-own-account'));
    fireEvent.click(screen.getByTestId('delete-own-account'));
    expect(screen.queryByTestId('delete-account-dialog')).toBeNull();
  });
});
