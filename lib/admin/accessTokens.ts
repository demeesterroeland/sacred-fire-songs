import type { SupabaseClient } from "@supabase/supabase-js";
import { TOKEN_COLUMNS, toAccessToken, type TokenRow } from "@/lib/tokens/serverQueries";
import type { AccessToken } from "@/lib/tokens/types";

/**
 * Story 8.1.9 (#915): every member's access tokens and the global MCP switch, for admins. The client is the
 * admin's own session, never the secret key: row-level security and the database function decide who is an
 * admin, and refuse a session made with an access token.
 */

export { fetchMcpSwitch } from "@/lib/tokens/serverQueries";

export const ADMIN_TOKENS_PAGE_SIZE = 50;

export interface AdminAccessToken extends AccessToken {
  /** The member the token acts as; `name` is their address when they have no name. */
  owner: { id: string; name: string };
}

export interface AdminAccessTokensPage {
  rows: AdminAccessToken[];
  hasNext: boolean;
}

type Row = TokenRow & { owner_id: string; owner: { full_name: string | null; email: string } | null };

/** One page, newest first. Null when it could not be read, so the page never calls that "no tokens". */
export async function fetchAdminAccessTokens(
  supabase: SupabaseClient,
  page: number,
): Promise<AdminAccessTokensPage | null> {
  const from = (page - 1) * ADMIN_TOKENS_PAGE_SIZE;
  const { data, error } = await supabase
    .from("personal_access_tokens")
    .select(`${TOKEN_COLUMNS}, owner_id, owner:profiles(full_name, email)`)
    .order("created_at", { ascending: false })
    // Tokens made at the same moment keep one order across pages.
    .order("id")
    // One row more than a page tells whether there is a next one.
    .range(from, from + ADMIN_TOKENS_PAGE_SIZE);
  if (error || !Array.isArray(data)) {
    console.error("[fetchAdminAccessTokens]", error);
    return null;
  }
  const rows = (data as unknown as Row[]).map((row) => ({
    ...toAccessToken(row),
    owner: { id: row.owner_id, name: row.owner?.full_name || row.owner?.email || row.owner_id },
  }));
  return { rows: rows.slice(0, ADMIN_TOKENS_PAGE_SIZE), hasNext: rows.length > ADMIN_TOKENS_PAGE_SIZE };
}

/** Revokes an active token of any member; false when there is none with that id that the caller may revoke. */
export async function revokeAnyAccessToken(supabase: SupabaseClient, tokenId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("personal_access_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", tokenId)
    .is("revoked_at", null)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data !== null;
}

export async function setMcpSwitch(supabase: SupabaseClient, on: boolean): Promise<boolean> {
  const { error } = await supabase.rpc("fn_admin_set_mcp_switch", { p_on: on });
  if (error) console.error("[setMcpSwitch]", error.message);
  return !error;
}
