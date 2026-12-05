import type { UserRole } from './types';

/**
 * Invite / create user: shared vocabulary and input validation (Story 3.6.2, #275). Pure and free of
 * server imports, so the client form and the server action use the same list of roles.
 */

/** Roles an admin can hand out (hierarchy Member → Gatekeeper → Admin; `expert` and `musician` are legacy). */
export const INVITABLE_ROLES = ['member', 'gatekeeper', 'admin'] as const satisfies readonly UserRole[];
export type InvitableRole = (typeof INVITABLE_ROLES)[number];

export type InviteMode = 'invite' | 'create';
export type InviteError = 'unauthorized' | 'invalidEmail' | 'invalidRole' | 'duplicate' | 'notConfigured' | 'failed';

export type InviteResult =
  | { ok: true; mode: InviteMode; userId: string; email: string; role: InvitableRole; oneTimePassword?: string }
  | { ok: false; error: InviteError };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInviteInput(
  input: { email?: unknown; role?: unknown },
): { ok: true; email: string; role: InvitableRole } | { ok: false; error: 'invalidEmail' | 'invalidRole' } {
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return { ok: false, error: 'invalidEmail' };
  const role = INVITABLE_ROLES.find((r) => r === input.role);
  if (!role) return { ok: false, error: 'invalidRole' };
  return { ok: true, email, role };
}
