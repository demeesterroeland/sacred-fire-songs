import { createClient } from '@/lib/supabase/server';
import type { AdminAuditEntry, AdminUserDetails, AdminUserSummary } from './types';
import {
  fetchAdminAccess,
  fetchAdminUserAuditLog,
  fetchAdminUserDetails,
  fetchAdminUsersList,
  type AdminAccessResult,
} from './userQueries';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Validates that the current session belongs to an administrator.
 */
export async function checkAdminAccess(): Promise<AdminAccessResult> {
  return fetchAdminAccess(await createClient());
}

/**
 * Retrieves the full list of registered users with their contribution metrics.
 * Strictly requires admin authorization (returns null otherwise).
 */
export async function getAdminUsersList(): Promise<AdminUserSummary[] | null> {
  return fetchAdminUsersList(await createClient());
}

/**
 * Retrieves details and contribution lists for a single user.
 * Strictly requires admin authorization (returns null otherwise).
 */
export async function getAdminUserDetails(userId: string): Promise<AdminUserDetails | null> {
  if (!isUuid(userId)) return null;
  return fetchAdminUserDetails(await createClient(), userId);
}

/**
 * Audit history (role changes, suspensions) of one user, newest first.
 * Strictly requires admin authorization (returns null otherwise).
 */
export async function getAdminUserAuditLog(userId: string): Promise<AdminAuditEntry[] | null> {
  if (!isUuid(userId)) return null;
  return fetchAdminUserAuditLog(await createClient(), userId);
}
