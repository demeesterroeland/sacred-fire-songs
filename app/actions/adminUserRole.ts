'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { fetchAdminAccess } from '@/lib/admin/userQueries';
import { changeUserRole, isAssignableRole, type RoleChangeReason } from '@/lib/admin/roleChange';
import { isUuid } from '@/lib/validation/uuid';

export interface ChangeUserRoleOutcome {
  ok: boolean;
  /** True when the role actually changed; false when the user already had that role. */
  changed?: boolean;
  reason?: RoleChangeReason;
}

/**
 * Story 3.6.4 (#277): an admin changes another user's role. The caller's admin role is checked
 * here and again inside `admin_set_user_role`, which also refuses a change of the caller's own
 * role and of the last active admin, and writes the audit entry. The role is read from
 * `profiles` on every request, so the change applies to the user's next request.
 */
export async function changeUserRoleAction(targetUserId: unknown, newRole: unknown): Promise<ChangeUserRoleOutcome> {
  if (typeof targetUserId !== 'string' || !isUuid(targetUserId) || !isAssignableRole(newRole)) {
    return { ok: false, reason: 'invalid' };
  }
  try {
    const supabase = await createClient();
    const { authorized, user } = await fetchAdminAccess(supabase);
    if (!authorized || !user) return { ok: false, reason: 'forbidden' };
    if (user.id === targetUserId) return { ok: false, reason: 'self' };

    const result = await changeUserRole(supabase, targetUserId, newRole);
    if (!result.ok) return { ok: false, reason: result.reason };
    revalidatePath('/admin/users');
    revalidatePath(`/admin/users/${targetUserId}`);
    return { ok: true, changed: result.changed };
  } catch (error) {
    console.error('[changeUserRoleAction]', error);
    return { ok: false, reason: 'error' };
  }
}
