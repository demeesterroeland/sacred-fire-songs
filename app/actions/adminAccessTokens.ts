'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { checkAdminAccess } from '@/lib/admin/serverQueries';
import { revokeAnyAccessToken, setMcpSwitch } from '@/lib/admin/accessTokens';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Story 8.1.9 (#915). Server Actions are public endpoints, so the admin is checked here as well; the database
 * refuses everybody else anyway. Both work with `MCP_ENABLED` off: taking access away is always allowed.
 */
async function asAdmin(change: () => Promise<boolean>): Promise<{ ok: boolean }> {
  try {
    if (!(await checkAdminAccess()).authorized || !(await change())) return { ok: false };
    revalidatePath('/admin/access-tokens');
    return { ok: true };
  } catch (error) {
    console.error('[adminAccessTokens]', error);
    return { ok: false };
  }
}

export async function adminRevokeAccessTokenAction(tokenId: string): Promise<{ ok: boolean }> {
  if (!isUuid(tokenId)) return { ok: false };
  return asAdmin(async () => revokeAnyAccessToken(await createClient(), tokenId));
}

export async function setMcpSwitchAction(on: boolean): Promise<{ ok: boolean }> {
  if (typeof on !== 'boolean') return { ok: false };
  return asAdmin(async () => setMcpSwitch(await createClient(), on));
}
