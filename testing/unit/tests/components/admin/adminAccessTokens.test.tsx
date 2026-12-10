// @vitest-environment jsdom
// Story 8.1.9 (#915): the admin view of every member's access tokens and the global MCP switch (RTL, L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { DICTIONARIES, translateFrom } from '@/lib/i18n';
import type { AdminAccessToken } from '@/lib/admin/accessTokens';

const refresh = vi.fn();
let pathname = '/admin/users';
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }), usePathname: () => pathname }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => translateFrom(DICTIONARIES.en, DICTIONARIES.en, k, p),
  }),
}));

const revoke = vi.fn();
const setSwitch = vi.fn();
const ownRevoke = vi.fn();
vi.mock('@/app/actions/adminAccessTokens', () => ({
  adminRevokeAccessTokenAction: (...a: unknown[]) => revoke(...a),
  setMcpSwitchAction: (...a: unknown[]) => setSwitch(...a),
}));
vi.mock('@/app/actions/accessTokens', () => ({
  revokeAccessTokenAction: (...a: unknown[]) => ownRevoke(...a),
  createAccessTokenAction: vi.fn(),
}));

const token = (over: Partial<AdminAccessToken> = {}): AdminAccessToken => ({
  id: 't1',
  owner: { id: 'm1', name: 'Mia' },
  name: 'Cursor',
  prefix: 'sfs_pat_abcdefgh',
  scopes: ['songs:read'],
  createdAt: '2026-12-01T10:00:00Z',
  expiresAt: '2099-03-01T10:00:00Z',
  lastUsedAt: '2026-12-02T10:00:00Z',
  revokedAt: null,
  ...over,
});

type Props = {
  result: { rows: AdminAccessToken[]; hasNext: boolean } | null;
  switchedOn: boolean | null;
  page: number;
};

async function show(props: Partial<Props> = {}) {
  const path = '@/components/admin/AdminAccessTokens';
  const mod = await import(path).catch(() => null);
  expect(mod?.default, 'AdminAccessTokens must have a default export').toBeTypeOf('function');
  const Component = mod!.default as React.ComponentType<Props>;
  return render(<Component result={{ rows: [token()], hasNext: false }} switchedOn page={1} {...props} />);
}

const theSwitch = () => screen.getByRole('switch', { name: 'MCP access' });

beforeEach(() => {
  vi.clearAllMocks();
  pathname = '/admin/users';
  revoke.mockResolvedValue({ ok: true });
  setSwitch.mockResolvedValue({ ok: true });
});
afterEach(cleanup);

describe('the list of all tokens', () => {
  it('shows owner, name, prefix, scopes, dates and status', async () => {
    await show();
    const row = screen.getByRole('listitem');
    for (const part of ['Cursor', 'sfs_pat_abcdefgh', 'songs:read', 'Created Dec 1, 2026', 'Expires Mar 1, 2099', 'Last used Dec 2, 2026', 'Active']) {
      expect(row.textContent).toContain(part);
    }
    expect(within(row).getByRole('link', { name: 'Owner: Mia' }).getAttribute('href')).toBe('/admin/users/m1');
  });

  it("revokes another member's token after a confirmation that names the owner", async () => {
    await show();
    fireEvent.click(screen.getByRole('button', { name: 'Revoke Cursor of Mia' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toContain('Whatever Mia uses "Cursor" with loses access at once.');
    expect(revoke).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Revoke token' }));

    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(revoke).toHaveBeenCalledWith('t1');
    expect(ownRevoke).not.toHaveBeenCalled();
  });

  it('keeps the dialog open and says so when a revoke fails', async () => {
    revoke.mockResolvedValue({ ok: false });
    await show();
    fireEvent.click(screen.getByRole('button', { name: 'Revoke Cursor of Mia' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Revoke token' }));
    expect((await within(screen.getByRole('dialog')).findByRole('alert')).textContent).toContain('Could not revoke');
  });

  it.each([
    ['Revoked', { revokedAt: '2026-12-03T10:00:00Z' }],
    ['Expired', { expiresAt: '2026-01-01T00:00:00Z' }],
  ])('shows a %s token without a revoke button', async (label, over) => {
    await show({ result: { rows: [token(over)], hasNext: false } });
    expect(screen.getByRole('listitem').textContent).toContain(label);
    expect(screen.queryByRole('button', { name: /^Revoke/ })).toBeNull();
  });

  it('tells "no tokens" and "could not load" apart', async () => {
    await show({ result: { rows: [], hasNext: false } });
    expect(screen.getByText('No member has a token yet.')).toBeTruthy();
    cleanup();
    await show({ result: null });
    expect(screen.getByRole('alert').textContent).toBe('Could not load the tokens. Reload the page.');
  });

  it('pages through the list', async () => {
    await show({ result: { rows: [token()], hasNext: true }, page: 2 });
    expect(screen.getByRole('link', { name: 'Newer' }).getAttribute('href')).toBe('/admin/access-tokens');
    expect(screen.getByRole('link', { name: 'Older' }).getAttribute('href')).toBe('/admin/access-tokens?page=3');
  });
});

describe('the global switch', () => {
  it('says what on means and switches MCP off', async () => {
    await show();
    expect(theSwitch().getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText(/^On: assistants can connect/)).toBeTruthy();

    fireEvent.click(theSwitch());

    await waitFor(() => expect(theSwitch().getAttribute('aria-checked')).toBe('false'));
    expect(setSwitch).toHaveBeenCalledWith(false);
    expect(screen.getByText(/^Off: nothing connects/)).toBeTruthy();
  });

  it('switches MCP on again', async () => {
    await show({ switchedOn: false });
    fireEvent.click(theSwitch());
    await waitFor(() => expect(theSwitch().getAttribute('aria-checked')).toBe('true'));
    expect(setSwitch).toHaveBeenCalledWith(true);
  });

  it('stays where it was and says so when the change fails', async () => {
    setSwitch.mockRejectedValue(new Error('offline'));
    await show();
    fireEvent.click(theSwitch());
    expect((await screen.findByRole('alert')).textContent).toBe('Could not change the switch. Try again.');
    expect(theSwitch().getAttribute('aria-checked')).toBe('true');
  });

  it('follows the server when a refresh brings another position', async () => {
    const { rerender } = await show();
    const { default: AdminAccessTokens } = await import('@/components/admin/AdminAccessTokens');

    // Another admin switched MCP off; revoking a token refreshed this page.
    rerender(<AdminAccessTokens result={{ rows: [token()], hasNext: false }} switchedOn={false} page={1} />);

    expect(theSwitch().getAttribute('aria-checked')).toBe('false');
    expect(screen.getByText(/^Off: nothing connects/)).toBeTruthy();
  });

  it('shows no position it does not know', async () => {
    await show({ switchedOn: null });
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.getByRole('alert').textContent).toBe('Could not read the switch. Reload the page.');
  });
});

describe('the admin tabs', () => {
  const header = async (mcpEnabled: boolean) => {
    const { default: AdminHeader } = await import('@/components/admin/AdminHeader');
    const Header = AdminHeader as React.ComponentType<{ mcpEnabled: boolean }>;
    render(<Header mcpEnabled={mcpEnabled} />);
  };

  it('has an Access tokens tab while the server has MCP on', async () => {
    await header(true);
    expect(screen.getByRole('link', { name: 'Access tokens' }).getAttribute('href')).toBe('/admin/access-tokens');
  });

  it('has none on an install without MCP', async () => {
    await header(false);
    expect(screen.queryByRole('link', { name: 'Access tokens' })).toBeNull();
  });
});
