---
file: docs/guides/development-workflow.md
date: 2026-12-10
---
§3 (#934): a docs-only PR gets green `db`, `build` and `e2e` checks without Supabase, a build or Playwright; a draft PR reports them as `<job> (draft)` and runs them in full once marked ready for review. Review fixes: a change under `.github/` or `scripts/cicd/` is never docs-only, and a docs-only merge into `develop` builds no short-SHA image (§1 table, §3 step 4).
