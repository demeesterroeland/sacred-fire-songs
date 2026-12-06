import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccessToken } from "@/lib/tokens/types";

// `token_hash` has no column grant (migration 20261206010000), so the columns are named one by one.
const COLUMNS = "id, name, token_prefix, scopes, created_at, expires_at, last_used_at, revoked_at";

interface Row {
  id: string;
  name: string;
  token_prefix: string;
  scopes: string[];
  created_at: string;
  expires_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
}

/**
 * The tokens of one member, newest first. The owner filter is required: RLS also lets an
 * admin read every member's tokens, and those do not belong in the admin's own settings.
 */
export async function listAccessTokens(supabase: SupabaseClient, ownerId: string): Promise<AccessToken[]> {
  const { data, error } = await supabase
    .from("personal_access_tokens")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return ((data ?? []) as Row[]).map((row) => ({
    id: row.id,
    name: row.name,
    prefix: row.token_prefix,
    scopes: row.scopes,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    lastUsedAt: row.last_used_at,
    revokedAt: row.revoked_at,
  }));
}

/**
 * Revokes the member's own active token; false when there is none with that id.
 * Filtering on the owner keeps this a self-service action: revoking other members' tokens is 8.1.9.
 */
export async function revokeAccessToken(
  supabase: SupabaseClient,
  ownerId: string,
  tokenId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("personal_access_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", tokenId)
    .eq("owner_id", ownerId)
    .is("revoked_at", null)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data !== null;
}
