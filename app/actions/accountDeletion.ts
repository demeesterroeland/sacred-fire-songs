'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  cancelAccountDeletion,
  requestAccountDeletion,
  type CancelDeletionResult,
  type RequestDeletionResult,
} from '@/lib/admin/accountDeletion';
import { accountDeletionEnabled } from '@/lib/admin/scheduler';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Story 3.6.14 (#912): ask to delete an account (your own, or any account as an admin) and undo that (admins).
 * Who may do what is decided by the database functions, which read the signed-in person from the session.
 */

type Client = Awaited<ReturnType<typeof createClient>>;
type Failure = Extract<RequestDeletionResult, { ok: false }>;

async function run<T extends { ok: boolean }>(
  targetId: unknown,
  act: (supabase: Client, targetId: string, callerId: string) => Promise<T | Failure>,
): Promise<T | Failure> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, code: 'not_allowed' };
    if (typeof targetId !== 'string' || !isUuid(targetId)) return { ok: false, code: 'not_found' };

    const result = await act(supabase, targetId, user.id);
    if (result.ok) {
      revalidatePath('/admin/users');
      revalidatePath(`/admin/users/${targetId}`);
    }
    return result;
  } catch (error) {
    console.error('[accountDeletion]', error);
    return { ok: false, code: 'failed' };
  }
}

export async function requestAccountDeletionAction(
  targetId: unknown,
  confirmEmail: unknown,
): Promise<RequestDeletionResult> {
  return run<RequestDeletionResult>(targetId, async (supabase, id, callerId) => {
    if (!accountDeletionEnabled()) return { ok: false, code: 'not_configured' };
    const result = await requestAccountDeletion({
      userClient: supabase,
      adminClient: createAdminClient(),
      targetId: id,
      confirmEmail,
    });
    if (result.ok && id === callerId) {
      // Clears the session cookies. The account is blocked already, so a failure changes nothing.
      await supabase.auth.signOut().catch((error) => console.error('[accountDeletion] sign-out failed', error));
    }
    return result;
  });
}

export async function cancelAccountDeletionAction(targetId: unknown): Promise<CancelDeletionResult> {
  return run<CancelDeletionResult>(targetId, (supabase, id) =>
    cancelAccountDeletion({ userClient: supabase, adminClient: createAdminClient(), targetId: id }),
  );
}
