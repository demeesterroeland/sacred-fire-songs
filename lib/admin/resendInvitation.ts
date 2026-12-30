import type { SupabaseClient } from '@supabase/supabase-js';
import { PASSWORD_SET_FLAG } from '@/lib/auth/invitePassword';
import { safeParse, uuid } from '@/lib/validation/schemas';
import type { AdminAccessResult } from './userQueries';
import type { ResendInvitationResult } from './inviteTypes';

/**
 * Admin resends the invitation of an account that was invited by e-mail and has not accepted yet
 * (Story 3.6.9, #714).
 *
 * Pure of Next.js: the admin check, the secret-key client and the link target are passed in
 * (`lib/actions/adminUsers.ts` builds them), so the rules run in unit tests. Never import this from a
 * client component: it works with the secret key.
 *
 * The mail comes from `inviteUserByEmail` again, not from `generateLink`: for an address that was invited
 * and not confirmed, the auth server keeps the account (same user id), sends a new mail from the invite
 * template with a fresh link, and the earlier link stops working. The role and the profile are never
 * touched and an account is never deleted here, whatever fails: the account existed before this call.
 */

export interface ResendInvitationDeps {
  access: () => Promise<Pick<AdminAccessResult, 'authorized' | 'user'>>;
  /** Client with the secret key; null when `SUPABASE_SECRET_KEY` is not set. */
  admin: Pick<SupabaseClient, 'auth' | 'from'> | null;
  /** Where the link lands (`<site>/auth/finish-registration`); null = no site URL configured. Resolved lazily. */
  redirectTo: () => Promise<string | null>;
}

/** The parts of an auth user that decide whether an invitation is still open. */
export interface AuthUserState {
  invited_at?: string | null;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
  last_sign_in_at?: string | null;
  banned_until?: string | null;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
}

/**
 * True for an account that was invited by e-mail and has neither confirmed the link nor signed in.
 * `profiles.invited_at` is not enough: an account created with a one-time password has it too, and an
 * invitee who opened the link without choosing a password is confirmed already (the admin hands over
 * a one-time password then). The auth user is the source of truth.
 */
export function isInvitationPending(user: AuthUserState): boolean {
  return !!user.invited_at && !user.email_confirmed_at && !user.confirmed_at && !user.last_sign_in_at;
}

type AuthErrorLike = { code?: string; message?: string; status?: number } | null;

const isDuplicate = (error: AuthErrorLike) =>
  !!error && (error.code === 'email_exists' || error.code === 'user_already_exists' || /already (been )?registered/i.test(error.message ?? ''));

const isRateLimited = (error: AuthErrorLike) =>
  !!error && (error.status === 429 || error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit');

const isBanned = (user: AuthUserState, now: number) => !!user.banned_until && new Date(user.banned_until).getTime() > now;

/**
 * What the user detail page shows about the invitation: `resendable` (button), `confirmed` (the link was
 * used or the account was created with a one-time password: the admin hands over a one-time password
 * instead), or null (nothing: the account is in use, suspended, never invited, or unreadable).
 */
export type InvitationPanelState = 'resendable' | 'confirmed' | null;

export async function fetchInvitationPanelState(
  admin: Pick<SupabaseClient, 'auth'> | null,
  userId: string,
  profile: { status?: string | null; invited_at?: string | null; last_seen_at: string | null },
): Promise<InvitationPanelState> {
  // Only an account that the users list calls "Invited" needs a look at the auth user.
  if (!admin || profile.status === 'suspended' || !profile.invited_at || profile.last_seen_at) return null;
  try {
    const { data, error } = await admin.auth.admin.getUserById(userId);
    if (error || !data.user) return null;
    const user = data.user;
    if (isBanned(user, Date.now())) return null;
    if (isInvitationPending(user)) return 'resendable';
    // Opening the link signs the person in (the auth server sets `last_sign_in_at` together with
    // `email_confirmed_at`), so a sign-in does not mean the account is in use. Someone who finished the form has
    // `password_set`; everyone else who is confirmed but not yet seen needs a one-time password from the admin.
    return user.user_metadata?.[PASSWORD_SET_FLAG] === true ? null : 'confirmed';
  } catch (err) {
    console.error('[resendInvitation] auth lookup threw', err);
    return null;
  }
}

export async function resendInvitation(deps: ResendInvitationDeps, targetUserId: unknown): Promise<ResendInvitationResult> {
  // 1. Active admin only, decided here on the server.
  const access = await deps.access();
  if (!access.authorized || !access.user) return { ok: false, error: 'unauthorized' };

  // 2. Valid target UUID and a secret-key client.
  const parsed = safeParse(uuid, targetUserId);
  if ('error' in parsed) return { ok: false, error: 'notFound' };
  const targetId = parsed.data;
  const admin = deps.admin;
  if (!admin) return { ok: false, error: 'notConfigured' };

  // 3. The profile and the auth user.
  const { data: profile, error: lookupError } = await admin
    .from('profiles')
    .select('id, email, role, status')
    .eq('id', targetId)
    .maybeSingle();
  if (lookupError) {
    console.error('[resendInvitation] profile lookup failed', lookupError);
    return { ok: false, error: 'failed' };
  }
  if (!profile) return { ok: false, error: 'notFound' };
  if (profile.status === 'suspended') return { ok: false, error: 'suspended' };

  const { data: authData, error: authLookupError } = await admin.auth.admin.getUserById(targetId);
  if (authLookupError || !authData.user) {
    if (authLookupError?.code === 'user_not_found' || authLookupError?.status === 404 || !authLookupError) {
      return { ok: false, error: 'notFound' };
    }
    console.error('[resendInvitation] auth lookup failed', authLookupError);
    return { ok: false, error: 'failed' };
  }
  if (isBanned(authData.user, Date.now())) return { ok: false, error: 'suspended' };
  if (!isInvitationPending(authData.user)) return { ok: false, error: 'notInvited' };

  // The address is the auth user's own: `inviteUserByEmail` creates a new account for an address it does not know,
  // so a profile address that drifted from the sign-in address must never be the one invited.
  const email = authData.user.email;
  if (!email) {
    console.error('[resendInvitation] the auth user has no e-mail address', { userId: targetId });
    return { ok: false, error: 'failed' };
  }

  const redirectTo = await deps.redirectTo();
  if (!redirectTo) return { ok: false, error: 'siteNotConfigured' };

  // 4. The mail: a fresh link for the same account.
  try {
    const invited = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
    if (invited.error || !invited.data.user) {
      // Confirmed in the meantime (another admin, or the invitee): the auth server refuses to invite a known address.
      if (isDuplicate(invited.error)) return { ok: false, error: 'notInvited' };
      if (isRateLimited(invited.error)) return { ok: false, error: 'rateLimited' };
      console.error('[resendInvitation] invite failed', invited.error);
      return { ok: false, error: 'failed' };
    }
    // Another id means the account was removed and the address invited as a new one in the meantime. The new account
    // is not deleted here (it may have been created on purpose); the admin is told to look at the user list.
    if (invited.data.user.id !== targetId) {
      console.error('[resendInvitation] the invitation reached another account', { expected: targetId, returned: invited.data.user.id });
      return { ok: false, error: 'unexpectedAccount' };
    }
  } catch (err) {
    console.error('[resendInvitation] invite threw', err);
    return { ok: false, error: 'failed' };
  }

  // 5. The audit entry.
  const { error: auditError } = await admin.from('admin_audit_log').insert({
    actor_id: access.user.id,
    action: 'user_invite_resent',
    target_user_id: targetId,
    details: { role: profile.role, email },
  });
  // The mail is out and cannot be recalled, so a failing audit insert never turns into an error (a retry would
  // send a second mail and kill the link the invitee just received) and never deletes the account.
  if (auditError) console.error('[resendInvitation] audit insert failed after the mail was sent', auditError);
  return { ok: true, userId: targetId, email, auditLogged: !auditError };
}
