# Story 3.6.9, #714: admin resends an expired invitation

## Tasks

- [x] Measured on a throwaway auth server what a second `inviteUserByEmail` does for an invited, unconfirmed address, and compared it with `generateLink({ type: 'invite' })`
- [x] Vitest red → green: `resendInvitation` core (admin check, suspended and banned refusals, only for an open invitation read from the auth user, rate limit, failing audit insert keeps the account)
- [x] Vitest red → green: server action, detail-page state (`fetchInvitationPanelState`), invitation panel, audit history line
- [x] Vitest red → green: an expired invitation link says to ask an admin (`flow=invite` on `/auth/error`)
- [x] BDD scenarios (`@unit`, `@seed`), 8-locale i18n, design doc, story status, changelog fragments
- [x] Review of !836 (independent review): note for someone who opened the link, message kept after the refresh, the auth user's own address, sign-in sentence in the expired text, no token in the `/auth/confirm` log
- [ ] CI green, owner review and merge

## Walkthrough

An admin can now resend the invitation of an account that was invited by e-mail and has not accepted yet: `/admin/users/[id]` shows an *Invitation* panel with *Resend invitation* above the one-time password panel. The server decides from the auth user (invited, not confirmed, never signed in, not banned, profile not suspended), never from `profiles.invited_at` alone, because an account created with a one-time password has that too. No migration.

Measured on a local auth server: calling `inviteUserByEmail` again for an invited, unconfirmed address keeps the user id, the role and the profile, sends a new mail from the same invite template with a fresh link (also after the old link expired), and the earlier link stops working (`otp_expired`). Once the link was used the call answers `email_exists` (422), which the app reports as "no longer waiting for an invitation". `generateLink` creates a link but sends no mail, so the app would have to send mail itself; it was not needed.

The invitee who opens an expired invitation link lands on `/auth/error?code=otp_expired&flow=invite` and reads that the link expired and that an administrator can send a new invitation. Password-reset links keep their own sentence. The auth server reports an expired and an already used token with the same code, so the sentence says "expired or already used".

Decisions for the owner to confirm: a failing audit insert after the mail went out is a success with a warning (a retry would send a second mail and kill the first link); the resend does not update `profiles.invited_at`; someone who opened the link without choosing a password is confirmed already (opening the link also signs them in, so `last_sign_in_at` is set) and gets a note that points to the one-time password panel instead of a resend button; the form's `password_set` marker ends that note. After the review: the mail goes to the auth user's own address and another returned user id is a logged failure that deletes nothing; the expired-link text also tells people who already joined to sign in; `/auth/confirm` no longer logs the request URL.

Not tested here: the auth server's mail rate limit (the local server did not limit a second admin invite even with `max_frequency = "60s"`, so the 429 / `over_email_send_rate_limit` answer is covered by unit tests with a double only), a Playwright run (CI runs the specs), and the `@seed` layer cannot reach the auth server (CI has no secret key), so the real auth behaviour is recorded in the PR.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Story 3.6.9 (#714)**: auth server measurements, resend core, panel, expired-link wording, BDD, docs. (estimate) | 3.0 |
