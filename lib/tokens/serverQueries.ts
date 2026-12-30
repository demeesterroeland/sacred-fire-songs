import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccessToken } from "@/lib/tokens/types";

// `token_hash` has no column grant (migration 20261206010000), so the columns are named one by one.
export const TOKEN_COLUMNS = "id, name, token_prefix, scopes, created_at, expires_at, last_used_at, revoked_at";

export interface TokenRow {
  id: string;
  name: string;
  token_prefix: string;
  scopes: string[];
  created_at: string;
  expires_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
}

export function toAccessToken(row: TokenRow): AccessToken {
  return {
    id: row.id,
    name: row.name,
    prefix: row.token_prefix,
    scopes: row.scopes,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    lastUsedAt: row.last_used_at,
    revokedAt: row.revoked_at,
  };
}

/**
 * The tokens of one member, newest first. The owner filter is required: RLS also lets an
 * admin read every member's tokens, and those do not belong in the admin's own settings.
 */
export async function listAccessTokens(supabase: SupabaseClient, ownerId: string): Promise<AccessToken[]> {
  const { data, error } = await supabase
    .from("personal_access_tokens")
    .select(TOKEN_COLUMNS)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return ((data ?? []) as TokenRow[]).map(toAccessToken);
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

/**
 * The global MCP switch an admin can turn off (Story 8.1.9, #915); null when it cannot be read.
 * The database refuses a new token while it is off, so this only decides what a page says.
 */
export async function fetchMcpSwitch(supabase: SupabaseClient): Promise<boolean | null> {
  const { data, error } = await supabase.rpc("fn_mcp_switched_on");
  if (error || typeof data !== "boolean") {
    console.error("[fetchMcpSwitch]", error);
    return null;
  }
  return data;
}
