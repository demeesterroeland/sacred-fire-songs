---
file: docs/design/application-analysis&design.md
date: 2026-12-09
---
Chore 12.1.2 (#933): §6.3 and §6.6, the full E2E run (`e2e-full`, `merge-reports`) starts nightly, on dispatch and on push to `main`, no longer on every push to `develop`; only pull request runs cancel an older run. Pull requests keep the `@smoke` gate. The Release Please commit on `main` skips `e2e-full` and `merge-reports`; `docker.yml` no longer waits for the E2E run.
