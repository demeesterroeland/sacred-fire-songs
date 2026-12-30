# Bug 8.1.1, #801: a revoked access token stays revoked

## Tasks

- [x] pgTAP assertions and `@seed` scenarios first (red)
- [x] Migration with a write-once trigger, `db-schema.sql` mirror (green)
- [x] Design doc sentence and changelog fragments
- [ ] CI green, owner review and merge

## Walkthrough

The column grant from Story 8.1.1 (#707) limited which column the data API may write, not which value, so an owner or admin could set `revoked_at` back to `NULL` or to a future date. Migration `20261206160000_pat_revocation_write_once.sql` adds a `BEFORE UPDATE` trigger that fires only when `revoked_at` changes: a token that is already revoked refuses the change (`42501`, hint `revocation_is_final`), a first revocation is stored as `now()`.

A trigger was chosen over a `SECURITY DEFINER` revoke function so that the existing grant and the app's revoke by `UPDATE` (#708) keep working. The trigger does not freeze the other columns: the API roles can already write only `revoked_at`, and the token resolution of #709 updates `last_used_at` and its tests backdate `created_at` and `expires_at`. The trigger also applies to `service_role` and the table owner, so un-revoking needs the trigger to be disabled on purpose.

Rows that already carry a future `revoked_at` are not rewritten.

Verified on a separate local Supabase stack (own ports, removed afterwards): pgTAP, `@seed` scenarios, the fresh-install check of `db-schema.sql`, and the pgTAP suites together with the migrations of #709.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Fix/Database (Bug 8.1.1, #801)**: write-once revocation of personal access tokens, tests, docs. (estimate) | 1.0 |
