import type { SupabaseClient } from '@supabase/supabase-js';
import { safeParse, uuid } from '@/lib/validation/schemas';
import { generateOneTimePassword } from './inviteUser';
import { MUST_CHANGE_PASSWORD_KEY } from '@/lib/auth/forcedPasswordChange';
import type { AdminAccessResult } from './userQueries';
import type { RegenerateOtpResult } from './inviteTypes';

/**
 * Admin regenerates a one-time password for an existing active user (Story 3.6.11, #766).
 *
 * Pure of Next.js: the admin check and the server-only secret-key client are passed in
 * (`lib/actions/adminUsers.ts` builds them), so the rules run in unit tests. Never import this from
 * a client component: it works with the secret key.
 */

export interface RegenerateOtpDeps {
  access: () => Promise<Pick<AdminAccessResult, 'authorized' | 'user'>>;
  /** Client with the secret key; null when `SUPABASE_SECRET_KEY` is not set. */
  admin: Pick<SupabaseClient, 'auth' | 'from'> | null;
  generatePassword?: () => string;
}

const isUserNotFound = (error: { code?: string; message?: string; status?: number } | null) =>
  !!error && (error.code === 'user_not_found' || error.status === 404 || /user not found/i.test(error.message ?? ''));

export async function regenerateUserOtp(deps: RegenerateOtpDeps, targetUserId: unknown): Promise<RegenerateOtpResult> {
  // 1. Active admin only, decided here on the server.
  const access = await deps.access();
  if (!access.authorized || !access.user) return { ok: false, error: 'unauthorized' };

  // 2. Valid target UUID.
  const parsed = safeParse(uuid, targetUserId);
  if ('error' in parsed) return { ok: false, error: 'notFound' };
  const targetId = parsed.data;

  // 3. Admins never regenerate their own password here (Account Settings handles that).
  if (targetId === access.user.id) return { ok: false, error: 'self' };

  // 4. Secret-key client required for auth.admin.updateUserById.
  const admin = deps.admin;
  if (!admin) return { ok: false, error: 'notConfigured' };

  // 5. Target must exist and not be suspended.
  const { data: profile, error: lookupError } = await admin
    .from('profiles')
    .select('id, email, status')
    .eq('id', targetId)
    .maybeSingle();
  if (lookupError) {
    console.error('[regenerateOtp] profile lookup failed', lookupError);
    return { ok: false, error: 'failed' };
  }
  if (!profile) return { ok: false, error: 'notFound' };
  if (profile.status === 'suspended') return { ok: false, error: 'suspended' };

  // 6. Generate and set the new one-time password in Supabase Auth. #719: the must_change_password flag
  // (server-only `app_metadata`) goes in the same call, so the password never exists without it.
  const password = (deps.generatePassword ?? generateOneTimePassword)();
  try {
    const updated = await admin.auth.admin.updateUserById(targetId, { password, app_metadata: { [MUST_CHANGE_PASSWORD_KEY]: true } });
    if (updated.error || !updated.data.user) {
      if (updated.error?.code === 'weak_password') return { ok: false, error: 'weakPassword' };
      if (isUserNotFound(updated.error)) return { ok: false, error: 'notFound' };
      console.error('[regenerateOtp] auth updateUserById failed', updated.error);
      return { ok: false, error: 'failed' };
    }
  } catch (err) {
    console.error('[regenerateOtp] auth updateUserById threw', err);
    return { ok: false, error: 'failed' };
  }

  // 7. Record the audit entry without ever storing the password.
  const { error: auditError } = await admin.from('admin_audit_log').insert({
    actor_id: access.user.id,
    action: 'otp_regenerated',
    target_user_id: targetId,
    details: { email: profile.email },
  });
  if (auditError) {
    console.error('[regenerateOtp] audit insert failed', auditError);
    return { ok: false, error: 'failed' };
  }

  return { ok: true, userId: targetId, email: profile.email, oneTimePassword: password };
}
