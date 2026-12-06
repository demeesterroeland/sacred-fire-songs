---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Issue #797: §6.3 and §6.6 describe PR smoke vs the full E2E run: job `e2e-full` runs the whole suite minus `@headed` nightly, on dispatch and on push to `develop` against a local Supabase stack, sharded over four runners with one merged report; `e2e-hosted` is removed; smoke coverage contract with `e2e/nightly-only.txt`.
