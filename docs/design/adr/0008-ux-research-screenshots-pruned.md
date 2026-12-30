# ADR 0008: Prune UX research screenshots to referenced images only

**Version:** 1.0 | **Date:** Dec 5, 2026 | **Status:** Accepted (owner decision)

## Changelog

| Version | Date | Change |
| :--- | :--- | :--- |
| 1.0 | Dec 5, 2026 | Recorded the owner decision for Chore 10.1.4 (#724, Epic #720). |

**References:** #724 · Epic #720 · `docs/ux-research/README.md` · `testing/contracts/vitest/layout/binaries.test.ts`

## Context

`docs/ux-research/screenshots/` held 729 WebP screenshots (~85 MiB / 88 MB) from the initial UX audit and UX v2 story validations, pushing the git pack size over 100 MB. Most of those files were bulk before/after dumps that no markdown document references, and nothing stopped future bulk captures or large binaries from entering plain git.

Two options were considered:

1. **Migrate `docs/**/*.{png,jpg,webp,webm}` to Git LFS** (`.gitattributes`).
2. **Prune `docs/ux-research/screenshots/` in plain git to only the images referenced by markdown documents** and enforce a size limit on future non-LFS binaries via a contract test.

## Decision

The owner chose **option 2 (pruning, not Git LFS)**:

- **Keep only referenced screenshots:** Every image under `docs/ux-research/screenshots/` referenced by `docs/ux-research/*.md` (explicit paths, ellipsized shorthands in `ux-v2-validation.md`, and relative evidence paths in `2026-11-04-ux-research.md`) or `docs/manual/README.md` is retained (185 files, ~19.4 MiB). All 544 unreferenced screenshot dumps (~65.4 MiB) are removed with `git rm`.
- **Re-capture locally instead of committing bulk dumps:** Future UX captures and validation runs use the scripts documented in [`docs/ux-research/README.md`](../../ux-research/README.md) (`scripts/dev/ux/capture-story.sh`, `capture-routes.mjs`, `capture-flows.mjs`) locally and only commit screenshots that are explicitly linked from a document (and within the binary size limit, or tracked with Git LFS if ever justified).
- **Enforce a 500 KiB plain-git binary limit:** [`testing/contracts/vitest/layout/binaries.test.ts`](../../../testing/contracts/vitest/layout/binaries.test.ts) fails if any tracked non-LFS file outside `public/` exceeds 500 KiB (apart from a closed allowlist of 5 pre-existing grandfathered assets: `supabase/seeds/audio/heartbeat-of-the-earth.mp3`, `docs/screenshots/pwa_install_android.jpg`, `docs/screenshots/pwa_install_ios.jpg`, and the two referenced `02-songs-search.webp` captures in `386` and `387`), or if `docs/ux-research/screenshots/` exceeds 25 MiB, or if any referenced screenshot path stops resolving. Any future Playwright visual baselines must follow the same rule.
- **Git history rewrite out of scope:** Rewriting historical commits (`git filter-repo`) to reclaim old pack objects is explicitly deferred and requires a separate owner decision because it forces history rewrites on every clone and fork.

## Consequences

- Fresh clones and CI checkouts stay lean (~65 MiB of unreferenced screenshot dumps removed from HEAD), without requiring contributors or CI runners to install or configure Git LFS.
- Every image link and shorthand in `docs/ux-research/*.md` and `docs/manual/README.md` continues to resolve in the repository.
- Any attempt to commit an unreferenced bulk screenshot dump or a >500 KiB binary under `docs/` (without Git LFS) fails `npm test` immediately.
