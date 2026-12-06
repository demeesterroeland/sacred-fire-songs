# E2E Test Overview & Matrix: Sacred Fire Songs

**Version:** 1.33
**Status:** Living Document
**Date:** Dec 5, 2026
**Tracking:** GH #142

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.0** | May 30, 2026 | Initial creation. Full E2E test matrix covering all features and variants, derived from `docs/logbook/epic&user stories.md` and a codebase route/component inventory. Tooling recommendation (Playwright) and CI approach included. |
| **1.1** | May 30, 2026 | Phase 0 scaffolded: added Playwright (`playwright.config.ts`, `@playwright/test`), per-role auth setup (`e2e/auth.setup.ts`), seeded-account fixtures, P0 `@smoke` specs (`e2e/tests/smoke.spec.ts`), CI workflow (`.github/workflows/e2e.yml`), and npm scripts. Flipped scaffolded smoke rows (AUTH-04, ACC-01, LIB-01, LIB-07, VIEW-01) to 🟡. |
| **1.2** | May 30, 2026 | CI now runs `@smoke` against the **staging** Supabase on push to `main`/`feat|fix|chore/**` (resolves staging URL + anon key via the CLI) instead of a local stack. Documented the staging seed-data caveat and read-only/shared-DB constraints. |
| **1.3** | May 31, 2026 | CI hardening: the staging anon key is now read from the `SUPABASE_PUBLISHABLE_KEY_STAGING` secret instead of the `supabase projects api-keys` CLI lookup (which returned no key and failed the run). Dropped the Supabase CLI step; URL derived from the project ref. Documented required secrets. |
| **1.4** | Jun 23, 2026 | Isolated E2E database environment from staging app `<staging-app>`. Integrated automatic database wipe and seeding via Playwright `globalSetup` hook and `setup-test-db.mjs` script. |
| **1.5** | Oct 30, 2026 | Added section 4.11 Administration (Epic 3.6) with ADMIN-01 … ADMIN-07, covered by `e2e/tests/admin-users.spec.ts` (Gherkin: `docs/testing/admin-users.feature`). |
| **1.6** | Oct 30, 2026 | Added ACC-07 (interface language, Story 3.7.1 / #246) covered by `e2e/tests/i18n.spec.ts`; scenarios catalogued in `docs/testing/i18n.feature`. |
| **1.7** | Oct 30, 2026 | ACC-07 extended to eight languages (I18N-12). |
| **1.8** | Oct 30, 2026 | Added ADMIN-08 (remembered sort, #278) and ADMIN-09 (clickable user rows, #279); ADMIN-05 now drives the listbox-style role picker. |
| **1.9** | Oct 31, 2026 | Unit tests now live only in `testing/unit/tests/` (`lib/unit-tests/` removed, Epic 5.1 Story 5.1.3); stale Playwright copies in `testing/e2e/tests/` removed — specs live in `e2e/`. |
| **1.10** | Oct 31, 2026 | Database setup and seeder paths moved to `scripts/db/` (`scripts/db/setup-test-db.mjs`, `scripts/db/random-seeder.mjs`, #274). |
| **1.11** | Nov 3, 2026 | Replaced deployment-specific environment names with neutral placeholders (public-repo isolation). |
| **1.12** | Nov 3, 2026 | CI note: removed the reference to a database deploy workflow; the repo does not deploy anywhere. Staging E2E is optional and skips without secrets. |
| **1.13** | Nov 4, 2026 | PWA-03: offline fallback page covered by `e2e/tests/offline.spec.ts` (#353); cached pages offline still planned. |
| **1.14** | Nov 5, 2026 | Story 6.1.26 (#410): guests on members-only screens now get the GuestGate (locked preview, reason, `Sign in` with `next=`) instead of a redirect; ACC-01 updated, new spec `e2e/tests/guest-gate.spec.ts` covers every gated route. |
| **1.15** | Nov 5, 2026 | LIB-13 follows Story 6.1.24: no `/explore` route; bottom bar spec `ux-v2-bottom-bar.spec.ts`. |
| **1.20** | Nov 7, 2026 | UX v2 validation round 1, review round on PR #474: new spec `ux-v2-validation-1-review.spec.ts` (a press on a song under the open suggestions on a phone with touch and on a desktop with a mouse, also on guest Home; the scroll position of the desktop column on the song list, Home and Playlists; auto-scroll behind the fixed bars on a phone and with padding on a desktop; the tools sheet and focus on a window that grows; section labels versus chords; toolbar alignment; one focus cue on the tag field, the artist field and the selects; Search options labels in all 8 languages at 390 px; axe colour contrast on the open tag browser, light and dark; fixture `VALIDATION_1_REVIEW_FIXTURE_IDS`, removed by `e2e/global-teardown.ts`). `ux-v2-validation-1.spec.ts` is unchanged. |
| **1.21** | Nov 9, 2026 | Validation 4: LIB-12 is the New tab (`/library/new`); the Library tab row has five tabs and scrolls on a phone (`ux-v2-library-tabs.spec.ts`). |
| **1.24** | Nov 11, 2026 | Story 6.2.6 (#509): new spec `ux-v3-version-labels.spec.ts` (a song with an original, two songbook variants and a translation: labels are the songbook short names and the language, original first, and at 375 px every option is reachable with no sideways page scroll; fixture `VERSION_LABELS_FIXTURE_IDS`, removed by `e2e/global-teardown.ts`). |
| **1.25** | Nov 13, 2026 | Story 6.2.11 (#514): Library gets a sixth tab **Songbooks** (`ux-v2-library-tabs.spec.ts` now expects six tabs); added LIB-14 for the songbook pages (covered by `@unit`/`@seed` BDD and RTL; no E2E spec yet). |
| **1.26** | Nov 12, 2026 | (develop 1.24) #485 group 1: SONG-12 `ux-v2-sober-colours.spec.ts` (member): every category tag on the Add song page has the same colours, a selected tag shows inverted greys and `aria-pressed`, light and dark. |
| **1.27** | Nov 13, 2026 | Sync: merge of `origin/develop` into `feat/ux-v3`. develop's row 1.24 (SONG-12, neutral tags) clashed with the `feat/ux-v3` number and is kept as 1.26. Seeded accounts are `<role>@sfs.example` on develop; `feat/ux-v3`-only specs still use the old addresses until a follow-up. |
| **1.28** | Nov 13, 2026 | Synced E2E coverage from `develop`: Private/No artist (#564/#565), `/explore` redirect (#574), malformed song links (#578), account contrast (ACC-08), header contrast (NAV-07) and playlist contrast (PL-15). |
| **1.23** | Nov 11, 2026 | #490: `ux-v2-profile-playback.spec.ts` (member): recordings on a singer profile play there one at a time, the play button is a 44 px target and the row opens the song with that take. |
| **1.22** | Nov 11, 2026 | #492: SONG-08 now checks that a song row has no delete button (an admin on `/songs`, `ux-v2-song-rows.spec.ts`); deleting is in the song page's ⋮ menu only (SONG-07). |
| **1.19** | Nov 6, 2026 | UX v2 validation round 1 (Part of #375): new spec `ux-v2-validation-1.spec.ts` (one focus style, suggestions panel in the flow on `/songs` and Home, search options tokens and category name, song flags versus the reader; fixed-id fixture `VALIDATION_1_FIXTURE_IDS`, removed by `e2e/global-teardown.ts`); `ux-v2-reader-tools.spec.ts` uses a short window so auto-scroll is offered and tests that it is not on a song that fits; `ux-v2-song-meta.spec.ts` checks the expanded list. |
| **1.18** | Nov 6, 2026 | Story 6.1.34 (#418): `e2e/tests/ux-v2-a11y-audit.spec.ts` (axe-core on the song page, the Practice panel, the recorder and the sheets and dialogs reachable from them; guest and member; light and dark; keyboard and focus journeys, including the delete confirmation, Escape while renaming and Tab reaching the embedded player; the sticky-title spec now picks a long-titled public song that has enough lyrics to scroll). Fixed fixture ids `A11Y_AUDIT_FIXTURE_IDS` (a second song with a reference video for the player), removed by `e2e/global-teardown.ts`. The Practice panel is now a dialog: specs wait for `data-testid="practice-drawer"` (not the old `h3`), recorder state and share list headings are `h3`, tabs expose `aria-selected`. |
| **1.17** | Nov 6, 2026 | Story 6.1.32 (#416): PL-01 covers the New Playlist page: private line, Make public switch, Create enabled once named. New spec `ux-v2-new-playlist-visibility.spec.ts`. |
| **1.16** | Nov 6, 2026 | Story 6.1.5 (#389): ACC-04 (Privacy settings) is hidden behind `FEATURES.privacySettings`; LIB-10 (Albums) answers not-found. New spec `ux-v2-hide-unfinished.spec.ts` asserts no "Coming soon" in Library, Settings and the song form. |
| **1.29** | Nov 23, 2026 | (#266, option A) `@e2e` scenarios in `docs/testing/*.feature` are documentation only; E2E runs through plain Playwright specs in `e2e/tests/` and `playwright-bdd` is not used. `song.feature` names the covering spec for each `@e2e` scenario. PL-11 (Duplicate playlist) feature status corrected to not implemented (#100). |
| **1.30** | Nov 23, 2026 | #485 group 7: SONG-14 `ux-v2-sober-song-form.spec.ts` (member): axe colour contrast on the Add Song form with every section open, light and dark. |
| **1.31** | Nov 24, 2026 | #573: the tables are `playlists` / `playlist_items` (were setlists); smoke teardown and seed queries use the new names; section 4.7 is titled Playlists. |
| **1.32** | Nov 24, 2026 | Story 6.2.26 (#598): new spec `suggest-song-link.spec.ts` (a member suggests a song as a version of another song, an admin links from the suggestion on `/suggestions`, the old link opens the song that stays, the member has a bell item); row LIB-15. Fixture ids `SUGGEST_LINK_FIXTURE_IDS` removed by `global-teardown.ts`. Runs once (desktop project): the journey deletes the source song. |
| **1.33** | Dec 5, 2026 | Story 3.6.2 (#275): ADMIN-10 (invite a user: mail link, password, signed in) covered by `e2e/tests/admin-invite-flow.spec.ts`; it needs the local stack's mail catcher and skips itself on the hosted CI database. |

---

## 1. Purpose

> **Note on `@e2e` tags:** in `docs/testing/*.feature`, `@e2e` is documentation only. E2E tests run through plain Playwright specs in `e2e/tests/`; `playwright-bdd` is not used (decision #266, option A). Each `@e2e` scenario in `song.feature` names its spec.

This document is the **single source of truth for end-to-end (E2E) test coverage** of Sacred Fire Songs. It enumerates every user-facing feature and its variants, maps each to one or more named E2E scenarios, records the roles affected, and tracks implementation status so coverage gaps are visible and prioritizable.

It is a **living document**: keep it aligned with `docs/logbook/epic&user stories.md` per the project Documentation Sync Policy. When a story is added or a feature changes, add/adjust the corresponding rows here.

### Scope

- **In scope:** browser-level user workflows across all features (auth, song management, library/discovery, viewer, playlists, favorites, gatekeeper tools, account/settings, navigation, PWA), including role variants and edge cases.
- **Out of scope (covered elsewhere):** pure unit logic already tested by **vitest** in `testing/unit/tests/` (ChordPro parsing, chord utils, query mappers, Zod schemas, guest-favorites logic, playlist action logic). E2E should not duplicate these; it should exercise the *integrated* flow through the UI.

### Current state of testing

- **Unit tests (vitest, v4):** `testing/unit/tests/chordProParsing.test.ts`, `chordUtils.test.ts`, `queries.test.ts`, `songUtils.test.ts`, `playlistActions.test.ts`, `schemas.test.ts`, `useGuestFavorites.test.ts`. Run via `npm test` → `vitest run`.
- **E2E tests:** **Phase 0 scaffolded** (this branch). Playwright is wired up (`playwright.config.ts`, `e2e/`), with per-role auth setup and a handful of P0 `@smoke` specs. Specs are authored but **not yet verified against a running app + seeded Supabase** — that verification happens once CI (or a dev) runs them. See `e2e/README.md`.
- **CI:** **`.github/workflows/e2e.yml`** runs PR `@smoke` tests against an isolated local Supabase stack started and seeded in CI, with no secrets or skip condition. The full suite (minus `@headed`) runs nightly, on manual dispatch and on every push to `develop` against the same kind of local stack, sharded over four runners, with one merged HTML report (#797).

---

## 2. Tooling Recommendation

**Recommended framework: [Playwright](https://playwright.dev/).**

Rationale vs. Cypress:

| Criterion | Playwright | Cypress |
| --- | --- | --- |
| Next.js App Router fit | Excellent (real browser navigation, route handlers, SSR) | Good |
| Multi-browser | Chromium, Firefox, WebKit out of the box | Chromium-family + limited WebKit |
| Mobile emulation | Built-in device descriptors (key for mobile-first UI + bottom nav + wake lock) | Plugin/viewport only |
| Auth/session reuse | `storageState` makes per-role login fast | Custom commands |
| Parallelism / CI speed | Native sharding | Paid dashboard for parallel |
| Network/API mocking | First-class (`route.fulfill`) | First-class |

Mobile emulation and per-role `storageState` matter here because the app is mobile-first (bottom nav, wake lock) and heavily role-gated (Guest/Member/Gatekeeper/Admin).

### Proposed setup

- **Location:** `e2e/` at repo root, specs as `e2e/<feature>.spec.ts`. Shared fixtures/helpers in `e2e/fixtures/`.
- **Config:** `playwright.config.ts` with projects for `chromium-desktop` and `mobile-chrome` (Pixel 5 descriptor); `webServer` boots `next build && next start` (test against a production build, not `next dev`).
- **Auth:** a global-setup that logs in one user per role and saves `storageState` per role (leverage the existing dev quick-login / `NEXT_PUBLIC_DEV_TEST_PASSWORD` and mock-role mechanism noted in `hooks/useAuth.tsx`). Guest = no storage state.
- **Data:** run against a **local Supabase** stack seeded by `scripts/db/setup-test-db.mjs`: one account per role from `supabase/seeds/01_auth_users.sql` + `02_profiles.sql`, then randomly generated songs, playlists and recordings from `scripts/db/random-seeder.mjs` (one deterministic anchor song, `Danza del Cielo Curandero`, is always present). The real song collection lives in the sibling repository `sacred-fire-songs-collection`. Reset/seed between runs so assertions on counts/titles are stable.
- **Scripts:** add `"test:e2e": "playwright test"` and `"test:e2e:ui": "playwright test --ui"` to `package.json`.

### CI approach

- `.github/workflows/e2e.yml` runs on the CI-local minimal Supabase stack (`supabase start -x ...`, `supabase db reset`, status-derived public and service keys) and reads no secret:
  - **PR smoke** (job `e2e`, pull requests into `develop` and `main`): `npx playwright test --grep @smoke`.
  - **Full run** (job `e2e-full`, nightly at 03:17 UTC, `workflow_dispatch`, push to `develop`): `npx playwright test --project=chromium-desktop-headless --project=mobile-chrome-headless --shard=N/4 --reporter=blob,list`, four shards, `fail-fast: false`; job `merge-reports` uploads one HTML report (`playwright-report-full`). Start one by hand with `gh workflow run e2e.yml --ref <branch>`.
  - **Smoke coverage:** every spec file has at least one `@smoke` test or is listed in `e2e/nightly-only.txt` (contract `testing/contracts/vitest/ci/e2eSmokeCoverage.test.ts`). A new spec without `@smoke` must be added to that list on purpose.
  - **Failures in the full run:** fix the test, or quarantine it with `test.fixme(…)` and an issue number; never leave the job red.
- **Database Isolation:** every CI runner (each PR job and each shard) has its own local Supabase stack, reset and seeded before the run. A global setup hook (`e2e/global-setup.ts`) executes the Node.js setup script (`scripts/db/setup-test-db.mjs`) for database preparation and teardown.
- **Local Optimization:** For fast local test iteration, setting the environment variable `E2E_REUSE_DB=1` skips the database wipe and re-seed, reusing the existing database state.

---

## 3. Legend

- **Roles:** G = Guest, M = Member, GK = Gatekeeper, A = Admin. (Hierarchy: Guest → Member → Gatekeeper → Admin; `is_musician` is a per-profile flag, not a role.)
- **Feature status:** ✅ Implemented · ⚠️ Partial/Stub · ❌ Not implemented — reflects the *app feature*, from the codebase inventory.
- **E2E status:** 🔲 Planned (no spec yet) · 🟡 In progress · ✅ Implemented — reflects the Playwright specs in `e2e/tests/`.
- **Priority:** P0 = critical smoke path, P1 = important, P2 = nice-to-have/edge.

---

## 4. Test Matrix

### 4.1 Authentication & Accounts (Epic 1.1 / 3.1)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AUTH-01 | Sign up | New user registers and receives a confirmation/verification link | invalid email; weak/mismatched password; already-registered email; terms unchecked | G | ✅ | 🔲 | P0 | 1.1.4, 3.1.3 |
| AUTH-02 | Email confirmation | Clicking the confirmation link verifies the account | expired/invalid `token_hash`; `?next` redirect honored | G | ✅ | 🔲 | P0 | `app/auth/confirm`, `callback` |
| AUTH-03 | Finish registration | Post-signup completion (name, etc.) | skip optional fields | M | ✅ | 🔲 | P1 | `app/auth/finish-registration` |
| AUTH-04 | Log in | Valid credentials sign in and redirect home | wrong password; unknown email; unverified email; `?next` redirect | G→M | ✅ | 🟡 | P0 | 1.1.4, `login-form.tsx` |
| AUTH-05 | Log out | Authenticated user logs out; protected UI disappears | session cleared; guest view restored | M/A | ✅ | 🔲 | P0 | 1.1.4 |
| AUTH-06 | Forgot password | Request reset email for an account | unknown email (no enumeration leak) | G | ✅ | 🔲 | P1 | `forgot-password` |
| AUTH-07 | Update / reset password | Recovery link lets user set a new password | mismatched confirm; weak password; expired recovery link | G | ✅ | 🔲 | P1 | `update-password` |
| AUTH-08 | Auth error page | Invalid/expired auth params show friendly error | missing code & token_hash | G | ✅ | 🔲 | P2 | `app/auth/error` |
| AUTH-09 | Onboarding musician question | New user is asked whether they play an instrument | answer Yes → `is_musician=true`; No/skip → false | M | ⚠️ | 🔲 | P1 | Story 3.5.2 |
| AUTH-10 | Auth doc accuracy (link not OTP) | Documented flow matches link-based confirm/reset | — | — | ⚠️ | 🔲 | P2 | Story 3.1.3 |

### 4.2 Account & Settings (Epic 3.x)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ACC-01 | Settings access control | Unauthenticated user sees the GuestGate with a `Sign in` link carrying `next=` | deep-link to `/account/settings` | G | ✅ | 🟡 | P0 | `app/account/settings` |
| ACC-02 | Profile settings | Update display name and save | empty name; avatar upload | M | ⚠️ | 🔲 | P1 | ProfileSettings |
| ACC-03 | Security settings | Change password from settings | wrong current password; mismatch | M | ⚠️ | 🔲 | P1 | SecuritySettings |
| ACC-04 | Privacy settings | Hidden (`FEATURES.privacySettings` off): no tab, `?tab=privacy` opens Profile | — | M | ⚠️ | ✅ | P2 | `ux-v2-hide-unfinished.spec.ts` |
| ACC-05 | Preferences / theme | Toggle dark/light/system; persists across reload | no flash-of-wrong-theme on reload | G/M | ✅ | 🔲 | P1 | PreferencesSettings |
| ACC-06 | Musician profile toggle | Enable "I play an instrument" reveals musician features | toggle off hides transpose/chord badges/Chords filter | M | ⚠️ | 🔲 | P1 | Story 3.5.1 |
| ACC-07 | Interface language (en, nl, es, it, ru, qu, fr, pt) | Switch language from sidebar, user menu or Preferences; UI text changes without reload | browser-locale default (nl-BE → NL, de → EN); persists after reload, navigation and sign-out; SSR already in chosen language; no hydration mismatch; song content untranslated | G/M | ✅ | ✅ | P1 | Story 3.7.1, `e2e/tests/i18n.spec.ts` |
| ACC-08 | Sober account settings | Profile, Security and Preferences pass axe contrast checks in light and dark mode | active tab and theme announce `aria-pressed` | M | ✅ | ✅ | P2 | `ux-v2-sober-account.spec.ts` (#485) |

### 4.3 Song Management (Epic 1.1 / 2.2)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SONG-01 | Add song via form | Create a song with title/author/content and save | missing required fields; validation errors | M/A | ✅ | 🔲 | P0 | 1.1.1 |
| SONG-02 | Guest add nudge | Guest clicking "Add Song" is prompted to log in / create account | nudge modal vs. silent redirect (see story note) | G | ✅ | 🔲 | P1 | 1.1.5 |
| SONG-03 | `.cho` file upload | Uploading a file auto-fills title/author/content | `.cho`/`.txt`/`.chordpro`/`.pro`; malformed file; drag-drop vs click | M/A | ✅ | 🔲 | P1 | 1.1.2 |
| SONG-04 | Smart paste | Pasting ChordPro metadata into lyrics auto-fills fields | title/author/key/capo; partial metadata; content-only | M/A | ✅ | 🔲 | P1 | 1.1.2-bis |
| SONG-05 | Chords-over-lyrics conversion | Pasted "chords over lyrics" auto-converts to ChordPro | non-chord text not misdetected; key/capo extraction | M/A | ✅ | 🔲 | P1 | 1.1.6 |
| SONG-06 | Edit song | Owner edits fields and saves | non-owner blocked (RLS); admin override | M(owner)/A | ✅ | 🔲 | P0 | 2.2.1 |
| SONG-07 | Delete song | Owner/admin deletes a song with confirmation | non-owner has no delete; cancel modal | M(owner)/A | ✅ | 🔲 | P0 | 1.1.3 |
| SONG-08 | No row delete | A song row has no delete button, also for the owner or an admin (#492) | buttons line up on every row | A | ✅ | ✅ | P2 | 1.1.4 |
| SONG-09 | Media links | Attach YouTube/Spotify/SoundCloud URLs; embeds render on detail | invalid URL; multiple embeds | M/A | ✅ | 🔲 | P1 | 1.1.7, 1.3.2/1.3.4 |
| SONG-10 | Draft auto-save | In-progress add form persists to localStorage and restores | clears after submit; create-mode only | M | ✅ | 🔲 | P2 | Story 1.1.8 |
| SONG-11 | Public/Private toggle | Set song visibility on create/edit ("Save as private"); search offers Public / Private, never Draft | private song hidden from guests | M/A | ✅ | ✅ | P1 | SongForm, `ux-v2-private-and-no-artist.spec.ts` (#564) |
| SONG-13 | No artist | Missing author is shown as "No artist"; "Traditional" stays when entered | list, song page, admin member page | G/M/A | ✅ | ✅ | P2 | `ux-v2-private-and-no-artist.spec.ts` (#565) |
| SONG-12 | Neutral category tags | Every tag in the Add/Edit song tag picker has the same colours; selected = inverted greys + `aria-pressed` | light and dark mode | M | ✅ | ✅ | P2 | `ux-v2-sober-colours.spec.ts` (Story 6.1.35) |
| SONG-14 | Sober Add Song form | Add Song form with metadata, tags and links sections open passes axe colour contrast; one accent button (Publish Song) | light and dark mode | M | ✅ | ✅ | P2 | `ux-v2-sober-song-form.spec.ts` (Story 6.1.35) |

### 4.4 Public Library & Discovery (Epic 1.2 / 2.3)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LIB-01 | Song list | Guest views the song list | empty state; pagination/infinite scroll | G | ✅ | 🟡 | P0 | 1.2.1 |
| LIB-02 | Search | Search by title / author / lyrics | cross-page results (see bug #129); debounce; clear restores list | G | ✅ | 🔲 | P0 | 1.2.2 |
| LIB-03 | Category filter | Filter songs by category (Water, Fire, …) | combine with search; no-results | G | ✅ | 🔲 | P1 | 2.3.1 |
| LIB-04 | Filter sidebar/modal | Open hamburger/filters and apply | mobile sheet vs desktop | G/M | ✅ | 🔲 | P2 | 2.3.2 |
| LIB-05 | Category page | Browse a single category page | unknown category slug | G | ✅ | 🔲 | P2 | 2.3.3 |
| LIB-06 | Sort | Sort by Title / Author / Newest | stable order; combine w/ filters | G | ✅ | 🔲 | P2 | SongsPageContent |
| LIB-07 | Auth-state refresh | Library updates after login/logout without manual refresh | private/draft appear on login; disappear on logout | G↔M | ✅ | 🟡 | P0 | bug #62 |
| LIB-08 | Filters: chords/melody/favorites/mine/status | Each filter narrows the list with correct counts | musician-gated Chords filter | M | ✅ | 🔲 | P1 | useSongsFilter |
| LIB-09 | Artists tab | Browse songs aggregated by author | author with 1 vs many songs | G | ✅ | 🔲 | P2 | `library/artists` |
| LIB-10 | Albums tab | Hidden (UXD-4): no tab, `/library/albums` renders not-found | — | G | ⚠️ | ✅ | P2 | `ux-v2-library-tabs.spec.ts` |
| LIB-11 | Recently viewed | Auth user sees recently viewed songs | requires auth; records on detail visit | M | ✅ | 🔲 | P1 | `library/recently-viewed` |
| LIB-12 | New tab | Unviewed recent songs on `/library/new` (validation 4; guest gate) | last_seen tracking | M | ✅ | 🔲 | P2 | `library/new` |
| LIB-13 | Home/Library guest access | Guest can reach Home & Library without login; `/explore` redirects to `/songs`, query kept (#574) | `ux-v2-bottom-bar.spec.ts`, `ux-v2-explore-redirect.spec.ts` | G | ✅ | ✅ | P2 | 1.2.3 |
| LIB-14 | Songbooks | `/songbooks` lists books with song counts; `/songbooks/<id>` lists songs by page; source line links to the book; unknown id = not-found | book with only private songs; `#source-<id>` anchor | G/M | ✅ | 🔲 | P2 | `docs/testing/ux-v3-songbook-pages.feature` |
| LIB-15 | Link suggestions | A member suggests "Suggest as a version of…"; admin and gatekeeper review every suggestion at `/suggestions` (preview, link or decline); the member gets a bell item; count badge on the user menu | `suggest-song-link.spec.ts` | M/A | ✅ | 🔲 | P2 | `docs/testing/ux-v3-suggest-song-link.feature` |

### 4.5 Song Viewer (Epic 1.3 / 2.1)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| VIEW-01 | Chords over lyrics | Detail page renders chords aligned above lyrics | songs without chords | G | ✅ | 🟡 | P0 | 1.3.1 |
| VIEW-02 | Stanza breaks | Double newlines render as visible stanza gaps | — | G | ✅ | 🔲 | P2 | bug #63 |
| VIEW-03 | Audio/YouTube/SoundCloud embeds | Embeds load and play on detail page | missing/invalid embed | G | ✅ | 🔲 | P1 | 1.3.2 / 1.3.4 |
| VIEW-04 | Back navigation | Navigate home/back from any page | deep-linked entry | G | ✅ | 🔲 | P2 | 1.3.3 |
| VIEW-05 | Screen wake lock | Wake lock acquired on detail; released on tab hide; re-acquired on return | unsupported browser graceful no-op | G | ✅ | 🔲 | P1 | 1.3.5 |
| VIEW-06 | Transpose | Musician transposes chords up/down | wrap A→G#; only when musician enabled | M(musician) | ⚠️ | 🔲 | P1 | 2.1.1 |
| VIEW-07 | Record view | Visiting detail records a "recently viewed" entry | guest not recorded | M | ✅ | 🔲 | P2 | recordSongView |
| VIEW-08 | Add-to-playlist from detail | Playlist picker opens and adds the song | unauth → nudge | M | ✅ | 🔲 | P1 | PlaylistPicker |
| VIEW-09 | Broken song links | Malformed song ids render not-found; load failures show translated copy | no raw `error.message` in the UI | G/M | ✅ | ✅ | P2 | `ux-v2-broken-song-links.spec.ts` (#578) |

### 4.6 Favorites (Epic 3.1)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FAV-01 | Heart a song (member) | Toggle heart; song appears in My Favorites | unheart removes it | M | ✅ | 🔲 | P0 | 3.1.2 |
| FAV-02 | Guest favorites | Guest hearts persist in localStorage | survive reload; merge on login (if supported) | G | ✅ | 🔲 | P1 | useGuestFavorites |
| FAV-03 | Favorites filter | Filter library to favorites only | empty favorites state | M | ✅ | 🔲 | P2 | useSongsFilter |

### 4.7 Playlists (Epic 4.1)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PL-01 | Create playlist | Authenticated user creates a playlist inline | empty/duplicate title validation; guest blocked | M | ✅ | 🔲 | P0 | `ux-v2-new-playlist-visibility.spec.ts` (private by default, public with the switch) |
| PL-02 | Add songs via search sheet | Open "+ Add Songs", search, add to playlist | song added at end; duplicate add | M | ✅ | 🔲 | P1 | 4.1.3 |
| PL-03 | Reorder songs | Drag-drop reorder persists | keyboard reorder; order survives reload | M | ✅ | 🔲 | P1 | PlaylistDetailClient |
| PL-04 | Remove song | Remove a song from the playlist | last song → empty state | M | ✅ | 🔲 | P2 | PlaylistDetailClient |
| PL-05 | Rename playlist | Owner renames; persists | non-owner cannot | M(owner) | ✅ | 🔲 | P2 | usePlaylistRename |
| PL-06 | Delete playlist | Owner deletes with confirmation | cancel | M(owner) | ✅ | 🔲 | P1 | playlistActions |
| PL-07 | Visibility toggle | Toggle public/private; icon + access change | guest sees public only | M(owner) | ✅ | 🔲 | P1 | 4.1.4 |
| PL-08 | Access control | Private playlist 404/redirect for non-owner; public viewable by anyone | logged-out vs logged-in | G/M | ✅ | 🔲 | P0 | `playlists/[id]` |
| PL-09 | Shareable link | Copy public playlist link; toast confirms | private link not shareable | M | ✅ | 🔲 | P2 | 4.1.5 |
| PL-10 | Description | Add/edit playlist description; persists | empty description | M(owner) | ✅ | 🔲 | P2 | 4.1.6 |
| PL-11 | Duplicate playlist | Duplicate creates "Copy of …" with same songs/order | navigates to new playlist | M | ❌ | 🔲 | P2 | 4.1.8 (#100; the menu item is disabled, "Soon") |
| PL-12 | Per-song transpose | Set +/- semitone offset per song in playlist; original unchanged | offset persists on reload | M(musician) | ⚠️ | 🔲 | P2 | 4.1.9 |
| PL-13 | Cover color/icon | Assign cover color/icon; reflected on card | default grey when unset | M(owner) | ⚠️ | 🔲 | P2 | 4.1.10 |
| PL-14 | Presentation/ceremony mode | Full-screen present; arrows/swipe advance; wake lock active; Esc exits | mobile swipe vs desktop keys | M | ⚠️ | 🔲 | P1 | 4.1.7 |
| PL-15 | Sober playlist styling | Detail, menu, Add Songs sheet and export sign-in dialog pass axe contrast in light and dark | guest/member, desktop/mobile | G/M | ✅ | ✅ | P2 | `ux-v2-sober-playlists.spec.ts` (#485) |

### 4.8 Gatekeeper Tools (Epic 3.4)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GK-01 | Assign Gatekeeper role | Admin promotes a member to Gatekeeper | gains GK tools, keeps member caps | A | ⚠️ | 🔲 | P1 | 3.4.1 |
| GK-02 | Flag song | GK flags "Needs Improvement"/"Duplicate"; badge + queue + owner notified | resolve flag removes badge | GK | ⚠️ | 🔲 | P1 | 3.4.2 |
| GK-03 | Edit others' metadata | GK edits key/capo/categories/media of any song | content fields not editable by GK | GK | ⚠️ | 🔲 | P1 | 3.4.3 |
| GK-04 | Merge duplicates | GK merges duplicate into canonical; version selector; redirects | both contributors credited/notified | GK | ⚠️ | 🔲 | P2 | 3.4.4 |
| GK-05 | Feature playlist | GK marks public playlist as Featured; appears in curated section | unfeature; none-featured hides section | GK | ⚠️ | 🔲 | P2 | 3.4.5 |
| GK-06 | Tool visibility gating | GK actions hidden from Member/Guest | — | M/G negative | ⚠️ | 🔲 | P1 | 3.4.1 |

### 4.9 Navigation & Layout (Epic 1.1 / 1.3)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| NAV-01 | Mobile bottom nav | Bottom bar shows Home/Search/Library/Create on mobile; hidden on desktop | active-tab highlight | G/M | ✅ | 🔲 | P1 | 1.1.9 |
| NAV-02 | Avatar vs hamburger | Logged-in mobile shows avatar opening side menu; guest shows hamburger | top-right avatar hidden on mobile | G/M | ✅ | 🔲 | P2 | 1.1.9 |
| NAV-03 | Create tab guest nudge | Guest tapping Create gets sign-in nudge | — | G | ✅ | 🔲 | P2 | 1.1.9 |
| NAV-04 | Desktop sidebar | Sidebar links navigate; collapse/expand | active state | M | ✅ | 🔲 | P2 | Sidebar |
| NAV-05 | Header / global search | Header search opens global search modal | keyboard shortcut; non-song pages | G/M | ✅ | 🔲 | P2 | GlobalSearchModal |
| NAV-06 | Deep links | Query params (`?search=`, `?tag=`, `?sort=`, `?next=`) restore state | invalid params | G | ✅ | 🔲 | P2 | SongsPageContent |
| NAV-07 | Sober header styling | Header, user menu, notifications and language/theme pickers pass axe contrast checks | light and dark mode | G/M | ✅ | ✅ | P2 | `ux-v2-sober-header.spec.ts` (#485) |

### 4.10 PWA (Epic 3.3 / 4.5)

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PWA-01 | Manifest / installability | Manifest served; install prompt available; standalone launch | icons 192/512; theme color | G | ✅ | 🔲 | P2 | 3.3.1 |
| PWA-02 | Branding | Installed app shows icon/name/splash/theme | — | G | ✅ | 🔲 | P2 | 3.3.2 |
| PWA-03 | Offline fallback | Offline shows branded page; cached pages still load | not-cached route; Retry offline; auto-reload online | G | ⚠️ | 🟡 | P2 | 4.5.1, `offline.spec.ts` |

### 4.11 Administration (Epic 3.6)

Spec: `e2e/tests/admin-users.spec.ts` · Gherkin: `docs/testing/admin-users.feature` (`@e2e`).

| ID | Feature | Scenario | Variants / Edge cases | Roles | Feat | E2E | Pri | Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ADMIN-01 | Access restricted | Non-admin opening `/admin/users` sees "Access Denied", no user list | member, gatekeeper, musician (expert) | M/GK | ✅ | ✅ | P0 | 3.6.1 |
| ADMIN-02 | Guest redirect | Guest opening `/admin/users` lands on `/auth/login` | redirect by `proxy.ts` | G | ✅ | ✅ | P1 | 3.6.1 |
| ADMIN-03 | Admin entry point | "Admin Portal" link in account menu for admin only | member has no link; desktop only | A/M | ✅ | ✅ | P2 | 3.6.1 |
| ADMIN-04 | Users overview | Every seeded account listed with role badge, join date and status | — | A | ✅ | ✅ | P0 | 3.6.1 |
| ADMIN-05 | Search / filter | Search by e-mail, "No users found" empty state, "Musician / Expert" role filter | — | A | ✅ | ✅ | P1 | 3.6.1 |
| ADMIN-06 | User detail & contributions | Detail shows e-mail, role, musician status, joined, last active; tabs list songs, versions, playlists | expert shows "Musician: Yes"; back link | A | ✅ | ✅ | P0 | 3.6.1 |
| ADMIN-07 | Unknown user | `/admin/users/<unknown id>` shows "User Not Found" with link back | rendered with HTTP 200 (streamed by `app/loading.tsx`) | A | ✅ | ✅ | P2 | 3.6.1 |
| ADMIN-08 | Sort users | "Most songs" orders rows by song count and survives a reload | name A-Z/Z-A and fewest songs covered by @unit | A | ✅ | ✅ | P2 | 3.6.5 |
| ADMIN-09 | Clickable rows | Clicking a row outside "Details" opens the user's details | keyboard Enter via the row link | A | ✅ | ✅ | P2 | 3.6.6 |
| ADMIN-10 | Invite a user | Admin invites an e-mail as Member; the mail link opens `/auth/finish-registration` signed in; name + password saved; the user is signed in as Member (`/admin/users` shows Access Denied, not login) | local stack with mail catcher only (skips elsewhere); Gherkin: `admin-invite-users.feature` | A | ✅ | ✅ | P1 | 3.6.2 |

---

## 5. Coverage Gaps & Suggested Implementation Order

No E2E specs exist yet, so **every row above is a gap.** Recommended phased rollout:

### Phase 0 — Foundation (enable E2E at all) — ✅ scaffolded (GH #142)
1. ✅ Added Playwright + `@playwright/test`, `playwright.config.ts` (chromium-desktop + mobile-chrome), `webServer` against a production build.
2. ✅ Per-role `storageState` setup (`e2e/auth.setup.ts`) against the existing seeded accounts (admin/musician/member). _Gatekeeper account not seeded yet — add when GK specs land._ Local Supabase already seeds via `supabase/seeds/*.sql`.
3. ✅ CI job (`.github/workflows/e2e.yml`) runs `@smoke` specs on PRs. The full suite runs nightly, on dispatch and on push to `develop` (#797).

> **Remaining to fully "close" Phase 0:** verify the suite actually runs green in CI against a booted Supabase (the specs are authored but unverified in this environment), then mark the 🟡 rows ✅.

### Phase 1 — P0 smoke paths (critical, must stay green)
AUTH-01/02/04/05, ACC-01, SONG-01/06/07, LIB-01/02/07, VIEW-01, FAV-01, PL-01/08. These cover "can a user sign in, browse, view, add/edit/delete a song, favorite, and create/access a playlist."

### Phase 2 — P1 core features
Remaining auth/account (AUTH-03/06/07/09, ACC-02/03/05/06), song import flows (SONG-03/04/05/09/11), discovery (LIB-03/08/11), viewer (VIEW-03/05/06/08), playlists (PL-02/03/06/07/14), gatekeeper core (GK-01/02/03/06), NAV-01.

### Phase 3 — P2 edges & emerging features
Everything remaining, prioritizing features as they move from ⚠️/❌ to ✅ (presentation mode, per-song transpose, cover color, merge/feature, offline fallback, albums).

### Notes on ⚠️/❌ features
Rows marked ⚠️ (musician transpose, onboarding question, presentation mode, per-song transpose, cover color, gatekeeper suite, offline, avatar upload) should have their E2E spec authored **together with** the feature implementation, not before — link each to its story/issue so this matrix updates as those land.

---

## 6. Maintenance

- When a new user story is added to `docs/logbook/epic&user stories.md`, add a matching matrix row here (status 🔲) in the same PR.
- When a feature's E2E spec lands, flip its E2E status to ✅ and link the spec path.
- Treat this matrix as the **definition-of-done checklist** for E2E coverage; a feature is not "fully tested" until its P0/P1 rows are ✅.
