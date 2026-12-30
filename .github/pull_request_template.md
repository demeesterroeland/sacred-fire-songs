## Description

Summary of the change, motivation and context.

Closes # (issue)

## Target branch (Gitflow)

- [ ] Work branch (`feat/…`, `fix/…`, `chore/…`, `docs/…`) → **`develop`** (squash)
- [ ] `hotfix/…` → **`main`** (squash; `main` is back-merged into `develop` automatically)
- [ ] Promotion `develop` → **`main`** (merge commit)

The PR title is a Conventional Commit (`feat(scope): …`); it becomes the squash commit and drives Release Please.

## Type of change

- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Chore (documentation, refactoring, dependency upgrade)

## Test pyramid

- [ ] TDD trail: the commits show `test(…): red – …` → `feat|fix(…): green – …` per behaviour (or this description has a line `TDD: exempt – <reason>`; the `pr-policy` check only warns)

- [ ] L1 static: `npm run lint` and `npx tsc --noEmit`
- [ ] L2 unit / BDD: `npm test` and `npm run test:bdd:unit` (failing test written first)
- [ ] L3/L4 component, integration or `npm run test:bdd:seed` where relevant
- [ ] L5 E2E: Playwright journey added or updated where user-visible behaviour changed
- [ ] Manual verification (describe steps)

## Checklist

- [ ] Docs, tests and code aligned (design doc, stories, feature files, a `changelog.d/` fragment per changed versioned docs file, no version bump; a new story as `docs/logbook/stories.d/` fragment, no new table row or progress bullet by hand)
- [ ] All 8 locale files updated for new UX copy
- [ ] `/sync-artifacts` run; session file `docs/logbook/sessions/…` committed on this branch (generated `master-*.md` untouched)
- [ ] No deployment details (hosts, server paths, deploy secrets) in this public repo
