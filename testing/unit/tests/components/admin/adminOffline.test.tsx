// @vitest-environment jsdom
// Story 4.3.7 (#363): offline every admin action (role, suspend, delete, invite, one-time password, MCP switch,
// catalog take-over, show a singer's address) is greyed out with the hint and does nothing (L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const actions = vi.hoisted(() => ({
  changeUserRoleAction: vi.fn(async () => ({ ok: true, changed: true })),
  suspendUserAction: vi.fn(async () => ({ ok: true })),
  reactivateUserAction: vi.fn(async () => ({ ok: true })),
  cancelAccountDeletionAction: vi.fn(async () => ({ ok: true })),
  requestAccountDeletionAction: vi.fn(async () => ({ ok: true })),
  resendInvitation: vi.fn(async () => ({ ok: true, email: 'a@b.c', auditLogged: true })),
  regenerateUserOtp: vi.fn(async () => ({ ok: false, error: 'failed' })),
  inviteUser: vi.fn(async () => ({ ok: false, error: 'failed' })),
  createUser: vi.fn(async () => ({ ok: false, error: 'failed' })),
  setMcpSwitchAction: vi.fn(async () => ({ ok: true })),
  clearCatalogEditAction: vi.fn(async () => ({ ok: true })),
  revealSingerInvitation: vi.fn(async () => ({ ok: true, email: 'x@y.z' })),
  revokeAccessTokenAction: vi.fn(),
  adminRevokeAccessTokenAction: vi.fn(),
}));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(p?.[n] ?? '')),
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('@/components/ui/app-link', () => ({ AppLink: ({ children, ...p }: React.ComponentProps<'a'>) => <a {...p}>{children}</a> }));
vi.mock('@/app/actions/adminUserRole', () => actions);
vi.mock('@/app/actions/userSuspension', () => actions);
vi.mock('@/app/actions/accountDeletion', () => actions);
vi.mock('@/app/actions/adminAccessTokens', () => actions);
vi.mock('@/app/actions/accessTokens', () => actions);
vi.mock('@/app/actions/catalogEdits', () => actions);
vi.mock('@/lib/actions/adminUsers', () => actions);
vi.mock('@/lib/actions/singerInvitations', () => actions);

import AdminUserRoleControl from '@/components/admin/AdminUserRoleControl';
import AdminUserSuspension from '@/components/admin/AdminUserSuspension';
import AdminUserDeletion from '@/components/admin/AdminUserDeletion';
import AdminUserInvitationControl from '@/components/admin/AdminUserInvitationControl';
import AdminUserOtpControl from '@/components/admin/AdminUserOtpControl';
import InviteUserDialog from '@/components/admin/InviteUserDialog';
import AdminAccessTokens from '@/components/admin/AdminAccessTokens';
import CatalogEditsList from '@/components/admin/CatalogEditsList';
import SingerInvitationsList from '@/components/admin/SingerInvitationsList';

const HINT = 'Not available offline';
const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];
const mount = (forced: ConnectionState, ui: React.ReactNode) => {
  const view = render(<OfflineModeProvider forced={forced}>{ui}</OfflineModeProvider>);
  return { ...view, rerenderAs: (next: ConnectionState) => view.rerender(<OfflineModeProvider forced={next}>{ui}</OfflineModeProvider>) };
};
const greyedOut = (element: HTMLElement) => {
  expect((element as HTMLButtonElement).disabled).toBe(true);
  expect(element.getAttribute('title')).toBe(HINT);
};

afterEach(() => {
  cleanup();
  Object.values(actions).forEach((fn) => fn.mockClear());
});

describe('role control', () => {
  const control = () => <AdminUserRoleControl userId="u2" userName="Ana" role="member" isSelf={false} />;
  const pick = () => fireEvent.change(screen.getByRole('combobox'), { target: { value: 'admin' } });

  it('applies a role online', () => {
    mount('online', control());
    pick();
    expect((screen.getByRole('button', { name: dict['admin.role.change.apply'] }) as HTMLButtonElement).disabled).toBe(false);
  });

  it.each(OFFLINE_STATES)('greys out the apply button when %s', (forced) => {
    mount(forced, control());
    pick();
    greyedOut(screen.getByRole('button', { name: dict['admin.role.change.apply'] }));
  });

  it('greys out the confirmation when the connection drops while the dialog is open', async () => {
    const view = mount('online', control());
    pick();
    fireEvent.click(screen.getByRole('button', { name: dict['admin.role.change.apply'] }));
    view.rerenderAs('offline');
    const confirm = await screen.findByRole('button', { name: dict['admin.role.change.confirmAction'] });
    greyedOut(confirm);
    fireEvent.click(confirm);
    expect(actions.changeUserRoleAction).not.toHaveBeenCalled();
  });
});

describe('suspension', () => {
  const control = (status: 'active' | 'suspended') =>
    <AdminUserSuspension userId="u2" displayName="Ana" status={status} suspendedAt={null} suspensionReason={null} isSelf={false} />;

  it.each(OFFLINE_STATES)('greys out suspend and reactivate when %s', (forced) => {
    mount(forced, control('active'));
    greyedOut(screen.getByTestId('admin-suspend'));
    cleanup();
    mount(forced, control('suspended'));
    greyedOut(screen.getByTestId('admin-reactivate'));
  });

  it('opens the dialog online', () => {
    mount('online', control('active'));
    expect((screen.getByTestId('admin-suspend') as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('deletion', () => {
  const planned = { started: false, delete_after: '2999-01-01T00:00:00Z' };
  const control = (deletion: typeof planned | null) =>
    <AdminUserDeletion userId="u2" displayName="Ana" email="ana@sfs.example" deletion={deletion as never} enabled isSelf={false} />;

  it.each(OFFLINE_STATES)('greys out starting and undoing a deletion when %s', (forced) => {
    mount(forced, control(null));
    greyedOut(screen.getByTestId('admin-delete-account'));
    cleanup();
    mount(forced, control(planned));
    const undo = screen.getByTestId('admin-undo-deletion');
    greyedOut(undo);
    fireEvent.click(undo);
    expect(actions.cancelAccountDeletionAction).not.toHaveBeenCalled();
  });
});

describe('invitation and one-time password', () => {
  it.each(OFFLINE_STATES)('greys out resending an invitation when %s', (forced) => {
    mount(forced, <AdminUserInvitationControl userId="u2" email="ana@sfs.example" state="resendable" />);
    const resend = screen.getByTestId('admin-invitation-resend');
    greyedOut(resend);
    fireEvent.click(resend);
    expect(actions.resendInvitation).not.toHaveBeenCalled();
  });

  it.each(OFFLINE_STATES)('greys out regenerating a one-time password when %s', (forced) => {
    mount(forced, <AdminUserOtpControl userId="u2" displayName="Ana" email="ana@sfs.example" status="active" isSelf={false} />);
    greyedOut(screen.getByTestId('admin-otp-trigger'));
  });

  it.each(OFFLINE_STATES)('greys out sending an invitation when %s', (forced) => {
    mount(forced, <InviteUserDialog mode="invite" open onOpenChange={vi.fn()} />);
    const send = screen.getByRole('button', { name: dict['admin.invite.submit'] });
    greyedOut(send);
    fireEvent.submit(send.closest('form') as HTMLFormElement);
    expect(actions.inviteUser).not.toHaveBeenCalled();
  });

  it('sends an invitation online', async () => {
    mount('online', <InviteUserDialog mode="invite" open onOpenChange={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(dict['admin.invite.email']), { target: { value: 'new@sfs.example' } });
    fireEvent.click(screen.getByRole('button', { name: dict['admin.invite.submit'] }));
    await waitFor(() => expect(actions.inviteUser).toHaveBeenCalledTimes(1));
  });
});

describe('MCP switch', () => {
  it.each(OFFLINE_STATES)('greys out the switch when %s', (forced) => {
    mount(forced, <AdminAccessTokens result={{ rows: [], hasNext: false }} switchedOn page={1} />);
    const toggle = screen.getByRole('switch', { name: dict['admin.tokens.switch.label'] });
    greyedOut(toggle);
    fireEvent.click(toggle);
    expect(actions.setMcpSwitchAction).not.toHaveBeenCalled();
  });
});

describe('catalog take-over and singer addresses', () => {
  const edits = {
    songs: [{ song_id: 's1', catalog_slug: 'agua', title: 'Agua', edited_at: '2026-12-01T00:00:00Z', edited_fields: ['title'], values: {} }],
    versions: [],
  };
  const invitations = {
    rows: [{ id: 'i1', created_at: '2026-12-01T00:00:00Z', inviter_id: null, inviter_name: null, masked_email: 'a***@b.c', song_title: 'Agua', status: 'pending', joined: false }],
    hasNext: false,
  };

  it.each(OFFLINE_STATES)('greys out marking a catalog edit as taken over when %s', (forced) => {
    mount(forced, <CatalogEditsList edits={edits as never} />);
    greyedOut(screen.getByRole('button', { name: dict['admin.catalogEdits.takenOver'] }));
  });

  it.each(OFFLINE_STATES)('greys out showing a singer address when %s', (forced) => {
    mount(forced, <SingerInvitationsList result={invitations as never} filter={'all' as never} page={1} />);
    const show = screen.getByRole('button', { name: new RegExp(dict['admin.singerInvitations.show']) });
    greyedOut(show);
    fireEvent.click(show);
    expect(actions.revealSingerInvitation).not.toHaveBeenCalled();
  });

  it('shows a singer address online', async () => {
    mount('online', <SingerInvitationsList result={invitations as never} filter={'all' as never} page={1} />);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(dict['admin.singerInvitations.show']) }));
    await waitFor(() => expect(actions.revealSingerInvitation).toHaveBeenCalledTimes(1));
  });
});
