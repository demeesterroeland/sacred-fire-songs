---
file: docs/guides/development-workflow.md
date: 2026-12-10
---
Chore 12.1.5 (#944): §4, no manual E2E run before `develop2main.sh` any more: the promotion PR into `main` runs the whole suite as its required `e2e` check, `develop2main.sh` merges only after `e2e` passed, and the nightly run (02:00 UTC) tests `develop` every night it changed.
