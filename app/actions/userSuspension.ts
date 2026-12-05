'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkAdminAccess } from '@/lib/admin/serverQueries';
import {
  reactivateUser,
  suspendUser,
  type SuspensionResult,
} from '@/lib/admin/userSuspension';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Story 3.6.3 (#276): an admin suspends or reactivates a user account.
 *
 * Every call re-checks, on the server, that the caller is an admin (`checkAdminAccess`); the database
 * function behind it checks again, together with the guards (no self-suspension, at least one active
 * admin). The Auth ban uses the server-only secret-key client, which never reaches the browser.
 */

async function run(
  targetId: unknown,
  act: (deps: Parameters<typeof suspendUser>[0]) => Promise<SuspensionResult>,
  reason?: unknown,
): Promise<SuspensionResult> {
  try {
    const { authorized, user } = await checkAdminAccess();
    if (!authorized || !user) return { ok: false, code: 'not_admin' };
    if (typeof targetId !== 'string' || !isUuid(targetId)) return { ok: false, code: 'invalid_target' };

    const result = await act({
      userClient: await createClient(),
      adminClient: createAdminClient(),
      targetId,
      reason,
    });
    if (result.ok) {
      revalidatePath('/admin/users');
      revalidatePath(`/admin/users/${targetId}`);
    }
    return result;
  } catch (error) {
    console.error('[userSuspension]', error);
    return { ok: false, code: 'failed' };
  }
}

export async function suspendUserAction(targetId: unknown, reason: unknown): Promise<SuspensionResult> {
  return run(targetId, suspendUser, reason);
}

export async function reactivateUserAction(targetId: unknown): Promise<SuspensionResult> {
  return run(targetId, reactivateUser);
}
