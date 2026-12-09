/** Metadata of a personal access token (Story 8.1.2, #708). The token itself and its hash are never read back. */
export interface AccessToken {
  id: string;
  name: string;
  /** First characters of the token, enough to recognise it. */
  prefix: string;
  scopes: string[];
  createdAt: string;
  expiresAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface CreateTokenInput {
  name: string;
  scopes: string[];
  expiresInDays: number;
}

export type CreateTokenResult = { ok: true; token: string } | { ok: false; error: CreateTokenError };
export type CreateTokenError = "unavailable" | "invalid" | "limit" | "inactive" | "switchedOff" | "failed";
