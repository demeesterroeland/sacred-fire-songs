// @vitest-environment jsdom
// Story 3.6.11 (#766): regenerate one-time password panel, guards, audit history, and 8-locale copy.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { DICTIONARIES, SUPPORTED_LOCALES, interpolate, tWithLocale } from '@/lib/i18n';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));

const regenerateOtp = vi.fn();
vi.mock('@/lib/actions/adminUsers', () => ({
  regenerateUserOtp: (...a: unknown[]) => regenerateOtp(...a),
  inviteUser: vi.fn(),
  createUser: vi.fn(),
}));

import AdminUserAuditLog from '@/components/admin/AdminUserAuditLog';

const USER_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

async function loadOtpControl() {
  const path = '@/components/admin/AdminUserOtpControl';
  const mod = await import(path).catch(() => null);
  expect(mod?.default, 'components/admin/AdminUserOtpControl must export default component').toBeTypeOf('function');
  return mod!.default as React.ComponentType<{
    userId: string;
    displayName: string;
    email: string;
    status: 'active' | 'suspended';
    isSelf: boolean;
  }>;
}

beforeEach(() => {
  vi.clearAllMocks();
  regenerateOtp.mockResolvedValue({
    ok: true,
    userId: USER_ID,
    email: 'mia@example.com',
    oneTimePassword: 'New!Otp#Password2026',
  });
});
afterEach(cleanup);

describe('AdminUserOtpControl', () => {
  it('confirms, displays the regenerated one-time password once, refreshes, and clears on close', async () => {
    const AdminUserOtpControl = await loadOtpControl();
    render(
      <AdminUserOtpControl
        userId={USER_ID}
        displayName="Mia"
        email="mia@example.com"
        status="active"
        isSelf={false}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Regenerate one-time password' }));
    const dialog = await screen.findByRole('dialog');
    expect(regenerateOtp).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Regenerate' }));
    await waitFor(() => expect(regenerateOtp).toHaveBeenCalledWith(USER_ID));
    expect(await screen.findByTestId('admin-regenerated-otp')).toHaveProperty('textContent', 'New!Otp#Password2026');
    expect(within(dialog).getByRole('button', { name: 'Copy password' })).toBeTruthy();
    expect(refresh).toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(screen.getByRole('button', { name: 'Regenerate one-time password' }));
    const reopened = await screen.findByRole('dialog');
    expect(within(reopened).queryByTestId('admin-regenerated-otp')).toBeNull();
    expect(within(reopened).getByRole('button', { name: 'Regenerate' })).toBeTruthy();
  });

  it('shows a server refusal alert inside the dialog', async () => {
    regenerateOtp.mockResolvedValue({ ok: false, error: 'suspended' });
    const AdminUserOtpControl = await loadOtpControl();
    render(
      <AdminUserOtpControl
        userId={USER_ID}
        displayName="Mia"
        email="mia@example.com"
        status="active"
        isSelf={false}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Regenerate one-time password' }));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Regenerate' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByTestId('admin-regenerated-otp')).toBeNull();
  });

  it('does not offer "Regenerate one-time password" on self profile or suspended user', async () => {
    const AdminUserOtpControl = await loadOtpControl();
    const { rerender } = render(
      <AdminUserOtpControl
        userId={USER_ID}
        displayName="Admin"
        email="admin@example.com"
        status="active"
        isSelf={true}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Regenerate one-time password' })).toBeNull();

    rerender(
      <AdminUserOtpControl
        userId={USER_ID}
        displayName="Mia"
        email="mia@example.com"
        status="suspended"
        isSelf={false}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Regenerate one-time password' })).toBeNull();
  });
});

describe('AdminUserAuditLog: otp_regenerated', () => {
  it('describes otp_regenerated entries without exposing any secret', () => {
    render(
      <AdminUserAuditLog
        entries={[
          {
            id: 'a1',
            action: 'otp_regenerated',
            actor_id: 'admin-1',
            actor_name: 'Elena',
            details: { email: 'mia@example.com' },
            created_at: '2026-12-06T00:15:00Z',
          },
        ]}
      />,
    );
    expect(screen.getByText('Elena generated a new one-time password')).toBeTruthy();
  });
});

describe('Story 3.6.11 i18n', () => {
  it.each(SUPPORTED_LOCALES)('%s translates every OTP regeneration and audit key', (locale) => {
    const keys = [
      'admin.otp.heading',
      'admin.otp.action',
      'admin.otp.confirmTitle',
      'admin.otp.confirmAction',
      'admin.otp.done',
      'admin.otp.error.failed',
      'admin.audit.otpRegenerated',
    ] as const;
    for (const key of keys) {
      const value = tWithLocale(locale, key, {
        actor: 'Elena',
        name: 'Mia',
        email: 'mia@example.com',
      });
      expect(value, `${locale} ${key}`).not.toBe(key);
      expect(value.length).toBeGreaterThan(3);
    }
  });
});
