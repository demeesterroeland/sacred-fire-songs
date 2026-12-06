// @vitest-environment jsdom
// Story 3.6.9 (#714): the invitation panel on the admin user detail page and its audit history entry.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES, SUPPORTED_LOCALES, interpolate, tWithLocale } from '@/lib/i18n';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));

const resend = vi.fn();
vi.mock('@/lib/actions/adminUsers', () => ({
  resendInvitation: (...a: unknown[]) => resend(...a),
  regenerateUserOtp: vi.fn(),
  inviteUser: vi.fn(),
  createUser: vi.fn(),
}));

import AdminUserAuditLog from '@/components/admin/AdminUserAuditLog';

const USER_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

async function loadControl() {
  const path = '@/components/admin/AdminUserInvitationControl';
  const mod = await import(path).catch(() => null);
  expect(mod?.default, 'components/admin/AdminUserInvitationControl must export default component').toBeTypeOf('function');
  return mod!.default as React.ComponentType<{ userId: string; email: string; state: 'resendable' | 'confirmed' | null }>;
}

beforeEach(() => {
  vi.clearAllMocks();
  resend.mockResolvedValue({ ok: true, userId: USER_ID, email: 'mia@example.com', auditLogged: true });
});
afterEach(cleanup);

describe('AdminUserInvitationControl', () => {
  it('resends the invitation, says so, and refreshes the page', async () => {
    const Control = await loadControl();
    render(<Control userId={USER_ID} email="mia@example.com" state="resendable" />);

    fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));
    await waitFor(() => expect(resend).toHaveBeenCalledExactlyOnceWith(USER_ID));
    expect((await screen.findByRole('status')).textContent).toBe('A new invitation was sent to mia@example.com.');
    expect(refresh).toHaveBeenCalled();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('warns not to send again when the mail went out but the history entry failed', async () => {
    resend.mockResolvedValue({ ok: true, userId: USER_ID, email: 'mia@example.com', auditLogged: false });
    const Control = await loadControl();
    render(<Control userId={USER_ID} email="mia@example.com" state="resendable" />);

    fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));
    expect((await screen.findByRole('status')).textContent).toBe(
      'A new invitation was sent to mia@example.com, but it could not be recorded in the history. Do not send it again.',
    );
  });

  it.each([
    ['rateLimited', 'Too many e-mails were requested. Wait a minute and try again.'],
    ['notInvited', 'This account is no longer waiting for an invitation. The page has been refreshed.'],
    ['suspended', 'Reactivate this account before resending the invitation.'],
    ['unexpectedAccount', 'The invitation went to an account other than the one expected, so something changed meanwhile. Check the user list for a new or duplicate account.'],
  ])('shows the %s refusal as an alert and sends no success', async (error, text) => {
    resend.mockResolvedValue({ ok: false, error });
    const Control = await loadControl();
    render(<Control userId={USER_ID} email="mia@example.com" state="resendable" />);

    fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));
    expect((await screen.findByRole('alert')).textContent).toBe(text);
    expect(screen.queryByRole('status')).toBeNull();
    // A state change means the page is stale: refresh it so the control goes away.
    if (error === 'notInvited') expect(refresh).toHaveBeenCalled();
    else expect(refresh).not.toHaveBeenCalled();
  });

  it('shows a generic alert when the action throws, and the button works again', async () => {
    resend.mockRejectedValueOnce(new Error('network'));
    const Control = await loadControl();
    render(<Control userId={USER_ID} email="mia@example.com" state="resendable" />);

    fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Could not send the invitation. Try again.');
    expect((screen.getByRole('button', { name: 'Resend invitation' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it.each(['confirmed', null] as const)(
    'keeps the "no longer waiting" refusal on screen when the refresh turns the state into %s',
    async (next) => {
      resend.mockResolvedValue({ ok: false, error: 'notInvited' });
      const Control = await loadControl();
      const { rerender } = render(<Control userId={USER_ID} email="mia@example.com" state="resendable" />);

      fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));
      await screen.findByRole('alert');
      // The page refresh (router.refresh) brings the new state from the server.
      rerender(<Control userId={USER_ID} email="mia@example.com" state={next} />);

      const alert = screen.getByRole('alert');
      expect(alert.textContent).toBe('This account is no longer waiting for an invitation. The page has been refreshed.');
      expect(screen.queryByRole('button', { name: 'Resend invitation' })).toBeNull();
      // One live region, kept in place: it is not torn down and rebuilt by the state change.
      expect(screen.getAllByRole('alert')).toHaveLength(1);
      expect(screen.queryByTestId('admin-invitation-confirmed') !== null).toBe(next === 'confirmed');
    },
  );

  it('renders nothing without a state and without a message to show', async () => {
    const Control = await loadControl();
    const { container } = render(<Control userId={USER_ID} email="mia@example.com" state={null} />);
    expect(container.textContent).toBe('');
  });

  it('keeps the success message on screen when the refresh ends the pending invitation', async () => {
    const Control = await loadControl();
    const { rerender } = render(<Control userId={USER_ID} email="mia@example.com" state="resendable" />);
    fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));
    await screen.findByRole('status');
    rerender(<Control userId={USER_ID} email="mia@example.com" state={null} />);
    expect(screen.getByRole('status').textContent).toBe('A new invitation was sent to mia@example.com.');
  });

  it('for a confirmed account offers no resend and points to the one-time password', async () => {
    const Control = await loadControl();
    render(<Control userId={USER_ID} email="mia@example.com" state="confirmed" />);

    expect(screen.queryByRole('button', { name: 'Resend invitation' })).toBeNull();
    expect(screen.getByTestId('admin-invitation-confirmed').textContent).toContain('generate a one-time password below');
  });
});

describe('AdminUserAuditLog: user_invite_resent', () => {
  it('names who resent the invitation', () => {
    render(
      <AdminUserAuditLog
        entries={[
          {
            id: 'a1',
            action: 'user_invite_resent',
            actor_id: 'admin-1',
            actor_name: 'Elena',
            details: { role: 'member', email: 'mia@example.com' },
            created_at: '2026-12-06T00:15:00Z',
          },
        ]}
      />,
    );
    expect(screen.getByText('Elena resent the invitation')).toBeTruthy();
  });
});

describe('Story 3.6.9 i18n', () => {
  it.each(SUPPORTED_LOCALES)('%s translates every invitation, audit and expired-link key', (locale) => {
    const keys = [
      'admin.invitation.heading',
      'admin.invitation.note',
      'admin.invitation.action',
      'admin.invitation.working',
      'admin.invitation.sent',
      'admin.invitation.sentNoAudit',
      'admin.invitation.confirmedNote',
      'admin.invitation.error.unauthorized',
      'admin.invitation.error.notFound',
      'admin.invitation.error.suspended',
      'admin.invitation.error.notInvited',
      'admin.invitation.error.rateLimited',
      'admin.invitation.error.notConfigured',
      'admin.invitation.error.siteNotConfigured',
      'admin.invitation.error.failed',
      'admin.invitation.error.unexpectedAccount',
      'admin.audit.inviteResent',
      'auth.error.inviteExpired',
    ] as const;
    for (const key of keys) {
      const value = tWithLocale(locale, key, { actor: 'Elena', email: 'mia@example.com' });
      expect(value, `${locale} ${key}`).not.toBe(key);
      expect(value.length).toBeGreaterThan(3);
    }
    expect(tWithLocale(locale, 'admin.invitation.sent', { email: 'mia@example.com' })).toContain('mia@example.com');
    expect(tWithLocale(locale, 'admin.audit.inviteResent', { actor: 'Elena' })).toContain('Elena');
  });
});
