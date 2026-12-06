---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Story 3.6.7 (#674): table `singer_invitations` (private: row-level security, no permissive policy, no grants) and the functions `fn_process_singer_invite`, `fn_finish_singer_invite` and `own_recording_singer_invited` (migration `20261206220000_invite_credited_singer.sql`).

Review fixes (#842): one plain address only; the mailbox without its `+tag` for the 30-day rule (`email_key`); the member lookup before `unchanged`; the owner's own `suppressed` record counts for the status; a `reserved` record blocks the address for 30 days; records about an address and by an account are deleted with the account (`fn_forget_singer_invitations`, `ON DELETE CASCADE`); an index on `recording_id`.
