# Story 8.1.3, #709: personal access token → session bridge

## Tasks

- [x] pgTAP red → green: `fn_resolve_pat` (live token of an active, unbanned owner only; service role only)
- [x] pgTAP red → green: `last_used_at` at most once per minute
- [x] pgTAP red → green: sensitive functions and token rows refuse token sessions (`fn_refuse_pat_session`)
- [x] Vitest red → green: bearer parsing and hashing, owner JWT with `sfs_pat`, `requireScope`, rate limiter, `authenticateMcpRequest`
- [x] BDD `testing/bdd/features/mcp/pat-session-bridge.feature` (`@seed` through the real lookup and RLS, `@unit` for scopes and the anonymous limit)
- [x] `db-schema.sql`, design §7.15, story status, `.env.example` and compose env `SUPABASE_JWT_SECRET`
- [ ] CI green, cross-review, owner review and merge

## Walkthrough

A request with `Authorization: Bearer sfs_pat_…` is hashed in the app and looked up with the service role through `fn_resolve_pat`, the only service-role call of the bridge. The owner is re-checked on every request (active profile, no Auth ban); the role never travels in the token. The server then mints an HS256 JWT of at most five minutes for the owner (`role: authenticated`, claim `sfs_pat: { id, scopes }`) and gives it to a server-side Supabase client as `accessToken`, so every existing RLS policy applies unchanged. A manual run against the local stack confirmed it: a member token sees public songs plus the member's own private songs only, an admin token with every scope is refused for role changes, the catalog-edit export and token creation, a revoked token gets 401.

Decisions to confirm:
- Sensitive functions guarded: `admin_set_user_role`, `fn_admin_set_user_suspension`, `fn_catalog_edits_export`, `fn_clear_catalog_edit`, `fn_create_pat`. There is no account-deletion function yet. Gatekeeper decisions (accept/decline link suggestions) are not guarded in the database; the MCP tools will not expose them.
- A token session cannot read or revoke tokens (restrictive policy), not even its own.
- Limits: 120/min per token, 30/min per client address without a token, 10 refused tokens/min per address (checked before the lookup). In-memory per server process. The client address is the last `X-Forwarded-For` entry, so the app should run behind a reverse proxy that appends it.
- New server env `SUPABASE_JWT_SECRET` (the stack's JWT secret); without it token requests answer 503 and anonymous reads keep working. The self-hosting guide is Story 8.1.10.
- `db-schema.sql`'s `fn_create_pat` had drifted from its migration (missing `account_not_active` hint); it matches again.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Story 8.1.3 / G1.3 (#709)**: token lookup and guards (pgTAP red → green), `lib/mcp` bridge (Vitest red → green), BDD, docs | 5.0 |
