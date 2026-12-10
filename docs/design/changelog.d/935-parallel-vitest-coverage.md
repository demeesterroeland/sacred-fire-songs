---
file: docs/design/application-analysis&design.md
date: 2026-12-10
---
Chore 12.1.4 (#935): §6.6 the contract tests run in a `contracts` job of their own, a new required check on `develop` and `main`. The `unit` job runs the Vitest project `unit` with the coverage ratchet (`VITEST_SKIP_CONTRACTS=1`); thresholds and measured source set are unchanged.
