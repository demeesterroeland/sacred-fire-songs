'use server';

import { createClient } from '@/lib/supabase/server';
import { revealInvitationAddress, type RevealAddressResult } from '@/lib/admin/singerInvitations';

/**
 * Story 3.6.13 (#887): the full address of one singer invitation. Runs with the admin's own session: the database
 * function refuses everybody else and writes the history entry.
 */
export async function revealSingerInvitation(invitationId: unknown): Promise<RevealAddressResult> {
  return revealInvitationAddress(await createClient(), invitationId);
}
