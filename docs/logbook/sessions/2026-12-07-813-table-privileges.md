# #813: view history on a fresh database, and table rights outside row-level security

## Tasks

- [x] Red pgTAP tests, then the grants on `song_views` (SELECT, UPDATE of the upserted columns)
- [x] Red pgTAP test over every table and view, then revoke TRUNCATE, REFERENCES, TRIGGER and MAINTAIN from `anon` and `authenticated`, also from the default privileges
- [x] Run the two quarantined History E2E tests again (scenario 6.1.23 leaves the unlinked list)
- [x] Correct the header of the generated schema reference
- [ ] CI and full E2E run green, owner review and merge

## Walkthrough

History stayed empty on a fresh database because the grants migration of #725 gave `authenticated` only INSERT on `song_views`, while the app upserts the row and reads it back. The new migration adds SELECT and UPDATE on `user_id`, `song_id` and `viewed_at`; the existing policies keep both to the caller's own rows.

The second migration removes the rights that row-level security does not guard. MAINTAIN exists only from PostgreSQL 17, so the statements are built after a version check. It touches only relations and default privileges that the migration role controls: `supabase_admin` keeps its own default privileges in `public`, which matters only for a table that this role would create.

What a fresh database grants by default differs between Supabase images, so the tests assert only what the migrations guarantee. Checked on PostgreSQL 17 with both CLI versions in use, on PostgreSQL 15 and, for the migrator script, on the database image of the self-host stack.

The review showed that the pgTAP tests of the `song_views` UPDATE passed with a policy open to everyone: their `WHERE` made PostgreSQL apply the SELECT policy as well. They now update without a filter. It also found that a dump and restore can bring the revoked rights back; the design document says what to do then.

Found and not fixed: `npm run seed:audio` updates `user_recordings` with the service role, which has only SELECT on it on a database built from the migrations without further default grants.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Fix/Database (#813)**: grants for the view history, revoke of table rights outside row-level security, pgTAP, checks on several images. (estimate) | 1.5 |
