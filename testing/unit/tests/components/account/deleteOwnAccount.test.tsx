// @vitest-environment jsdom
// Story 3.6.14 (#912): a member deletes their own account in Settings, under Security.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { DICTIONARIES, interpolate } from '@/lib/i18n';
import { authNoticeKey } from '@/lib/auth/notice';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: {} }) }));
const request = vi.fn();
vi.mock('@/app/actions/accountDeletion', () => ({
  requestAccountDeletionAction: (...a: unknown[]) => request(...a),
  cancelAccountDeletionAction: vi.fn(),
}));

import AccountSettings from '@/components/account/settings/AccountSettings';

const USER = { id: 'u1', email: 'mia@sfs.example' } as User;
const show = (deletionEnabled?: boolean) =>
  render(<AccountSettings user={USER} profile={null} initialTab="account" deletionEnabled={deletionEnabled} />);

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('deleting your own account', () => {
  it('asks for the e-mail address, then goes to sign-in with a notice', async () => {
    request.mockResolvedValue({ ok: true, deleteAfter: '2026-12-22T10:00:00Z' });
    show(true);
    fireEvent.click(screen.getByTestId('delete-own-account'));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain('Until then, an admin can undo it.');
    expect(dialog.textContent).toContain('without your name');
    expect(dialog.textContent).toContain('the recordings you uploaded are deleted');
    expect(request).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Type mia@sfs.example to confirm'), { target: { value: 'mia@sfs.example' } });
    fireEvent.click(screen.getByTestId('delete-account-confirm'));
    await waitFor(() => expect(replace).toHaveBeenCalledOnce());
    expect(request).toHaveBeenCalledExactlyOnceWith('u1', 'mia@sfs.example');

    const target = new URL(replace.mock.calls[0][0], 'https://songs.example.org');
    expect(target.pathname).toBe('/auth/login');
    expect(authNoticeKey(target.searchParams.get('message'))).toBe('auth.notice.accountDeletion');
  });

  it.each([[false], [undefined]])('is not offered on a server without the daily run (%s)', (enabled) => {
    show(enabled);
    expect(screen.queryByTestId('delete-own-account')).toBeNull();
  });
});
