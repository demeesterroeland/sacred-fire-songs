---
file: docs/design/application-analysis&design.md
date: 2026-12-10
---
§6.3 and §6.6 (Chore 12.1.5, #944): the whole E2E suite is the required `e2e` check of every ready pull request into `main` (gate job `e2e` with `always()` that fails unless every shard succeeded; smoke job renamed `e2e-smoke`, pull requests into `develop` only) and runs nightly at 02:00 UTC on `develop`, skipped when the last successful nightly run tested the same commit (fail closed); no run on a push to `main`; `develop2main.sh` waits for `e2e` to pass; no manual run before a promotion.
