import { randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminAccessResult } from './userQueries';
import { validateInviteInput, type InviteError, type InviteMode, type InviteResult } from './inviteTypes';

export { INVITABLE_ROLES, validateInviteInput } from './inviteTypes';
export type { InvitableRole, InviteError, InviteMode, InviteResult } from './inviteTypes';

/**
 * Admin invites or creates a user with a role (Story 3.6.2, #275).
 *
 * Pure of Next.js: the admin check and the server-only secret-key client are passed in
 * (`lib/actions/adminUsers.ts` builds them), so the rules run in unit tests. Never import this from
 * a client component: it works with the secret key.
 *
 * Rules: the caller is re-checked as admin here (not only in the UI); the role is set server-side
 * from a fixed list; a failure after the account exists removes the account again, so there is never
 * a half-made user with the default role. Extension point for #674 / #675 (invite a credited singer):
 * `inviteOrCreateUser` takes the caller check as `access`, so another actor rule can be passed later.
 */

export interface InviteDeps {
  access: () => Promise<Pick<AdminAccessResult, 'authorized' | 'user'>>;
  /** Client with the secret key; null when `SUPABASE_SECRET_KEY` is not set. */
  admin: Pick<SupabaseClient, 'auth' | 'from'> | null;
  /** Where the invitation link lands (`<site>/auth/finish-registration`). */
  redirectTo: string;
  now?: () => Date;
  generatePassword?: () => string;
}

/** 16 random bytes, URL-safe: the one-time password an admin hands over out of band. */
export function generateOneTimePassword(): string {
  return randomBytes(16).toString('base64url');
}

const isDuplicate = (error: { code?: string; message?: string; status?: number } | null) =>
  !!error && (error.code === 'email_exists' || error.code === 'user_already_exists' || /already (been )?registered/i.test(error.message ?? ''));

export async function inviteOrCreateUser(
  deps: InviteDeps,
  mode: InviteMode,
  input: { email?: unknown; role?: unknown },
): Promise<InviteResult> {
  // 1. Admin only, decided here on the server.
  const access = await deps.access();
  if (!access.authorized || !access.user) return { ok: false, error: 'unauthorized' };

  // 2. Valid input.
  const valid = validateInviteInput(input);
  if (!valid.ok) return valid;
  const { email, role } = valid;

  const admin = deps.admin;
  if (!admin) return { ok: false, error: 'notConfigured' };

  // 3. Not registered yet (the auth server enforces this too: see the `email_exists` case below).
  const { data: existing, error: lookupError } = await admin.from('profiles').select('id').eq('email', email).maybeSingle();
  if (lookupError) {
    console.error('[inviteUser] profile lookup failed', lookupError);
    return { ok: false, error: 'failed' };
  }
  if (existing) return { ok: false, error: 'duplicate' };

  // 4. The account.
  const password = mode === 'create' ? (deps.generatePassword ?? generateOneTimePassword)() : undefined;
  const created =
    mode === 'invite'
      ? await admin.auth.admin.inviteUserByEmail(email, { redirectTo: deps.redirectTo })
      : await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error || !created.data.user) {
    if (isDuplicate(created.error)) return { ok: false, error: 'duplicate' };
    console.error('[inviteUser] account was not created', created.error);
    return { ok: false, error: 'failed' };
  }
  const userId = created.data.user.id;

  const rollback = async (why: unknown) => {
    console.error('[inviteUser] rolling back the new account', why);
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) console.error('[inviteUser] rollback failed', error);
    return { ok: false, error: 'failed' } as const;
  };

  // 5. The role, server-side (the signup trigger always starts a profile as `member`). `invited_at`
  // makes the users list show "Invited" until the person has used the account.
  const invitedAt = (deps.now?.() ?? new Date()).toISOString();
  const { data: rows, error: roleError } = await admin
    .from('profiles')
    .update({ role, invited_at: invitedAt })
    .eq('id', userId)
    .select('id');
  if (roleError || !rows || rows.length === 0) return rollback(roleError ?? 'profile row missing');

  // 6. The audit entry. Never contains the one-time password.
  const { error: auditError } = await admin.from('admin_audit_log').insert({
    actor_id: access.user.id,
    action: mode === 'invite' ? 'user.invited' : 'user.created',
    target_user_id: userId,
    details: { role, email },
  });
  if (auditError) return rollback(auditError);

  return { ok: true, mode, userId, email, role, ...(password ? { oneTimePassword: password } : {}) };
}
