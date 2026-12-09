# Chore 12.1.3, #934: smart CI gating for docs-only and draft pull requests

## Tasks

- [x] Change classifier `scripts/cicd/lib/changedScope.mjs` with Vitest tests (docs-only, scope flags, fail-closed decision, git diff of the merge commit, step outputs)
- [x] `ci.yml` `db` and `build`, `e2e.yml` `e2e`: classifier step first, every later step guarded; jobs always run
- [x] `docker.yml`: no image for a docs-only push to `develop` when the previous commit got its image
- [x] Draft pull requests: `ready_for_review` trigger, `<job> (draft)` check names, `@story-12.1.3` BDD scenarios in `ci-gate`
- [x] AGENTS.md, TESTING.md, development workflow guide and design document §6.6 updated, with changelog fragments
- [ ] CI green, owner review and merge; check on a real docs-only PR and a real draft PR that the required checks report as described

## Walkthrough

Docs-only and draft pull requests ran the slowest steps (Supabase in `db`, the Next.js build, Playwright in `e2e`, the image build after merge). A workflow `paths-ignore` would leave a required check *Pending*, and a job-level `if` is worse: GitHub counts a skipped required job as passing. So the three jobs always run; their first step runs the classifier and every later step carries `if: steps.scope.outputs.heavy != 'false'`.

The classifier diffs the merge commit GitHub checks out for a pull request against its first parent (the base), after checking that the second parent is `pull_request.head.sha`; for the image build it diffs a develop push against `github.event.before`. Any other event, an unknown or empty diff, a shallow clone or a git error means a full run. Docs-only is everything under `docs/` except the generated `db-schema.sql` and the auth e-mail templates (read by `supabase/config.toml` and the app), plus Markdown outside the app and database folders. The setup-node step before the classifier has no npm cache, so a skipped job never saves an empty cache.

Drafts: the jobs skip the same steps and are named `db (draft)`, `build (draft)` and `e2e (draft)` through a job `name` expression on `github.event.pull_request.draft`, the same field the classifier receives. The required checks `db`, `build` and `e2e` then stay *Expected* on a draft head, and `ready_for_review` (now a trigger of `ci.yml` and `e2e.yml`) starts the full run under the required names. A re-run of a draft run keeps its draft payload and name, a cancelled ready run reports *cancelled*, and GitHub never merges a draft: no path lets a draft run stand in for a required check.

Found while building the docker gating: a newer develop push cancels an older image build, so a docs-only push that skipped would leave `:develop` without the cancelled code change. The image build now skips only when the Actions API reports a successful `docker.yml` run for `github.event.before` on `develop`.

No job id changed, so the rulesets stay as they are. The existing ratchet, port-trace and smoke-run contracts now accept the classifier guard.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-10 | **Chore/CI (12.1.3, #934)**: classifier, workflow gating, draft check names, contracts, BDD, docs. (estimate) | 2.5 |
