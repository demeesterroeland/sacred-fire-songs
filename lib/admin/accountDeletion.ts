import type { SupabaseClient } from '@supabase/supabase-js';
import type { TranslationKey } from '@/messages/en';
import { isUuid } from '@/lib/validation/uuid';
import { linkCreditedRecordings, updateAuthBan } from '@/lib/admin/userSuspension';

/**
 * Delete a user account (Story 3.6.14, #912). A request blocks the account at once; after 14 days the daily run
 * deletes it; until then an admin can undo it, or the person who asked for it. The rules are in the database functions
 * (supabase/migrations/20261208030000_delete_accounts.sql); this module adds what the database cannot do: the Auth
 * ban and the files. The clients are injected. Client components may import the types and `accountDeletionErrorKey`.
 */

export type AccountDeletionErrorCode =
  | 'not_allowed'
  | 'not_configured'
  | 'not_found'
  | 'already_requested'
  | 'not_requested'
  | 'confirmation'
  | 'last_admin'
  | 'started'
  | 'failed';

type Failure = { ok: false; code: AccountDeletionErrorCode };
export type RequestDeletionResult = { ok: true; deleteAfter: string } | Failure;
export type CancelDeletionResult = { ok: true } | Failure;

const ERROR_KEYS: Readonly<Record<AccountDeletionErrorCode, TranslationKey>> = {
  not_allowed: 'deletion.error.notAllowed',
  not_configured: 'deletion.error.notConfigured',
  not_found: 'admin.suspend.error.notFound',
  already_requested: 'deletion.error.alreadyRequested',
  not_requested: 'deletion.error.notRequested',
  confirmation: 'deletion.error.confirmation',
  last_admin: 'admin.suspend.error.lastAdmin',
  started: 'deletion.admin.started',
  failed: 'admin.suspend.error.failed',
};

export function accountDeletionErrorKey(code: AccountDeletionErrorCode): TranslationKey {
  return ERROR_KEYS[code];
}

/** The database functions send a stable code in the error `hint`. */
function failure(error: { hint?: string | null }): Failure {
  const hint = error.hint ?? '';
  return { ok: false, code: Object.hasOwn(ERROR_KEYS, hint) ? (hint as AccountDeletionErrorCode) : 'failed' };
}

type AdminClient = Pick<SupabaseClient, 'auth' | 'rpc' | 'from'>;

export interface AccountDeletionDeps {
  /**
   * The client of the signed-in person: the database functions read `auth.uid()` from it. For somebody who keeps their
   * account with the link from the e-mail it is the secret-key client.
   */
  userClient: Pick<SupabaseClient, 'rpc' | 'from'>;
  /** The server-only secret-key client, or null when it is not configured. */
  adminClient: AdminClient | null;
  targetId: string;
}

export async function requestAccountDeletion(
  deps: AccountDeletionDeps & { confirmEmail: unknown },
): Promise<RequestDeletionResult> {
  const { userClient, adminClient, targetId, confirmEmail } = deps;
  if (!adminClient) return { ok: false, code: 'not_configured' };
  if (!isUuid(targetId)) return { ok: false, code: 'not_found' };
  if (typeof confirmEmail !== 'string') return { ok: false, code: 'confirmation' };

  const { data, error } = await userClient.rpc('fn_request_account_deletion', {
    p_target: targetId,
    p_confirm_email: confirmEmail,
  });
  if (error) return failure(error);

  // The database blocks the account from here on. A ban that fails twice is repaired by the daily run.
  const ban = await updateAuthBan(adminClient, targetId, true);
  if (!ban.ok && !(await updateAuthBan(adminClient, targetId, true)).ok) {
    console.error('[accountDeletion] ban failed; the daily run repairs it', ban.error);
  }
  return { ok: true, deleteAfter: data as string };
}

export async function cancelAccountDeletion(deps: AccountDeletionDeps): Promise<CancelDeletionResult> {
  const { userClient, adminClient, targetId } = deps;
  if (!adminClient) return { ok: false, code: 'not_configured' };
  if (!isUuid(targetId)) return { ok: false, code: 'not_found' };

  // Row-level security: only an admin and the server see the row.
  const { data: planned, error: readError } = await userClient
    .from('account_deletions')
    .select('was_suspended')
    .eq('user_id', targetId)
    .maybeSingle();
  if (readError) return { ok: false, code: 'failed' };
  if (!planned) return { ok: false, code: 'not_requested' };
  const liftBan = !planned.was_suspended;

  // The ban first: when that fails nothing has changed, and the undo can simply be tried again.
  if (liftBan) {
    const lifted = await updateAuthBan(adminClient, targetId, false);
    if (!lifted.ok) {
      console.error('[accountDeletion] lifting the ban failed', lifted.error);
      return { ok: false, code: 'failed' };
    }
  }
  const { error } = await userClient.rpc('fn_cancel_account_deletion', { p_target: targetId });
  if (error) {
    const result = failure(error);
    // `not_requested`: another admin was faster, so the account is active and must not be banned again.
    if (liftBan && result.code !== 'not_requested') await updateAuthBan(adminClient, targetId, true);
    return result;
  }
  if (liftBan) await linkCreditedRecordings(adminClient, targetId);
  return { ok: true };
}

/**
 * The daily run: deletes every account whose date has passed. Files go first, because the database no longer knows
 * the person afterwards. An account that fails stays blocked and is tried again by the next run.
 */
export async function runDueAccountDeletions(
  adminClient: AdminClient,
  removeFiles: (userId: string) => Promise<unknown>,
): Promise<{ deleted: number; failed: number }> {
  const { data: due, error } = await adminClient.rpc('fn_start_due_account_deletions');
  if (error) throw new Error(`Reading the due deletions failed: ${error.message}`);

  const result = { deleted: 0, failed: 0 };
  for (const userId of (due ?? []) as string[]) {
    try {
      await removeFiles(userId);
      const { data: deleted, error: finishError } = await adminClient.rpc('fn_finish_account_deletion', {
        p_user_id: userId,
      });
      if (finishError) throw new Error(finishError.message);
      if (deleted) result.deleted += 1;
    } catch (failed) {
      result.failed += 1;
      console.error('[accountDeletion] deleting an account failed; the next run tries again', failed);
    }
  }

  const { data: waiting, error: waitingError } = await adminClient
    .from('account_deletions')
    .select('user_id')
    .is('started_at', null);
  if (waitingError) console.error('[accountDeletion] reading the waiting accounts failed', waitingError.message);
  for (const { user_id } of waiting ?? []) await repairBan(adminClient, user_id);
  return result;
}

/** Bans an account that waits for its date. An undo since the list was read wins: then the ban is lifted again. */
async function repairBan(adminClient: AdminClient, userId: string): Promise<void> {
  const ban = await updateAuthBan(adminClient, userId, true);
  if (!ban.ok) console.error('[accountDeletion] repairing a ban failed', ban.error);

  const { data: planned, error } = await adminClient.from('account_deletions').select('user_id').eq('user_id', userId).maybeSingle();
  if (planned || error) return;
  const { data: profile } = await adminClient.from('profiles').select('status').eq('id', userId).maybeSingle();
  if (profile?.status !== 'active') return;
  const lifted = await updateAuthBan(adminClient, userId, false);
  if (!lifted.ok) console.error('[accountDeletion] lifting the ban of a restored account failed', lifted.error);
}
