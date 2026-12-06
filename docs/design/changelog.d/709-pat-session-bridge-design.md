---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 8.1.3 (#709): §7.15 documents the personal access token → session bridge (`lib/mcp/`: bearer parsing and hashing, service-role lookup `fn_resolve_pat`, owner JWT of at most 5 minutes with the `sfs_pat` claim, `requireScope`, `McpAuthError` codes), the database refusals of token sessions, the rate limits (per token, per client address for anonymous calls, per address for refused tokens) and the server env `SUPABASE_JWT_SECRET`.
