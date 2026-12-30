import { canTranspose } from '@/lib/reader/transpose';
import type { McpCaller } from './auth';
import { toolForbidden } from './errors';

/** The role of the token owner, read with their own session; null without a token or a profile. */
async function roleOf(caller: McpCaller): Promise<string | null> {
  if (caller.kind !== 'token') return null;
  const { data, error } = await caller.supabase.from('profiles').select('role').eq('id', caller.ownerId).maybeSingle();
  if (error) throw error;
  return (data as { role: string | null } | null)?.role ?? null;
}

/** Transpose and capo are for the roles that can transpose on the song page (`canTranspose`). */
export async function requireTranspose(caller: McpCaller): Promise<void> {
  if (!canTranspose(await roleOf(caller))) {
    throw toolForbidden('transpose and capo are for musicians, experts and admins; leave them out to get the song as stored');
  }
}
