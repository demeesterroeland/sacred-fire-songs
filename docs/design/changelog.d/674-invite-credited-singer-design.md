---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 3.6.7 (#674): §6.8 describes the invitation of a credited singer: the app's own e-mail, who may invite, the limits and how they are made atomic, the outcomes of `fn_process_singer_invite`, the private record of invitations, the take status rule, the stale-dialog guard and what is out of scope.

Review fixes (#842): one plain address and an address object for the mailer, a member linked again after the singer was removed, the status of another owner's invitation, unclear send outcomes, `+tag`, account deletion and retention (when the clean-up runs), `safeMailText` bypasses, a slow save and another take's dialog.
