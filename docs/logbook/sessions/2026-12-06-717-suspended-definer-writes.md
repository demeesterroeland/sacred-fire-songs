# Bug #717: suspended accounts cannot write through SECURITY DEFINER functions

## Tasks

- [x] Red: `@seed` scenario outline (one example per writing function, caller allowed while active, plus an active-user control) and a catalog scenario that lists the writing SECURITY DEFINER functions `authenticated` can execute (`testing/bdd/features/admin/admin-suspend-users.feature`)
- [x] Green: migration `20261206170000_suspended_definer_write_guard.sql` and `db-schema.sql`: `IF public.fn_is_suspended() THEN RAISE EXCEPTION … 42501` at the top of nine functions
- [x] Schema contract tests follow the newest text of each function; the "last active admin" scenario also stubs `fn_is_suspended()`
- [x] Design document §5 (account status), changelog fragments, comment that named the gap
- [ ] CI green, cross-review by another Claude model, owner review and merge

## Walkthrough

The restrictive "Suspended accounts" policies stop a suspended user at row-level security, but a SECURITY DEFINER function runs as its owner and skips them. The red scenarios found six functions that still wrote for a suspended caller: the four song-link suggestion functions named in the issue (`fn_suggest_song_link`, `fn_withdraw_…`, `fn_decline_…`, `fn_reopen_…`) and two the issue did not name, `fn_accept_song_link_suggestion` and `fn_link_song_as_version`, which write only through the internal helper `fn_link_song_as_version_core`. `fn_clear_catalog_edit` was already closed for a suspended admin because it checks `fn_is_admin()` (false for a suspended admin), as are `admin_set_user_role` and `fn_admin_set_user_suspension`; they get the explicit check anyway, so that one rule ("every writing function calls `fn_is_suspended()`") holds and can be checked from the catalog. `fn_create_pat` already had it.

The catalog scenario reads `pg_proc` for the `public` schema: a function writes when its body (comments removed) has an INSERT, UPDATE … SET, DELETE, TRUNCATE or MERGE, or calls a function that does; trigger functions are skipped (not callable). It asserts that the two known shapes (direct writer, writes through a helper) are detected, so the detector cannot go quiet unnoticed, and lists any function without the call.

The guard sits at the top of each function. In `admin_set_user_role` it comes right after the advisory lock, as the lock comment asks for. `fn_admin_set_user_suspension` keeps the hint `not_admin` for a suspended admin, which the Server Action maps; the others use `account_suspended`. The one scenario that deliberately lets a suspended admin reach `admin_set_user_role` (to prove the last-admin guard alone) now stubs `fn_is_suspended()` too.

Overlap: the token → session bridge (#796) merged while this branch was open and had replaced `admin_set_user_role`, `fn_admin_set_user_suspension` and `fn_clear_catalog_edit` too (it adds `PERFORM public.fn_refuse_pat_session()`). All of these are `CREATE OR REPLACE`, so the last migration wins on a fresh install; after the rebase the new migration is generated from the current `db-schema.sql` text and keeps that guard next to the suspension check (the schema contract tests compare both).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Fix/DB (Story 3.6.3, #717)**: red scenarios and catalog check, migration, schema and contract tests, docs. (estimate) | 2.0 |
