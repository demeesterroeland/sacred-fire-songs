---
file: docs/design/application-analysis&design.md
date: 2026-12-05
---
Issue #670: conflict-free docs. §4 progress list: Administrative Management (Epic 3.6) has one status line per story (3.6.1 to 3.6.6) with a blank line between them, instead of one sentence that lists the stories. §6.6: new bullet *Docs fragments* (logbook session files and generated masters, changelog fragments with versions assigned at promotion by `npm run docs:release`, the guard in `pr-policy`, the `develop2main.sh` check, `scripts/docs/`). From now on a work branch adds a fragment under `docs/<area>/changelog.d/` instead of a version bump and a changelog row.
