---
file: docs/guides/development-workflow.md
date: 2026-12-09
---
Chore 12.1.2 (#933): §4, before `develop2main.sh` run the full E2E suite on `develop` by hand (`gh workflow run e2e.yml --ref develop`), since a push to `develop` no longer starts it.
