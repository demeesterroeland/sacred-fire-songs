# Story 3.6.7, #674: invite a credited singer by e-mail

## Tasks

- [x] Scenarios for the issue's Gherkin, the limits, the privacy of the record and the sign-up link (`@unit`, `@seed`, `@seed @concurrent`)
- [x] Mail text: neutral owner and song text (`safeMailText`), the singer invitation in the UX v3 layout, copy in all 8 locales
- [x] Mailer gives up on a mail server that does not answer (connection, greeting and socket timeouts)
- [x] Migration `20261206220000_invite_credited_singer.sql`: private record `singer_invitations`, `fn_process_singer_invite` (suspension check, member and address advisory locks, 5 per day, one per address per 30 days, member link without mail), `fn_finish_singer_invite`, `own_recording_singer_invited`, purge after a year; pgTAP 66/66; `db-schema.sql` and its contract
- [x] Server action `updateSingerAttribution` replaces the browser update: session, ownership and suspension on the server, conditional update (a link made in the meantime by #675 is not undone), the attribution is always saved
- [x] Dialog: stale-dialog message, hint about the invitation; take list: "Pending invite" only for a really sent invitation, otherwise "Singer not linked"
- [x] Design document, story status, e-mail design reference `singer-invite.html`, changelog and story fragments
- [x] Real flow on a throwaway stack with a mail catcher: unknown address, real mail, sign-up, confirmation, take linked; member case; both limits; simultaneous requests; failing mail server
- [ ] CI green, review, owner merge

## Walkthrough

Saving a singer's e-mail address on a take used to be a plain browser update. It is now a server action: the owner, the session and the suspension are checked on the server, the take is updated only while it still has the singer profile the dialog loaded, and the attribution is saved first and stays saved whatever happens to the invitation. The invitation step is best effort and the browser only ever gets `success`, so a stranger, a member, a daily limit and a failed send look the same.

The database function `fn_process_singer_invite` decides atomically. It takes an advisory lock per member and then one per address (always in that order), so two requests at the same moment cannot both pass a limit. A confirmed member's address links the take at once (the #675 function) and sends no mail. Other addresses get one invitation per 30 days, whoever the owner is; the sixth lookup of a member in 24 hours is refused. The record of who invited which address is private: no grants, not even for the server role, only the three functions touch it, and addresses are never logged. A record older than a year is removed.

The mail is the app's own (no `inviteUserByEmail`, no account for the stranger). It names the owner and the song, says why it was sent and that it can be ignored, and links to the normal sign-up page. Owner and song text pass `safeMailText` (control characters, links, addresses and long numbers are replaced by neutral wording) and the subject is fixed. "Pending invite" shows only for an invitation that was really sent by this owner for the address the take stores now; an invitation of another owner is never revealed.

Checks ran on a throwaway local stack, never on the shared one: pgTAP 66/66, seed BDD 427 passed / 13 pending (baseline), unit BDD 657 passed / 47 pending (baseline), Vitest 3924 passed, `tsc` clean, lint 125 warnings (cap 132). The real flow ran against the stack with its mail catcher: the mail arrived with the owner name, song and one sign-up link, no address, no recording link; the singer signed up and confirmed, and the take was linked; a member's address linked at once with no mail; the sixth lookup was refused; a second owner for the same address was suppressed without a mail; two simultaneous requests for one address sent one mail; a mail server that refused the connection left the attribution saved, the record `failed`, and a later retry reserved a new send. The attribution dialog itself was not driven in a browser (the preview was not rendering); the dialog is covered by component tests and the server action by unit tests.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Singer invitation (Story 3.6.7, #674)**: scenarios, mail text and layout, 8 locales, migration with limits and locks, server action, dialog and take list, docs, throwaway-stack proof. (estimate) | 6 |
