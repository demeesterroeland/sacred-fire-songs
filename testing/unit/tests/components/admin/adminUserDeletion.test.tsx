// @vitest-environment jsdom
// Story 3.6.14 (#912): an admin deletes an account, sees when that happens, and can undo it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES, interpolate } from '@/lib/i18n';
import type { AdminUserDetails } from '@/lib/admin/types';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));
vi.mock('@/lib/actions/adminUsers', () => ({ resendInvitation: vi.fn(), regenerateUserOtp: vi.fn(), inviteUser: vi.fn(), createUser: vi.fn() }));
const request = vi.fn();
const cancel = vi.fn();
vi.mock('@/app/actions/accountDeletion', () => ({
  requestAccountDeletionAction: (...a: unknown[]) => request(...a),
  cancelAccountDeletionAction: (...a: unknown[]) => cancel(...a),
}));

import AdminUserDetailView from '@/components/admin/AdminUserDetailView';
import AdminUserAuditLog from '@/components/admin/AdminUserAuditLog';
import AdminUsersTable from '@/components/admin/AdminUsersTable';

const USER: AdminUserDetails = {
  id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  email: 'ana@sfs.example',
  role: 'member',
  status: 'active',
  suspended_at: null,
  suspension_reason: null,
  deletion: null,
  full_name: 'Ana',
  avatar_url: null,
  created_at: '2026-12-06T10:00:00Z',
  last_seen_at: '2026-12-07T10:00:00Z',
  contributions: { songs: [], versions: [], playlists: [] },
};
const VIEWER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const PLANNED: AdminUserDetails = { ...USER, status: 'suspended', deletion: { delete_after: '2026-12-22T10:00:00Z', started: false } };

const show = (user: AdminUserDetails, props: { viewerId?: string; deletionEnabled?: boolean } = {}) =>
  render(<AdminUserDetailView user={user} viewerId={VIEWER} auditLog={[]} deletionEnabled {...props} />);
const button = (testId: string) => screen.getByTestId(testId) as HTMLButtonElement;

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('deleting an account', () => {
  it('says what happens and sends nothing until the e-mail address is typed', async () => {
    request.mockResolvedValue({ ok: true, deleteAfter: '2026-12-22T10:00:00Z' });
    show(USER);
    fireEvent.click(button('admin-delete-account'));
    const dialog = await screen.findByRole('dialog', { name: 'Delete Ana?' });
    expect(dialog.textContent).toContain('deleted for good after 14 days');
    expect(dialog.textContent).toContain('Songs and versions stay');
    expect(dialog.textContent).toContain('uploaded recordings are deleted');
    expect(button('delete-account-confirm').disabled).toBe(true);

    const field = screen.getByLabelText('Type ana@sfs.example to confirm');
    fireEvent.change(field, { target: { value: 'ben@sfs.example' } });
    expect(button('delete-account-confirm').disabled).toBe(true);
    fireEvent.change(field, { target: { value: ' Ana@sfs.example ' } });
    fireEvent.click(button('delete-account-confirm'));
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(request).toHaveBeenCalledExactlyOnceWith(USER.id, ' Ana@sfs.example ');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each([
    ['a refusal', () => request.mockResolvedValue({ ok: false, code: 'last_admin' }), 'admin.suspend.error.lastAdmin'],
    ['a lost connection', () => request.mockRejectedValue(new Error('offline')), 'admin.suspend.error.failed'],
  ])('keeps the dialog open and explains %s', async (_, arrange, key) => {
    arrange();
    show(USER);
    fireEvent.click(button('admin-delete-account'));
    fireEvent.change(await screen.findByLabelText(/to confirm$/), { target: { value: USER.email } });
    fireEvent.click(button('delete-account-confirm'));
    expect((await screen.findByRole('alert')).textContent).toBe((DICTIONARIES.en as Record<string, string>)[key]);
    expect(refresh).not.toHaveBeenCalled();
  });

  it('sends an admin to Settings for their own account', () => {
    show(USER, { viewerId: USER.id });
    expect(screen.getByTestId('admin-user-deletion').textContent).toContain('in Settings, under Security');
    expect(screen.queryByTestId('admin-delete-account')).toBeNull();
  });

  it('is not offered on a server without the daily run', () => {
    show(USER, { deletionEnabled: false });
    expect(screen.queryByTestId('admin-user-deletion')).toBeNull();
  });
});

describe('an account that is being deleted', () => {
  it('shows the date and the undo instead of the suspension', async () => {
    cancel.mockResolvedValue({ ok: true });
    show(PLANNED, { deletionEnabled: false });
    expect(screen.getByTestId('admin-deletion-badge').textContent).toContain('Being deleted');
    expect(screen.queryByTestId('admin-suspended-badge')).toBeNull();
    expect(screen.queryByTestId('admin-user-suspension')).toBeNull();
    expect(screen.getByTestId('admin-user-deletion').textContent).toContain('will be deleted on Dec 22, 2026');

    fireEvent.click(button('admin-undo-deletion'));
    expect(await screen.findByText('The deletion is undone.')).toBeTruthy();
    expect(cancel).toHaveBeenCalledExactlyOnceWith(USER.id);
    expect(refresh).toHaveBeenCalled();
  });

  it('explains why the undo failed', async () => {
    cancel.mockResolvedValue({ ok: false, code: 'started' });
    show(PLANNED);
    fireEvent.click(button('admin-undo-deletion'));
    expect((await screen.findByRole('alert')).textContent).toContain('can no longer be undone');
  });

  it('offers no undo once the deletion has started', () => {
    show({ ...PLANNED, deletion: { delete_after: '2026-12-22T10:00:00Z', started: true } });
    expect(screen.getByTestId('admin-user-deletion').textContent).toContain('can no longer be undone');
    expect(screen.queryByTestId('admin-undo-deletion')).toBeNull();
  });

  it('has its own badge in the list of users', () => {
    render(
      <AdminUsersTable
        initialUsers={[{ ...PLANNED, songs_count: 0, versions_count: 0, playlists_count: 0, public_playlists_count: 0, deletion_planned: true }]}
      />,
    );
    expect(screen.getByTestId('admin-deletion-badge')).toBeTruthy();
    expect(screen.queryByTestId('admin-suspended-badge')).toBeNull();
  });
});

it.each([
  ['account_deletion_requested', 'Ada asked to delete this account.'],
  ['account_deletion_cancelled', 'Ada undid the deletion of this account.'],
])('the history describes %s', (action, text) => {
  render(<AdminUserAuditLog entries={[{ id: 'e1', action, actor_id: VIEWER, actor_name: 'Ada', details: {}, created_at: '2026-12-08T10:00:00Z' }]} />);
  expect(screen.getByText(text)).toBeTruthy();
});

it("the history names the access token an admin revoked (#681)", () => {
  render(<AdminUserAuditLog entries={[{ id: 'e1', action: 'access_token_revoked', actor_id: VIEWER, actor_name: 'Ada', details: { token_id: 't1', name: 'Cursor' }, created_at: '2026-12-10T10:00:00Z' }]} />);
  expect(screen.getByText('Ada revoked the access token “Cursor”.')).toBeTruthy();
});
