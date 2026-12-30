import { randomInt } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminAccessResult } from './userQueries';
import { validateInviteInput, type InviteMode, type InviteResult } from './inviteTypes';
import { MUST_CHANGE_PASSWORD_KEY } from '@/lib/auth/forcedPasswordChange';

export { validateInviteInput } from './inviteTypes';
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
 * a half-made user with the default role. The invitation e-mail is sent by the auth server inside
 * `inviteUserByEmail`, i.e. before the role and audit steps: after a rollback that e-mail may already
 * be on its way, but its link no longer has an account behind it. Extension point for #674 / #675 (invite a credited singer):
 * `inviteOrCreateUser` takes the caller check as `access`, so another actor rule can be passed later.
 */

export interface InviteDeps {
  access: () => Promise<Pick<AdminAccessResult, 'authorized' | 'user'>>;
  /** Client with the secret key; null when `SUPABASE_SECRET_KEY` is not set. */
  admin: Pick<SupabaseClient, 'auth' | 'from' | 'rpc'> | null;
  /**
   * Where the invitation link lands (`<site>/auth/finish-registration`), resolved lazily so request
   * headers are only read for an admin. `null` = no site URL configured (invite → `siteNotConfigured`).
   */
  redirectTo: () => Promise<string | null>;
  now?: () => Date;
  generatePassword?: () => string;
}

const LOWER = 'abcdefghijkmnopqrstuvwxyz'; // no l (looks like 1 / I)
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I, O
const DIGITS = '23456789'; // no 0, 1
const SYMBOLS = '!#$%&*+-=?@^_';
const ONE_TIME_PASSWORD_LENGTH = 20;

/**
 * The one-time password an admin hands over out of band: 20 random characters with at least one
 * lower-case letter, upper-case letter, digit and symbol, so strict auth password policies accept it.
 * Characters that are easy to misread (l, I, O, 0, 1) are left out.
 */
export function generateOneTimePassword(): string {
  const pick = (set: string) => set[randomInt(set.length)];
  const all = LOWER + UPPER + DIGITS + SYMBOLS;
  const chars = [pick(LOWER), pick(UPPER), pick(DIGITS), pick(SYMBOLS)];
  while (chars.length < ONE_TIME_PASSWORD_LENGTH) chars.push(pick(all));
  // Fisher-Yates, so the guaranteed characters are not always at the front.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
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

  // 4. The account. (Only an invite needs the site URL, and it is resolved here, after the admin check.)
  const redirectTo = mode === 'invite' ? await deps.redirectTo() : null;
  if (mode === 'invite' && !redirectTo) return { ok: false, error: 'siteNotConfigured' };
  const password = mode === 'create' ? (deps.generatePassword ?? generateOneTimePassword)() : undefined;
  const created =
    mode === 'invite'
      ? await admin.auth.admin.inviteUserByEmail(email, { redirectTo: redirectTo! })
      : // #719: the flag goes in the same call as the one-time password, so a one-time password never exists
        // without it. `app_metadata` can only be written with the secret key; the person cannot edit it.
        await admin.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { [MUST_CHANGE_PASSWORD_KEY]: true } });
  if (created.error || !created.data.user) {
    if (isDuplicate(created.error)) return { ok: false, error: 'duplicate' };
    if (created.error?.code === 'weak_password') return { ok: false, error: 'weakPassword' };
    console.error('[inviteUser] account was not created', created.error);
    return { ok: false, error: 'failed' };
  }
  const userId = created.data.user.id;

  // Story 3.6.8 (#675): "Create user" confirms the address at once, so the database has already linked the
  // takes that credit it (singer_email cleared, owners notified). Deleting the account would leave them
  // credited by name only and the owners told about an account that never existed: give them back first,
  // through the database function (the server role has no write privilege on those tables). Not for an
  // invitation: its address is unconfirmed, so nothing was linked. A failure here must not keep the
  // account alive: it is logged (never the address) and the rollback goes on.
  const restoreCreditedTakes = async () => {
    try {
      const { error } = await admin.rpc('fn_restore_credited_recordings', { p_user_id: userId, p_email: email });
      if (error) console.error('[inviteUser] restoring credited takes failed', error.code ?? 'error');
    } catch {
      console.error('[inviteUser] restoring credited takes failed');
    }
  };

  const rollback = async (why: unknown) => {
    console.error('[inviteUser] rolling back the new account', why);
    if (mode === 'create') await restoreCreditedTakes();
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
    action: mode === 'invite' ? 'user_invited' : 'user_created',
    target_user_id: userId,
    details: { role, email },
  });
  if (auditError) return rollback(auditError);

  return { ok: true, mode, userId, email, role, ...(password ? { oneTimePassword: password } : {}) };
}
