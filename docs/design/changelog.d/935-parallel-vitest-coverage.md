---
file: docs/design/application-analysis&design.md
date: 2026-12-10
---
Chore 12.1.4 (#935): §6.6 the contract tests run as a step of the `pipeline` job, with no required check of their own. The `unit` job runs the Vitest project `unit` with the coverage ratchet (`VITEST_SKIP_CONTRACTS=1`); thresholds and measured source set are unchanged. The smart CI gating bullet names `pipeline` as the job that runs the docs contract tests.
