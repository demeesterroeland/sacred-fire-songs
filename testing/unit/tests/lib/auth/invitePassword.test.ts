import { describe, expect, it } from 'vitest';
import { PASSWORD_SET_FLAG, checkNewPassword, needsInvitePassword } from '@/lib/auth/invitePassword';

describe('needsInvitePassword', () => {
  it('is true for an invited user who has not chosen a password yet', () => {
    expect(needsInvitePassword({ invited_at: '2026-12-05T12:00:00Z', user_metadata: {} })).toBe(true);
    expect(needsInvitePassword({ invited_at: '2026-12-05T12:00:00Z' })).toBe(true);
  });

  it('is false once the password was chosen', () => {
    expect(needsInvitePassword({ invited_at: '2026-12-05T12:00:00Z', user_metadata: { [PASSWORD_SET_FLAG]: true } })).toBe(false);
  });

  it('is false for users nobody invited (sign-up, one-time password accounts) and for no user', () => {
    expect(needsInvitePassword({ user_metadata: {} })).toBe(false);
    expect(needsInvitePassword({ invited_at: null })).toBe(false);
    expect(needsInvitePassword(null)).toBe(false);
  });
});

describe('checkNewPassword', () => {
  it('requires a password and a matching confirmation', () => {
    expect(checkNewPassword('', '')).toBe('empty');
    expect(checkNewPassword('abc123!', 'abc124!')).toBe('mismatch');
    expect(checkNewPassword('abc123!', 'abc123!')).toBeNull();
  });
});
