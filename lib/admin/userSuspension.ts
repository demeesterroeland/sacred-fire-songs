import type { SupabaseClient } from '@supabase/supabase-js';
import type { TranslationKey } from '@/messages/en';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Suspend and reactivate a user account (Story 3.6.3, #276).
 *
 * Two things change together: `profiles.status` (and the audit entry) in one SECURITY DEFINER
 * database function that re-checks the caller is an admin and enforces the guards, and the Supabase
 * Auth ban (`ban_duration`) so the user cannot sign in or refresh a session. The clients are injected,
 * so this runs against test doubles; the Server Action (`lib/actions/adminUsers.ts`) passes the real
 * ones. Never import this from a client component.
 */

/** Longest reason an admin can give (also checked by the database function). */
export const SUSPENSION_REASON_MAX = 500;

/** About 100 years: GoTrue has no "forever", `banned_until` is set this far ahead. */
export const SUSPENDED_BAN_DURATION = '876000h';

/** `ban_duration: 'none'` lifts the ban. */
const LIFT_BAN_DURATION = 'none';

export type SuspensionErrorCode =
  | 'not_admin'
  | 'not_configured'
  | 'self'
  | 'last_admin'
  | 'not_found'
  | 'already_suspended'
  | 'not_suspended'
  | 'reason_required'
  | 'invalid_target'
  | 'failed';

export type SuspensionResult = { ok: true } | { ok: false; code: SuspensionErrorCode };

/** Stable codes the database function sends in the error `hint`. */
const DB_HINTS: ReadonlySet<string> = new Set([
  'not_admin',
  'self',
  'last_admin',
  'not_found',
  'already_suspended',
  'not_suspended',
  'reason_required',
]);

interface ErrorLike {
  hint?: unknown;
  message?: unknown;
}

/** The code for an error from the database function; anything unknown is `failed`. */
export function suspensionErrorCode(error: unknown): SuspensionErrorCode {
  const hint = error && typeof error === 'object' ? (error as ErrorLike).hint : undefined;
  return typeof hint === 'string' && DB_HINTS.has(hint) ? (hint as SuspensionErrorCode) : 'failed';
}

const ERROR_KEYS: Readonly<Record<SuspensionErrorCode, TranslationKey>> = {
  not_admin: 'admin.suspend.error.notAdmin',
  not_configured: 'admin.suspend.error.notConfigured',
  self: 'admin.suspend.error.self',
  last_admin: 'admin.suspend.error.lastAdmin',
  not_found: 'admin.suspend.error.notFound',
  already_suspended: 'admin.suspend.error.alreadySuspended',
  not_suspended: 'admin.suspend.error.notSuspended',
  reason_required: 'admin.suspend.error.reasonRequired',
  invalid_target: 'admin.suspend.error.notFound',
  failed: 'admin.suspend.error.failed',
};

export function suspensionErrorKey(code: SuspensionErrorCode): TranslationKey {
  return ERROR_KEYS[code];
}

/** A trimmed reason of 1 to {@link SUSPENSION_REASON_MAX} characters, or null. */
export function normalizeSuspensionReason(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const reason = raw.trim();
  return reason.length > 0 && reason.length <= SUSPENSION_REASON_MAX ? reason : null;
}

export interface SuspensionDeps {
  /** The signed-in admin's client: the database function reads `auth.uid()` from it. */
  userClient: Pick<SupabaseClient, 'rpc'>;
  /** The server-only secret-key client, or null when `SUPABASE_SECRET_KEY` is not set. */
  adminClient: Pick<SupabaseClient, 'auth'> | null;
  targetId: string;
}

const RPC = 'fn_admin_set_user_suspension';

async function setStatus(
  userClient: SuspensionDeps['userClient'],
  targetId: string,
  suspend: boolean,
  reason: string | null,
) {
  return userClient.rpc(RPC, { p_target: targetId, p_suspend: suspend, p_reason: reason });
}

/** Undo the database change after the ban call failed. Best effort: the original failure is reported. */
async function rollBack(deps: SuspensionDeps, suspend: boolean, reason: string) {
  try {
    await setStatus(deps.userClient, deps.targetId, suspend, reason);
  } catch (error) {
    console.error('[userSuspension] rollback failed', error);
  }
}

export async function suspendUser(deps: SuspensionDeps & { reason: unknown }): Promise<SuspensionResult> {
  const { userClient, adminClient, targetId } = deps;
  if (!isUuid(targetId)) return { ok: false, code: 'invalid_target' };
  const reason = normalizeSuspensionReason(deps.reason);
  if (!reason) return { ok: false, code: 'reason_required' };
  if (!adminClient) return { ok: false, code: 'not_configured' };

  const { error } = await setStatus(userClient, targetId, true, reason);
  if (error) return { ok: false, code: suspensionErrorCode(error) };

  const { error: banError } = await adminClient.auth.admin.updateUserById(targetId, {
    ban_duration: SUSPENDED_BAN_DURATION,
  });
  if (banError) {
    console.error('[userSuspension] ban failed', banError);
    await rollBack(deps, false, 'Suspension rolled back: sign-in could not be blocked');
    return { ok: false, code: 'failed' };
  }
  return { ok: true };
}

export async function reactivateUser(deps: SuspensionDeps): Promise<SuspensionResult> {
  const { userClient, adminClient, targetId } = deps;
  if (!isUuid(targetId)) return { ok: false, code: 'invalid_target' };
  if (!adminClient) return { ok: false, code: 'not_configured' };

  const { error } = await setStatus(userClient, targetId, false, null);
  if (error) return { ok: false, code: suspensionErrorCode(error) };

  const { error: banError } = await adminClient.auth.admin.updateUserById(targetId, {
    ban_duration: LIFT_BAN_DURATION,
  });
  if (banError) {
    console.error('[userSuspension] lifting the ban failed', banError);
    await rollBack(deps, true, 'Reactivation rolled back: sign-in could not be restored');
    return { ok: false, code: 'failed' };
  }
  return { ok: true };
}
