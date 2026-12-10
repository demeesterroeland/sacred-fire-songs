---
file: docs/design/application-analysis&design.md
date: 2026-12-10
---
Chore 12.1.3 (#934): §6.6 *Smart CI gating*. Docs-only and draft pull requests skip the heavy steps of `db`, `build` and `e2e` (job always runs, steps guarded by `scripts/cicd/lib/changedScope.mjs`, fail closed); a draft reports them as `<job> (draft)` so no required check is satisfied before the `ready_for_review` full run; `docker.yml` builds no image for a docs-only `develop` push when the previous commit got its image. Review fixes: the classifier runs from the base commit; `.github/` and `scripts/cicd/` are never docs-only; Tailwind skips `docs/` and Markdown (`@source not`); the `docker.yml` job reports `image`, not the required name `build`; a docs-only `develop` merge gets no short-SHA image.
