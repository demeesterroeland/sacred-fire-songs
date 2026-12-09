---
file: docs/design/application-analysis&design.md
date: 2026-12-09
---
Chore 12.1.1 (#932): §6.6 `ci.yml` runs on pull requests into `develop`/`main` and on push to those two branches only (plus `workflow_dispatch` and `workflow_call`). A push to any other branch, or of a tag, starts no CI run, so a branch with an open PR no longer runs every job twice. The required checks come from the pull request run.
