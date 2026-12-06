import type { AccessToken } from "@/lib/tokens/types";

export type TokenStatus = "active" | "expired" | "revoked";

/** Revoked wins over expired: it says what the member did. */
export function tokenStatus(token: AccessToken, now: number = Date.now()): TokenStatus {
  if (token.revokedAt) return "revoked";
  return new Date(token.expiresAt).getTime() <= now ? "expired" : "active";
}
