import type { SupabaseClient } from '@supabase/supabase-js';
import { ASSIGNABLE_ROLES, type UserRole } from './types';

/**
 * Admin role change (Story 3.6.4, #277). The rules live in the database function
 * `admin_set_user_role` (migration 20261205100000): caller must be an admin, never their own
 * role, never the last active admin, and the audit entry is written in the same transaction.
 * This wrapper only maps the database refusals to reasons the UI can translate.
 * Takes the Supabase client as a parameter; do not import from client components.
 */

export type RoleChangeClient = Pick<SupabaseClient, 'rpc'>;

export type RoleChangeReason = 'invalid' | 'forbidden' | 'self' | 'last_admin' | 'not_found' | 'error';

export type RoleChangeResult = { ok: true; changed: boolean } | { ok: false; reason: RoleChangeReason };

export function isAssignableRole(value: unknown): value is (typeof ASSIGNABLE_ROLES)[number] {
  return typeof value === 'string' && (ASSIGNABLE_ROLES as readonly string[]).includes(value);
}

/** Maps a database error of `admin_set_user_role` to a reason. Never exposes the raw message. */
export function roleChangeReason(error: { code?: string; message?: string }): RoleChangeReason {
  const message = error.message ?? '';
  if (error.code === '42501') return 'forbidden';
  if (error.code === 'P0002') return 'not_found';
  if (error.code === '22023' || error.code === '22P02') return 'invalid';
  if (error.code === 'P0001') {
    if (message.includes('own role')) return 'self';
    if (message.includes('active admin')) return 'last_admin';
  }
  return 'error';
}

export async function changeUserRole(
  supabase: RoleChangeClient,
  targetUserId: string,
  newRole: UserRole
): Promise<RoleChangeResult> {
  const { data, error } = await supabase.rpc('admin_set_user_role', {
    target_user: targetUserId,
    new_role: newRole,
  });
  if (error) {
    const reason = roleChangeReason(error);
    if (reason === 'error') console.error('[changeUserRole]', error);
    return { ok: false, reason };
  }
  return { ok: true, changed: data === true };
}
