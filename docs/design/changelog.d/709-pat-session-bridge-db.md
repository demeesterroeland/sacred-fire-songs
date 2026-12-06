---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Story 8.1.3 (#709), migrations 20261206120000_pat_token_resolution.sql and 20261206120100_pat_session_guards.sql: `fn_resolve_pat(token_hash)` (SECURITY DEFINER, service role only) resolves a live token of an active, unbanned owner to its id, owner and scopes and records `last_used_at` at most once per minute; `fn_is_pat_session()` / `fn_refuse_pat_session()` detect and refuse a JWT carrying the `sfs_pat` claim; `admin_set_user_role`, `fn_admin_set_user_suspension`, `fn_catalog_edits_export`, `fn_clear_catalog_edit` and `fn_create_pat` call the guard first; the restrictive policy "Token sessions cannot use personal access tokens" hides and locks token rows from a token session. `fn_create_pat` in this file matches its migration again (it had lost the `account_not_active` hint).
