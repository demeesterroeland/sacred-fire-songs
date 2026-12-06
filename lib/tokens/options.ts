/** What the create form offers (Story 8.1.2, #708). `songs:write` comes with the second release (8.1.8). */
export const OFFERED_SCOPES = ["songs:read", "library:read", "library:write"] as const;
export const EXPIRY_DAYS = [30, 90, 365] as const;
export const DEFAULT_EXPIRY_DAYS = 90;
export const TOKEN_NAME_MAX = 100;
export type TokenScope = (typeof OFFERED_SCOPES)[number];
