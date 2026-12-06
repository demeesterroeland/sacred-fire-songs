# Story 3.6.8, #675: credited recordings are linked when the singer signs up

## Tasks

- [x] Feature file with `@seed` scenarios and pgTAP first (red), one behaviour at a time
- [x] Migration `20261206210000_link_credited_recordings.sql`: linking function, two triggers on `auth.users`, lookup index, notification type
- [x] Bell item for the new notification in all 8 locales
- [x] `db-schema.sql` mirror with a contract test, design doc, manual, changelog fragments, story status
- [ ] CI green, owner review and merge

## Walkthrough

A recording owner can credit a singer by e-mail address (`user_recordings.singer_email`). Until now nothing connected that address to an account. Now the database does it when the address is confirmed.

`fn_link_credited_recordings(p_user_id)` reads the user's address from `auth.users` (never from a parameter) and does nothing unless it is confirmed. It sets `singer_profile_id` and clears `singer_email` on every recording whose `lower(btrim(singer_email))` matches and that has no profile yet; `singer_name` stays. A recording that already has a profile stays untouched, stored address included. Only those two columns change, so the consent and visibility rules of `trg_guard_public_take` (it fires on other columns) are not involved: linking neither publishes nor hides a take and does not count as the singer's consent. It returns the number of recordings linked and is not callable by `anon` or `authenticated`; `service_role` may call it, which is how #674 will reuse it from trusted server code.

Two triggers call it through `fn_on_auth_user_email_confirmed()`: after an insert of an account that is already confirmed, and when `email_confirmed_at` goes from NULL to a value (a normal sign-up confirming, or an invited user accepting). The insert trigger is named to sort after `on_auth_user_created`, which creates the profile. The trigger function catches every error and raises a WARNING with the SQLSTATE and account id (never an address), so linking can never block a sign-up or a confirmation.

Review round: both functions have `lock_timeout = 2s` (a locked take can no longer hold a confirmation up; it stays unlinked until trusted code calls the function again); the rollback of an admin-created account gives the credit back through `fn_restore_credited_recordings` (the server role has no write privilege on `user_recordings` or `notifications`, so direct writes were not possible); the design doc says what "confirmed" means and that confirmations must stay on; tests cover the rules that keep an address out of the notification and the notification's link target.

Each owner gets one `credited_singer_linked` notification per singer, whatever the number of recordings, none when the owner is the singer. It carries the name the owner typed and a count, no address, and opens the first linked take from the bell. The e-mail to the owner is not built (optional in the issue).

Decisions the owner should know about: an address change of an existing member links nothing, and there is no backfill for members who already exist (both out of scope). The copy of *Pending invite* itself changes in #674; here it only disappears because the singer profile is set.

Verified on a separate local Supabase stack (own ports, removed afterwards): the `@seed` scenarios, the pgTAP suite, the fresh-install check of `db-schema.sql`.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Feature/Database (Story 3.6.8, #675)**: linking function and triggers, notification and bell item in 8 locales, tests, docs. (estimate) | 3.0 |
| 2026-12-06 | **Review fixes (Story 3.6.8, #675)**: lock timeout, rollback restore, docs, tests. (estimate) | 1.5 |
