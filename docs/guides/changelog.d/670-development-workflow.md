---
file: docs/guides/development-workflow.md
date: 2026-12-05
---
Issue #670: §3 step 1 and §4: a work branch writes a logbook session file and changelog fragments, never the generated `master-*.md` files or a version bump; the docs fragments are released into `develop` (`npm run docs:release`) before `develop2main.sh` promotes it. New §7 *Docs fragments*: what a branch writes, what is generated at release, the release step, the guard, the one-line-per-story status convention.
