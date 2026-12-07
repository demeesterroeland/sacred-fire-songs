import type { SupabaseClient } from '@supabase/supabase-js';
import type { TranslationKey } from '@/messages/en';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Suspend and reactivate a user account (Story 3.6.3, #276).
 *
 * Two things change together: `profiles.status` (and the audit entry) in one SECURITY DEFINER
 * database function that re-checks the caller is an admin and enforces the guards, and the Supabase
 * Auth ban (`ban_duration`) so the user cannot sign in or refresh a session. The clients are injected,
 * so this runs against test doubles; the Server Action (`app/actions/userSuspension.ts`) passes the
 * real ones. Client components may import the pure helpers and types (error keys, reason limit); the
 * secret-key client is only ever created in the Server Action.
 *
 * A retry repairs a half-done change: when the database already has the wanted status
 * (`already_suspended` / `not_suspended`), the Auth ban is still brought in line before the code is
 * returned, so pressing the button again fixes a failed ban or a failed rollback.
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

export type SuspensionResult =
  /** `recordingsNotLinked`: reactivated, but the recordings that credit the address could not be linked. */
  { ok: true; recordingsNotLinked?: true } | { ok: false; code: SuspensionErrorCode };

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
  adminClient: Pick<SupabaseClient, 'auth' | 'rpc'> | null;
  targetId: string;
}

const RPC = 'fn_admin_set_user_suspension';

async function setStatus(
  userClient: SuspensionDeps['userClient'],
  targetId: string,
  suspend: boolean,
  reason: string | null,
  rollback?: { previousSuspension?: unknown },
) {
  const args = { p_target: targetId, p_suspend: suspend, p_reason: reason };
  return userClient.rpc(
    RPC,
    rollback
      ? {
          ...args,
          p_rollback: true,
          p_previous_suspension: rollback.previousSuspension ?? null,
        }
      : args,
  );
}

/** Undo the database change after the ban call failed. Best effort: the original failure is reported. */
async function rollBack(
  deps: SuspensionDeps,
  suspend: boolean,
  reason: string,
  previousSuspension?: unknown,
) {
  try {
    const { error } = await setStatus(deps.userClient, deps.targetId, suspend, reason, { previousSuspension });
    if (error) console.error('[userSuspension] rollback failed; retrying the action repairs it', error);
  } catch (error) {
    console.error('[userSuspension] rollback failed; retrying the action repairs it', error);
  }
}

type AuthBanResult = { ok: true } | { ok: false; error: unknown };

async function updateAuthBan(
  adminClient: NonNullable<SuspensionDeps['adminClient']>,
  targetId: string,
  banned: boolean,
): Promise<AuthBanResult> {
  try {
    const { error } = await adminClient.auth.admin.updateUserById(targetId, {
      ban_duration: banned ? SUSPENDED_BAN_DURATION : LIFT_BAN_DURATION,
    });
    return error === null ? { ok: true } : { ok: false, error };
  } catch (error) {
    return { ok: false, error };
  }
}

/** Bring the Auth ban in line with a status the database already has (retry after a half-done change). */
async function repairBan(adminClient: NonNullable<SuspensionDeps['adminClient']>, targetId: string, banned: boolean) {
  const result = await updateAuthBan(adminClient, targetId, banned);
  if (!result.ok) console.error('[userSuspension] repairing the ban failed', result.error);
}

/**
 * While an account is suspended, a recording that credits its e-mail address keeps the address and is not
 * linked (Story 3.6.12, #847). Reactivation links those recordings, like a confirmation does. It never
 * fails the reactivation: it tries twice (a recording that is being saved is locked for a moment) and
 * answers false when both fail. Only a code is logged.
 */
async function linkCreditedRecordings(
  adminClient: NonNullable<SuspensionDeps['adminClient']>,
  targetId: string,
): Promise<boolean> {
  let code = 'error';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { error } = await adminClient.rpc('fn_link_credited_recordings', { p_user_id: targetId });
      if (!error) return true;
      code = error.code ?? 'error';
    } catch {
      code = 'error';
    }
  }
  console.error('[userSuspension] linking credited recordings failed', code);
  return false;
}

export async function suspendUser(deps: SuspensionDeps & { reason: unknown }): Promise<SuspensionResult> {
  const { userClient, adminClient, targetId } = deps;
  if (!isUuid(targetId)) return { ok: false, code: 'invalid_target' };
  const reason = normalizeSuspensionReason(deps.reason);
  if (!reason) return { ok: false, code: 'reason_required' };
  if (!adminClient) return { ok: false, code: 'not_configured' };

  const { error } = await setStatus(userClient, targetId, true, reason);
  if (error) {
    const code = suspensionErrorCode(error);
    if (code === 'already_suspended') await repairBan(adminClient, targetId, true);
    return { ok: false, code };
  }

  const banResult = await updateAuthBan(adminClient, targetId, true);
  if (!banResult.ok) {
    console.error('[userSuspension] ban failed', banResult.error);
    await rollBack(deps, false, 'Suspension rolled back: sign-in could not be blocked');
    return { ok: false, code: 'failed' };
  }
  return { ok: true };
}

export async function reactivateUser(deps: SuspensionDeps): Promise<SuspensionResult> {
  const { userClient, adminClient, targetId } = deps;
  if (!isUuid(targetId)) return { ok: false, code: 'invalid_target' };
  if (!adminClient) return { ok: false, code: 'not_configured' };

  const { data: previousSuspension, error } = await setStatus(userClient, targetId, false, null);
  if (error) {
    const code = suspensionErrorCode(error);
    if (code === 'not_suspended') {
      await repairBan(adminClient, targetId, false);
      await linkCreditedRecordings(adminClient, targetId);
    }
    return { ok: false, code };
  }

  const banResult = await updateAuthBan(adminClient, targetId, false);
  if (!banResult.ok) {
    console.error('[userSuspension] lifting the ban failed', banResult.error);
    await rollBack(
      deps,
      true,
      'Reactivation rolled back: sign-in could not be restored',
      previousSuspension,
    );
    return { ok: false, code: 'failed' };
  }
  const linked = await linkCreditedRecordings(adminClient, targetId);
  return linked ? { ok: true } : { ok: true, recordingsNotLinked: true };
}
