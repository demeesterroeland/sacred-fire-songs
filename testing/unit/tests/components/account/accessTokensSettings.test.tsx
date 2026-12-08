// @vitest-environment jsdom
// Story 8.1.2 (#708): Settings → Access tokens. Create, one-time reveal, list, revoke.
import { existsSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { DICTIONARIES, interpolate } from '@/lib/i18n';
import type { AccessToken } from '@/lib/tokens/types';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) =>
      interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));

const create = vi.fn();
const revoke = vi.fn();
vi.mock('@/app/actions/accessTokens', () => ({
  createAccessTokenAction: (...a: unknown[]) => create(...a),
  revokeAccessTokenAction: (...a: unknown[]) => revoke(...a),
}));

const writeText = vi.fn();
// jsdom has no ResizeObserver; the Radix checkbox measures itself inside a form.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
const SECRET = 'sfs_pat_abcdefgh0123456789';

type Props = { tokens: AccessToken[] | null; switchedOff?: boolean };

async function renderSettings(props: Props = { tokens: [] }) {
  const path = '@/components/account/settings/AccessTokensSettings';
  const mod = await import(path).catch(() => null);
  expect(mod?.default, 'AccessTokensSettings must have a default export').toBeTypeOf('function');
  const Component = mod!.default as React.ComponentType<Props>;
  return render(<Component {...props} />);
}

const createButton = () => screen.getByRole('button', { name: 'Create token' }) as HTMLButtonElement;
const nameField = () => screen.getByLabelText('Token name') as HTMLInputElement;

beforeEach(() => {
  vi.clearAllMocks();
  create.mockResolvedValue({ ok: true, token: SECRET });
  revoke.mockResolvedValue({ ok: true });
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
});
afterEach(cleanup);

describe('creating a token', () => {
  it('shows the new token once, with a warning and a copy button, and forgets it on close', async () => {
    await renderSettings();
    expect(createButton().disabled).toBe(true);

    fireEvent.change(nameField(), { target: { value: 'Claude Code' } });
    fireEvent.click(createButton());

    const dialog = await screen.findByRole('dialog');
    expect(create).toHaveBeenCalledWith({ name: 'Claude Code', scopes: ['songs:read'], expiresInDays: 90 });
    expect(within(dialog).getByText(SECRET)).toBeTruthy();
    expect(within(dialog).getByText(/you will not see it again/i)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Copy token' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(SECRET));
    expect(await within(dialog).findByText('Copied')).toBeTruthy();
    expect(refresh).toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(document.body.textContent).not.toContain(SECRET);
    expect(nameField().value).toBe('');
  });

  it('sends the chosen scopes and expiry', async () => {
    await renderSettings();
    fireEvent.change(nameField(), { target: { value: 'Cursor' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /library:write/ }));
    fireEvent.click(screen.getByRole('radio', { name: '365 days' }));
    fireEvent.click(createButton());
    await waitFor(() =>
      expect(create).toHaveBeenCalledWith({
        name: 'Cursor',
        scopes: ['songs:read', 'library:write'],
        expiresInDays: 365,
      }),
    );
    expect(screen.queryByRole('checkbox', { name: /songs:write/ })).toBeNull();
  });

  it('needs at least one scope', async () => {
    await renderSettings();
    fireEvent.change(nameField(), { target: { value: 'Cursor' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /songs:read/ }));
    expect(createButton().disabled).toBe(true);
  });

  it('says why a token was not created and keeps the form', async () => {
    create.mockResolvedValue({ ok: false, error: 'limit' });
    await renderSettings();
    fireEvent.change(nameField(), { target: { value: 'Eleventh' } });
    fireEvent.click(createButton());
    expect((await screen.findByRole('alert')).textContent).toMatch(/10 active tokens/);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(nameField().value).toBe('Eleventh');
  });
});

const token = (over: Partial<AccessToken> = {}): AccessToken => ({
  id: 't1',
  name: 'Claude Code',
  prefix: 'sfs_pat_abcdefgh',
  scopes: ['songs:read', 'library:read'],
  createdAt: '2026-01-05T10:00:00Z',
  expiresAt: '2999-03-01T10:00:00Z',
  lastUsedAt: null,
  revokedAt: null,
  ...over,
});
const rowOf = (name: string) => screen.getByText(name).closest('li') as HTMLElement;

describe('token list', () => {
  it('shows name, prefix, scopes, created, expiry, last use and status', async () => {
    await renderSettings({
      tokens: [
        token(),
        token({ id: 't2', name: 'Used', lastUsedAt: '2026-02-07T10:00:00Z' }),
        token({ id: 't3', name: 'Old', expiresAt: '2026-02-01T10:00:00Z' }),
        token({ id: 't4', name: 'Cut off', revokedAt: '2026-02-02T10:00:00Z' }),
      ],
    });
    const row = rowOf('Claude Code').textContent;
    for (const part of ['sfs_pat_abcdefgh…', 'songs:read', 'library:read', 'Jan 5, 2026', 'Mar 1, 2999', 'Never used', 'Active']) {
      expect(row).toContain(part);
    }
    expect(rowOf('Used').textContent).toContain('Feb 7, 2026');
    expect(within(rowOf('Old')).getByText('Expired')).toBeTruthy();
    expect(within(rowOf('Cut off')).getByText('Revoked')).toBeTruthy();
  });

  it('says there are no tokens yet', async () => {
    await renderSettings({ tokens: [] });
    expect(screen.getByText('You have no tokens yet.')).toBeTruthy();
  });

  it('says the list could not be loaded instead of showing it empty', async () => {
    await renderSettings({ tokens: null });
    expect(screen.getByRole('alert').textContent).toMatch(/could not load/i);
    expect(screen.queryByText('You have no tokens yet.')).toBeNull();
  });
});

describe('revoking a token', () => {
  const openConfirm = async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Revoke Claude Code' }));
    return screen.findByRole('dialog');
  };

  it('revokes only after confirmation', async () => {
    await renderSettings({ tokens: [token()] });
    const dialog = await openConfirm();
    expect(dialog.textContent).toContain('Claude Code');
    expect(revoke).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Revoke token' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(revoke).toHaveBeenCalledWith('t1');
    expect(refresh).toHaveBeenCalled();
  });

  it('keeps the token when the member cancels', async () => {
    await renderSettings({ tokens: [token()] });
    const dialog = await openConfirm();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(revoke).not.toHaveBeenCalled();
  });

  it('returns focus to the Revoke button on cancel, and to the list heading after a revoke', async () => {
    await renderSettings({ tokens: [token()] });
    const trigger = screen.getByRole('button', { name: 'Revoke Claude Code' });
    let dialog = await openConfirm();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));

    dialog = await openConfirm();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Revoke token' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement?.tagName).toBe('H3'));
  });

  it('says when revoking failed and keeps the dialog open', async () => {
    revoke.mockResolvedValue({ ok: false });
    await renderSettings({ tokens: [token()] });
    const dialog = await openConfirm();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Revoke token' }));
    expect((await within(dialog).findByRole('alert')).textContent).toMatch(/could not revoke/i);
    expect(refresh).not.toHaveBeenCalled();
  });

  it('offers no revoke button for a revoked or expired token', async () => {
    await renderSettings({
      tokens: [
        token({ id: 't3', name: 'Old', expiresAt: '2026-02-01T10:00:00Z' }),
        token({ id: 't4', name: 'Cut off', revokedAt: '2026-02-02T10:00:00Z' }),
      ],
    });
    expect(screen.queryByRole('button', { name: /^Revoke/ })).toBeNull();
  });
});

describe('how to connect', () => {
  it('shows the MCP address of this site and where the token goes', async () => {
    await renderSettings();
    expect(screen.getByRole('heading', { name: 'How to connect' })).toBeTruthy();
    expect(screen.getByText(`${window.location.origin}/api/mcp`)).toBeTruthy();
    expect(screen.getByText('Authorization: Bearer <your-token>')).toBeTruthy();
  });

  it('links to the client set-up guide, in a new tab (#916)', async () => {
    await renderSettings();
    const link = screen.getByRole('link', { name: /Claude Code, Cursor and Claude Desktop/ });
    const path = 'docs/guides/mcp-client-setup.md';
    expect(link.getAttribute('href')).toBe(`https://github.com/demeesterroeland/sacred-fire-songs/blob/main/${path}`);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(existsSync(path), 'the linked guide must exist in this repository').toBe(true);
  });
});

describe('while an admin has switched MCP off (Story 8.1.9, #915)', () => {
  const active: AccessToken = {
    id: 't1',
    name: 'Claude Code',
    prefix: 'sfs_pat_abcdefgh',
    scopes: ['songs:read'],
    createdAt: '2026-12-01T10:00:00Z',
    expiresAt: '2099-03-01T10:00:00Z',
    lastUsedAt: null,
    revokedAt: null,
  };

  it('says so and creates nothing, but still revokes', async () => {
    await renderSettings({ tokens: [active], switchedOff: true });

    expect(screen.getByRole('status', { name: '' }).textContent).toContain('An administrator switched MCP off.');
    expect(screen.queryByRole('button', { name: 'Create token' })).toBeNull();
    expect(screen.queryByLabelText('Token name')).toBeNull();
    expect(screen.getByRole('button', { name: 'Revoke Claude Code' })).toBeTruthy();
  });
});
