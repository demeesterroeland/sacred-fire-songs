'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { CreateTokenInput, CreateTokenResult } from '@/lib/tokens/types';

/**
 * Story 8.1.2 (#708): a member creates a personal access token. `fn_create_pat` generates it,
 * stores only its hash and returns the plain token to this one call.
 */
export async function createAccessTokenAction(input: CreateTokenInput): Promise<CreateTokenResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('fn_create_pat', {
    p_name: input.name.trim(),
    p_scopes: input.scopes,
    p_expires_in_days: input.expiresInDays,
  });
  if (error || typeof data !== 'string') return { ok: false, error: 'failed' };

  revalidatePath('/account/settings');
  return { ok: true, token: data };
}
