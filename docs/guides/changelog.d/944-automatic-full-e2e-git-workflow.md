---
file: docs/guides/git-workflow.md
date: 2026-12-10
---
Chore 12.1.5 (#944): the required `e2e` check runs the `@smoke` tests on a PR into `develop` and the whole suite in four shards on a PR into `main`. Review fixes: `main` also requires `e2e-release` (whole suite of a ready PR into `main`, in the live ruleset once this reaches `main`).
