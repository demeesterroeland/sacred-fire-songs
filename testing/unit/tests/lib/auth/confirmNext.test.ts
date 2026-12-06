import { describe, expect, it } from 'vitest';
import { defaultNextForOtpType } from '@/lib/auth/confirmNext';

describe('defaultNextForOtpType', () => {
  it('sends a recovery link to the update-password page', () => {
    expect(defaultNextForOtpType('recovery')).toBe('/auth/update-password');
  });

  it('sends signup and invite links to finish-registration', () => {
    expect(defaultNextForOtpType('signup')).toBe('/auth/finish-registration');
    expect(defaultNextForOtpType('invite')).toBe('/auth/finish-registration');
  });

  it('falls back to the home page for every other type', () => {
    expect(defaultNextForOtpType('magiclink')).toBe('/');
    expect(defaultNextForOtpType('email_change')).toBe('/');
    expect(defaultNextForOtpType(null)).toBe('/');
  });
});
