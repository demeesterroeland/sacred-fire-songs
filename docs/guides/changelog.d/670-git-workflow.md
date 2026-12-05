---
file: docs/guides/git-workflow.md
date: 2026-12-05
---
Issue #670: Step 5 and the docs-sync list: `/sync-artifacts` writes one session file under `docs/logbook/sessions/`, `/update-doc-changelog` writes a changelog fragment (no version bump on a work branch); the promotion starts with `npm run docs:release` on a `chore/docs-release-<date>` branch.
