Sync the session's logbook entry: write ONE new session file under `docs/logbook/sessions/`. Never edit the three `docs/logbook/master-*.md` files.

Run this workflow before opening a PR (into `develop`, or `main` for a hotfix). Do NOT run for intermediate commits.

Why: the masters are generated (`npm run docs:logbook`: frozen history + marker line + all session files in date order + the computed time total). A work branch that appends to them or rewrites the **Total** row conflicts with every other open branch. Two branches that add two different files never conflict. Details: `docs/logbook/sessions/README.md`.

## Steps

### 1. Read the session
Collect what this session did: the task list, a short walkthrough (decisions, assumptions for the owner; no screenshots or recordings, keep it text-only) and the time spent.

### 2. Write the session file
Create `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md` (date of the session, GitHub issue number, short kebab-case slug) with exactly this shape:

```markdown
# <Story or topic>, #<issue>: <short title>

## Tasks

- [x] <done item>
- [ ] CI green, owner review and merge

## Walkthrough

<what was built and why; decisions; assumptions the owner has to confirm>

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| YYYY-MM-DD | **<Type/Area (Story X.X.X, #<issue>)>**: <what the hours went into>. (estimate) | 3.0 |
```

Rules: the three `##` sections are required, in this order. `## Time` rows have an ISO date, an activity (no `|`) and hours as a plain number. A second session on the same issue gets its own file (different date or slug); never append to an earlier session file of another branch.

### New story: write its fragment
If the session added a story, check there is a `docs/logbook/stories.d/<issue>-<slug>.md` for it (format in `docs/logbook/stories.d/README.md`) and that no story table row or progress bullet was added by hand; `npm run docs:release` writes both.

### 3. Do NOT touch the masters
Never edit `master-tasks.md`, `master-walkthrough.md` or `master-timetracking.md` and never run `npm run docs:logbook` on a work branch: the build runs once per release (`npm run docs:release` on a `chore/docs-release-<date>` branch, see `docs/guides/development-workflow.md` §7). A guard (`pr-policy`, warning) flags an edited master.

### 4. Verify
Run `git status`: only the new `docs/logbook/sessions/…` file (plus changelog fragments from `/update-doc-changelog`) should be new for the logbook. To preview the generated result locally, run `npm run docs:logbook`, look at the diff, then `git checkout -- docs/logbook/master-*.md` before committing.
