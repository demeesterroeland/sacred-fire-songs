---
file: docs/design/application-analysis&design.md
date: 2026-12-08
---
Issue #898: §6 says that job `e2e` runs the desktop `@smoke` tests without a database and the mobile ones with it, so a desktop smoke test that needs the database fails in the pull request.
