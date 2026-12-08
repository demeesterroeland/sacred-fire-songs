import { ASSIGNABLE_ROLES } from './types';

/**
 * Invite / create user: shared vocabulary and input validation (Story 3.6.2, #275). Pure and free of
 * server imports, so the client form and the server action use the same list of roles.
 */

/** Roles an admin can hand out: `ASSIGNABLE_ROLES` (`expert` is a live role; only the legacy `musician` is excluded). */
export type InvitableRole = (typeof ASSIGNABLE_ROLES)[number];

export type InviteMode = 'invite' | 'create';
export type InviteError =
  | 'unauthorized'
  | 'invalidEmail'
  | 'invalidRole'
  | 'duplicate'
  | 'weakPassword'
  | 'notConfigured'
  | 'siteNotConfigured'
  | 'failed';

export type InviteResult =
  | { ok: true; mode: InviteMode; userId: string; email: string; role: InvitableRole; oneTimePassword?: string }
  | { ok: false; error: InviteError };

/** Error codes returned by `regenerateUserOtp` (Story 3.6.11, #766). */
export type RegenerateOtpError =
  | 'unauthorized'
  | 'self'
  | 'suspended'
  | 'notFound'
  | 'weakPassword'
  | 'notConfigured'
  | 'failed';

export type RegenerateOtpResult =
  | { ok: true; userId: string; email: string; oneTimePassword: string }
  | { ok: false; error: RegenerateOtpError };

/** Error codes returned by `resendInvitation` (Story 3.6.9, #714). */
export type ResendInvitationError =
  | 'unauthorized'
  | 'notFound'
  | 'suspended'
  | 'notInvited'
  | 'rateLimited'
  | 'notConfigured'
  | 'siteNotConfigured'
  | 'unexpectedAccount'
  | 'failed';

/** `auditLogged: false`: the e-mail went out but the audit entry could not be written (see `resendInvitation`). */
export type ResendInvitationResult =
  | { ok: true; userId: string; email: string; auditLogged: boolean }
  | { ok: false; error: ResendInvitationError };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInviteInput(
  input: { email?: unknown; role?: unknown },
): { ok: true; email: string; role: InvitableRole } | { ok: false; error: 'invalidEmail' | 'invalidRole' } {
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return { ok: false, error: 'invalidEmail' };
  const role = ASSIGNABLE_ROLES.find((r) => r === input.role);
  if (!role) return { ok: false, error: 'invalidRole' };
  return { ok: true, email, role };
}
