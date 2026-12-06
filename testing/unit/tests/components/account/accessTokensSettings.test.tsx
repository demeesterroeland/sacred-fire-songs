// @vitest-environment jsdom
// Story 8.1.2 (#708): Settings → Access tokens. Create, one-time reveal, list, revoke.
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

type Props = { tokens: AccessToken[] | null };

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
