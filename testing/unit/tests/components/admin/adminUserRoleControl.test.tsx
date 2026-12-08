// @vitest-environment jsdom
// Story 3.6.4 (#277): role selector, confirmation dialog and audit history on the admin user page (L3, English copy).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { DICTIONARIES, interpolate } from '@/lib/i18n';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));
const toastSuccess = vi.fn();
const toastError = vi.fn();
vi.mock('sonner', () => ({ toast: { success: (...a: unknown[]) => toastSuccess(...a), error: (...a: unknown[]) => toastError(...a) } }));
const changeRole = vi.fn();
vi.mock('@/app/actions/adminUserRole', () => ({ changeUserRoleAction: (...a: unknown[]) => changeRole(...a) }));

import AdminUserRoleControl from '@/components/admin/AdminUserRoleControl';
import AdminUserAuditLog from '@/components/admin/AdminUserAuditLog';

const ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const renderControl = (over: Partial<Parameters<typeof AdminUserRoleControl>[0]> = {}) =>
  render(<AdminUserRoleControl userId={ID} userName="Mia" role="member" isSelf={false} {...over} />);

beforeEach(() => {
  vi.clearAllMocks();
  changeRole.mockResolvedValue({ ok: true, changed: true });
});
afterEach(cleanup);

describe('AdminUserRoleControl', () => {
  it('offers the four assignable roles and keeps "Change role" disabled until another role is picked', () => {
    renderControl();
    const select = screen.getByLabelText('Role of Mia') as HTMLSelectElement;
    expect([...select.options].map((o) => o.value)).toEqual(['member', 'expert', 'gatekeeper', 'admin']);
    expect(select.value).toBe('member');
    expect((screen.getByRole('button', { name: 'Change role' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('confirms in a dialog, then changes the role', async () => {
    renderControl();
    fireEvent.change(screen.getByLabelText('Role of Mia'), { target: { value: 'gatekeeper' } });
    fireEvent.click(screen.getByRole('button', { name: 'Change role' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Mia changes from Member to Gatekeeper/)).toBeTruthy();
    expect(changeRole).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Change role' }));
    await waitFor(() => expect(changeRole).toHaveBeenCalledWith(ID, 'gatekeeper'));
    await waitFor(() => expect(toastSuccess).toHaveBeenCalledWith('Role changed to Gatekeeper.'));
  });

  it('cancelling the dialog changes nothing and resets the selection', async () => {
    renderControl();
    fireEvent.change(screen.getByLabelText('Role of Mia'), { target: { value: 'admin' } });
    fireEvent.click(screen.getByRole('button', { name: 'Change role' }));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(changeRole).not.toHaveBeenCalled();
    expect((screen.getByLabelText('Role of Mia') as HTMLSelectElement).value).toBe('member');
  });

  it('shows the refusal and resets the selection when the database says no', async () => {
    changeRole.mockResolvedValue({ ok: false, reason: 'last_admin' });
    renderControl({ role: 'admin' });
    fireEvent.change(screen.getByLabelText('Role of Mia'), { target: { value: 'member' } });
    fireEvent.click(screen.getByRole('button', { name: 'Change role' }));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Change role' }));
    await waitFor(() => expect(toastError).toHaveBeenCalledWith('At least one active admin is required.'));
    expect((screen.getByLabelText('Role of Mia') as HTMLSelectElement).value).toBe('admin');
  });

  it('disables the selector on the admin\'s own page and offers no change button', () => {
    renderControl({ role: 'admin', isSelf: true });
    expect((screen.getByLabelText('Role of Mia') as HTMLSelectElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Change role' })).toBeNull();
    expect(screen.getByText('You cannot change your own role.')).toBeTruthy();
  });

  it('keeps a legacy musician role visible in the list', () => {
    renderControl({ role: 'musician' });
    const select = screen.getByLabelText('Role of Mia') as HTMLSelectElement;
    expect(select.value).toBe('musician');
    expect([...select.options].map((o) => o.value)).toContain('musician');
  });
});

describe('AdminUserAuditLog', () => {
  it('lists role changes with actor, old and new role', () => {
    render(
      <AdminUserAuditLog
        entries={[
          { id: '1', action: 'role_changed', actor_id: 'x', actor_name: 'Ada Admin', details: { old_role: 'member', new_role: 'gatekeeper' }, created_at: '2026-12-05T10:00:00Z' },
        ]}
      />
    );
    expect(screen.getByText('Ada Admin changed the role from Member to Gatekeeper')).toBeTruthy();
  });

  it('lists suspensions with the reason and reactivations (Story 3.6.3)', () => {
    render(
      <AdminUserAuditLog
        entries={[
          { id: '1', action: 'user_suspended', actor_id: 'x', actor_name: 'Ada Admin', details: { reason: 'Spam links' }, created_at: '2026-12-05T10:00:00Z' },
          { id: '2', action: 'user_reactivated', actor_id: 'x', actor_name: 'Ada Admin', details: {}, created_at: '2026-12-05T11:00:00Z' },
        ]}
      />
    );
    expect(screen.getByText('Ada Admin suspended this account. Reason: Spam links')).toBeTruthy();
    expect(screen.getByText('Ada Admin reactivated this account.')).toBeTruthy();
  });

  it('names an unknown actor and shows an empty state', () => {
    const { rerender } = render(
      <AdminUserAuditLog
        entries={[{ id: '1', action: 'role_changed', actor_id: null, actor_name: null, details: { old_role: 'admin', new_role: 'member' }, created_at: '2026-12-05T10:00:00Z' }]}
      />
    );
    expect(screen.getByText(/an unknown admin changed the role from Admin to Member/)).toBeTruthy();
    rerender(<AdminUserAuditLog entries={[]} />);
    expect(screen.getByText('No role changes or suspensions recorded yet.')).toBeTruthy();
  });
});
