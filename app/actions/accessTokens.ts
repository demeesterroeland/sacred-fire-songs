'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { effectiveFeatures } from '@/lib/mcp/enabled';
import { revokeAccessToken } from '@/lib/tokens/serverQueries';
import { EXPIRY_DAYS, OFFERED_SCOPES, TOKEN_NAME_MAX } from '@/lib/tokens/options';
import type { CreateTokenError, CreateTokenInput, CreateTokenResult } from '@/lib/tokens/types';
import { isUuid } from '@/lib/validation/uuid';

const ERROR_BY_HINT: Record<string, CreateTokenError> = {
  active_token_limit: 'limit',
  account_not_active: 'inactive',
  mcp_switched_off: 'switchedOff',
};

function isValid(input: CreateTokenInput): boolean {
  if (typeof input?.name !== 'string' || !Array.isArray(input.scopes)) return false;
  const name = input.name.trim();
  return (
    name.length > 0 &&
    name.length <= TOKEN_NAME_MAX &&
    input.scopes.length > 0 &&
    input.scopes.every((scope) => (OFFERED_SCOPES as readonly string[]).includes(scope)) &&
    (EXPIRY_DAYS as readonly number[]).includes(input.expiresInDays)
  );
}

/**
 * Story 8.1.2 (#708): a member creates a personal access token. `fn_create_pat` generates it,
 * stores only its hash and returns the plain token to this one call. Server Actions are public
 * endpoints, so the switch, the session and the input are checked again here.
 */
export async function createAccessTokenAction(input: CreateTokenInput): Promise<CreateTokenResult> {
  if (!effectiveFeatures().mcp) return { ok: false, error: 'unavailable' };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'unavailable' };
  if (!isValid(input)) return { ok: false, error: 'invalid' };

  const { data, error } = await supabase.rpc('fn_create_pat', {
    p_name: input.name.trim(),
    p_scopes: input.scopes,
    p_expires_in_days: input.expiresInDays,
  });
  if (error || typeof data !== 'string') {
    // Never log `data`: on success it is the plain token.
    console.error('[accessTokens] create', error?.message);
    return { ok: false, error: ERROR_BY_HINT[error?.hint ?? ''] ?? 'failed' };
  }

  revalidatePath('/account/settings');
  return { ok: true, token: data };
}

/** Revoking works with MCP switched off too: it only ever takes access away. */
export async function revokeAccessTokenAction(tokenId: string): Promise<{ ok: boolean }> {
  try {
    if (!isUuid(tokenId)) return { ok: false };
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !(await revokeAccessToken(supabase, user.id, tokenId))) return { ok: false };

    revalidatePath('/account/settings');
    return { ok: true };
  } catch (error) {
    console.error('[accessTokens] revoke', error);
    return { ok: false };
  }
}
