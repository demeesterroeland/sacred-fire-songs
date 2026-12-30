# Chore 10.1.15, #798: review follow-up of the @e2e traceability (PR #823 was merged first)

## Tasks

- [x] Red → green: a scenario with two `@scenario` tags fails the contract
- [x] Red → green: a quarantine at the top of a spec file proves nothing
- [x] Red → green: a link from a test that is `@headed` and not `@smoke` proves nothing (no CI job runs those); `song-guest-cannot-record` is linked to the headless `recording/guest-takes.spec.ts`
- [x] Red → green: every allowlisted scenario has a reason that says what is missing (`reasons` in `testing/bdd/e2e-unlinked.json`)
- [x] Red → green: the allowlist cannot grow past its ceiling; `pr-policy` warns when a PR adds an entry (`scripts/cicd/lib/e2eAllowlistWarning.mjs`)
- [x] Links: the false and partial links are removed and their scenarios are on the allowlist (32 entries, 148 scenarios linked); `validation-1-expanded-meta-line-shows-each` checks every link; the version address scenario is linked (`song/versions.spec.ts`)
- [x] Scenarios corrected to what the app does: I18N-01 to 04, the Drafts link, the suggestions page, the guest gate on `/account/settings`, the Practice dot and the Record tab count, the version address; stale "Covered by" comments removed; `issue-565-…` ids renamed
- [x] Docs: testing guide, e2e README, validation script step 6, design §6.6
- [ ] CI green, owner review and merge
- [ ] Burn down the 32 scenarios on the allowlist (later PRs); #830/#832 (private playlist wording) and #829 (version redirect) are separate

## Walkthrough

Review of #823 found problems in the merged contract and links. The merged version already has the rule that a `test(...)` or `test.describe(...)` call with its body after the third argument fails (`song/meta.spec.ts` passed its `tag` option twice, so its body never ran), and the two performance tests no longer claim the scenarios they do not prove. This branch adds the rest.

Decisions:
- The contract treats a `@headed` test without `@smoke` like a quarantined one: the full-suite job runs only the two headless projects, so it proves nothing. With `@smoke` it counts, because the pull request job runs it in every project. The upload and limits scenarios of `recording.spec.ts` therefore stay on the allowlist.
- The #811 quarantine is one test inside the axe describe of `a11y/audit.spec.ts`; the state it audits is in no scenario, so the scenarios linked from that describe are not on the allowlist (the text in #823 said otherwise).
- Owner decisions of Dec 6, 2026: tapping a version rewrites the address in place and the first version has none (the redirect work is #829); the Practice button shows a dot and the Record tab the number (#586); a private playlist becomes "Playlist not found" (#832, #830: its scenario stays on the allowlist until then); a guest on `/account/settings` sees the gate in place.
- The allowlist ceiling is in the contract test next to the list, and `pr-policy` warns about a new entry. Both can still be edited by a PR; review decides.

Limits: the contract reads the source. A describe tag counts when one test inside runs, and a project condition that excludes every project, a test under `if (false)` and `test.fail` are not seen (documented in `testing/README.md`). Not changed: the weak `not.toBeVisible()` of `auth/hydration.spec.ts` (cannot be checked without running Playwright).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/Tests (#798)**: review fixes of the traceability contract, the allowlist (reasons, ceiling, warning), links and scenarios corrected. (estimate) | 3.0 |
