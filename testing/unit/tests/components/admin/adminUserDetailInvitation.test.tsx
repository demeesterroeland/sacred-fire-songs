// @vitest-environment jsdom
// Story 3.6.9 (#714): the user detail page shows the invitation panel only for the state the server computed.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES, interpolate } from '@/lib/i18n';
import type { AdminUserDetails } from '@/lib/admin/types';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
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

import AdminUserDetailView from '@/components/admin/AdminUserDetailView';

const USER: AdminUserDetails = {
  id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  email: 'invitee@sfs.example',
  role: 'member',
  status: 'active',
  suspended_at: null,
  suspension_reason: null,
  full_name: null,
  avatar_url: null,
  created_at: '2026-12-06T10:00:00Z',
  last_seen_at: null,
  invited_at: '2026-12-06T10:00:00Z',
  contributions: { songs: [], versions: [], playlists: [] },
};
const VIEWER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

afterEach(cleanup);

describe('AdminUserDetailView: invitation panel', () => {
  it('offers "Resend invitation" for an open invitation, next to the one-time password panel', () => {
    render(<AdminUserDetailView user={USER} viewerId={VIEWER} auditLog={[]} invitation="resendable" />);
    expect(screen.getByRole('button', { name: 'Resend invitation' })).toBeTruthy();
    expect(screen.getByTestId('admin-otp-trigger')).toBeTruthy();
  });

  it('for a confirmed account leaves the admin the one-time password way out', () => {
    render(<AdminUserDetailView user={USER} viewerId={VIEWER} auditLog={[]} invitation="confirmed" />);
    expect(screen.queryByRole('button', { name: 'Resend invitation' })).toBeNull();
    expect(screen.getByTestId('admin-invitation-confirmed')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Regenerate one-time password' })).toBeTruthy();
  });

  it.each([[null], [undefined]])('shows no invitation panel for an active account (%s)', (invitation) => {
    render(<AdminUserDetailView user={USER} viewerId={VIEWER} auditLog={[]} invitation={invitation} />);
    expect(screen.queryByTestId('admin-user-invitation')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Resend invitation' })).toBeNull();
  });
});

describe('AdminUserDetailView: refresh after a refused resend', () => {
  it.each([['confirmed' as const], [null]])('keeps the refusal when the server now says %s', async (next) => {
    resend.mockResolvedValue({ ok: false, error: 'notInvited' });
    const { rerender } = render(<AdminUserDetailView user={USER} viewerId={VIEWER} auditLog={[]} invitation="resendable" />);
    fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));
    await screen.findByRole('alert');
    rerender(<AdminUserDetailView user={USER} viewerId={VIEWER} auditLog={[]} invitation={next} />);
    expect(screen.getByRole('alert').textContent).toContain('no longer waiting for an invitation');
    expect(screen.queryByRole('button', { name: 'Resend invitation' })).toBeNull();
  });
});
