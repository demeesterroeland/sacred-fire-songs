# Epics & User Stories: Sacred Fire Songs

**Version:** 2.71
**Status:** Living Document
**Date:** Dec 9, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.0** | Dec 25, 2025 | Initial Document Creation. Defined Epics and User Stories for Phases 1-4. |
| **1.1** | Dec 29, 2025 | Added Story 1.3.3 (Navigation) and aligned UI mockups. |
| **1.2** | Jan 04, 2026 | Added stories for Dashboard, Category Filtering, Desktop View, and YouTube links based on user feedback. |
| **1.3** | Jan 10, 2026 | Changed project name to Sacred Fire Songs. |
| **1.4** | Jan 10, 2026 | Added Roles & Permissions Summary table. |
| **1.5** | Jan 10, 2026 | Expanded song management stories (Members create, Owners edit). |
| **1.6** | Jan 10, 2026 | Refactored "Upload" terminology to "Add Song". |
| **1.7** | Jan 11, 2026 | Implemented Edit Song (Story 2.2.1), Access Control, Mock Auth, and Logout. |
| **1.8** | Jan 17, 2026 | Added Story 1.1.6 (Auto-convert Chords) and Story 1.1.2-bis (Smart Paste). |
| **1.20** | Feb 3, 2026 | Added Story 1.1.8 (Draft Auto-Save). |
| **1.21** | Feb 23, 2026 | Removed Home page search box and renamed "Browse Songs" to "Search Songs". |
| **1.22** | Feb 26, 2026 | Codebase audit: marked 1.1.4 as [Partial] (missing card-level delete icons), 1.1.5 as [Not Implemented] (no guest upload modal), 1.1.6 as [Implemented] (full chords-over-lyrics detection and conversion). |
| **1.23** | Feb 26, 2026 | Marked stories 1.3.2, 1.3.4, and 1.3.5 as [Implemented] (SoundCloud embed, YouTube embed, Screen Wake Lock). |
| **1.24** | Feb 26, 2026 | Marked 2.3.1 as [Implemented] (category filtering); removed story 3.1.1 (social login — out of scope). |
| **1.25** | Feb 26, 2026 | GH sync: added stories 1.2.2, 2.3.3; marked 2.3.2, 3.1.2, 4.4.1 as [Implemented]; closed GH #13; fixed GH #56 label (1.1.7→1.1.8). |
| **1.26** | Feb 26, 2026 | Marked 1.1.4 as [Implemented]: delete icons on song cards in library view (owner/admin, hover-visible, top-right overlay) plus profiles RLS policies fix. |
| **1.27** | Feb 26, 2026 | Marked 1.1.5 as [Implemented]: guest upload modal (Log In / Create Account) now shows when unauthenticated user clicks "Add Song". |
| **1.28** | Feb 26, 2026 | Marked 1.1.4 as [Implemented]: delete icons on song cards in library view (owner/admin, hover-visible, top-right overlay) plus profiles RLS policies fix. |
| **1.29** | Feb 28, 2026 | Added playlist feature stories 4.1.3–4.1.10: quick-win playlist enhancements (search-and-add sheet, visibility toggle, shareable link, description) and high-value future features (presentation mode, duplicate, per-song transpose, cover color). |
| **1.30** | Feb 28, 2026 | Added Epic 4.5 (Progressive Web App): stories 4.5.1 (Install as App), 4.5.2 (App icons & branding), 4.5.3 (Offline shell/fallback). Updated Roles & Permissions table. |
| **1.31** | Feb 28, 2026 | Moved PWA install (3.3.1) and branding (3.3.2) to new Epic 3.3 in Phase 3; offline fallback remains as 4.5.1 in Phase 4. |
| **1.32** | Feb 28, 2026 | Added Epic 3.4 Gatekeeper role: stories 3.4.1 (role & permissions), 3.4.2 (flagging & queue), 3.4.3 (metadata editing), 3.4.4 (duplicate merging), 3.4.5 (featured playlists). Updated Roles & Permissions table. |
| **1.33** | Feb 28, 2026 | Removed Musician as a role. Added Epic 3.5: Musician profile setting (self-declared). Role hierarchy is now Guest → Member → Gatekeeper → Admin. Updated Roles & Permissions table. |
| **1.34** | Mar 1, 2026 | GH sync: marked 3.3.1, 3.3.2, 4.1.8 as [Implemented]. Added Story 1.1.9 (Spotify-style mobile bottom nav bar). |
| **1.34** | Jun 28, 2026 | Added Epic 4.6: Private Rehearsal & Audio Storage (Story 4.6.1) for microphone recording and private Supabase storage uploads. |
| **1.35** | Jul 14, 2026 | Vercel preview deploy fix (`framework: null` → `nextjs`), Enter key submits search in modal, header spacing polish. Merged to main, closed #185. Story 1.2.4 fully deployed. |
| **1.36** | Oct 30, 2026 | Marked Story 4.2.1 as [Implemented] (Issue #18 / PR #220: PDF Setlist export for ceremony musicians using ChordSheetJS & jsPDF). |
| **1.37** | Oct 30, 2026 | Added Epic 3.6 (Administrative Management, #257) and Story 3.6.1 (User Overview, Details & Contributions, #258); marked Story 3.6.1 as implemented, noted that comments/flags are not modelled yet and linked the executable spec `testing/bdd/features/admin/admin-users.feature`. |
| **1.38** | Oct 30, 2026 | Added Epic 3.7: Multi-Language Support (Story 3.7.1, issue #246) with acceptance criteria I18N-01…I18N-12 (I18N-11: PDF export from #220; I18N-12: six additional languages), executable in `testing/bdd/features/i18n/i18n.feature`. |
| **1.39** | Oct 30, 2026 | Added Stories 3.6.2 (invite/create users, #275), 3.6.3 (suspend/reactivate, #276), 3.6.4 (change role, #277), 3.6.5 (sort by name and songs, #278, implemented) and 3.6.6 (clickable user rows, #279, implemented). |
| **1.40** | Oct 30, 2026 | Added Phase 5 (Engineering Excellence) with Epic 5.1: Gitflow CI/CD Migration, stories 5.1.1–5.1.14 [Planned]. Plan: `docs/plans/2026-10-30-gitflow-cicd-migration.md`; executable spec: `testing/bdd/features/cicd/gitflow-cicd.feature`. |
| **1.41** | Oct 30, 2026 | Epic 5.1 created on GitHub: master epic #280, phase epics #281–#286, Task 5.1.0 #287, stories #288–#301 (sub-issues, `model:tier-1/2` labels, blocked-by dependencies). Linked issue numbers in the story table. Story 5.1.1 aligned with owner decision D4 (PR smoke against staging, no local stack). |
| **1.42** | Oct 30, 2026 | Added Stories 4.2.3 (#303, PDF footer: site URL + 1 cm song QR code) and 4.2.4 (#304, reuse the setlist PDF while the playlist is unchanged), both [Implemented]. |
| **1.43** | Oct 31, 2026 | Epic 5.1 Phase 1 (PR #310): Stories 5.1.1 (CI quality gate; required checks on the `main` ruleset), 5.1.3 (single unit-test tree) and 5.1.12 (pinned actions, permissions, Dependabot) implemented; Story 5.1.2 (E2E) deferred by the owner. |
| **1.44** | Oct 31, 2026 | Epic 5.1 Phase 2 (#283): Stories 5.1.5 (PR policy) implemented, 5.1.4 (rulesets as code, `develop` ruleset pending owner action) and 5.1.6 (script fixes; `--admin` removal waits for Phase 4) partly implemented. |
| **1.45** | Oct 31, 2026 | Story 5.1.4 [Implemented] (both rulesets applied). Story 5.1.7 [Partial]: develop images + `deploy-staging.yml` + server deploy script (kept outside this repo), rollout pending. Story 5.1.11 [Deferred] (staging is reachable on a private network only). |
| **1.46** | Nov 3, 2026 | Story 5.1.7 re-scoped: deployment of the maintainer's environments moved out of this public repo (`deploy-staging.yml` removed); this repo only publishes images. Added public-repo isolation enforcement (`isolation` CI job, git hooks, Claude Code hook). |
| **1.47** | Nov 4, 2026 | Story 4.5.1 [Partial]: offline fallback page for page navigations implemented (#353, `testing/bdd/features/offline/offline.feature`); cached pages and songs offline (second scenario) not yet. |
| **1.48** | Nov 4, 2026 | Aligned MD logbook with GitHub: synced [Implemented] statuses (3.4.6, 4.2.1, 4.2.3, 4.2.4, 5.1.3, 5.1.4, 5.1.5); added Story 1.2.5 (#218), Stories 3.1.1 (#13), 3.1.3 (#140), 3.1.4 and sub-stories 3.1.4.1–3.1.4.6 (#323–#329); expanded Epic 4.3 with Stories 4.3.2–4.3.8 (#357, #358–#364). |
| **1.49** | Nov 4, 2026 | Added Stories 4.6.2 (User-to-User Private Sharing with DRM-lite restriction), 4.6.3 (Public Publication with Explicit Singer Consent Disclaimer), and 4.6.4 (Singer Attribution & Musician Profile Linking), all [Implemented]. Executable spec: `testing/bdd/features/recording/recording-sharing.feature`. |
| **1.50** | Nov 4, 2026 | Added Story 4.6.6 (Notification & Email Dispatching for Shared Rehearsal Recordings, #373) [Implemented]. Executable spec: `testing/bdd/features/recording/share-notifications.feature`. |
| **1.51** | Nov 4, 2026 | Added Phase 6 and Epic 6.1 (UX & Design Rework, #375): 9 group epics and 34 stories from the UX research in `docs/ux-research/`. |
| **1.52** | Nov 5, 2026 | Added Story 4.6.5 (Personal Reordering of Shared-with-Me and Public Recordings, #420) [Planned] with Option A decision (decoupled user-specific ordering table). |
| **1.53** | Nov 5, 2026 | Epic 5.1: Story 5.1.8 (#297) re-scoped and implemented — promotion `develop` → `main` via `scripts/cicd/develop2main.sh` (merge commit, no `--admin`) and versioned release images; production deployment lives outside the public repo. Story 5.1.6 (#294) completed (no script uses `--admin`). Stories 5.1.1, 5.1.7 and 5.1.12 closed on GitHub. |
| **1.54** | Nov 5, 2026 | Story 5.1.9 (#298) implemented: `back-merge.yml` opens the PR `main` → `develop` after every push to `main`, labels conflicts; merged by the owner, never automatically. |
| **1.55** | Nov 5, 2026 | Story 5.1.13 (#300) implemented: development guide 2.0 (Gitflow, environments, CI vs CD boundary), Gitflow PR template, `/start-story` and `/sync-artifacts` target `develop`, README contributing; documentation contract in `ci-gate`. Story 5.1.10 (#299) code complete; its end-to-end check moves into the 5.1.14 dress rehearsal (owner). |
| **1.56** | Nov 5, 2026 | Epic 6.1: Story 6.1.1 (#385, G1.1) implemented on the integration branch `feat/ux-v2` — design tokens, component primitives and token tests (`docs/design/design-tokens.md`). |
| **1.57** | Nov 5, 2026 | Epic 6.1: Story 6.1.33 (#417, G9.1) implemented on `feat/ux-v2` — E2E fixtures removed by a Playwright global teardown; seed hygiene checks. |
| **1.58** | Nov 5, 2026 | Epic 6.1: Story 6.1.8 (#392, G2.3) implemented on `feat/ux-v2` — sticky song title truncates at the end. |
| **1.59** | Nov 5, 2026 | Epic 6.1: Story 6.1.23 (#407, G5.2) implemented on `feat/ux-v2` — Library tabs fit a phone, Albums hidden behind a feature flag (UXD-4). |
| **1.61** | Nov 5, 2026 | Epic 6.1: Story 6.1.6 (#390, G2.1) implemented on `feat/ux-v2` — `Chords · A− · A+` reader toolbar, size persisted per device. |
| **1.60** | Nov 5, 2026 | Epic 6.1: Story 6.1.7 (#391, G2.2) implemented on `feat/ux-v2` — song meta and Key · Capo · Tuning on one grey line each. |
| **1.92** | Nov 6, 2026 | Epic 6.1: validation round 1 after the owner's phone run (Part of #375): auto-scroll only when the lyrics run below the fold (Story 6.1.10 / #394), expanded meta line (6.1.7 / #391), one focus style for text fields, the search suggestions in the page flow (6.1.29 / #413), search options on tokens, translated feedback and song flags across versions (6.1.11 / #395). Acceptance criteria of those stories now read as in `testing/bdd/features/library/validation-round-one.feature`. |
| **1.93** | Nov 7, 2026 | Epic 6.1: review round on the validation round 1 PR (#474, Part of #375): acceptance criteria of Stories 6.1.10 (auto-scroll offered only when the lyric text runs below the visible area above the fixed bars), 6.1.29 (suggestions close on the click and keep the scroll position), 6.1.1 (one focus cue per field, readable chip counts), 6.1.11 (a lyrics-only version has no Chords switch; a bracketed section label is not a chord) and the i18n policy (no raw server or database text in a toast) verified against the code; decisions UXA-061 to UXA-066. |
| **2.21** | Nov 13, 2026 | Epic 6.1: Story 6.1.39 (#566) implemented on `feat/ux-v3`: transpose sits next to the Chords switch in the reader toolbar and leaves the ⋮ menu; key, capo and non-standard tuning (`Key D · Tuning: Drop D`) show only while chords are on (the beats stay); after a transpose only the new key shows; per binding owner decision, standard tuning is omitted completely from `technicalItems()` on both the song page and the PDF (`testing/bdd/features/reader/chord-tools.feature` v1.1, `testing/bdd/features/reader/pdf-export.feature` v1.2). Cross-review fixes: `ReaderToolbar` keeps a stable live region and exposes the shift in the reset button label; BDD steps chain `readingState` + `chordTools` across Both, Translation-only, and UXA-032 member/guest roles. Story 6.1.10 (#394) now reads: transpose is in the toolbar, not the ⋮ menu. |
| **2.22** | Nov 13, 2026 | Epic 6.2: Story 6.2.2 (#583) implemented on `feat/583-practice-media-indicator`: Practice shows an accessible Headphones cue only when the selected version has reference media; its saved-recording count remains independent. Added the acceptance criteria to `testing/bdd/features/reader/song-action-bar.feature` and the selected-version e2e assertion. |
| **2.23** | Nov 13, 2026 | Synced `develop` acceptance criteria: non-public songs are labelled Private, missing authors show No artist, `/explore` redirects to `/songs` with its query, and malformed song ids render not-found; UX v2 account and playlist accessibility checks are recorded in the E2E matrix. |
| **2.20** | Nov 13, 2026 | Epic 6.2: Story 6.2.25 (#570, G5.8) implemented on `feat/ux-v3`: the global search window opened from any non-`/songs` page (`GlobalSearchModal`) now offers **Songbook** and **Language** filters using the same `SearchFiltersModal` selects and i18n keys as `/songs`, submitting `?songbook=<id>&language=<slug>`. Option 1: read-only `SECURITY INVOKER` SQL function `fn_search_filter_counts()` (migration `20261113140000_search_filter_counts.sql`, `db-schema.sql` v3.12) enforces caller RLS via explicit join on `compositions` (guest sees public only, member sees public + own private, admin sees all) and counts `Languages` categories (not `song_translations`); React Query fetches only while open (`enabled: isOpen`, 5 min cache, invalidated on song save/delete). Known limit: modal counts are total visible counts per option ignoring other active modal filters. Executable: `testing/bdd/features/search/global-search-filters.feature` (`@unit`, `@seed`). Row and acceptance criteria added. |
| **2.19** | Nov 13, 2026 | Epic 6.2: Story 6.2.24 (#569, G5.7) implemented on `feat/ux-v3`: *Search options* lets a reader choose a language only in the **Language** select, no longer in `TagSelector` (`components/library/TagSelector.tsx`), where `filterTagSelectorGroups()` (`lib/songs/browseFilters.ts`) omits the *Languages* group both when opened and in `filteredGrouped` search results. Song add/edit forms use `CategorySelector` (`components/song/CategorySelector.tsx`) and `useTaxonomy()` is unchanged, so assigning a song's language on edit is unaffected. Legacy links carrying a language slug in `?category=`, `?tag=`, or `?tags=` (e.g. `/songs?category=dutch`) are normalized inside `useSongsFilter`'s `parseUrl` via `normalizeLegacyLanguageParams(params, knownLanguageSlugs(songs, taxonomy))`, so they still filter Dutch songs, show `"Dutch"` in **Language**, omit duplicate language chips from `TagSelector`, and serialize to `?language=<slug>` on the next filter change. Added Story 6.2.24 row and acceptance criteria; executable spec: `testing/bdd/features/i18n/language-filter-only.feature` (`@unit`). |
| **1.94** | Nov 7, 2026 | Epic 6.1: validation round 2, batch 2 (Part of #375): acceptance criteria updated for Story 6.1.4 (#388: amounts between parentheses, "Air (3)"), 6.1.8 (#392: the full title wraps at the top of the page on a phone, the truncated copy shows only after scrolling past it), 6.1.10 (#394: transpose, scroll speed and a Screen stays on switch live in the one ⋮ menu; the toolbar has no ⋯), 6.1.11 (#395: every version has a `?version=` link, replaced in place, shared by Share), 6.1.23 (#407: History, Artists and Shared with me share one heading size) and 6.1.24 (#408: the Library "+" floats at the bottom right). New: Terms and Privacy pages (draft) with the operator from the server environment. |
| **2.24** | Nov 13, 2026 | Epic 6.1: Story 6.1.40 (#586, G4) added and implemented on `feat/586-media-indicators`: one dot on Practice when there is media or a take to open; the Listen and Record tabs of the Practice panel show how many items each holds. Owner decision: no per-provider indicators, nothing on the Playlist button; the dot supersedes the Headphones cue and separate take count of Story 6.2.2 (#583). |
| **2.16** | Nov 13, 2026 | Sync: merge of `origin/develop` into `feat/ux-v3`. develop's row 1.99 (Story 6.1.38, role badge on a profile) clashed with the `feat/ux-v3` number and is kept as 2.15; no story changes. |
| **2.15** | Nov 13, 2026 | (develop 1.99) Epic 6.1: Story 6.1.38 (#534) added and implemented on `feat/534-role-badges`: a profile page shows one badge per role (admin, gatekeeper, expert, musician, member) with its own label and icon; every signed-in member sees every role, a guest reads no role. |
| **2.18** | Nov 13, 2026 | Epic 6.2: Story 6.2.22 (#542): the alias hint reads **"Also known as …"** (owner decision, Nov 13, 2026: the story's original wording), in the song list and in the **+ Add Songs** sheet alike (one key, `songs.matchAlias`, all 8 locales; `qu` needs a native-speaker check); the 6.2.18 and 6.2.22 acceptance criteria now expect "Also known as …". |
| **2.17** | Nov 13, 2026 | Epic 6.2: Story 6.2.22 (#542, G5.5) implemented on `feat/ux-v3` (PR into `feat/ux-v3`, in review): the **+ Add Songs** sheet of a playlist finds songs with the song list's own matcher and ranking (`songMatchesSearch` / `rankSongsBySearch`, `lib/songs/search.ts`, #521): by title, alias, any author and the title in a songbook; each row shows the same *Matched by …* hint, linked to the row with `aria-describedby`. The sheet reads the song list's rows (`fetchAllSongs`, the `['songs','all']` react-query entry, `SONGS_SELECT`) instead of its own `ilike('title')` select capped at 50, so there is no second `song_version_sources (` embed; the sheet shows the first 50 by rank (`ADD_SONGS_RESULT_LIMIT`). Acceptance criteria and story row added; `testing/bdd/features/library/add-songs-search.feature`. |
| **2.16** | Nov 13, 2026 | Epic 6.2: Story 6.2.23 (#547, G5.6) implemented on `feat/ux-v3` (PR into `feat/ux-v3`, in review): search also finds a song by the title of a translation (`song_translations.title`), accents and case ignored; the row's grey line names the language ("Dutch: Moeder Aarde"). `SONGS_SELECT` embeds `song_translations(language, title)` once; the matcher is extended additively (`translationTitle`), no signature changed. Decision: translation lyrics are not searched, titles only (documented in the design doc, 2.25). Guests get translations of public songs only (existing RLS, unchanged). No migration. Spec: `testing/bdd/features/search/search-translations.feature`. |
| **2.15** | Nov 13, 2026 | Epic 6.2: Story 6.2.19 (#522, G5.2) implemented on `feat/ux-v3` (PR into `feat/ux-v3`, in review): the search filter sheet filters by songbook and by language, each a select with a count per option (counts follow the other filters, never their own choice); both run in memory over the songs already fetched (the list select's one sources embed now also carries the book id, title and short name); state in the URL (`?songbook=`, `?language=`); labels in all 8 locales (`qu` pending a native-speaker check). Added the Story 6.2.19 row and acceptance criteria (executable: `testing/bdd/features/search/browse-filters.feature`, `@unit`). Review round: the counts follow the sheet's whole draft (not the applied filters); a book or language in the URL that no song has reads "Unknown songbook" / "Unknown language". |
| **2.14** | Nov 13, 2026 | Epic 6.2: Story 6.2.14 (#517, G3.2) implemented on `feat/ux-v3`: the reader switch *Original · Translation · Both* (owner decision Nov 13, 2026; songs with a translation with lyrics) — *Translation* / *Both* use the language of the language switch (first by default), which now lists languages only and shows with two or more of them; every state within two taps. *Both* shows each stanza of the original with its translation, side by side from md up and line under line on a phone. Extra stanzas on either side keep their own row (nothing dropped); a chord intro does not shift the pairs; chords on the original only (translation lyrics only); A− / A+ size both columns; each column has its language and a direction read from its lyrics, and stanzas use logical sides (RTL-safe; review round on PR #545). Reading rules (view in effect, default language, which switches show, transpose and source line follow the original in Both, translator, addresses) live in `lib/songs/readingState.ts`. The view is in the address (`?lang=<tag>&view=translation|both`, none for the original; kept in the share link; old `?lang=` links open the translation; stale values replaced; a version switch returns to Original and remembers the language), not a device preference. 8 locales (`qu` for a native check). Executable: `testing/bdd/features/reader/translation-both.feature` (`@unit`, `@seed`). |
| **2.13** | Nov 13, 2026 | Epic 6.2: review of PR #560 (Story 6.2.17 / #520): a wrapped row of a long line never prints in the footer or QR area, the closing repeat bar never lands on the last word (it moves to its own row when the text reaches the margin), an untitled playlist item prints the translated "untitled song" label, and a different database order of the sources does not make the PDF regenerate. Acceptance criteria of Story 6.2.17 extended with four scenarios (`testing/bdd/features/reader/pdf-export.feature` v1.1). |
| **2.12** | Nov 13, 2026 | Epic 6.2: Story 6.2.17 (#520, G4.3) implemented on `feat/ux-v3` (PR into `feat/ux-v3`, in review): the PDF sheet of a song shows the key, capo, tuning and beats like the song page's meta line, the source credit line under the lyrics, and the repeat bars (`‖:` … `:‖ ×N`); the export prints the version a playlist item is pinned to with the item's transposition; labels follow the exporting user's language (8 locales, existing strings reused). Executable: `testing/bdd/features/reader/pdf-export.feature`. Row and acceptance criteria added. |
| **2.11** | Nov 13, 2026 | Epic 6.2: Story 6.2.11 (#514, G2.2) implemented on `feat/ux-v3` (PR in review): `/songbooks` lists the printed books with their song counts and `/songbooks/<id>` lists one book's songs by page (title, compiler, community, year, attribution; open to guests; sixth Library tab *Songbooks*; the source line links to the book at the row of that source). Pages are ordered naturally (`2` before `10`, `12` before `12a`, a missing page last, then title); a song printed on several pages is listed once per page and links to the right version (`?version=`), versions on the same page are one row; guests see public songs only, a book without a readable song is a 404 (and left out of the list). 8 locales (`qu` for a native check). Review fixes: roman pages sort by value after the numbers (`iv, v, ix, x, xii`), the tab shows the book title (not-found title for an unknown or unreadable book), a merged row highlights on its second anchor, the page column keeps `pp. 138–139` on one line. Executable: `testing/bdd/features/library/songbook-pages.feature` (`@unit`, `@seed`). |
| **2.10** | Nov 13, 2026 | Epic 6.2: Story 6.2.21 (#524, G5.4) implemented on `feat/ux-v3`: catalog songs and versions corrected in the app are marked (`edited_in_app`, `edited_at`, `edited_fields`) by a database trigger, so no app code path can forget it; only signed-in app users mark (also through database functions such as linking a song as a version), importers (service role) and data migrations do not, and nobody can clear a marker from the app except an admin. Importer contract in `docs/guides/importing-songbooks.md` (v1.4): skip marked rows, report them. Admin → Catalog edits lists the corrections, downloads them as JSON (catalog keys, changed fields, current values) and marks each one as taken over. Migration `20261112160000_protect_catalog_app_edits.sql`. 8 locales (`qu` for a native check). Executable: `testing/bdd/features/reader/protect-app-edits.feature` (`@unit`, `@seed`). Review of PR #540 (Nov 13, 2026): *Taken over* clears only the correction that was downloaded (a newer one stays marked and the admin is asked to download again), in a themed confirmation dialog; the export and clear RPCs refuse the service role (importers use plain SQL on the marker columns); removing a catalog key counts; a moved version exports its new song's slug; the contract documents app deletions and merge redirects (`resolveCatalogSlug`). Re-check (Nov 13, 2026, after #536 landed): importers resolve every slug with `fn_song_id_for_catalog_slug` and write no song-level content for a redirected slug, only its versions under the target ('moved' vs 'redirect' documented; `resolveCatalogSlug` is now a thin mapping of that lookup); the real `fn_link_song_as_version` runs in a `@seed` scenario as an admin and its markers are asserted for both slug cases; only `catalog_slug` is editable in the app; read `edited_at` as text; focus moves to the next row after *Taken over*; the service role may not execute the trigger function. |
| **2.09** | Nov 13, 2026 | Epic 6.2: Story 6.2.20 (#523, G5.3) implemented on `feat/ux-v3`: the edit form has a *Songbook details* section with the version's **beats** (a count from 1 to 99 or counts joined with `y & + / -` or a comma: `8`, `6`, `8y4`; the format the meta line prints) and **About this song** note (plain text, paragraph breaks kept, at most 4000 characters), and shows the version's **source** read-only; admins get a *Correct source* button for the page and original title of the primary source (the songbook itself is not editable here). Only changed fields are written; a blank beats or note saves NULL. Permissions are unchanged (contributor or admin of the version; catalog keys stay admin-only). 8 locales (`qu` for a native check). Executable: `testing/bdd/features/reader/edit-version-meta.feature` (`@unit`, `@seed`). A write the database filters without an error (no row back: a song owner editing a catalog version, an admin whose source update is refused) is reported with a translated message, never shown as saved; the source correction is the last step of the save, so a refusal says "version saved, source not corrected" and keeps categories and tags. |
| **2.08** | Nov 13, 2026 | Epic 6.2: Story 6.2.18 (#521, G5.1) implemented on `feat/ux-v3` (PR into `feat/ux-v3`, in review): search finds a song by alias (`compositions.aliases`), any author and the original title in a songbook (`song_version_sources.original_title`, every version), ignoring case and accents; when the title did not match, the row says why ("Matched by alias: …"). One in-memory matcher (`lib/songs/search.ts`) serves the free-text filter and `filterSongs`; `SONGS_SELECT` embeds the sources once. The whole list is fetched in 1000-row pages (PostgREST `max_rows`), title matches are listed first. No migration and no index: nothing searches in the database (see the design doc, 2.20, for when to add `pg_trgm`). Known limit, follow-up story: the **+ Add Songs** sheet of a playlist still matches the title only (it would need the whole catalog or a lighter list fetch there). Spec: `testing/bdd/features/search/search-aliases.feature`. |
| **2.07** | Nov 13, 2026 | Epic 6.2: Story 6.2.9 (#512, G1.4) implemented on `feat/ux-v3` (PR into `feat/ux-v3`, in review): admins (any song) and gatekeepers (only songs they own: source and target) link a duplicate song as a version of another song from the song menu (search, preview of what moves, clear confirm; no undo); both songs must be public or both private, for everyone. One database function `fn_link_song_as_version` moves versions (recordings and playlist entries follow), merges categories, aliases, authors and favourites, keeps the catalog slug reachable, leaves a redirect from the old link (chains collapse) and an audit entry (`testing/bdd/features/reader/link-song-version.feature`). |
| **2.06** | Nov 12, 2026 | Epic 6.2: Story 6.2.13 (#516, G3.1) implemented on `feat/ux-v3`: a language switch (*Original language · Dutch · English*) sits next to the version switch and is fed by `song_translations`; a song without translations shows no switch and takes no space. A translation replaces the lyrics of the version being read (version stays selected, source line hidden, translator and a differing translated title shown); choosing a version returns to the original language, choosing a language keeps the version; `?lang=<tag>` deep link; guests see the translations of public songs only (row-level security). Migration `20261112140000_translation_versions_to_translations.sql` moves the interim `translation` versions to `song_translations` (recordings go to the first original version, appended after the takes already there; playlist items open that version in its original language; rows that cannot move cleanly stay and are reported: language not derivable, no original version, blank lyrics, chords in another key/capo/tuning than the original, lyrics-only in another key while a playlist transposes it, its own melody/note/beats/media link/votes, or a different stored text; dropped sources and the contributor are logged). The importer guide (v1.3) now says translations go to `song_translations`. 8 locales (`qu` for a native check). Executable: `testing/bdd/features/i18n/language-switch.feature` (`@unit`, `@seed`). Unblocks #517 (G3.2). |
| **2.05** | Nov 12, 2026 | Epic 6.2: Story 6.2.12 (#515, G2.3) implemented on `feat/ux-v3` (PR #533): every author of a song is shown, each its own link to the author filter (the meta line, the share text, the ⋮ sheet and the rehearsal drawer). Review round: the Add/Edit form prefills from `authors` and writes it next to `original_author` when the author input is changed (any other edit leaves both columns as stored); the free-text search, the author filter and the artists index use the same names (`authors`, else `original_author` split); the joiner sits after the previous link (no "Anna , Ben"); "Traditional" is plain text, not a link; the link carries the exact name through the URL (`&`, `+`, `#`); `qu` has no conjunction data (plain-list fallback). Spec: `testing/bdd/features/search/all-authors.feature`. |
| **2.04** | Nov 12, 2026 | Epic 6.2: Story 6.2.6 (#509, G1.1) implemented on `feat/ux-v3`: each version is labelled with its songbook short name (original, variants) or its language name in the app language (translations), ordered original, variants, translations; four versions fit a 375 px phone. Executable in `testing/bdd/features/reader/version-labels.feature`. Review round (PR #530): adding to a playlist and favouriting use the first version of that order (not the oldest row); the switch scrolls the opened version into view on a phone; any language tag names its language; two translations in one language show their songbook; an unrecognised translation shows its songbook; one embed of `song_version_sources` per query (guarded by a unit test). |
| **2.03** | Nov 12, 2026 | Epic 6.2: Story 6.2.8 (#511, G1.3) implemented on `feat/ux-v3` (PR into `feat/ux-v3`, in review): "About this song" under the meta line shows the selected version's `song_note`, collapsed by default (button with aria-expanded), hidden when the note is empty or whitespace-only, plain text with paragraph breaks. Spec: `testing/bdd/features/reader/about-this-song.feature`. Review round: keyed per-version collapse tested at L3, unused children slot removed; the fold at 390 × 844 is a design intent (no E2E assertion yet). |
| **2.02** | Nov 12, 2026 | Epic 6.2: Story 6.2.10 (#513, G2.1) implemented on `feat/ux-v3`: the song page shows a grey source line under the lyrics with the songbook, page and compiler of the version being shown (primary source first, several listed, original title when it differs, nothing without sources, guests too). Review round (PR #531): `p.` / `pp.` from the page notation, importer prefixes stripped, original title compared without accents, apostrophe style or trailing punctuation, plural list label, one embed of `song_version_sources` per song query. Acceptance criteria block added. Executable: `testing/bdd/features/library/songbook-source.feature`. |
| **2.01** | Nov 12, 2026 | Epic 6.2: Story 6.2.7 (#510, G1.2) implemented on `feat/ux-v3` (PR #529): the meta line shows the beats of the selected version after Key · Capo · Tuning (`testing/bdd/features/reader/beats-meta.feature`). |
| **2.00** | Nov 11, 2026 | Epic 6.2: Story 6.2.16 (#519, G4.2) implemented on `feat/ux-v3` (PR #528) — alternative chords such as A7/C7 are transposed together (B7/D7 at +2), bass-note slash chords (C/E → D/F#) are unchanged, and the PDF export uses the same rule. Review of PR #528: chords written with ♭/♯, alt, mi, ma or Δ and three or more alternatives move too, spelling follows the key in effect. Spec: `testing/bdd/features/reader/alternative-chords.feature`. |
| **1.99** | Nov 11, 2026 | Epic 6.2: Story 6.2.15 (#518, G4.1) implemented on `feat/ux-v3` (PR #526): the reader shows ‖: … :‖ (with ×N) around the lines between `{start_of_repeat}` and `{end_of_repeat}`. |
| **1.98** | Nov 11, 2026 | Epic 6.2 (Songbook Data Model & UX v3, #498) added with groups G0–G5; Story 6.2.1 (#504, G0.1) implemented: songbook data model in the database, schema only, executable in `testing/bdd/features/songs/songbook-data-model.feature`. Review round on PR #527: acceptance criterion added that only importers (service role) and admins set the catalog keys. |
| **1.97** | Nov 11, 2026 | Epic 6.1: Story 6.1.37 (#490) added: recordings on a singer profile play on the page, one at a time, and open the song with that take. |
| **1.96** | Nov 11, 2026 | Story 6.1.36 (#488) owner review: members get the same Home layout with six personal counts on top (New songs replaced by My recordings, Shared with me, Shared by me); new page Shared by me; one dark background. |
| **1.95** | Nov 10, 2026 | Epic 6.1: Story 6.1.36 (#488) added: guests see Recently added on Home in the columns of the categories and of /songs (10 songs, 5 on a phone). |
| **1.91** | Nov 6, 2026 | Epic 6.1: Story 6.1.34 (#418, G9.2) implemented on `feat/ux-v2` — the song page and the Practice panel pass an axe-core audit (no violation of any impact, guest and member, light and dark, 390 px); the Practice panel is a modal dialog with focus handling and ARIA tabs; sheets return focus to their opener; the recorder announces its state. The manual VoiceOver and TalkBack pass is **not done**: a checklist for the owner is in `docs/ux-research/2026-11-06-a11y-audit.md`. Acceptance (*Automated audit*) is covered by `e2e/tests/ux-v2-a11y-audit.spec.ts`; the story's manual item stays open until the owner has run the checklist. |
| **1.90** | Nov 6, 2026 | Epic 6.1: Story 6.1.21 (#405, G4.8) implemented on `feat/ux-v2` — the Make public dialog names the take and the song and says who will hear it (everyone visiting a public song, including guests); a take on a private song starts with making the song public (the owner can do it from the dialog) and cannot be published before; a line says the take can be made private again without undoing what was heard; guests hear public takes on the Listen tab (UXD-2). |
| **1.89** | Nov 6, 2026 | Epic 6.1: Story 6.1.11 (#395, G2.6) implemented on `feat/ux-v2` — a segmented version switch under the song title, shown only when the song has more than one version (nothing for single-version songs); the language switch stays a documented slot until translations exist. `/songs/<id>?version=<id>` opens that version (Save on the edit form returns there), and a take in progress blocks switching until it is saved or discarded. |
| **1.88** | Nov 6, 2026 | Epic 6.1: Story 6.1.31 (#415, G8.2) implemented on `feat/ux-v2`: Preview toggle and visible Upload .cho / .txt button on Add Song. |
| **1.87** | Nov 6, 2026 | Epic 6.1: Story 6.1.28 (#412, G6.3) implemented on `feat/ux-v2` — guests see a one-line welcome, a search field and a *Recently added* row on Home (the header search field is hidden there for guests); members keep Your library. |
| **1.86** | Nov 6, 2026 | Epic 6.1: Story 6.1.32 (#416, G8.3) implemented on `feat/ux-v2`: New Playlist has a Make public switch (off by default) and one line that says private unless made public / public to anyone; the Add to playlist sheet says new playlists are private. |
| **1.85** | Nov 6, 2026 | Epic 6.1: Story 6.1.10 (#394, G2.5) implemented on `feat/ux-v2` — auto-scroll (▶ / ⏸ in the toolbar, speed in the ⋯ sheet, pauses on a touch, stops at the end) and musician-only transpose (± semitone, key shown) join the reader toolbar; stay-awake indicator while the screen lock is held. |
| **1.84** | Nov 6, 2026 | Epic 6.1: Story 6.1.20 (#404, G4.7) implemented on `feat/ux-v2` — recorder level meter, optional 3-2-1 count-in, `m:ss left` in the last minute, Save Take as the single full-width primary in review (review fixes: mic released on failed start, live regions, iOS audio context). |
| **1.83** | Nov 6, 2026 | Epic 6.1: Story 6.1.25 (#409, G5.4) implemented on `feat/ux-v2`: auth pages without the fake ✕; Back returns to the `next=` target, else Home. |
| **1.82** | Nov 6, 2026 | Epic 6.1: Story 6.1.5 (#389, G1.5) implemented on `feat/ux-v2` — unfinished features hidden behind `lib/features.ts` (Albums already by #407; avatar block, Privacy & Data tab, planned preference rows, melody notation section); "Coming soon" copy removed from all 8 locales. Decisions UXA-030, UXA-031. |
| **1.81** | Nov 5, 2026 | Epic 6.1: Story 6.1.13 (#397, G3.2) implemented on `feat/ux-v2` — calm mini player (plain bar, accent only on play, state in words), provider buttons only for providers with a link, "Open player", wrapping status line. |
| **1.80** | Nov 5, 2026 | Epic 6.1: Story 6.1.19 (#403, G4.6) implemented on `feat/ux-v2` — **Shared with me** page (`/library/shared`) listing takes shared with me with the sharer and a **New** marker, entered from the account menu and a Library row (unread count in words); opening a song's Practice drawer marks its notifications read and the bell badge drops (UXD-3, UXA-029). |
| **1.79** | Nov 5, 2026 | Epic 6.1: Story 6.1.18 (#402, G4.5) implemented on `feat/ux-v2` — the Share dialog says who can be found (registered members) with an empty state and invite hint, and on a private song lists both effects (lyrics become public, take is shared) before anything changes; non-owners get an explanation instead of a toast. |
| **1.78** | Nov 5, 2026 | Epic 6.1: Story 6.1.30 (#414, G8.1) implemented on `feat/ux-v2` — Add to playlist is a bottom sheet with "New playlist" first, check marks and tap-to-toggle; Story 3.1.4.6 reused (one `createPlaylist` action). |
| **1.77** | Nov 5, 2026 | Epic 6.1: Story 6.1.9 (#393, G2.4) implemented on the integration branch `feat/ux-v2` — sticky Practice · Playlist · ♥ action bar on the song page (phones). |
| **1.76** | Nov 5, 2026 | Epic 6.1: Story 6.1.29 (#413, G7.1) implemented on `feat/ux-v2` — focusing the search field shows the last 5 recent searches (clearable) and the top-level categories as chips. |
| **1.75** | Nov 5, 2026 | Epic 6.1: Story 6.1.17 (#401, G4.4) implemented on `feat/ux-v2` — take actions open as a grouped bottom action sheet (Play / Edit name / Download · Share / Singer / Make public / Copy link · Delete alone in red), rows ≥ 44 px, 32 px swipe handle; shared-with-me takes stay listen only. |
| **1.74** | Nov 5, 2026 | Epic 6.1: Story 6.1.27 (#411, G6.2) implemented on `feat/ux-v2` — guests on Add Song see "Draft now — sign in to save"; the draft survives the sign-in round trip (E2E). |
| **1.73** | Nov 5, 2026 | Epic 6.1: Story 6.1.24 (#408, G5.3) implemented on `feat/ux-v2` — bottom bar is Home · Search · Library (UXD-1), Create is a "+" in Library, `/explore` removed; Story 1.1.9 updated. |
| **1.72** | Nov 5, 2026 | Epic 6.1: Story 6.1.4 (#388, G1.4) implemented on `feat/ux-v2` — calm monochrome category grid: grey tiles, tags as text links with a grey count, 44 px links, accent only when pressed. |
| **1.71** | Nov 5, 2026 | Epic 6.1: Story 6.1.16 (#400, G4.3) implemented on `feat/ux-v2` — take rows show **Public**, **Shared · n**, **Pending invite** and **Verified musician** as text pills (no tooltip-only icons), in 8 locales. |
| **1.70** | Nov 5, 2026 | Epic 6.1: Story 6.1.3 (#387, G1.3) implemented on `feat/ux-v2` — small labels readable: sentence-case 13 px section titles, nothing below 12 px, axe-core colour-contrast smoke test. |
| **1.69** | Nov 5, 2026 | Epic 6.1: Story 6.1.15 (#399, G4.2) implemented on `feat/ux-v2` — Record tab splits **My takes** and **Shared with me**; shared rows say "Shared by {name}" and are listen-only. |
| **1.68** | Nov 5, 2026 | Epic 6.1: Story 6.1.2 (#386, G1.2) implemented on `feat/ux-v2` — compact song rows with one grey meta line. |
| **1.67** | Nov 5, 2026 | Epic 6.1: Story 6.1.12 (#396, G3.1) implemented on the integration branch `feat/ux-v2` — the mini player appears only after play (UXD-5); sheets, drawer and page reserve `--mini-player-h`. |
| **1.66** | Nov 5, 2026 | Epic 6.1: Story 6.1.14 (#398, G4.1) implemented on the integration branch `feat/ux-v2` — one name, Practice, in all 8 locales. |
| **1.65** | Nov 5, 2026 | Epic 6.1: Story 6.1.26 (#410, G6.1) implemented on `feat/ux-v2` — GuestGate on every members-only screen; guest read of public takes requires singer consent (UXD-2). |
| **1.64** | Nov 5, 2026 | Epic 6.1: Story 6.1.22 (#406, G5.1) implemented on `feat/ux-v2` — unknown URLs show a real 404 page for every role; the proxy redirects guests to login only for `/account`, `/admin`, `/users`. Spec: `testing/bdd/features/navigation/real-404.feature`. |
| **2.25** | Nov 23, 2026 | Sync with GitHub after the Nov 14 audit (#599). Epic 6.1 stories #385–#418 [Implemented] in `develop` via #428; #418: manual screen reader pass validated by the owner; 6.1.36 (#488), 6.1.38 (#534), 6.1.39 (#566), 6.1.40 (#586) implemented; row 6.1.35 (#485, in progress) added; duplicate rows 1.79, 1.78, second 6.1.18 and second 6.1.30 removed. Epic 6.2 stories #509–#522, #542, #547, #569, #570 [Implemented] in `develop` via #585; row 6.2.26 (#598, planned) added. Status fixes: 2.1.1, 3.7.1, 3.1.4 family (GuestGate #410, PR #439), 3.1.3, 3.2.1, 3.4.1, 3.4.4, 3.5.1, 3.5.2, 4.1.9, 4.6.1, 4.6.2, 5.1.1, 5.1.6, 5.1.7, 5.1.8 (Partial: `latest` tag bug), 5.1.10 (hotfix #473 → #475 → #484), 5.1.12; 3.1.1 and 4.1.8 no longer marked implemented; 4.6.5 clash resolved (#372 is now 4.6.7). Private-infrastructure details removed from the changelog and Epic 5.1 table. Open PRs recorded as in review (not merged): #609–#620 (see `master-walkthrough.md`). |
| **2.26** | Nov 23, 2026 | #608: why the 1.7.1 back-merge was done by hand (the workflow was not on `main` yet). Story 5.1.9 adds the scenario for the conflicting-files comment; Story 5.1.10 adds the finding. |
| **2.27** | Nov 23, 2026 | #607: on a shared device, sign-out removes the Add Song draft and a member's draft is never shown to someone else; a guest keeps the draft through sign-in (Story 6.1.27). |
| **2.28** | Nov 23, 2026 | #639 (leftovers of the #599 sync): Gherkin aligned with the code for Stories 1.1.5 (guest draft banner, no join-our-circle modal), 1.1.6 (test path), 1.1.9 (bar hidden from `lg`, menu button and avatar), 1.2.1 (no dashboard, no infinite scroll), 1.3.3 (no back arrow; code fence closed so 1.3.5 renders), 2.3.2 (search options window, no Theme or Rhythm), 4.1.1 (New playlist field), 4.1.5 (Get Link in the menu, private playlists), 4.2.1 (footer per 4.2.3, 200-song limit without Premium) and the 6.1 rows #390 (six lyric steps, 15–28 px), #398 / #399 (My recordings), #403 (bell badge, no avatar badge) and #408 (three bottom items, `/explore` redirects to `/songs`). Rewritten issue Gherkin mirrored for Stories 3.1.3 (#140), 3.4.4 (#108), 4.5.1 (#112) and 4.6.2 (#245). Issue numbers added to the rows 3.4.2, 3.4.3, 3.4.5, 3.4.6, 3.6.1, 4.1.x, 4.2.x, 4.3.1 and 4.5.1; Epic 3.6 shows #257 as reopened and #275–#277 as not started; Epic 4.3 notes that `feat/offline-library` (#357) was stale (#606 is step 0). Not changed, waiting for the owner: the Roles & Permissions table, the 4.6.5 / 4.6.7 numbering in GitHub, the placement of #481 (see the PR description). #267, #356 and #266 are test-infrastructure chores (docs/testing, CI, test helpers), not stories, so they have no row here. The code fence of Story 1.3.3 is closed and the unclosed I18N block of Story 3.7.1 is closed, so Epics 2.1 to 3.7 render as text again. |
| **2.29** | Nov 23, 2026 | #642 follow-up (owner answers): the Roles & Permissions Summary now matches the code. The database role enum is `admin`, `expert`, `member`, `musician` (legacy) and `gatekeeper`; `is_musician` is derived (`role IN ('musician','expert')`), not a profile setting. New Musician / Expert column; Transpose is for musician, expert and admin only (`canTranspose`), not for members or gatekeepers. Unbuilt rows marked "planned (#…)": flag songs (#106), edit any song's metadata (#107), merge duplicates (#108, partial through link-as-version #512), feature playlists (#109), Manage Users & Roles (view-only; #275–#277), Sheet Music / ABC (Story 2.1.2). Built: public-playlist curation (#197), linking songs you own (#512). Epic 3.5 note fixed (the "profile setting" idea is closed as not planned, Stories 3.5.1 and 3.5.2). Story 4.6.8 [Planned] added for #481 (Library › Shared); the GitHub issue is unchanged. #372 is titled Story 4.6.7 on GitHub; #267, #356 and #266 stay chores with no row. |
| **2.30** | Nov 24, 2026 | #573: Epic 4.1 and the stories below say "playlist" instead of "setlist" (the schema, code and docs were renamed; the user-facing word did not change). The changelog rows above keep the old word. |
| **2.31** | Nov 24, 2026 | Story 6.2.26 (#598, G1.5) implemented on `feat/598-suggest-version` (PR into `develop`): members suggest that a song is a version of another song, gatekeepers and admins review every suggestion (also on songs they own neither) and link or decline; queue at `/suggestions`, count badge on the user menu, bell item for the member; public songs only. The two other stories bundled in #598 are split off as sub-issues of #499: Story 6.2.30 (#655, contributors keep editing their own version) and Story 6.2.31 (#656, unlink my version). Acceptance criteria below; spec `testing/bdd/features/reader/suggest-song-link.feature`. |
| **2.32** | Nov 24, 2026 | Story 6.2.33 (#668), follow-up of #598: gatekeepers suggest links too on songs they cannot link directly (admins never; a gatekeeper who owns both links directly), and a reviewer never decides their own suggestion. New Story 6.2.32 (#667, G1.10): gatekeepers (and, with tighter limits, members) propose changes to a song's details, decided by the owner, an admin or another gatekeeper; planned. |
| **2.33** | Nov 24, 2026 | Review fixes of PR #669 (Story 6.2.33, #668): a gatekeeper on their own public song sees both the link and the suggest action; a reviewer cannot preview their own suggestion; a direct link by the suggester supersedes their own suggestion. |
| **2.34** | Dec 5, 2026 | Story 3.6.4 (#277) implemented: an admin changes a user's role (selector, confirmation dialog, guards for the own role and the last active admin, audit log with history on the user detail page). Gherkin mirrored from the issue; Epic 3.6 status and the Roles & Permissions note updated. |
| **2.35** | Dec 5, 2026 | Story 3.6.3 (#276) implemented on `feat/276-suspend-reactivate-users` (PR into `develop`): admins suspend and reactivate user accounts from the user detail page (confirm dialog, reason required when suspending, *Suspended* badge in the detail and the list). Suspending bans the account in Supabase Auth (no sign-in, no refresh; the old session stops working) and sets `profiles.status`; the user's songs, versions, recordings and playlists stay untouched. An admin cannot suspend themselves and the last active admin cannot be suspended (database trigger, every path). Every change is written to `admin_audit_log` (who, when, why). Executable spec: `testing/bdd/features/admin/admin-suspend-users.feature` (`@unit`, `@seed`, `@e2e`). Owner decisions assumed, to confirm: the reason is required; a suspended admin loses admin rights; reactivation asks for no reason. |
| **2.36** | Dec 5, 2026 | Story 6.2.27 (#632) implemented on `feat/632-email-templates-ux-v3` (PR into `develop`): all e-mails use one UX v3 layout and the token colours; new auth templates invite, re-authentication, password changed, e-mail changed and a design reference for the recording-shared notification; all 8 auth templates wired in `supabase/config.toml`. Row and acceptance criteria added. Executable: `testing/bdd/features/i18n/email-templates.feature`. |
| **2.37** | Dec 5, 2026 | Story 3.6.2 (#275) implemented on `feat/275-invite-users` (PR into `develop`, depends on #632): Admin → Users has **Invite user** (e-mail with the UX v3 invite template) and **Create user** (confirmed account, one-time password shown once); both set the chosen role (Member, Expert, Gatekeeper or Admin) on the server, check the e-mail and duplicates, re-check the admin role in the server action, use the server-only secret-key client and write `admin_audit_log`; the list shows the status "Invited" until the person has used the account. Migration `20261205120000_admin_invite_users.sql`. Acceptance criteria below; executable: `testing/bdd/features/admin/admin-invite-users.feature`. |
| **2.38** | Dec 5, 2026 | Story 3.6.2 (#275) review rework: the invitation link signs the invited user in (via `/auth/confirm` with the token hash), the invited user chooses a password on `/auth/finish-registration`, `expert` can be invited, the one-time password satisfies strict password policies. Acceptance criteria unchanged; executable: `testing/bdd/features/admin/admin-invite-users.feature` v1.1. |
| **2.39** | Dec 5, 2026 | GitHub sync of the user stories (issue titles #165, #228, #229, #233, #480, #650, #714, #718 and #719 renamed to the story IDs used here, so the sync script matches them; chore and audit epics left out on purpose: 9.1 Course-Standards audit, 10.1 test-suite organisation, the 5.1 phase epics). New: Epic 7.1 Domain Integrity (user-facing stories 7.1.1–7.1.4 and 7.1.8; the maintainer stories 7.1.5–7.1.7 stay in #550 only) and Epic 8.1 MCP Server & Personal Access Tokens (8.1.1–8.1.7, #707–#713, plus the planned 8.1.8–8.1.11 from #681). Added implemented stories 1.1.10 (#233), 2.3.4 (#165) and 2.3.5 (#228), which had no row, and open story 6.2.34 (#650), plus open stories 3.1.5 (#718), 3.6.7 (#674), 3.6.8 (#675), 3.6.9 (#714), 3.6.10 (#719), 4.1.11 (#480), 6.1.41 (#621), 6.2.28 (#633), 6.2.29 (#653). Status corrected to what is merged in `develop`: 6.1.35 (#485), 6.1.40 follow-up (#617), 6.2.20 (#523), 6.2.21 (#524), 6.2.27 (#632, PR #676), 6.2.33 (#668, PR #669), 3.6.2 (#275, PR #679); 3.1.1 (#13) marked closed, not planned (no social login in the code); 5.1.8 (#297) implemented (PR #614 merged). |
| **2.40** | Dec 5, 2026 | Story 3.6.3 (#276) review fix: failed Auth unban restores the original suspension metadata, and Auth API exceptions trigger the same compensation path as returned errors. |
| **2.41** | Dec 5, 2026 | Issue #670: Epic 3.6 no longer carries a shared status sentence that lists the implemented stories; the status of each story is the bracket in its own header line (Story 3.6.2 now reads `[Implemented]` in its header like the others, with its issue number #275). |
| **2.42** | Dec 5, 2026 | Updated executable Gherkin feature references to the testing/bdd/features layout. |
| **2.43** | Dec 6, 2026 | Story 7.1.1 (#551, D1.1) implemented: the database derives a song's chords and melody flags from its versions (trigger on song_versions, derived values on compositions); the song form no longer writes them. |
| **2.44** | Dec 6, 2026 | Story 3.6.7 (#674) implemented: a credited singer without an account gets one invitation e-mail; the decisions (who may invite, the limits, no account is created, members are linked instead, "Pending invite" only after a sent invitation) are written into the story. |
| **2.45** | Dec 6, 2026 | Story 3.6.8 (#675) implemented: credited recordings are linked to the singer's profile when the singer confirms the e-mail address. |
| **2.46** | Dec 6, 2026 | Story 8.1.2 (#708) implemented: access tokens settings tab, switched off until the MCP endpoint exists (#710). |
| **2.47** | Dec 6, 2026 | Story 8.1.3 (#709) implemented: a request with a personal access token acts as its owner with at most the token's scopes; sensitive database functions refuse token sessions; anonymous and token calls are rate limited. |
| **2.48** | Dec 6, 2026 | Story 3.6.9 (#714) implemented: an admin resends the invitation of an account that has not accepted yet from `/admin/users/[id]`; an expired invitation link tells the invitee to ask an admin for a new one. |
| **2.49** | Dec 6, 2026 | Story 3.6.10 (#719) implemented: a person who got a one-time password (created by an admin, or regenerated) must choose their own password first; every page redirects to "Choose a new password" until they have. |
| **2.50** | Dec 6, 2026 | Updated executable story references for BDD capability-domain paths. |
| **2.51** | Dec 6, 2026 | Story 7.1.12 (#751) implemented: saving a song finds or creates every artist in the database by its literal, normalised name (wildcards are plain characters, "José" and "Jose" are two artists, a taken slug gets a suffix); an artist that cannot be saved stops the save with a translated message instead of disappearing. |
| **2.52** | Dec 6, 2026 | Story 3.6.11 (#766) implemented: admin can regenerate a one-time password for existing active users from `/admin/users/[id]`. |
| **2.53** | Dec 6, 2026 | Story 6.1.42 (#768) implemented: every password field now shows a 44 px visibility toggle once at least one character is entered and hides/resets it when cleared. |
| **2.54** | Dec 6, 2026 | Story 6.1.43 (#770) implemented: `/auth/login` remembers switching to password (or back to magic link) via the `sfs_login_mode` cookie. |
| **2.55** | Dec 6, 2026 | Story 6.2.35 (#779) implemented: reviewer roles (`gatekeeper` and `admin`) now see `Link suggestions` (`/suggestions`) with open count badge in the Sidebar navigation. |
| **2.56** | Dec 7, 2026 | Story 3.1.5 (#718) describes the confirm button instead of the one-time code. |
| **2.57** | Dec 7, 2026 | Story 4.6.9 (#846) added as implemented: plain wording for the singer of a recording. Story 3.6.7 names the new status label "Singer has no account". |
| **2.58** | Dec 7, 2026 | Story 3.6.12 (#847) implemented: no new singer links or shares for suspended accounts. |
| **2.59** | Dec 7, 2026 | Story 4.6.10 (#848) implemented: the singer is told about linked recordings, and the account menu links to the own profile page. |
| **2.60** | Dec 7, 2026 | Story 4.6.11 (#849) added with its acceptance criteria: making a recording private takes effect immediately. |
| **2.61** | Dec 7, 2026 | Story 3.6.7: the owner sees a warning when no invitation is sent; a test server can count `+` aliases separately (#880). |
| **2.62** | Dec 7, 2026 | Story 3.6.13 (#887) implemented: admins see which singers members invited. |
| **2.63** | Dec 8, 2026 | Story 4.6.12 (#892): the singer can hear the recording they are added to. |
| **2.64** | Dec 8, 2026 | Story 8.1.4 (#710) implemented: the MCP endpoint `/api/mcp`, off without `MCP_ENABLED`. Story 8.1.2 (#708) no longer waits for it. |
| **2.65** | Dec 8, 2026 | Story 8.1.5 (#711) implemented: an AI assistant searches and browses the songbook over MCP. |
| **2.66** | Dec 8, 2026 | Story 8.1.6 (#712) implemented: an AI client gets lyrics and chords of a song version, in the key and with the capo asked. |
| **2.67** | Dec 8, 2026 | Story 8.1.7 (#713) implemented: MCP tools for playlists, favourites and recently viewed songs, off without `MCP_ENABLED`. |
| **2.68** | Dec 8, 2026 | Story 3.6.14 (#912) implemented: an admin deletes a user account and a member deletes their own, with 14 days to undo it. |
| **2.69** | Dec 9, 2026 | Story 7.1.14 (#753) implemented: the file of a recording stays with its owner, and files that no recording uses are found and can be removed. |
| **2.70** | Dec 9, 2026 | Story 8.1.9 (#915) implemented: an admin views and revokes any access token and switches MCP off globally. |
| **2.71** | Dec 9, 2026 | Story 8.1.10 (#916) implemented: guides to connect Claude Code, Cursor and Claude Desktop and to host the MCP server. |

This document breaks down the project roadmap into actionable Epics and User Stories, following the Agile methodology. Acceptance Criteria are defined using **Gherkin syntax** (Given/When/Then).

## Phase 1: The Bare Essentials (MVP)

**Focus:** Core song management and basic public viewing.

### Epic 1.1: Song Management (Admin)

**Story 1.1.1: [Implemented]** As a Member, I want to add a song using a web form so that I can share medicine with the community.

```
Scenario: Admin uploads via Form
  Given I am logged in as an Admin
  And I am on the "Add Song" page
  When I fill in the Title "New Song" and Content "[C]Lyrics"
  And I click the "Add Song" button
  Then a new song should be created in the database
  And I should be redirected to the Home page
```

**Story 1.1.2: [Implemented]** As an Admin, I want to upload a raw `.cho` file via an expandable upload section to auto-fill the form so that I don't have to type metadata manually.

```
Scenario: Import metadata from File via Expandable Section
  Given I am on the Add Song page
  When I click the "Or upload a file" toggle
  And I select a file containing "{title: Grandmother Earth} {author: Traditional}"
  Then the "Title" field should be automatically filled with "Grandmother Earth"
  And the "Author" field should be automatically filled with "Traditional"
  And the "Content" field should be filled with the file body
```

**Story 1.1.2-bis: [Implemented]** As an Admin, I want pasted metadata (title/author) in the lyrics field to populate the form fields automatically so that I can copy-paste full song files easily.

```
Scenario: Smart Paste
  Given I am on the Add Song page
  When I paste content containing "{title: Grandmother Earth} {author: Traditional}" into the "Lyrics & chords" textarea
  Then the "Title" field should be filled with "Grandmother Earth"
  And the "Author" field should be filled with "Traditional"
  And the "Lyrics & chords" field should contain only the song content
```

**Story 1.1.3: [Implemented]** As an Admin, I want to delete a song so that I can remove duplicate or incorrect entries.

```
Scenario: Admin deletes a song
  Given I am logged in as an Admin
  And I am viewing the song list
  When I click the "Delete" icon on the song "Pachamama"
  And I confirm the deletion in the modal
  Then the song "Pachamama" should no longer appear in the list
```

**Story 1.1.4: [Implemented]** As a Member, I want to log in securely so that I can access personalized features.
<!-- Login (magic link + password) works and redirects to Home. Edit/Delete controls visible on song detail page for owner/admin. Delete icons on song cards in the library view implemented (owner/admin, hover-visible top-right overlay). Profiles RLS policies added to fix role fetch. -->

```
Scenario: Successful Admin Login
  Given I am on the Login page
  When I enter a valid email "admin@sacredfire.com" and valid password
  And I click "Sign In"
  Then I should be redirected to the Home page
  And I should see Admin controls (e.g., Upload button, Delete icons)
```

**Story 1.1.5: [Implemented]** (#229) As a Guest, I want to know before I type that saving a song needs an account, and to find my draft again after signing in, so that I understand this is a community feature. (Reworked by Story 6.1.27 / #411; executable in `testing/bdd/features/auth/guest-draft.feature`.)
<!-- /songs/add renders SongForm for every visitor; there is no "Please join our circle" modal. A guest sees the form with the GuestDraftBanner ("Draft now — sign in to save"). Saving as a guest redirects to the sign-in page with a `next=` return path (signInHref). -->

```
Scenario: Guest opens Add Song
  Given I am an unauthenticated Guest
  When I open the "Add Song" page
  Then I see the form with a banner "Draft now — sign in to save"
  And the banner says that saving a song needs an account and that my draft stays on this device
  And no modal blocks the form

Scenario: Guest saves
  Given I typed a title and lyrics as a Guest
  When I press save, or "Sign in" in the banner
  Then I am sent to the sign-in page with a way back to Add Song
  And after signing in my title and lyrics are still in the form
```

**Story 1.1.6: [Implemented]** As a Content Contributor, I want the system to automatically detect and convert songs formatted with "Chords over Lyrics" into standard ChordPro format, so that I don't have to manually reformat existing song sheets when adding them to the library.
<!-- lib/chordProParsing.ts: full detection heuristic, conversion, Title/Author/Key/Capo auto-fill. Paste and file-upload handlers in SongForm. Unit tests in testing/unit/tests/chordProParsing.test.ts. -->

```
Scenario: Paste "Chords over Lyrics" content
  Given I am on the "Add Song" page
  When I paste text with chords over lyrics into the "Lyrics & chords" textarea
  Then the system should detect the format
  And the content should automatically convert to ChordPro format
  And the "Title" and "Author" fields should be populated if present
```

**Story 1.1.7: [Implemented]** As a User, I want to attach YouTube, Spotify, and SoundCloud links to a song so that I can listen to reference recordings directly on the song page.

```
Scenario: Persist and Display Media Links
  Given I am on the "Add Song" or "Edit Song" page
  When I paste a valid URL into the YouTube, Spotify, or SoundCloud fields
  And I save the song
  Then the links should be persisted in the database
  And when I view the song details
  Then I should see the corresponding embedded player(s) for the provided links
```

**Story 1.1.10: [Implemented]** (#233) As an Authenticated User, I want my profile avatar and badge in the header to resolve instantly on page load, so that I don't see a flash of the "Sign In" button while the page queries render.

### Epic 1.2: Public Library & Discovery

**Story 1.2.1: [Implemented]** As a Guest, I want to view a list of all songs so that I can see what is available in the songbook.

```
Scenario: Guest views song library
  Given I am an unauthenticated Guest
  When I visit the Home page
  Then I see a one-line welcome, a search field, a "Recently added" row and the category grid
  When I open "Songs" (the Search tab of the bottom bar, or Songs in the side menu)
  Then I should see a list of songs
  And each song row displays a title and one grey meta line (author, key and the like)
  And the whole list is on one page: nothing loads further while I scroll
```

**Story 1.2.2: [Implemented]** As a Guest, I want to search for a song by title or lyrics so that I can quickly find a specific song.

```
Scenario: Search by title
  Given I am on the Songs page
  When I type "Grandmother" into the search field
  Then only songs whose title or lyrics contain "Grandmother" should be visible
```

**Story 1.2.3: [Implemented]** As a Guest, I want old Explore links to open the song list and to browse Playlists without being forced to log in.

```gherkin
Scenario: An old Explore link redirects to the song list
  Given I am an unauthenticated Guest
  When I visit "/explore?category=ceremony"
  Then I am permanently redirected to "/songs?category=ceremony"
  And I am not redirected to the login page

Scenario: Guest accesses Playlists page
  Given I am an unauthenticated Guest
  When I visit the "/playlists" page
  Then I should see the Playlists overview
  And I should not be redirected to the login page
```

**Story 1.2.4: [Implemented]** As a Guest, I want to use a unified search field at the top of the screen on mobile and open advanced filters via an inline button, so that I can search and filter songs efficiently on mobile.

```gherkin
Scenario: Unified Search Field on Mobile
  Given I am using a mobile device
  When I visit the Songs page
  Then I should see the search input field directly in the header instead of just a looking glass icon
  And the search input field should contain an inline "advanced filter" button

Scenario: Open Advanced Filter Popup on Mobile
  Given I am using a mobile device
  And I am on the Songs page
  When I click the inline "advanced filter" button inside the search field
  Then the "search options" popup modal should open

Scenario: Advanced Filter Action Panel Position
  Given the "search options" popup modal is open
  Then the action panel containing the "Clear All" and "Show results" buttons should be rendered at the top of the popup
  And it should be located directly below the popup title "Search options"
  And it should be located above the filter options/selections

Scenario: Disable Automatic Search when Advanced Filter is Open
  Given the "search options" popup modal is open
  When I type a search query in the search field
  Then the automatic debounced search should NOT execute while the popup is open
  And the search should only execute when I click the "Show results" button
```

**Story 1.2.5: [Implemented]** As a logged-in user, I want to filter and identify songs with personal rehearsal recordings and interact with author pills across all viewports.

```gherkin
Scenario: Personal Rehearsal Recording indicator for logged-in user
  Given I am logged in as a user who has saved or uploaded a private rehearsal recording for a song
  When I view the song listing or song detail header
  Then I should see a personal rehearsal indicator (🎙️ Mic / Violet icon) labeled "Recording" on that song card / detail header
  And public melody links should continue to display the 🎵 Emerald Note icon

Scenario: Direct Audio File Upload in Rehearsal Drawer
  Given I am a logged-in user on a song detail page
  When I open the Rehearsal Drawer
  Then I should see options to both record live audio and upload an existing audio file (.mp3, .m4a, .wav, .webm)
  When I select and upload an audio file
  Then the file should be saved under my private user recordings in Supabase storage
  And the song should immediately display the "Recording" badge

Scenario: Privacy boundary for anonymous visitors
  Given I am an anonymous visitor (not logged in)
  When I view the song listing
  Then I should NOT see any personal rehearsal indicators (🎙️ Mic / Violet icon)
  And the "My Recordings" filter toggle should be hidden from the Search & Filter bar

Scenario: Smart Playlist card for "My Recordings"
  Given I am a logged-in user viewing the Playlists page (/library/playlists)
  Then I should see a "My Recordings" card under the Smart Playlists section
  And it should display a Mic (🎙️) icon, description "Your private rehearsal recordings", and count of songs with personal recordings
  When I click the "My Recordings" Smart Playlist card
  Then I should be navigated to the Songs page filtered by "?myRecordings=true"

Scenario: Interactive Author Pill across all viewports
  Given I am viewing a song detail page on mobile, tablet, or desktop
  Then the author name should be rendered as a clear, interactive pill badge (e.g. 👤 Author Name)
  When I tap or click the Author pill badge
  Then I should be navigated to the Songs page filtered strictly by that author ("?artist=AuthorName")

Scenario: Filtering song list by "My Recordings"
  Given I am logged in on the Songs page
  When I activate the "My Recordings" filter toggle in the Search & Filter bar
  Then only songs for which I (auth.uid()) have saved or uploaded a private rehearsal recording should be displayed
  And the "My Recordings" filter toggle should be displayed as active
```

### Epic 1.3: Basic Song Viewer

**Story 1.3.1: [Implemented]** As a Musician, I want to see chords displayed above the lyrics so that I can play the song on my guitar.

```
Scenario: Render ChordPro content
  Given a song has content "[Am]Grandmother [C]Earth"
  When I view the Song Detail page
  Then the chord "Am" should be rendered visually above the word "Grandmother"
  And the chord "C" should be rendered visually above the word "Earth"
```

**Story 1.3.2: [Implemented]** As a Guest, I want to listen to an audio reference so that I can learn the melody.

```
Scenario: Display Audio Player
  Given a song has an audio_url "https://soundcloud.com/example"
  When I view the Song Detail page
  Then I should see an embedded SoundCloud player at the bottom of the page
```

**Story 1.3.4: [Implemented]** As a Guest, I want to watch a YouTube video reference so that I can see how the song is played.

```
Scenario: Display YouTube Video
  Given a song has a youtube_url "https://youtube.com/watch?v=example"
  When I view the Song Detail page
  Then I should see an embedded YouTube player
```

**Story 1.3.3: [Implemented]** As a Guest, I want to navigate back to the home screen from any page so that I can easily browse more songs. (There is no "Back" arrow in the header; Home is in the bottom bar and the side menu.)

```
Scenario: Navigate to Home on a phone
  Given I am on the Song Detail page on a screen narrower than 1024 px
  When I tap "Home" in the bottom bar
  Then I should be on the Home page

Scenario: Navigate to Home on a desktop
  Given I am on the Song Detail page on a screen of 1024 px or wider
  When I click the site title in the header, or "Home" in the side menu
  Then I should be on the Home page
```

**Story 1.3.5: [Implemented]** As a Musician, I want the screen to stay awake while I am viewing a song so that I don't have to touch it to keep the lyrics and chords visible while playing.

```gherkin
Scenario: Prevent screen sleep on Song Detail page
  Given I am on the Song Detail page of a song
  And I am on a supported mobile browser
  When the page load is complete
  Then a Wake Lock should be requested automatically (using Screen Wake Lock API)
  And the screen should remain on regardless of system timeout settings

Scenario: Behavior on visibility change
  Given I have a wake lock active on a song page
  When I switch tabs or minimize the browser
  Then the wake lock should be released
  When I return to the song page tab
  Then the wake lock should be re-acquired automatically
```

## Phase 2: Minimal Lovable Product (MLP)

**Focus:** Utility for musicians and better organization.

### Epic 2.1: Music Tools

**Story 2.1.1: [Implemented]** As a Musician, I want to transpose the chords of a song so that I can match my vocal range (transpose is for the musician, expert and admin roles only).

```
Scenario: Transpose Up
  Given I am signed in as a musician, expert or admin
  And the current key is "C"
  And the first chord displayed is "C"
  When I press the "+" button of the transpose stepper once
  Then the displayed key should be "Db"
  And the first chord displayed should change to "Db"
```

**Story 2.1.2:** As a Learner, I want to see the melody in sheet music notation so that I can learn the exact notes.

```
Scenario: Render Sheet Music
  Given a song has ABC notation data "C D E F"
  When I view the Song Detail page
  Then I should see a musical staff rendered visually
  And the notes C, D, E, and F should be visible on the staff
```

**Story 2.1.3:** As a Learner, I want to play the melody notes so that I can hear how it sounds without an instrument.

```
Scenario: Play Melody
  Given the sheet music is visible
  When I click the "Play Melody" button
  Then I should hear the notes generated by the synthesizer
  And the cursor should move along the notes as they play
```

### Epic 2.2: Rich Editing

**Story 2.2.1: [Implemented]** As a User, I want to edit the lyrics of a song I uploaded so that I can fix typos.

```
Scenario: Manual Edit
  Given I am logged in as Admin
  And I am on the Edit page for "Song A"
  When I change the text "[C]Hello" to "[G]Hello"
  And I click "Save"
  Then the song should be updated in the database
  And I should be redirected to the Song Detail view showing the chord "G"
```

### Epic 2.3: Taxonomy & Filtering

**Story 2.3.1: [Implemented]** As a Guest, I want to filter songs by category (e.g., "Water", "Fire") so that I can find songs for specific ceremony moments.

```
Scenario: Filter by Category
  Given there are songs tagged "Water" and songs tagged "Fire"
  When I select "Water" from the filter menu
  Then only songs tagged with "Water" should be visible
  And songs tagged with "Fire" should be hidden
```

**Story 2.3.2: [Implemented]** As a Guest & Authenticated Member, I want to open a search options window from the search field to access filters easily without cluttering the main view. (The hamburger menu opens the navigation menu, not the filters.)

```
Scenario: Open the search options
  Given I am on the Song List page
  When I click the filter button inside the search field
  Then the "Search options" window opens
  And I see "Category & Tags", "Songbook" and "Language" (when songs have them), "Sort by" and "Content type" (Chords, Melody)
  And a signed-in member also sees the "Your Library" filters (favourites, my songs, my recordings, status)
  And there is no "Theme" or "Rhythm" filter
```

**Story 2.3.3: [Implemented]** As a Guest, I want to browse songs by category page so that I can explore all songs in a specific theme.

```
Scenario: Browse by Category
  Given I am on the Explore page
  When I click on the "Water" category
  Then I should be taken to a page listing all songs tagged "Water"
```


**Story 2.3.4: [Implemented]** (#165) As a User, I want to filter the song library by a dedicated artist parameter (`?artist=Name`) instead of a generic text search, so that I only see songs by that artist and can search within them.

**Story 2.3.5: [Implemented]** (#228, sub-issue of #195) As a Musician or Contributor, I want to tag several artists on a song and pick existing artists with autocomplete while adding or editing a song, so that co-written songs are credited correctly and artist names stay consistent.

## Phase 3: Community & Evolution

**Focus:** User engagement and crowdsourcing.

### Epic 3.1: User Accounts

**Story 3.1.1: [Closed, not planned]** (#13; social login is out of scope since v1.24 and there is no OAuth provider in the code) As a Guest, I want to sign up with my Google account so that I don't have to remember another password.

```gherkin
Scenario: Social Login
  Given I am on the Login page
  When I click "Continue with Google"
  And I authenticate successfully with Google
  Then a user profile should be created for me in the system
  And I should be logged in
```

**Story 3.1.2: [Implemented]** As a Member, I want to "Heart" songs so that I can quickly access my favorites.

```
Scenario: Add to Favorites
  Given I am logged in
  When I click the "Heart" icon on a song
  Then the icon should change to filled/active
  And the song should appear in my "My Favorites" list
```

**Story 3.1.3: [Partial]** (#140; app emails use `SMTP_*`, there is no provider switch) As an operator/maintainer, I want the e-mail delivery set-up documented and, if wanted, switchable, so that I can use a local mailbox in development and a real provider in production, and our documentation accurately describes how e-mails work.

> **Rewritten Nov 14, 2026 (#140).** The app now sends its own e-mails (share notifications) through nodemailer with `SMTP_*` environment variables (`lib/notifications/email.ts`, `mailer.ts`), next to Supabase's built-in auth e-mail. The original `EMAIL_PROVIDER` switch (supabase | gmail | sendgrid) was never built and is optional. Scope: (1) fix the auth-email documentation first (`README.md` still says "email OTP via Supabase", but the flows use confirmation and reset **links**; reconcile it and `application-analysis&design.md`); (2) document both e-mail paths (Supabase auth e-mail: local capture in development and SMTP in production; app e-mail: the `SMTP_*` variables, what happens when they are missing, the `profiles.email_notifications` opt-out; `.env.example` lists every variable); (3) decide first whether to keep the `EMAIL_PROVIDER` switch (one variable for both paths) or drop it in favour of plain `SMTP_*`, and close that part as not planned if it is dropped. A vitest doc-sync test guards against "OTP" wording.

```gherkin
Scenario: Documentation reflects link-based auth emails
  Given the codebase uses confirmation/reset links (not OTP codes)
  When a reader consults README.md and application-analysis&design.md
  Then the auth-email description says "verification/reset links via Supabase"
  And no doc claims auth uses "email OTP" unless OTP is implemented

Scenario: Both e-mail paths are documented
  When an operator reads the self-hosting docs
  Then they find the variables for auth e-mail and for share-notification e-mail
  And what happens when SMTP is not configured
```

**Story 3.1.4: [Partial]** (#323) As a Guest, I want members-only features to behave consistently — show me what the feature is, tell me why I need an account, and bring me straight back to where I was after signing in.

```gherkin
Scenario: Members-only feature prompt
  Given I am an unauthenticated Guest
  When I attempt to access a members-only action
  Then I should be shown the context for why an account is required
  And after authenticating, I should be redirected back to my original destination
```

**Story 3.1.4.1: [Implemented]** (#324, superseded by GuestGate #410, PR #439) As a Guest, I want foundational sign-in navigation with signInHref, reason keys, and next= query parameters so that my intended destination is preserved across the auth flow.

```gherkin
Scenario: Preserve intent with next parameter
  Given I am an unauthenticated Guest
  When I click sign in with an intended return path
  Then the sign-in URL includes the return path in the next parameter
  And successful authentication returns me to that path
```

**Story 3.1.4.2: [Implemented]** (#325, superseded by GuestGate #410, PR #439) As a Guest, I want a GuestGate locked preview for personal collections so that I can see the value of collections before signing in.

```gherkin
Scenario: Locked preview of collection
  Given I am an unauthenticated Guest navigating to a personal collection
  Then I see a locked preview banner explaining the benefits of membership
  And an action button prompting me to sign in
```

**Story 3.1.4.3: [Partial]** (#326, only intent resume after login remains) As a Guest, I want a SignInSheet with intent resume for guest actions so that I can complete my action immediately after signing in.

```gherkin
Scenario: Resume action after sign in
  Given I triggered an action that requires an account
  When the SignInSheet opens and I complete authentication
  Then the pending action resumes or completes seamlessly
```

**Story 3.1.4.4: [Partial]** (#327, Add Song done, New Playlist undecided) As a Guest, I want guest creation flows to gate at save while preserving input so that I do not lose work when prompted to log in.

```gherkin
Scenario: Input preserved during gate at save
  Given I have entered song or playlist data as a Guest
  When I click save and authenticate
  Then my entered data is preserved and saved under my new account
```

**Story 3.1.4.5: [Partial]** (#328, undecided) As a Contributor, I want documentation for access tiers and guest pattern mockups so that developers build consistent guest gating.

```gherkin
Scenario: Access tiers documented
  Given the project documentation
  Then access tiers and guest patterns are clearly defined with component usage guidelines
```

**Story 3.1.4.6:** As a User, I want one consistent way to create a playlist across the app so that playlist creation behaves predictably everywhere.

```gherkin
Scenario: Consistent playlist creation
  Given I am anywhere in the app where playlists can be created
  When I choose to create a playlist
  Then the same creation interface and validation are presented
```

**Story 3.1.5: [Planned, not started]** (#718; owner decision of Dec 7, 2026, replaces the earlier plan with a one-time code) As a new Member, I want the link in my e-mail to open a page with a confirm button, so that it works on any device and is not used up before I confirm. (Acceptance criteria in the issue.)

### Epic 3.2: Version Control

**Story 3.2.1: [Partial]** (the version selector exists; users cannot add a version yet) As a Musician, I want to submit a new version of a song (e.g., "Simplified Chords") so that beginners can play it too.

```
Scenario: Add Alternative Version
  Given I am viewing the song "Grandmother Earth"
  When I click "Add Version"
  And I submit valid ChordPro content with the name "Simplified"
  Then a new version should be linked to "Grandmother Earth"
  And it should be viewable via the version selector
```

**Story 3.2.2:** As a Member, I want to vote on song versions so that the best arrangement rises to the top.

```
Scenario: Upvote Version
  Given there are two versions of a song
  When I click "Upvote" on Version B
  Then the vote count for Version B should increment by 1
```

### Epic 3.3: Progressive Web App — Installability

**Story 3.3.1: [Implemented]** As a Musician, I want to install Sacred Fire Songs as an app on my phone or tablet so that I can launch it from my home screen like a native app, without opening a browser.

```gherkin
Scenario: Install prompt on mobile
  Given I am visiting Sacred Fire Songs in a supported mobile browser (Chrome/Safari)
  When the browser detects the app is installable
  Then I should see an "Add to Home Screen" prompt or banner
  And after installing, the app should open in standalone mode (no browser chrome)
  And the app icon should appear on my home screen with the Sacred Fire Songs icon and name

Scenario: Standalone launch
  Given I have installed the app on my home screen
  When I tap the Sacred Fire Songs icon
  Then the app should open in full-screen standalone mode
  And the browser address bar should not be visible
  And the app should load to the home dashboard
```

**Story 3.3.2: [Implemented]** As a Musician, I want the installed app to display Sacred Fire Songs branding (icon, splash screen, theme color) so that it feels like a proper native app rather than a pinned website.

```gherkin
Scenario: App icon and name
  Given the app is installed on my device
  When I view my home screen or app drawer
  Then the icon should display the Sacred Fire Songs logo
  And the app name should read "Sacred Fire Songs" (or a short variant that fits)

Scenario: Splash screen on launch
  Given I open the installed app
  When the app is loading
  Then I should see a branded splash screen with the app icon and background color
  Rather than a blank white screen

Scenario: Status bar theme
  Given I am using the installed app on Android
  Then the status bar and browser toolbar (if visible) should match the app's dark theme color
```

### Epic 3.4: Gatekeeper Role

**Story 3.4.1: [Closed, not planned]** (#105; duplicate of 3.6.4, #277) As an Admin, I want to assign the Gatekeeper role to trusted community members so that they can curate the library without having full Admin access.

```gherkin
Scenario: Assign Gatekeeper role
  Given I am logged in as an Admin
  And I am on a user's profile or the user management page
  When I change their role to "Gatekeeper"
  Then they should immediately gain Gatekeeper capabilities
  And lose no capabilities they had as a Musician

Scenario: Gatekeeper accesses their tools
  Given I am logged in as a Gatekeeper
  When I visit the library or a song detail page
  Then I should see Gatekeeper-specific actions (Flag, Edit metadata, Merge)
  That are not visible to Members or Musicians
```

**Story 3.4.2:** (#106) As a Gatekeeper, I want to flag songs as "Needs Improvement" or "Duplicate" so that quality issues are visible to the community and tracked in my queue, and the original contributor is informed.

```gherkin
Scenario: Flag a song as needing improvement
  Given I am logged in as a Gatekeeper
  And I am viewing a song detail page
  When I select "Flag — Needs Improvement" from the song actions
  Then a "Needs Improvement" badge should appear on the song card and detail page
  And the song should appear in the Gatekeeper queue under "Needs Improvement"
  And the original poster should receive a notification: "Your song '[title]' has been flagged as needing improvement"

Scenario: Flag a song as a duplicate
  Given I am logged in as a Gatekeeper
  When I flag a song as "Duplicate"
  Then a "Duplicate" badge appears on the song
  And the song appears in the Gatekeeper queue under "Duplicates"
  And the original poster is notified

Scenario: Resolve a flag
  Given a song is flagged
  When I remove the flag (after improvements are made or the duplicate is merged)
  Then the badge disappears from the song card and detail page
  And the original poster receives a notification that the flag has been resolved
  And the song is removed from the Gatekeeper queue
```

**Story 3.4.3:** (#107) As a Gatekeeper, I want to edit the metadata and media links of any song so that I can enrich the library without waiting for the original contributor.

```gherkin
Scenario: Add a YouTube link to someone else's song
  Given I am logged in as a Gatekeeper
  And I am on the edit page for a song I did not create
  When I add a valid YouTube URL and save
  Then the YouTube embed should appear on the song detail page
  And the song detail should show "Last updated by [Gatekeeper name]"

Scenario: Update song categories and key
  Given I am logged in as a Gatekeeper
  When I edit the key, capo, or categories of any song
  Then the changes are saved immediately
  And the lyrics and ChordPro content fields are not editable for me
```

**Story 3.4.4: [Partial]** (#108; via link-as-version, #512) As a Gatekeeper, I want to merge two duplicate songs into one canonical entry with multiple versions so that the library stays clean and both contributors are acknowledged.

> **Rewritten Nov 14, 2026 (#108).** The merge mechanism exists as "link a song as a version of another song" (Story 6.2.9, #512, PR #536: `lib/songs/linkSong.ts`, `app/actions/linkSong.ts`, `LinkSongSheet`, migration `20261112120000_link_song_as_version`); a separate merge UI is not needed.
>
> **Done:** linking a song as a version of another song, with a version selector on the canonical song; the redirect from the old URL (`composition_redirects`, `fetchSongRedirect`); the contributor of each moved version is kept (`contributor_id`).
>
> **Remaining:** (1) Gatekeeper rights (owner decision plus a function and RLS change): a Gatekeeper can link only when they own both songs (`fn_assert_can_link_song`) and the search lists only their own songs; (2) notify contributors: the link function only re-points existing notifications, both original contributors should get a new notification with a link to the merged entry; (3) credit in the UI: no song screen shows each version's contributor yet. Depends on the Gatekeeper role being assignable (#105 / #277) and on #106 (flag as duplicate) for the start of the workflow.

```gherkin
Scenario: Gatekeeper links someone else's duplicate
  Given I am logged in as a Gatekeeper
  And I am viewing a duplicate song I do not own
  When I link it as a version of the canonical song and confirm
  Then the canonical song shows a version selector with both versions
  And both original contributors are notified with a link
  And each version shows its original contributor
```

**Story 3.4.5:** (#109) As a Gatekeeper, I want to mark a public playlist as "Featured" so that it appears in a curated section at the top of the playlists page for all visitors.

```gherkin
Scenario: Feature a playlist
  Given I am logged in as a Gatekeeper
  And I am viewing a public playlist
  When I select "Feature Playlist" from the context menu
  Then the playlist should appear in a "Featured" section at the top of the /library/playlists page
  And the Featured section should be visible to guests and all authenticated users

Scenario: Unfeature a playlist
  Given a playlist is currently featured
  When I select "Remove from Featured" from the context menu
  Then it should move back to the regular Public Playlists section

Scenario: No featured playlists
  Given no playlists are currently featured
  Then the Featured section should not appear on the playlists page
```

**Story 3.4.6: [Implemented]** (#197) As an Admin or Gatekeeper, I want to add/remove songs from any Public Playlist, edit the playlist details, and change the song order, so that we can curate public playlists and maintain high-quality collections.

```gherkin
Scenario: Gatekeeper adds a song to another user's Public Playlist
  Given I am logged in as a Gatekeeper
  And there is a Public Playlist owned by a Member
  When I attempt to add a song to this Public Playlist
  Then the song should be successfully added to the playlist
  And I should receive a success confirmation toast

Scenario: Admin reorders songs in another user's Public Playlist
  Given I am logged in as an Admin
  And there is a Public Playlist owned by a Member with multiple songs
  When I change the order of the songs in the playlist
  Then the new song order should be saved successfully

Scenario: Gatekeeper edits another user's Public Playlist details
  Given I am logged in as a Gatekeeper
  And there is a Public Playlist owned by a Member
  When I update the title, description, or public status of this playlist
  Then the changes should be saved successfully

Scenario: Member attempts to edit another user's Public Playlist
  Given I am logged in as a Member
  And there is a Public Playlist owned by another user
  Then I should not see options to edit, reorder, or add/remove songs from this playlist
  And any API request to modify it should be rejected with a permission error
```

### Epic 3.5: Musician Profile Setting

> **Note (corrected Nov 23, 2026):** Both stories of this epic are closed as not planned. There is no musician profile setting and no `is_musician` column to toggle. The role is stored on the profile (`profiles.role`: `admin`, `expert`, `member`, `musician` (legacy), `gatekeeper`), and `is_musician` is only derived (`role IN ('musician','expert')`) for the musician badge. Transpose follows the role (`canTranspose`: musician, expert, admin). The Gherkin below is kept as the record of the dropped idea. See the Roles & Permissions Summary.

**Story 3.5.1: [Closed, not planned]** (#110) As a Member, I want to indicate in my profile that I play an instrument and can read chord notation, so that the app shows me musician-focused features like transpose controls and sheet music.

```gherkin
Scenario: Enable musician features from profile
  Given I am logged in as a Member
  And I am on the Profile / Settings page
  When I toggle "I play an instrument and can read chord notation" to on
  And I save my profile
  Then transpose controls should appear on song detail pages
  And sheet music / ABC notation should be visible (when available)
  And a chord icon badge should appear on song cards that have chords
  And a "Chords" filter toggle should appear on the Songs page

Scenario: Disable musician features
  Given I have the musician setting enabled
  When I toggle it off and save
  Then transpose controls should no longer appear on song detail pages
  And chord badges on song cards should be hidden
  And the Chords filter toggle should disappear from the Songs page

Scenario: Default for new accounts
  Given I create a new account
  Then the musician setting should be off by default
  And I can enable it at any time from my profile settings
```

**Story 3.5.2: [Closed, not planned]** (#111) As a new user, I want to be asked during sign-up whether I play an instrument, so that the right features are available to me immediately without having to find the setting later.

```gherkin
Scenario: Onboarding question
  Given I have just created an account and verified my email
  When the onboarding flow runs
  Then I should be asked "Do you play an instrument or read chord notation?"
  And answering Yes should set is_musician = true on my profile
  And answering No (or skipping) should leave it false
  And I can always change this later in my profile settings
```

### Epic 3.6: Administrative Management (#257)

> **Placeholder & umbrella for administrative user stories.**
> As an administrator, I want to be able to administer configuration, users, settings, and songs in such a way that I can ensure that I have up-to-date info and can act accordingly.
>
> **Status:** the epic #257 was reopened on Nov 14, 2026 (it stays open until the stories below are done). The status of each story is the bracket in its own header line (`**Story 3.6.x: [Implemented]**`); this note does not list stories, so two stories of the epic never edit the same line (#670).

**Story 3.6.1: [Implemented]** (#258) As an Admin, I want to have an overview of all users, view their details, and see their contributions, so that I can monitor community activity and ensure account information is accurate and up to date.

```gherkin
Scenario: View user list overview
  Given I am logged in as an Admin
  When I navigate to the Admin Users overview page
  Then I should see a list of all registered users
  And for each user I should see summary details (e.g., name/email, role, join date, status)

Scenario: View user detail and contributions
  Given I am logged in as an Admin
  And I am viewing the users overview list
  When I select a user to view their details
  Then I should see their profile details (e.g., email, role, musician status, last active)
  And I should see an overview of their contributions (e.g., songs added, versions submitted, public playlists created, comments/flags)

Scenario: Non-admin access restricted
  Given I am logged in as a Member or Gatekeeper
  When I attempt to access the Admin Users overview page
  Then I should be denied access with an unauthorized notice
```

> **Implementation notes:** "Status" is derived from `last_seen_at` (active within 30 days / inactive / never active). "Musician status" means role `musician` or `expert`. Comments and flags are not modelled in the database yet, so they are not shown. Executable spec: `testing/bdd/features/admin/admin-users.feature` (`@unit`, `@seed`, `@e2e`).

**Story 3.6.2: [Implemented]** (#275, PR #679) As an Admin, I want to invite a new user by e-mail (or create an account directly) with a chosen role, so that I can onboard community members without them having to self-register. (Needs a server-only `SUPABASE_SECRET_KEY`; spec `testing/bdd/features/admin/admin-invite-users.feature`.)

**Story 3.6.3: [Implemented]** (#276) As an Admin, I want to suspend and reactivate user accounts, so that I can stop abusive or compromised accounts without deleting their contributions. (No self-suspend, at least one active admin, confirmation dialog, audit log.)

> **Implementation notes:** suspending sets a Supabase Auth ban (the server-only `SUPABASE_SECRET_KEY` client) and `profiles.status = 'suspended'` (+ `suspended_at`, `suspended_by`, `suspension_reason`); reactivating clears both. The database function `fn_admin_set_user_suspension` re-checks the admin, refuses a self-suspension and writes the `admin_audit_log` entry; the trigger `trg_guard_last_active_admin` keeps one active admin for every path. Auth API errors and exceptions trigger compensation; failed unban restores the original suspension metadata and records the rollback reason separately in the audit log. A suspended user cannot write even with an access token that is still valid (restrictive RLS policies). Executable spec: `testing/bdd/features/admin/admin-suspend-users.feature`.

**Story 3.6.4: [Implemented]** (#277) As an Admin, I want to change a user's role (Member, Musician/Expert, Gatekeeper, Admin), so that I can grant or withdraw permissions as community responsibilities change.

```gherkin
Scenario: Change a user's role
  Given I am logged in as an Admin
  And I am viewing the details of the Member "member@example.com"
  When I select the role "Gatekeeper" and confirm the dialog
  Then the user's role is "Gatekeeper" in the detail page and the users list
  And the user gets Gatekeeper permissions on their next request
  And the audit log records the old role "Member", the new role "Gatekeeper", who changed it and when

Scenario: Cancelling the confirmation changes nothing
  Given I am viewing the details of a Member
  When I select another role and cancel the dialog
  Then the role is unchanged and nothing is written to the audit log

Scenario: An admin cannot change their own role
  Given I am logged in as an Admin
  When I view my own details
  Then the role selector is disabled
  And calling the role change for my own account is rejected

Scenario: The last active admin keeps the admin role
  Given there is exactly one active Admin
  When a role change would demote that Admin
  Then the request is rejected with "At least one active admin is required"

Scenario: The audit log is visible to admins only
  Given role changes have been made for "member@example.com"
  When I open their details as an Admin
  Then I see the history of role changes and suspensions, newest first
  And a non-admin cannot read the audit log (RLS)

Scenario: Non-admins cannot change roles
  Given I am logged in as a Member or Gatekeeper
  When I call the role change action or RPC directly
  Then the request is rejected and the role is unchanged
```

> **Implementation notes:** the rules live in the `SECURITY DEFINER` function `admin_set_user_role(target_user, new_role)` (migration `20261205100000`), which also writes `admin_audit_log` in the same transaction; a plain `UPDATE` of `profiles.role` from the API is refused for everyone. The server action `changeUserRoleAction` re-checks the admin role. The role is read from `profiles` on every request, so a change applies on the user's next request. The selector offers Member, Expert, Gatekeeper and Admin ("Musician/Expert" is the `expert` role; the legacy `musician` role is shown for existing accounts but not assignable). "Active admin" means not suspended: the guard already reads `profiles.status` when Story 3.6.3 adds it. Executable spec: `testing/bdd/features/admin/admin-user-roles.feature` (`@unit`, `@seed`, `@e2e`).

**Story 3.6.5: [Implemented]** As an Admin, I want to sort the users overview by name and by number of songs, so that I can quickly find a user or see who contributes most songs. (#278)

```gherkin
Scenario Outline: Sort the users overview
  Given I am logged in as an Admin
  When I sort by "<sort>"
  Then the users are listed by <order>
  Examples:
    | sort         | order                                           |
    | Name (A-Z)   | display name ascending, falling back to e-mail  |
    | Name (Z-A)   | display name descending, falling back to e-mail |
    | Most songs   | number of songs descending, ties by name        |
    | Fewest songs | number of songs ascending, ties by name         |

Scenario: Sort choice survives a reload
  Given I sorted by "Most songs"
  When I reload the page or come back from a user's details
  Then the list is still sorted by "Most songs"
```

**Story 3.6.6: [Implemented]** As an Admin, I want to open a user's details by clicking anywhere on their row, so that I don't have to aim for the small "Details" button. (#279)

```gherkin
Scenario: Click a row to open the user's details
  Given I am on the Admin Users overview page
  When I click anywhere on a user's row
  Then I am on that user's detail page
  And Enter on the focused row, middle-click and Ctrl/Cmd-click work as for a link
```

**Story 3.6.7: [Implemented]** (#674; #275 and #632 are merged) As a recording owner, I want the singer I credit with an e-mail address to get an invitation to join, so that they can hear and claim the recording. Decided: any member who owns the take may invite, at most 5 lookups per member per day and one invitation per address per 30 days across all owners; the app sends its own e-mail (no account is created); an address of a confirmed member links that member instead and sends nothing, also when the same address is credited again later; the 30-day rule ignores a `+tag` (a test server can switch that off, #880); the owner sees a warning when no invitation is sent, without the reason (#880); "Pending invite" only when an invitation went to that address (also when another member invited it first, so the status never reveals who invited whom), otherwise "Singer has no account" (#846); a send whose outcome is unknown blocks the address for 30 days; the records go with the accounts and after a year. Scenarios: `testing/bdd/features/recording/invite-credited-singer.feature`.

**Story 3.6.8: [Implemented]** (#675; works without #674: a singer who signs up on their own is linked too) As a singer who was credited on recordings by e-mail, I want those recordings linked to my new account when I sign up with that address, so that I appear as the singer without the owner doing it by hand.

**Story 3.6.9: [Implemented]** (#714; follow-up of #275) As an Admin, I want to resend an invitation whose link has expired, so that an invited person who was too late can still join without me deleting and re-creating the account. (Resend invitation on `/admin/users/[id]` for an account that was invited by e-mail and has not confirmed or signed in; the auth server sends a new mail with a fresh link, the earlier link stops working; audit action `user_invite_resent`; an expired link tells the invitee to ask an admin; executable spec `testing/bdd/features/admin/admin-resend-invitation.feature`.)

**Story 3.6.10: [Implemented]** (#719; follow-up of #275) As a user created by an Admin with a one-time password, I want to be asked to choose my own password at my first sign-in, so that the one-time password stops working once I am in. (Server-only flag `app_metadata.must_change_password` set when an admin creates a user or regenerates a one-time password; the proxy sends every page to *Choose a new password* until the person has changed it, and the same step clears the flag; invited users are never flagged; executable spec `testing/bdd/features/auth/forced-password-change.feature`.)

**Story 3.6.11: [Implemented]** (#766; follow-up of #275) As an Admin, I want to regenerate a one-time password for an existing active user, so that someone who lost access can sign in again without deleting and re-creating their account. (Confirmation dialog on `/admin/users/[id]`, shown once with copy button, `otp_regenerated` audit log without storing the password, self and suspended guards; executable spec `docs/testing/admin-regenerate-otp.feature`.)

**Story 3.6.12: [Implemented]** (#847; follow-up of #276) As an Admin, I want nobody to add a suspended account as singer or share recordings with it, so that no new content is tied to someone who cannot see it or object to it. (Songs, recordings and playlists stay visible and existing links and shares stay; the account is not offered in the singer and share search and the database refuses a new singer link or share; crediting its address links nothing, sends nothing and looks like any other address; reactivation links the recordings that credit it and tells the admin when that fails; a member who tries to link a suspended account can tell that it cannot be added; executable spec `testing/bdd/features/admin/suspended-no-new-links.feature`.)

**Story 3.6.13: [Implemented]** (#887; follow-up of #674) As an Admin, I want to see which singers members invited by e-mail and what came of it, so that I can help when an invitation does not arrive and notice misuse. (Read-only page `/admin/singer-invitations` with filter and pages; the address is partly hidden, showing one in full is recorded in the history of the member who invited; song title only, no access to the recording; the privacy text says so; executable spec `testing/bdd/features/admin/admin-singer-invitations.feature`.)

**Story 3.6.14: [Implemented]** (#912; follow-up of #276, with the "remove all files of one user" part of #753) As an Admin, I want to delete a user account, and as a Member, I want to delete my own account, so that a person's data does not stay in the app when they leave. (Confirmation by typing the e-mail address; blocked at once, deleted for good after 14 days, an admin can undo it until then; an e-mail tells the person the date and how to stop it, with a button to keep the account when they asked themselves; songs and versions stay without the name, public playlists go to an admin, private playlists and uploaded recordings with their files are deleted, recordings of others lose the singer's name and become private; the last active admin cannot be deleted; the audit log keeps no name or address; offered only on a server with a daily run; executable spec `testing/bdd/features/admin/delete-account.feature`.)

### Epic 3.7: Multi-Language Support (i18n)

> **Scope:** the app interface (navigation, buttons, forms, messages) is available in English, Dutch, Spanish, Italian, Russian, Quechua (Runasimi), French and Portuguese. Song content (titles, lyrics, artist names, tags) is **not** translated. Executable scenarios: `testing/bdd/features/i18n/i18n.feature` (issue #246).

**Story 3.7.1: [Implemented]** (#246, PR #273) As a visitor or member, I want to use the app in my own language (English, Dutch, Spanish, Italian, Russian, Quechua, French or Portuguese) and have that choice remembered, so that I understand every screen without switching back each visit.

```gherkin
Scenario: I18N-01 – English is the default when nothing is known
  Given I have never chosen a language
  And my browser prefers a language the app does not support (e.g. German)
  When I open any page
  Then the interface is shown in English

Scenario: I18N-02 – The browser language is the default when supported
  Given I have never chosen a language
  And my browser prefers Dutch ("nl-BE", "nl-NL", …)
  When I open any page
  Then the interface is shown in Dutch from the first render

Scenario: I18N-03 – Switching language updates the whole interface immediately
  Given I am on any page (as a guest or signed in)
  When I pick "NL" in the language switcher (sidebar, user menu or Account → Preferences)
  Then navigation, page content, buttons and messages switch to Dutch without a full page reload
  And the <html lang> attribute becomes "nl"

Scenario: I18N-04 – The choice persists across reloads, navigation and logout
  Given I chose Dutch
  When I reload, open another page, or sign out and back in on the same device
  Then the interface is still in Dutch
  And my choice overrides the browser language

Scenario: I18N-05 – Server-rendered pages honour the choice without a hydration mismatch
  Given I chose Dutch
  When a page is rendered on the server and hydrated in the browser
  Then the server HTML is already Dutch
  And no React hydration-mismatch error is logged

Scenario: I18N-06 – Missing translations fall back to English
  Given a key has no Dutch translation
  When it is shown with Dutch active
  Then the English text is shown
  And a key missing in every language shows the key name, never an empty string

Scenario: I18N-07 – An unknown or tampered stored language is ignored
  Given the stored language is not a supported one (e.g. "fr")
  When I open the app
  Then the browser language or English is used instead

Scenario: I18N-08 – Placeholders are interpolated
  Given a message contains placeholders like {count}
  When it is shown
  Then every placeholder is replaced by its value
  And an unknown placeholder is shown literally

Scenario: I18N-09 – Dictionaries stay in sync
  Then every language has exactly the same keys as English
  And every translation uses the same placeholders as its English source
  And no translation is empty
  And using an unknown key in code fails the TypeScript build

Scenario: I18N-10 – Song content is never translated
  Given Dutch is active
  When I open a song
  Then its title, lyrics, chords and artist names are shown exactly as entered

Scenario: I18N-11 – Playlist PDF export follows the interface language
  Given Dutch is active
  When I export a playlist as PDF
  Then the export button, messages and login prompt are in Dutch
  And the PDF labels (page footer, "Toonsoort", "Door", date) are in Dutch
  And the song titles, lyrics and chords in the PDF are unchanged

Scenario: I18N-12 – Additional languages
  Given my browser prefers Spanish, Italian, Russian, Quechua ("quz"/"quy"), French or Portuguese ("pt-BR")
  When I open the app without a stored choice
  Then the interface is shown in that language
  And I can pick any of the eight languages, each listed in its own name, from the language menu
  And every language has a complete translation (same keys and placeholders as English)
```

## Phase 4: Professional Toolkit

**Focus:** Tools for ceremony leaders.

### Epic 4.1: Playlists

**Story 4.1.1: [Implemented]** (#16) As a Musician, I want to create a named playlist so that I can prepare for a specific night.

```
Scenario: Create Playlist
  Given I am logged in
  When I open Library → Playlists
  And I type "Full Moon Ceremony" in the "New playlist…" field and press Enter or "Create"
  Then a new empty playlist named "Full Moon Ceremony" should exist
```

**Story 4.1.2: [Implemented]** (#17) As a Musician, I want to reorder songs in my playlist so that the flow matches the ceremony intensity.

```
Scenario: Reorder Playlist
  Given I have a playlist with "Song A" at position 1 and "Song B" at position 2
  When I drag "Song B" to position 1
  Then "Song B" should be at position 1
  And "Song A" should be at position 2
```

**Story 4.1.3: [Implemented]** (#95) As a Musician, I want to search for and add songs to a playlist directly from the playlist detail page so that I don't have to navigate away to find songs.

```gherkin
Scenario: Add song via search sheet
  Given I am on the Playlist Detail page
  When I click the "+ Add Songs" button
  Then a search sheet should slide up
  And I should be able to type to filter songs
  And clicking a song should add it to the playlist immediately
  And the song should appear at the bottom of the list
```

**Story 4.1.4: [Implemented]** (#96) As a Musician, I want to toggle my playlist between public and private so that I can control who can see it.

```gherkin
Scenario: Make playlist public
  Given I am on the Playlist Detail page of a private playlist
  When I click the visibility toggle (Lock icon)
  Then the playlist should become public
  And the icon should change to a Globe
  And a success toast should confirm the change

Scenario: Make playlist private
  Given I am on the Playlist Detail page of a public playlist
  When I click the visibility toggle (Globe icon)
  Then the playlist should become private
  And the icon should change to a Lock
```

**Story 4.1.5: [Implemented]** (#97) As a Musician, I want to share a link to a public playlist so that ceremony co-facilitators can view it.

```gherkin
Scenario: Copy shareable link
  Given I am on the Playlist Detail page of a public playlist
  When I choose "Get Link" in the playlist's ⋯ menu
  Then the playlist URL should be copied to my clipboard
  And a toast should confirm "Link copied"

Scenario: A private playlist has no link to share
  Given I am on the Playlist Detail page of a private playlist
  Then "Get Link" in the ⋯ menu is marked "private"
  And choosing it says "Make this playlist public to share the link"
```

**Story 4.1.6: [Implemented]** (#98) As a Musician, I want to add a description or note to a playlist so that I can remember its purpose (e.g. "Closing songs, slow and grounding").

```gherkin
Scenario: Add description
  Given I am on the Playlist Detail page
  When I click the description area (or an edit icon)
  Then an inline text field should appear
  And when I type and save, the description should persist
  And it should display below the playlist title
```

**Story 4.1.7:** (#99) As a Ceremony Leader, I want to enter a full-screen presentation mode for a playlist so that I can read songs clearly during a ceremony without UI chrome.

```gherkin
Scenario: Enter presentation mode
  Given I am on the Playlist Detail page with at least one song
  When I click "Present" or the ceremony mode button
  Then the screen should go full-screen showing the current song's lyrics and chords
  And swiping or pressing arrow keys should advance to the next song
  And the screen wake lock should be active
```

**Story 4.1.8:** (#100, reopened: Duplicate is not built) As a Musician, I want to duplicate a playlist so that I can create variations without rebuilding from scratch.

```gherkin
Scenario: Duplicate playlist
  Given I am on the Playlist Detail page
  When I select "Duplicate" from the context menu
  Then a new playlist named "Copy of [original name]" should be created
  And it should contain all the same songs in the same order
  And I should be navigated to the new playlist
```

**Story 4.1.9: [Partial]** (#101; column and PDF only) As a Musician, I want to set a transposition offset per song within a playlist so that each song is displayed in the right key for our group without modifying the original.

```gherkin
Scenario: Set per-song transpose in playlist
  Given I am on the Playlist Detail page
  When I tap the key indicator next to a song
  Then I should be able to set a +/- semitone offset
  And when I navigate to that song from the playlist, the chords should be shown transposed
  And the original song in the library should remain unchanged
```

**Story 4.1.10:** (#102) As a Musician, I want to assign a cover color or icon to a playlist so that I can visually distinguish my playlists at a glance.

```gherkin
Scenario: Set playlist cover color
  Given I am on the Playlist Detail page
  When I click the playlist thumbnail/icon area
  Then I should see a color picker or icon selector
  And after selecting, the playlist card on the Playlists page should reflect the chosen color/icon
```

**Story 4.1.11: [Planned, not started]** (#480) As a Member, I want to mark a playlist as an album with an artist or band name, so that listeners can browse albums and go from a song to the album it belongs to. (An album is a public playlist with an album flag: same table, items, order and PDF export. Albums are hidden today: `FEATURES.albums = false`, `/library/albums` renders not-found. Design notes and acceptance criteria in the issue.)

### Epic 4.2: Print & Export

**Story 4.2.1: [Implemented]** (#18, PR #220) As a Member or Musician, I want to generate a PDF of my playlist so that I can print it for the ceremony.

```
Scenario: Export PDF (Authenticated Member)
  Given I am logged in as a Member or Musician
  And I am viewing a playlist with between 1 and 200 songs
  When I click "Export PDF" or the Printer button
  Then a PDF file should download
  And the PDF should contain the lyrics and chords for all songs in the playlist
  And every page should display a 3-part footer:
    | Site URL + song QR code (bottom left, see Story 4.2.3) | Playlist: <name> (bottom middle) | Page X of Y (bottom right) |

Scenario: Guest clicks Export PDF
  Given I am an unauthenticated Guest viewing a public playlist
  When I click "Export PDF" or the Printer button
  Then the export button should be visible
  And clicking it should display a popup "Log in to export PDF" with a "Log In" button
  And no PDF download should be initiated

Scenario: Exporting playlist exceeding maximum songs limit
  Given I am viewing a playlist containing more than 200 songs
  When I click "Export PDF" or the Printer button
  Then an alert or toast should inform me that a maximum of 200 songs can be exported per PDF
  And no PDF file should be generated
```

**Story 4.2.2:** (#19) As a Musician, I want to group songs by category in the PDF so that I can keep "Water" songs together on paper.

```
Scenario: Group by Category in PDF
  Given my playlist contains songs from "Water" and "Fire" categories mixed together
  When I select "Group by Category" in the export options
  And I generate the PDF
  Then the PDF should show all "Fire" songs grouped together
  And followed by all "Water" songs grouped together (or vice versa)
```

**Story 4.2.3: [Implemented]** (#303) As a musician printing a playlist, I want the page footer to show just the songbook's main address and a small QR code for the song, so that the footer stays clean and I can open the song on my phone by scanning it.

```gherkin
Scenario: Footer shows only the main site URL and a QR code to the song
  Given a playlist PDF is exported from the songbook
  When I look at the bottom-left of a page
  Then I see only the site's main URL (no song path or id)
  And a 1 cm × 1 cm QR code that opens the song on that page, also on its continuation pages
  And pages without a song URL show no QR code
```

**Story 4.2.4: [Implemented]** (#304) As a musician exporting the same playlist several times, I want the app to reuse the last generated PDF when nothing has changed, so that the download is instant.

```gherkin
Scenario: Only regenerate the PDF when the playlist is dirty
  Given I exported a playlist as PDF
  When I export it again without changes
  Then the previous PDF is reused
  But a change in order, songs added/removed, a song edit, title/description or interface language generates a new PDF
  And cached PDFs are per user and cleared on sign-out
```

### Epic 4.3: Offline Reliability (#357)

> **Status (Dec 30, 2026):** only the spec and test harness (Story 4.3.2, #358, PR #365) are done. Step 0 (merge `develop` into the integration branch `feat/offline-library`) was done in #606 (PR #615 and PR #640) and repeated on Dec 30, 2026 for `develop` as of v1.12.0. Nothing of this epic is released; all work lands on `feat/offline-library` until the owner has tested a preview build.

**Story 4.3.1:** (#20) As a Musician, I want to access my playlists while offline so that I can use the app in the forest.

```
Scenario: Offline Access
  Given I have previously viewed "Full Moon Playlist" while online
  And I am currently disconnected from the internet
  When I navigate to "Full Moon Playlist"
  Then the playlist and its songs should load from the cache
  And I should see an "Offline Mode" indicator
```

**Story 4.3.2: [Implemented]** As a Contributor, I want an executable offline-library specification and test harness so that every offline story is built test-first.

```gherkin
Scenario: Offline library spec exists and runs
  Given the feature file testing/bdd/features/offline/offline-library.feature
  When I run npm run test:bdd:offline-library
  Then every scenario of the epic is listed with its tags (@unit or @e2e, or the planned layer, and @story-4.3.x)
  And scenarios without step code are reported as pending, not passed
  And a built scenario (@unit) runs in the unit profile, which is part of the CI bdd job

Scenario: IndexedDB can be tested without a browser
  Given fake-indexeddb is installed as a dev dependency
  When a vitest or Cucumber step opens an IndexedDB database
  Then it runs in Node in milliseconds and every test starts from an empty database

Scenario: Service worker harness covers the new routing
  Given the Node vm harness of testing/bdd/support/offlineHarness.ts
  When it loads public/sw.js with a set of cached entries and an online/offline flag
  Then steps can assert which response a navigation or asset request gets
```

**Story 4.3.3: [Implemented]** (#359, on `feat/offline-library`, not released) As a Musician, I want my library stored on my device, tied to my account, so that it is available offline and never shown to someone else.

```gherkin
Scenario: Library copy is scoped to one user
  Given the local library belongs to user "A"
  When the store is opened for user "B"
  Then the store is wiped before anything is written or read for "B"

Scenario: Reading the library
  Given a stored library with songs, categories, playlists with items, favourite ids and recently viewed ids
  When the offline UI asks for songs, a song by id, playlists or a playlist by id
  Then it gets the list-card shape (as produced by mapCompositionToSong) for lists
  And the detail shape the song page reads (SONG_SELECT: versions, sources, translations) for a song by id
  And a playlist returns its items in order_index order with transposition overrides

Scenario: Provenance and translations are stored with the song
  Given a stored song with versions from different songbooks and a translation
  When the offline UI asks for the song by id
  Then each version carries its songbook, page, compiler, key, capo and beats
  And the translations of the song are available for the language switch

Scenario: Wiping the library store
  Given a stored library with songs, categories, playlists with items, favourite ids and recently viewed ids
  When the library is wiped
  Then all object stores and the meta record are empty

Scenario: Schema upgrade discards the old copy
  Given a library stored with an older schema version
  When the app opens the store with a newer schema version
  Then the old copy is discarded and a full sync is requested
```

*Implementation: `lib/offline/libraryStore.ts`; tests in `testing/unit/tests/lib/offline/offlineLibraryStore.test.ts` and `testing/bdd/steps/offline/library-store.steps.ts`.*

**Story 4.3.4: [Implemented]** (#360, on `feat/offline-library`, not released) As a Musician, I want my offline library kept up to date automatically while I am online, and a switch to turn it off, so that I can rely on it in the forest or free up storage.

```gherkin
Scenario: First sync after sign-in
  Given I am signed in, online, and Offline Mode is on
  And there is no local library
  When the app starts
  Then my playlists, then the songs in them, then the rest of the catalogue, then favourites and recently viewed are stored
  And Preferences shows the last synced time, the number of songs and the storage used

Scenario: Stale library is refreshed in the background
  Given the local library is older than 1 hour
  When the app starts or the device comes back online
  Then the library is refreshed in the background without blocking the page

Scenario: Sync now
  Given my library was synced a few minutes ago
  When I press "Sync now" in Preferences
  Then the library is refreshed and the last synced time updates

Scenario: Offline Mode is on by default and can be turned off
  Given I never changed the Offline Mode preference
  Then Offline Mode is on
  When I turn Offline Mode off
  Then the local library is wiped and no further sync runs

Scenario Outline: The library is wiped on identity change
  Given the local library belongs to me
  When <event>
  Then the local library is wiped

  Examples:
    | event                                                 |
    | I sign out of the app                                 |
    | another user signs in on this device                  |
    | the app is online and the server says I am signed out |

Scenario: A server that refuses the device does not cost the songs
  Given the local library belongs to me
  When my session ends while the server refuses this device
  Then the local library is kept

Scenario: Guests get no local library
  Given I am not signed in
  Then no local library is created

Scenario: Storage full keeps the playlist songs
  Given the browser refuses to store the whole catalogue
  Then the songs of my playlists are kept and Preferences says the library is partial
```

*Implementation: `lib/offline/sync.ts` (engine), `lib/offline/librarySync.ts` (when to sync and wipe), `components/providers/OfflineLibrarySync.tsx` (root layout), `components/account/settings/OfflineLibraryRow.tsx`; tests in `testing/unit/tests/lib/offline/offlineSync.test.ts`, `librarySync.test.ts` and `testing/bdd/steps/offline/library-sync.steps.ts`.*

**Story 4.3.5: [Implemented]** (#361, on `feat/offline-library`, not released) As a Musician, I want the installed app to open offline on any page so that I reach my library instead of an error.

```gherkin
Scenario: The shell is precached without user data
  When the service worker of a build installs
  Then it stores the offline shell page and the static chunks it needs in a cache named with the build id
  And it asked for the shell without the visitor's cookies

Scenario Outline: Offline navigation gets the shell
  Given the shell is cached, my library is stored and the device is offline
  When I open the address "<path>"
  Then the service worker answers with the shell

  Examples:
    | path                    |
    | /                       |
    | /songs                  |
    | /songs/some-song        |
    | /library/playlists      |
    | /library/playlists/moon |

Scenario Outline: The offline page stays the fallback
  Given <situation> and the device is offline
  When I open the address "/songs"
  Then I get the offline page as before

  Examples:
    | situation                |
    | the shell is not cached  |
    | no library is stored     |

Scenario: Online requests keep going to the server
  Given the shell is cached, my library is stored and the device is online
  When a page loads assets or calls the API
  Then the service worker does not answer those requests
  When I navigate and the server answers within 5 seconds
  Then the service worker passes that answer through unchanged

Scenario Outline: Online, but no usable answer from the server
  Given the shell is cached, my library is stored and the device is online
  When I navigate and <problem>
  Then the service worker answers with the shell
  And a banner says that there is no connection to the server and that I see my saved songs

  Examples:
    | problem                                     |
    | the server cannot be reached                |
    | the server refuses the page with 403        |
    | the server refuses the page with 429        |
    | the server refuses the page with 503        |
    | the server has not answered after 5 seconds |

Scenario: Slow server without a stored library
  Given no library is stored and the device is online
  When I navigate and the server has not answered after 5 seconds
  Then the browser keeps waiting for the server, as before

Scenario: Tapping a song inside the app, but no answer from the server
  Given the shell is cached, my library is stored and the device is online
  When I tap a link inside the app and the server has not answered after 5 seconds
  Then the app opens that address again and the service worker answers at once with the shell

Scenario: A new deploy replaces the old caches
  Given the shell of an older build is cached
  When a new build installs and activates
  Then the older sfs-* caches are deleted and the shell of the new build is stored
```

*Implementation: `public/sw.js`, `app/offline-shell/`, `components/offline/OfflineShell.tsx`, `lib/offline/silentServer.ts`; tests in `testing/unit/tests/lib/offline/`, `testing/unit/tests/components/offline/`, `testing/unit/tests/app/offlineShellLayout.test.ts` and `testing/bdd/steps/offline/offline-shell.steps.ts`.*

**Story 4.3.6: [Implemented]** (#362, on `feat/offline-library`, not released) As a Musician in the forest, I want to browse, search and open my songs offline so that I can play from the app without network.

```gherkin
Scenario: The song list offline
  Given my library is stored and the offline shell reads it
  When I open the song list "/songs" in the shell
  Then I see all stored songs with their author, key, categories and my favourites
  And search, songbook, language and sort give the same songs as online
  And no request goes to the server

Scenario: A song offline
  Given my library is stored and the offline shell reads it
  When I open a stored song in the shell
  Then I have its lyrics and chords, can switch versions and transpose
  And the takes of the song stay empty without a request to the server

Scenario: A song that is not in the library
  Given my library is stored and the offline shell reads it
  When I open a song that is not stored in the shell
  Then I see "This song is not saved on this device" with a link to the song list

Scenario: Home and library offline
  Given my library is stored and the offline shell reads it
  When I open "/" or "/library/playlists" in the shell
  Then I see my favourites, drafts, recently viewed and playlists from the local copy
```

*Implementation: `lib/offline/localQueries.ts`, `context/ShellLibraryContext.tsx`, `hooks/useAppRouter.ts`, `components/offline/OfflineViews.tsx` and `OfflineLibraryProvider.tsx`; tests in `testing/unit/tests/lib/offline/localQueries.test.ts`, `testing/unit/tests/components/offline/` and `testing/bdd/steps/offline/offline-views.steps.ts`.*

**Story 4.3.7: [Implemented]** (#363, on `feat/offline-library`, not released) As a Musician, I want to see clearly that I am offline and which actions are unavailable so that nothing seems broken.

```gherkin
Scenario: Offline indicator
  Given I am offline
  Then a banner says "Offline · library saved <time>" and the header shows an offline badge
  When the device comes back online
  Then the banner disappears

Scenario Outline: Save actions are disabled, not hidden
  Given I am offline
  Then <action> is shown greyed out with the hint "Not available offline" and does nothing
  Examples:
    | action                                                                |
    | create, edit, delete or publish a song                                |
    | link a song as a version of another song                              |
    | create, rename, delete or reorder a playlist, change its visibility   |
    | add or remove a song to a playlist                                    |
    | favourite (heart)                                                     |
    | record, upload, rename, share, publish, attribute or delete a take    |
    | change profile, password or e-mail notifications; sign out everywhere |
    | export a playlist as PDF                                              |

Scenario: Settings that work offline stay usable
  Given I am offline
  Then theme, language, keep-awake and auto-hide navigation still work (they are stored on the device)

Scenario: Signing out while offline asks first
  Given I am offline and my library is stored
  When I choose to sign out
  Then a warning says that my saved songs are removed from this device and that I can only sign in again with a connection
  When I cancel
  Then I stay signed in and my library is kept
  When I choose to sign out again and confirm
  Then I am signed out and the library is wiped at once

Scenario: Media offline notice
  Given I am offline
  When a song has YouTube, Spotify or SoundCloud links or recordings
  Then each media block shows "Not available offline" instead of an embed or spinner

Scenario: Background writes are skipped offline
  Given I am offline
  When I open a song
  Then no view is recorded and no "last seen" update is attempted
```

*Implementation: `context/OfflineModeContext.tsx`, `hooks/useOfflineReadOnly.ts`, `components/offline/*`, the list of write entry points `lib/offline/writeEntryPoints.ts`, `lib/offline/offlineSignOut.ts`; tests in `testing/unit/tests/**/*Offline*.test.tsx`, `testing/contracts/vitest/offline/readOnlyEntryPoints.test.ts` and `testing/bdd/steps/offline/read-only.steps.ts`. The offline shell (Story 4.3.5) sets the state to `server-unreachable` with `OfflineModeProvider forced`.*

**Story 4.3.8:** As the Maintainer, I want end-to-end proof, aligned docs and a preview build of the offline library so that I can test the offline library before shipping.

```gherkin
Scenario: Forest journey (Playwright)
  Given I signed in, the library synced, and the app is reloaded with the network off
  When I open "/library/playlists/<id>", then a song from it, then "/songs" and search
  Then everything renders from the local copy, media shows the offline notice and save actions are disabled

Scenario: No leak between accounts (Playwright)
  Given user A synced a library and signed out
  When user B signs in, syncs and goes offline
  Then B never sees A's private songs or playlists

Scenario: Signed out or Offline Mode off (Playwright)
  Given I signed out, or turned Offline Mode off
  When I go offline and navigate
  Then I get the offline page and no library

Scenario: Preview build
  When the integration branch is complete
  Then an image tagged offline-preview is built from feat/offline-library with the docker workflow
```

### Epic 4.4: Desktop Experience

**Story 4.4.1: [Implemented]** As a Guest on a laptop, I want a responsive layout so that the app uses the full screen width effectively.

```
Scenario: Desktop Layout
  Given I am viewing the app on a screen wider than 1024px
  When I view the Song List
  Then the list should be displayed in a grid or multi-column layout
  And the navigation menu should be always visible on the side (instead of a hamburger menu)
```

### Epic 4.5: Progressive Web App — Offline Reliability

**Story 4.5.1: [Partial]** (#112; scenario 1 was delivered by #353, scenario 2 needs the Offline Library epic #357: #359, #360, #361, #362) As a Musician, I want to see a friendly offline page when I have no internet connection, so that I understand what happened instead of seeing a browser error.

```gherkin
Scenario: Offline fallback page
  Given the app is installed and I have no internet connection
  When I open the app or navigate to a page that is not cached
  Then I should see a branded offline page explaining I am not connected
  And the page should suggest I connect to the internet or access a cached playlist
  Rather than showing a generic browser "No internet" error

Scenario: The library opens offline
  Given I am signed in, Offline Mode is on and my library synced while I was online
  When I open the app without internet
  Then the app shell loads from the service worker cache
  And my songs and playlists are available from the local copy
```

> **Status (Nov 4, 2026, #353; reworded Nov 14, 2026 in #112):** scenario 1 is implemented (`public/sw.js`, `public/offline.html`): the service worker serves the offline page for page navigations while offline, once it has been installed online, in the visitor's language, with Retry and automatic reload when back online (`testing/bdd/features/offline/offline.feature`, E2E spec). The original second scenario ("previously visited") did not match the epic's design, which syncs the whole library for signed-in users with Offline Mode on and gives guests nothing; it is replaced by "The library opens offline" above. This story closes when #359, #360, #361 and #362 are closed, or earlier if the owner decides the epic is not wanted.

### Epic 4.6: Private Rehearsal & Audio Storage


**Story 4.6.1: [Implemented]** As a Member, I want to record an audio reference of a song using my device's microphone and save it securely to private cloud storage so that I can practice and review my private rehearsals.

```gherkin
Scenario: Render microphone recording controls
  Given I am logged in as a Member
  And I am viewing the Song Detail page
  Then I should see a "Record Rehearsal" button in the audio section

Scenario: Record and play back audio locally before saving
  Given I am logged in as a Member
  And I have clicked "Record Rehearsal" and granted microphone permissions
  When I record a rehearsal snippet
  And I click "Stop"
  Then I should be able to play back the recording locally before uploading

Scenario: Save private audio reference to cloud storage
  Given I have completed a local recording snippet
  When I click "Upload to Private Storage"
  Then the audio file (WebM/AAC format) should be uploaded to the Supabase Storage private bucket
  And the recording URL should be linked to the song metadata for my profile
  And only I (the owner) should see and play this recording on the song page

Scenario: Guest cannot record or see private rehearsals
  Given I am a Guest user
  When I view the Song Detail page
  Then the "Record Rehearsal" button should be hidden
  And I should not see any private rehearsal recordings
```

**Story 4.6.2: [Partial]** (#245: acknowledgments missing; real download protection is #372, Story 4.6.7) As a recording owner, I want to share a private recording directly with another registered user with strict DRM-lite permissions so that they can listen without downloading or resharing.

> **Rewritten Nov 14, 2026 (#245).** The sharing mechanism shipped with PR #371 (in `develop`): sharing with registered users (`recording_shares` with RLS, `RecordingShareModal` with user search, share and unshare), owner-only download (recipients cannot download or reshare, at UI level; hardening is Story 4.6.7, #372), the public-consent checkbox and singer attribution (Stories 4.6.3, 4.6.4) and the notifications (Story 4.6.6, #373). **Remaining (this story stays [Partial]):** a *sender acknowledgment* (before a share is executed a respectful reminder to share private recordings thoughtfully, with an explicit acknowledgment), a *receiver acknowledgment* (before first listening to a shared recording a note that it is private and to be treated with respect), copy in the tone of the app in the 8 locales, and "Save to Library" (discussed on Nov 4, to be confirmed by the owner). Open decision: sharing by e-mail with people who have no account (shadow account, tokenized landing page) is not part of the registered-users-only design; it would be a separate story.

```gherkin
Scenario: Owner shares recording with registered user
  Given I am the owner of a private recording "Medicine Song (Ceremony Take)"
  When I share the recording with "maya@sacredfiresongs.org"
  Then "maya@sacredfiresongs.org" should have streaming access to the recording
  And "maya@sacredfiresongs.org" should not have download permissions on the recording

Scenario: Shared recipient cannot reshare recording
  Given a recording shared by "Carlos" with "Maya"
  When "Maya" attempts to share the recording with "David"
  Then the sharing request should be rejected with "Only the recording owner can share this recording."

Scenario: Sender acknowledges before sharing (not built yet)
  Given I am sharing a recording with another member
  When I press Share
  Then I see a respectful reminder and must acknowledge it
  And nothing is shared until I do

Scenario: Receiver acknowledges before listening (not built yet)
  Given a recording was shared with me
  When I open it for the first time
  Then I see a note that it is a private recording and must acknowledge it before it plays
```

**Story 4.6.3: [Implemented]** As a recording owner, I want to publish a private recording publicly only after explicitly confirming singer consent so that musical rights and artist integrity are respected.

```gherkin
Scenario: Publishing without confirming consent is rejected
  Given I am the owner of a private recording "Pachamama Sunrise"
  When I attempt to make the recording public without confirming singer consent
  Then the publication should be rejected with "Singer consent must be explicitly confirmed"
  And the recording should remain private

Scenario: Publishing with singer consent confirmation succeeds
  Given I am the owner of a private recording "Pachamama Sunrise"
  When I confirm singer consent and publish the recording
  Then the recording visibility should be updated to public
```

**Story 4.6.4: [Implemented]** As a recording owner, I want to attribute the singer on a recording with verified profile links or pending guest invites so that singers are acknowledged properly.

```gherkin
Scenario: Attributing registered musician links to verified profile
  Given a recording by an owner
  When the recording is attributed to registered musician "Danit" with id "musician-danit-id"
  Then the recording should display "Danit" with a verified musician badge
  And clicking the singer attribution should navigate to "/users/musician-danit-id"

Scenario: Attributing unregistered singer displays pending invite gracefully
  Given a recording by an owner
  When the recording is attributed to unregistered singer "Elena Wood" with email "elena@wood.org"
  Then the recording should display "Elena Wood" with a pending invite badge
  And the system should not crash
```

**Story 4.6.6: [Implemented]** As a registered user, I want an in-app notification and an email when someone shares a rehearsal recording with me so that I find the take without browsing to the song. (GitHub #373)

```gherkin
Scenario: Recipient is notified in-app and by email
  Given a recording owner shares a rehearsal recording with a registered user
  Then the recipient sees an unread notification with the sender, recording and song in the header bell
  And the recipient receives one email with a direct link to "/recordings/[recordingId]"
  And the email links to "/account/settings?tab=preferences" to turn email notifications off

Scenario: A notification opens the shared recording
  Given the recipient opens the notification or the email link
  Then the song opens on the recording's version with the Recordings tab open
  And the shared recording is highlighted

Scenario: A recording link grants no access by itself
  Given a user who is neither the owner nor a recipient opens "/recordings/[recordingId]" of a private recording
  Then they get "not found" (or the login page when signed out, returning to the link after login)

Scenario: Recipient has turned off email notifications
  Given the recipient turned off "Email notifications" in Settings → Preferences
  When a recording is shared with them
  Then they get the in-app notification but no email

Scenario: Dispatch failure does not block sharing
  Given the mail server is unreachable
  When the owner shares a recording
  Then the share succeeds and the failure is only logged
```

**Story 4.6.7: [Planned]** (#372; renumbered from 4.6.5, which belongs to #420) As a user, I want shared recordings not to be trivially downloadable through the stream URL so that DRM-lite means something.

**Story 4.6.5: [Planned]** As a user viewing a song's recordings (my own, shared takes, and public recordings), I want to reorder any recording in my list (including recordings shared with me) so that I can organize the rehearsal takes in the sequence that works best for my practice without altering other users' views. (GitHub #420)

> [!NOTE] Architecture Decision: Option A (Decoupled User-Specific Ordering Table)
> Currently, `user_recordings.position` is an owner-only column. Allowing recipients to reorder shared takes without collisions requires decoupling viewer ordering from recording ownership.
>
> 1. **Schema:** A junction table `user_song_version_recording_orders (user_id, song_version_id, ordered_recording_ids uuid[], updated_at)` with RLS `auth.uid() = user_id`.
> 2. **Persistence:** `reorderUserRecordings` upserts the user's `ordered_recording_ids` array atomically instead of modifying `user_recordings.position`.
> 3. **Query & Sort:** `getUserRecordings` sorts takes according to `ordered_recording_ids`, appending unranked takes by `created_at DESC`.
> 4. **UI:** `RehearsalDrawer.tsx` enables drag handles for all logged-in users (`isCustomSort && user`), not just the recording owner.
> 
> *Cross-cutting applicability:* The same pattern can also be used for personal viewer overrides on shared or public playlists (`user_playlist_orders`).

```gherkin
Scenario: Drag handle is available for shared recordings
  Given I am logged in as a registered user
  And another musician has shared a rehearsal take with me
  When I open the Rehearsal drawer for the song
  Then I should see drag handles on both my own takes and shared takes

Scenario: Reordering shared takes persists per user without affecting others
  Given user "Maya" has a private recording shared with user "Carlos"
  When "Carlos" reorders the shared recording to the top of his list
  Then the new order is saved to Carlos's personal recording order
  And "Maya" continues to see the recording in her original order
```

**Story 4.6.8: [Planned]** (#481) As a Member, I want one Library page "Shared" that shows the recordings others shared with me and the recordings I shared with others, so that I find every share in one place.

> Only recordings can be shared with another member today (`recording_shares`); there is no way to share a song or a playlist. Sharing songs and playlists would need a sharing model first and would be a separate story. **Done today:** two separate gated pages, `/library/shared` (takes shared with me) and `/library/shared-by-me` (my shared takes), plus the notification bell (#373). **Remaining:** one Library entry **Library › Shared** with two titled lists, each with its count (styled like the History, New and Artists headings), "Shared by me" showing whom each take is shared with (or "public"), removal of the repeated "Shared with me" row under the Library tabs if it still shows, and i18n in all 8 locales. Related: #399, #403, #420.

```gherkin
Feature: Library › Shared

  Scenario: No repeated row
    Given I am signed in
    When I open any Library tab
    Then the "Shared with me" row is not shown under the tabs
    And the Library offers a "Shared" entry

  Scenario: Shared with me
    Given another member shared a recording with me
    When I open Library › Shared
    Then I see it under "Shared with me" with who shared it

  Scenario: Shared by me
    Given I shared a recording with others
    When I open Library › Shared
    Then I see it under "Shared by me" with whom it is shared

  Scenario: Unread shares
    Given a recording was shared with me that I have not opened
    Then the bell and the "Shared" entry show it as new

  Scenario: Guest
    Given I am not signed in
    When I open Library › Shared
    Then I am asked to sign in
```

**Story 4.6.9: [Implemented]** (#846) As a recording owner, I want plain words when I say who sings on a recording, so that I understand it without technical terms.

```gherkin
Feature: Plain wording for the singer of a recording

  Scenario: Owner sets the singer
    When the owner opens the singer dialog of a recording
    Then the title is "Who is singing?" and the button is "Save singer"

  Scenario: Singer without an account
    Given the owner typed only a name for the singer
    Then the recording shows "Singer has no account" and that name

  Scenario: No technical wording left
    Then no text a user can see contains the word "attribution"
```

**Story 4.6.10: [Implemented]** (#848) As a singer, I want to be told when a recording is linked to me and to find my profile page easily, so that I know where my name is used. (One in-app notification per owner per moment of linking or publishing, at most one per owner per day, none for yourself; only recordings you can open count, so a private one is announced when it is published, and each recording once; a later share sends only the share notification; it names the song only when you may open it and leads to your own profile page; the account menu links to that page; executable spec `testing/bdd/features/recording/singer-notified.feature`.)

**Story 4.6.11: [Implemented]** (#849) As a recording owner, I want a recording I make private to stop playing for others right away, so that "private" means private.

> Access is asked again at every play of somebody else's recording, also after a share was withdrawn, and links for others last five minutes. A link made earlier keeps working until it expires, and audio already loaded or saved cannot be taken back; full stream protection stays in #372.

```gherkin
Scenario: Guest presses play after the recording became private
  Given a guest has a song page open with a public recording
  And the owner makes that recording private
  When the guest presses play
  Then the recording does not play
  And it disappears from the list with a message that it is no longer available

Scenario: Guest returns to the tab
  Given a guest has a song page open with a public recording
  And the owner makes that recording private
  When the guest returns to the tab
  Then the recording is no longer in the list

Scenario: Public recording keeps playing
  Given a recording is still public
  When a guest plays, pauses and seeks
  Then playback works as before
```

**Story 4.6.12: [Implemented]** (#892) As a singer who was added to a recording, I want to hear that recording, so that creating an account after an invitation is worth it and I know what carries my name.

> Owner decision, Dec 8, 2026: adding a singer also shares the recording with them, unless the owner turns that off. Recordings credited or linked before are not shared. Executable spec: `testing/bdd/features/recording/singer-can-listen.feature`.

```gherkin
Scenario: An invited singer signs up
  Given an owner added a singer by e-mail to a private recording of a public song and lets the singer listen
  When the singer creates an account and confirms that address
  Then the singer can hear the recording and gets one message about it
  And other members cannot hear it

Scenario: The owner does not let the singer listen
  Given an owner adds a singer by e-mail to a private recording with the switch off
  Then the singer is saved and no invitation is sent
  And an account that confirms the address is linked but cannot hear the recording

Scenario: The song is private
  Given the recording belongs to a private song
  When the owner adds a singer by e-mail
  Then no invitation is sent and the dialog says why

Scenario: The owner changes the singer
  Given a singer can hear a private recording because they are its singer
  When the owner removes them as singer
  Then they can no longer hear it

Scenario: Recordings from before
  Given a private recording was linked to a singer before this change
  Then it is still not shared with them
```

## Phase 5: Engineering Excellence

Delivery-pipeline work. Personas: **Maintainer** (project owner) and **Contributor** (human or AI agent). GitHub master epic: #280 (phases #281–#286, Task 5.1.0 #287). Full acceptance spec: `testing/bdd/features/cicd/gitflow-cicd.feature` (tag `@story-5.1.x`). Plan: `docs/plans/2026-10-30-gitflow-cicd-migration.md`.

### Epic 5.1: Gitflow CI/CD Migration

Move from GitHub Flow to a lightweight Gitflow: `main` = production, `develop` = integration + staging, `feat|fix|chore|docs/*` = work branches (squash into `develop`), `hotfix/*` = urgent fixes from `main`. Quality gates follow the test pyramid; the pipeline is built test-first (contract/bats tests → workflow change → Gherkin acceptance).

| Story | Issue | Title | Plan phase | Status |
|---|---|---|---|---|
| 5.1.1 | #288 | PR quality gate (`ci.yml`) | 1 | [Implemented] |
| 5.1.2 | #289 | No false-green E2E / fail-closed Docker | 1 | [Deferred] (owner, Oct 31; E2E database prepared outside this repo) |
| 5.1.3 | #290 | Single unit-test tree, strict BDD | 1 | [Implemented] (strict only for `ci-gate`) |
| 5.1.4 | #292 | Protected `main` + `develop` (rulesets), default branch `develop` | 2 | [Implemented] |
| 5.1.5 | #293 | Branch & PR-title policy (`pr-lint.yml`) | 2 | [Implemented] |
| 5.1.6 | #294 | Scripts follow Gitflow (no `--admin`, correct image names) | 2 | [Implemented] |
| 5.1.7 | #295 | Staging CD from `develop` (images, migrations, deploy) | 3 | [Re-scoped] (this repo publishes `develop` images; deployment lives outside the public repo) |
| 5.1.8 | #297 | Promotion `develop` → `main` + versioned release images | 4 | [Partial] (release images were also tagged `latest`, fix in review: PR #614; re-scoped Nov 5: deployment and its approval live outside the public repo; slow-layer required checks deferred with 5.1.2/5.1.11) |
| 5.1.9 | #298 | Automatic back-merge `main` → `develop` | 4 | [Implemented] (PR opened automatically; owner merges) |
| 5.1.10 | #299 | Hotfix flow | 4 | [Implemented] (hotfix #473 → release 1.7.1 #475 → back-merge #484) |
| 5.1.11 | #296 | Test-pyramid schedule (nightly full E2E + perf) | 3 | [Deferred] (needs CI access to the E2E database on private infrastructure, with 5.1.2) |
| 5.1.12 | #291 | Supply-chain hardening (pinned actions, Dependabot, permissions) | 1 | [Implemented] |
| 5.1.13 | #300 | Documentation & agent tooling aligned to Gitflow | 5 | [Implemented] |
| 5.1.14 | #301 | Dress rehearsal & cut-over of open branches | 5 | [Planned] (run URLs recorded in `master-walkthrough.md`, Nov 23, 2026; #301 stays open until the owner closes it) |

**Story 5.1.1: [Implemented]** As a Maintainer, I want every pull request to run lint, typecheck, unit, BDD, build and the staging smoke E2E (`e2e`) so that broken code cannot be merged.

```gherkin
Scenario: A failing unit test blocks the merge
  Given a pull request to "develop" that breaks a unit test
  When CI finishes
  Then the "unit" check is red
  And GitHub does not allow merging the pull request
```

**Story 5.1.2:** As a Maintainer, I want E2E and Docker jobs to fail closed so that a green check always means the tests really ran.

```gherkin
Scenario: Missing staging secrets fail the staging E2E job
  Given the staging E2E workflow
  When the required staging secrets are absent
  Then the job fails with a clear "missing secrets" error instead of being skipped
```

**Story 5.1.3: [Implemented]** As a Contributor, I want one unit-test directory and all feature files wired into Cucumber so that tests are not duplicated or silently ignored.

```gherkin
Scenario: Unit tests live in exactly one directory
  Given the repository
  Then no "*.test.ts" file exists in "lib/unit-tests"
  And every "testing/bdd/features/*.feature" file is included in "cucumber.json"
```

**Story 5.1.4: [Implemented]** As a Maintainer, I want `main` and `develop` protected with required checks, no force-push and rules applying to admins so that history is safe and every change is verified.

```gherkin
Scenario: Long-lived branches are protected
  Given the branch "develop" or "main"
  Then force pushes and deletion are blocked for everyone, including administrators
  And the CI checks are required before merging
```

**Story 5.1.5: [Implemented]** As a Maintainer, I want pull requests checked for a Conventional Commit title and an allowed head → base combination so that releases are versioned correctly and work never skips `develop`.

```gherkin
Scenario: Feature PR into main is rejected
  Given a pull request from "feat/300-new-thing" into "main"
  When the "pr-lint" workflow runs
  Then the policy check fails with "work branches must target develop"
```

**Story 5.1.6: [Implemented]** (script path: `scripts/cicd/start-issue.sh`) As a Contributor, I want `start-issue.sh` and the preview/promotion scripts to follow Gitflow so that the tools never bypass protection or print wrong image names.

```gherkin
Scenario: start-issue branches work from develop
  When I run "scripts/start-issue.sh 300 feat new thing"
  Then the branch "feat/300-new-thing" is created from "origin/develop"
```

**Story 5.1.7: [Implemented]** (re-scoped: pushes to `develop` publish images, nothing is deployed from this repo) As a Maintainer, I want every merge into `develop` to build images, apply migrations to the staging Supabase project and redeploy staging so that staging always reflects `develop`.

> Re-scoped Nov 3, 2026: this public repo only builds and publishes the `develop` images. Pulling them onto a staging server is the self-hoster's concern and is implemented outside this repository.

```gherkin
Scenario: Staging reflects develop after a merge
  Given a feature PR is squash-merged into "develop"
  When the staging pipeline finishes
  Then staging runs the new commit with all migrations applied
```

**Story 5.1.8: [Implemented]** (release images were also tagged `latest`; fixed by PR #614) As a Maintainer, I want to promote `develop` to `main` with a merge-commit PR and get explicit `vX.Y.Z` release images, so that every release is traceable and deployable without `:latest`.

> Re-scoped Nov 5, 2026: CI and image delivery live in this repo; deploying a release (CD, approvals, deploy secrets) lives outside the public repository. Requiring the full E2E and k6 checks on the promotion PR is deferred with Stories 5.1.2 / 5.1.11.

```gherkin
Scenario: A published release builds versioned images
  Given Release Please published "v1.8.0"
  When the Docker workflow finishes
  Then "ghcr.io/demeesterroeland/sacred-fire-songs-app:v1.8.0" exists, never "latest"
  And no workflow in this repository deploys it
```

**Story 5.1.9: [Implemented]** As a Maintainer, I want `main` merged back into `develop` after every release or hotfix so that version bumps and fixes are never lost.

```gherkin
Scenario: Release version bump reaches develop
  Given Release Please released "v1.8.0" on "main"
  When the back-merge pull request is merged
  Then "package.json" on "develop" has version "1.8.0"
```

```gherkin
Scenario: A conflicting back-merge lists its files (#608)
  Given a hotfix PR was merged into main
  When the back-merge workflow runs
  Then a back-merge PR into develop is opened automatically
  And if it has conflicts, the PR says so and lists the conflicting files
```

**Story 5.1.10: [Implemented]** (#473 → #475 → #484) As a Maintainer, I want a `hotfix/*` path from `main` so that I can fix production without shipping unfinished `develop` work.

```gherkin
Scenario: Hotfix goes straight to production and back to develop
  Given a production bug tracked in issue 302
  When "hotfix/302-prod-crash" is merged into "main"
  Then a patch release is created
  And the fix is back-merged into "develop"
```

*Finding (#608, Nov 15, 2026):* hotfix 1.7.1 (#473 → release #475, Nov 6) got no automatic back-merge PR. `back-merge.yml` (#423) was merged into `develop` on Nov 5 but reached `main` only with promotion #575 on Nov 13, and a push to `main` runs the workflow copy on `main`, so there were no runs. The manual back-merge #484 (Nov 10) resolved the conflicts by hand. Since then, back-merges #576 and #596 were opened automatically. The conflict comment now lists the conflicting files, and `git-workflow.md` covers the manual start and the conflict procedure.

**Story 5.1.11:** As a Maintainer, I want the slow test layers (full E2E, k6) to run nightly against staging and on promotion PRs so that per-PR CI stays fast while regressions are still caught.

```gherkin
Scenario: A nightly failure is visible
  Given the nightly E2E run against staging fails
  Then a GitHub issue labelled "ci-nightly" is opened or updated
```

**Story 5.1.12: [Implemented]** As a Maintainer, I want third-party actions pinned to commit SHAs, least-privilege permissions and Dependabot updates so that the pipeline is not a supply-chain risk.

```gherkin
Scenario: Third-party actions are pinned
  Given every workflow in ".github/workflows"
  Then every third-party "uses:" reference is pinned to a commit SHA
  And every workflow declares top-level "permissions"
```

**Story 5.1.13: [Implemented]** As a Contributor, I want the guides, CLAUDE.md, PR template, design doc and agent skills to describe the Gitflow process so that humans and AI agents follow the same rules.

```gherkin
Scenario: Guides describe Gitflow
  Given "docs/guides/git-workflow.md" and "docs/guides/development-workflow.md"
  Then both describe main, develop, work and hotfix branches
  And both have a version header and changelog entry
```

**Story 5.1.14:** As a Maintainer, I want a full dress rehearsal and the open branches retargeted to `develop` before announcing the switch so that the cut-over is safe.

```gherkin
Scenario: Dress rehearsal passes end to end
  Given a trivial "docs:" change on a work branch
  When it goes through develop, staging, the release PR, production approval and back-merge
  Then every stage succeeds and the run URLs are recorded in the logbook
```

## Phase 6: Experience & Design

UX and visual rework, mobile first. Personas: **Guest**, **Member**, **Musician**, **Owner** (product decisions), **Contributor**. GitHub master epic: **#375** (group epics #376–#384, stories #385–#418). Research and plan: `docs/ux-research/2026-11-04-ux-research.md` (§4 findings, §5 design direction, §6 plan). Manual knowledge base: `docs/manual/`.

### Epic 6.1: UX & Design Rework

Owner decision of Nov 4, 2026: sober greyscale interface with one accent, smaller type with more air, a reader-controlled font size (`Chords · A− · A+`) instead of a "large font" setting, tags shown as one grey meta line, the ChordPro viewer as the reference style, and a reserved slot on the song page for song variants and translations. Design tokens come first (`docs/design/`), then pages are restyled from them.

| Group | Issue | Theme | Exit criterion |
|---|---|---|---|
| G1 | #376 | Visual language & design system | Design tokens exist in `docs/design/`, every list row / card / chip / sheet uses them, no 10–11 px labels remain, contrast ≥ 4.5:1. |
| G2 | #377 | Song page: reading in the circle | A song opens with a one-line meta row, Key/Capo/Tuning in one line, the `Chords · A− · A+` toolbar, and the title never clips. Taps to Practice ≤ 2. |
| G3 | #378 | Media player | The mini player appears only after the user starts playback and never covers sheet or drawer content. |
| G4 | #379 | Practice & recordings | One name (Practice), my takes and shared takes are separate lists with text labels, row actions are a grouped bottom sheet, recipients are notified. |
| G5 | #380 | Navigation & information architecture | Unknown URLs give a 404 for every role, no dead tabs, the bottom bar matches Story 1.1.9. |
| G6 | #381 | Guest experience | Every members-only screen uses the same GuestGate pattern with reason and `next=`; guests know up front when saving needs an account. |
| G7 | #382 | Search & browse | Search focus offers recent searches and category chips; results use the compact row. |
| G8 | #383 | Playlists & forms | Add-to-playlist is a bottom sheet; Add Song and New Playlist explain themselves. |
| G9 | #384 | Accessibility & data hygiene | Demo seed holds no test playlists; axe and screen-reader pass on song page and Practice panel (both done; the manual pass was validated by the owner). |

| Story | Issue | Code | Pri | Title | Blocked by |
|---|---|---|---|---|---|
| 6.1.1 | #385 | `G1.1` | A | **[Implemented, in `develop` via #428]** As a Contributor, I want design tokens and a component sheet so that every screen is restyled from one sober greyscale system instead of page by page | — |
| 6.1.2 | #386 | `G1.2` | A | **[Implemented, in `develop` via #428]** As a Guest, I want song cards and list rows to show a title and one grey meta line so that I can scan a list of songs quickly | #385 |
| 6.1.3 | #387 | `G1.3` | A | **[Implemented, in `develop` via #428]** As a Member, I want small labels to be readable so that section headings and meta text are not grey-on-grey | #385 |
| 6.1.4 | #388 | `G1.4` | B | **[Implemented, in `develop` via #428]** As a Guest, I want the category grid in a calm monochrome style so that the home page does not shout (amounts are written between parentheses, "Air (3)") | #385 |
| 6.1.5 | #389 | `G1.5` | C | **[Implemented, in `develop` via #428]** As a Member, I want unfinished features hidden so that I do not meet 'coming soon' placeholders | #407 |
| 6.1.6 | #390 | `G2.1` | A | **[Implemented, in `develop` via #428]** As a reader in the circle, I want a `Chords · A− · A+` toolbar on the song page so that I set the text size myself (the lyric scale has six steps, 15 to 28 px, default 17 px, from the design tokens; UXA-007) | #385 |
| 6.1.7 | #391 | `G2.2` | A | **[Implemented, in `develop` via #428]** As a reader, I want Key, Capo, Tuning and the tags on one grey line each so that the first lyric line is visible without scrolling | #385 |
| 6.1.8 | #392 | `G2.3` | A | **[Implemented, in `develop` via #428]** As a reader, I want the sticky song title to truncate at the end so that the first letters are never cut off (the full title wraps at the top of the page on a phone; the truncated copy shows after scrolling past it) | — |
| 6.1.9 | #393 | `G2.4` | B | **[Implemented, in `develop` via #428]** As a Member, I want a sticky action bar on the song page (Practice · Playlist · ♥) so that the main actions are in thumb reach | #385, #390, #398 |
| 6.1.10 | #394 | `G2.5` | C | **[Implemented, in `develop` via #428]** As a Musician, I want auto-scroll and transpose in the same viewer toolbar so that all reading tools live in one place (scroll speed and the Screen stays on switch are in the song page's one ⋮ menu; transpose sits next to the Chords switch in the toolbar, #566) | #390 |
| 6.1.11 | #395 | `G2.6` | C | **[Implemented, in `develop` via #428]** As a Contributor, I want a reserved slot for a variant / language switch under the song title so that song variants and translations fit the sober layout later (each version has its own `?version=` link) | #391 |
| 6.1.12 | #396 | `G3.1` | A | **[Implemented, in `develop` via #428]** As a reader, I want the mini player to appear only after I press play so that it does not cover the lyrics and sheets on every song | — |
| 6.1.13 | #397 | `G3.2` | C | **[Implemented, in `develop` via #428]** As a Guest, I want the player and reference tab to be calm and exact so that I know which provider is playing | #385 |
| 6.1.14 | #398 | `G4.1` | A | **[Implemented, in `develop` via #428]** As a Member, I want one name — Practice — for the rehearsal feature so that menu, drawer, tabs, badge and library all say the same thing (the lists inside it are named **My recordings**, not "My takes") | — |
| 6.1.15 | #399 | `G4.2` | A | **[Implemented, in `develop` via #428]** As a Member, I want takes shared with me listed separately from my own takes so that I see who shared what (the lists are headed **My recordings**, **Shared with me** and **Public recordings**; the earlier name "My takes" is gone) | #398 |
| 6.1.16 | #400 | `G4.3` | A | **[Implemented, in `develop` via #428]** As a Member, I want text labels next to take status icons so that I understand 'public', 'shared' and 'pending invite' without a tooltip | #398 |
| 6.1.18 | #402 | `G4.5` | B | **[Implemented, in `develop` via #428]** As a recording owner, I want the Share dialog to explain who can be found and what happens with a private song so that sharing has no surprises | #398 |
| 6.1.17 | #401 | `G4.4` | B | **[Implemented, in `develop` via #428]** As a Member, I want take actions in a grouped bottom action sheet so that Delete is never one tap from Share | #385, #398 |
| 6.1.19 | #403 | `G4.6` | B | **[Implemented, in `develop` via #428]** As a Member, I want to be told when someone shares a take with me so that I do not have to guess which song to open (the unread badge is on the notification bell and the account menu entry **Shared with me** shows the count in words; there is no badge on the avatar) | #399 |
| 6.1.20 | #404 | `G4.7` | C | **[Implemented, in `develop` via #428]** As a Member, I want a level meter, count-in and remaining time while recording so that I know the microphone works and when the 3-minute limit comes | #385 |
| 6.1.21 | #405 | `G4.8` | C | **[Implemented, in `develop` via #428]** As a recording owner, I want the publish dialog to name the song and say who will hear it so that consent is informed | #402 |
| 6.1.22 | #406 | `G5.1` | A | **[Implemented, in `develop` via #428]** As a Guest, I want an unknown URL, including a malformed song id, to show a 404 page so that I am not sent to login or shown a database error for content that does not exist (song load failures show translated copy; `testing/bdd/features/reader/broken-song-links.feature`) | — |
| 6.1.23 | #407 | `G5.2` | A | **[Implemented, in `develop` via #428]** As a Member, I want the Library tab row to fit my phone with no dead tab so that every tab I see works (History, Artists and Shared with me share one heading size) | — |
| 6.1.24 | #408 | `G5.3` | B | **[Implemented, in `develop` via #428]** As the Owner, I want a decision on the bottom bar (Home · Songs · Library · Create vs Home · Search · Library) so that Explore, Home and Search stop overlapping (decision UXD-1: the bottom bar has three items, Home · Search · Library; `/explore` has no page and redirects to `/songs`, #571 and #574; the Library "+" floats at the bottom right above the bar) | — |
| 6.1.25 | #409 | `G5.4` | C | **[Implemented, in `develop` via #428]** As a Guest, I want auth pages without a fake close button so that I always know where I go | #385 |
| 6.1.26 | #410 | `G6.1` | A | **[Implemented, in `develop` via #428]** As a Guest, I want every members-only screen to use the same locked preview with a reason and a sign-in button so that gating feels consistent | — |
| 6.1.27 | #411 | `G6.2` | B | **[Implemented, in `develop` via #428]** As a Guest, I want to know before typing that saving a song needs an account so that I am not surprised at save | #410 |
| 6.1.28 | #412 | `G6.3` | C | **[Implemented, in `develop` via #428]** As a first-time visitor, I want a one-line welcome, a search box and a 'Recently added' row on Home so that I understand the site and find a song fast | #386, #413 |
| 6.1.30 | #414 | `G8.1` | B | **[Implemented, in `develop` via #428]** As a Member, I want Add to playlist as a bottom sheet with 'New playlist' first and check marks so that I see where the song already is | #385 |
| 6.1.29 | #413 | `G7.1` | B | **[Implemented, in `develop` via #428]** As a Guest, I want recent searches and category chips when I focus the search field so that I can repeat or narrow a search in one tap | #386 |
| 6.1.31 | #415 | `G8.2` | C | **[Implemented, in `develop` via #428]** As a Member, I want a live chord preview and a visible upload button on Add Song so that I see what I am writing | #385 |
| 6.1.32 | #416 | `G8.3` | C | **[Implemented, in `develop` via #428]** As a Member, I want the New Playlist page to explain private vs public in one line so that I know what I am creating | #385 |
| 6.1.33 | #417 | `G9.1` | A | **[Implemented, in `develop` via #428]** As a Contributor, I want the demo seed free of E2E and smoke-test playlists so that screenshots and demos show real-looking data | — |
| 6.1.34 | #418 | `G9.2` | C | **[Implemented, in `develop` via #428; manual VoiceOver / TalkBack pass validated by the owner]** As a reader using assistive technology, I want the song page and Practice panel to pass an accessibility audit so that the app works with a screen reader | #393, #401 |
| 6.1.35 | #485 | — | C | **[Implemented, in `develop` via #567, #581, #635–#638, #647; released in v1.9.2]** As a Member, I want every screen, popup and tag in the same sober colours so that the app looks calm everywhere (palette ratchet: `PALETTE_BASELINE` is 980 on `develop`, should be 496; restored by PR #611, in review) | #375 |
| 6.1.36 | #488 | — | C | **[Implemented]** As a Guest or Member, I want the recently added songs on Home in the same columns as the categories and the song list, with my personal library counts on top when signed in, so that the page reads as one tidy grid | #412 |
| 6.1.37 | #490 | — | C | **[Implemented]** As a visitor of a singer's profile, I want to play the recordings listed there, one at a time, so that I can hear the singer without opening every song first | #375 |
| 6.1.38 | #534 | — | C | **[Implemented, in `develop`]** As a Member, I want each role on a profile page shown with its own label and icon so that I can see at a glance who is an admin, gatekeeper, expert, musician or member | #490 |
| 6.1.39 | #566 | — | B | **[Implemented, in `develop` via #585]** As a Musician, I want transpose next to the Chords switch and the chord details shown only while chords are on so that everything about chords lives in one place and singers see a clean page (toolbar `Chords [switch] · [− n +] · A− · A+`; key, capo and non-standard tuning only while chords are on, the key follows the transpose and shows only the new key; non-standard tuning is named `Tuning: Drop D`, while standard tuning is omitted; beats stay with chords off; Transpose is not in the ⋮ menu; a song without chords has none of these; acceptance: `testing/bdd/features/reader/chord-tools.feature`) | #394, #510 |
| 6.1.40 | #586 | `G4` | B | **[Implemented, in `develop` via #585 / PR #595; follow-up fix PR #617 merged (Practice tabs when takes but no media)]** As someone viewing a song, I want to see at a glance whether media or recordings are available, and in the Practice panel which tab holds them, so that I can choose what to listen to or practise without opening each tab first | #379 |
| 6.1.41 | #621 | — | C | **[Planned, not started]** As a visitor, I want the Sacred Fire Songs chakana flower logo on the browser tab, the installed app and the information pages so that I recognise the app as part of our community | — |
| 6.1.42 | #768 | — | A | **[Implemented]** As a user entering a password, I want every password field to show and hide the typed text only once a character is entered so that I can verify my input without cluttering blank fields (shared `PasswordInput` in `components/ui/password-input.tsx`, used across `LoginForm`, `SignUpForm`, `FinishRegistrationForm`, `/auth/update-password`, `UpdatePasswordForm`, and `SecuritySettings`; acceptance: `testing/bdd/features/auth/password-visibility.feature`) | — |
| 6.1.43 | #770 | — | B | **[Implemented]** As a user who signs in with password, I want `/auth/login` to remember my sign-in mode via cookie (`sfs_login_mode`) when I switch so future visits open directly in password mode while first-time visitors keep Magic Link as the default (`lib/auth/loginMode.ts`, `app/auth/login/page.tsx`, `components/login-form.tsx`; acceptance: `testing/bdd/features/auth/remember-login-mode.feature`) | — |

Priority **A** = quick wins (one sprint together), **B** = flow work, **C** = backlog. Acceptance criteria (Gherkin) live in each GitHub issue and move to `testing/bdd/features/*.feature` when a story starts.

### Epic 6.2: Songbook Data Model & UX v3

GitHub epic **#498**. Many circles sing from printed songbooks: the same song appears in several books with its own capo, key, beats and note, sometimes with a translation. G0 adds a generic schema so any self-hoster can import a songbook collection (importers live outside this repository); G1–G5 (UX v3, integration branch `feat/ux-v3`) show it.

| Group | Issue | Theme |
|---|---|---|
| G0 | #504 | Songbook data model (schema only, straight into `develop`) |
| G1 | #499 | Versions on the song page (labels, meta, note, link a song as a version of another) |
| G2 | #500 | Provenance & credits (source line, songbook pages, authors) |
| G3 | #501 | Translations (language switch, side by side) |
| G4 | #502 | ChordPro fidelity & export |
| G5 | #503 | Search, browse & curation (incl. re-import safety) |

| Story | Issue | Code | Pri | Title | Blocked by |
|---|---|---|---|---|---|
| 6.2.1 | #504 | `G0.1` | A | **[Implemented, PR #527]** As a self-hoster, I want the database to store songbooks, per-book variants, capo/key/beats/note per version and translations so that songbook collections can be imported without losing information | — |
| 6.2.2 | #583 | — | — | **[Superseded by 6.1.40 / #586: one availability dot]** As a reader, I want the Practice action to indicate when the selected song version has reference media, so that I know I can listen before opening Practice | — |
| 6.2.6 | #509 | `G1.1` | A | **[Implemented, in `develop` via #585]** As a reader, I want each version labelled with its songbook or language and the switch to fit my phone so that I know which version I am reading | — |
| 6.2.7 | #510 | `G1.2` | A | **[Implemented, in `develop` via #585, PR #529]** As a Musician, I want the key, capo and beats of the selected version in the meta line so that I play the version as printed in its book | #504 |
| 6.2.8 | #511 | `G1.3` | B | **[Implemented, in `develop` via #585]** As a reader, I want the note printed with a song in a collapsible "About this song" so that I learn its background without it pushing the lyrics down | — |
| 6.2.9 | #512 | `G1.4` | B | **[Implemented, in `develop` via #585]** As a Contributor, I want to link a song as a version of another song so that duplicates become one song with several versions (admins on any song, gatekeepers on songs they own; both songs public or both private; ⋮ menu → "Link as a version of…"; preview and confirm; the old link opens the target) | #504 |
| 6.2.10 | #513 | `G2.1` | A | **[Implemented, in `develop` via #585]** As a reader, I want to see in which songbook and on which page a version appears so that I can find it in the printed book and credit its compiler (grey line under the lyrics: `Songbook A · p. 38 · compiled by Compiler A`; original title when it differs; follows `?version=`; guests too) | #504 |
| 6.2.11 | #514 | `G2.2` | C | **[Implemented, in `develop` via #585]** As a Guest, I want a page per songbook listing its songs by page so that I can sing along with a printed book (`/songbooks` with song counts and `/songbooks/<id>`: title, compiler, attribution, songs in natural page order, each linking to the version printed there; links from the source line; public songs only for guests; Library tab *Songbooks*) | #504; #513 |
| 6.2.12 | #515 | `G2.3` | B | **[Implemented, in `develop` via #585, PR #533]** As a reader, I want all authors of a song shown and tappable so that co-written songs credit everyone | #504 |
| 6.2.13 | #516 | `G3.1` | B | **[Implemented, in `develop` via #585]** As a reader, I want a language switch next to the version switch so that I read a translation without leaving the song | #504; unblocks #517 |
| 6.2.14 | #517 | `G3.2` | C | **[Implemented, in `develop` via #585]** As a reader, I want the original and the translation side by side or line under line so that I understand what I sing (useful for Quechua, Nahuatl and Portuguese songs in the circle; toggle *Original · Translation · Both*, the language switch picks the translation; respects A− / A+) | #516 |
| 6.2.15 | #518 | `G4.1` | A | **[Implemented, in `develop` via #585, PR #526]** As a reader, I want repeat bars shown in the lyrics so that I know which lines the circle sings twice (`‖:` … `:‖` and `×2` around the lines between `{start_of_repeat}` and `{end_of_repeat}`; chords on or off) | — |
| 6.2.16 | #519 | `G4.2` | A | **[Implemented, in `develop` via #585, PR #528]** As a Musician, I want alternative chords like A7/C7 shown and transposed correctly so that the chord line stays right in every key | — |
| 6.2.17 | #520 | `G4.3` | C | **[Implemented, in `develop` via #585]** As a Member, I want the PDF export to include the version's book, capo, beats and repeat bars so that printed sheets match the screen | — |
| 6.2.18 | #521 | `G5.1` | B | **[Implemented, in `develop` via #585]** As a Guest, I want search to find songs by alias, any author and their title in a songbook so that I find a song by the name I know | #504 |
| 6.2.19 | #522 | `G5.2` | C | **[Implemented, in `develop` via #585]** As a Guest, I want to filter songs by songbook and language so that I can browse one book or one language (two selects in the search filter sheet with a count per option; counts follow the other filters) | #513 |
| 6.2.20 | #523 | `G5.3` | B | **[Implemented, in `develop` via #585]** As a Contributor, I want to edit beats, note and source of a version in the edit form so that catalog data can be corrected in the app (beats and note are fields; the source is shown read-only with a *Correct source* button for admins) | #510, #511, #513 |
| 6.2.21 | #524 | `G5.4` | B | **[Implemented, in `develop` via #585]** As the Owner, I want app edits to catalog songs protected from the next re-import and listed for the source catalog so that corrections are never overwritten | #504 |
| 6.2.22 | #542 | `G5.5` | C | **[Implemented, in `develop` via #585]** As a Member, I want the "+ Add Songs" sheet of a playlist to find songs by alias, any author and their title in a songbook so that I add a song by the name I know | #521 |
| 6.2.23 | #547 | `G5.6` | C | **[Implemented, in `develop` via #585]** As a Guest, I want search to find a song by the title of its translation so that I find a song by the name I know in my language | #521 (G5.1); unblocks #542 |
| 6.2.24 | #569 | `G5.7` | C | **[Implemented, in `develop` via #585]** As a Guest, I want to choose a language only in the Language filter so that the search options don't offer the same choice twice (excludes *Languages* from `TagSelector` and keeps legacy `?category=`/`?tag=`/`?tags=` language links working) | #522 (G5.2) |
| 6.2.25 | #570 | `G5.8` | B | **[Implemented, in `develop` via #585]** As a Guest, I want the search window on every page to offer the Songbook and Language filters so that I can browse one book or one language from anywhere (`GlobalSearchModal` shows both selects lazily when open via `fn_search_filter_counts()`, respecting RLS and submitting `?songbook=<id>&language=<slug>`) | #522 |
| 6.2.26 | #598 | `G1.5` | C | **[Implemented, in `develop` via #658]** As a Member, I want to suggest that a song is a version of another song so that duplicates get merged by someone who may do so (⋮ menu → "Suggest as a version of…" with search and note; gatekeepers and admins review every suggestion at `/suggestions`, link or decline, and choose which song stays; the member gets a bell item; public songs only; spec `testing/bdd/features/reader/suggest-song-link.feature`) | #499 |
| 6.2.27 | #632 | — | B | **[Implemented, in `develop` via #676]** As a member or guest receiving an e-mail, I want every e-mail to look like the UX v3 app (sober greyscale, one accent) so that the mails feel trustworthy and readable (one shared layout; 8 auth templates incl. the new invite, wired in `supabase/config.toml`; recording-shared design reference; spec `testing/bdd/features/i18n/email-templates.feature`) | #499 |
| 6.2.28 | #633 | — | B | **[Planned, not started]** As a Member who uses the app in my own language, I want every e-mail (sign-in, sign-up, password reset, change e-mail and share notifications) in that language so that I understand what to do without guessing | #632 |
| 6.2.29 | #653 | `G1.7` | C | **[Planned, not started]** As a Gatekeeper or Admin, I want to choose which version a song opens with (its main version) so that, after duplicates are linked, the best version shows first | #512 |
| 6.2.30 | #655 | `G1.8` | B | **[Planned, not started]** As a Member whose song was linked as a version of another song, I want to keep editing my own version so that a merge does not take my work out of my hands (split off #598) | #499 |
| 6.2.31 | #656 | `G1.9` | C | **[Planned, not started]** As a Member whose version sits in another song, I want to make my version its own song again so that I am not kept in a merge I do not agree with (split off #598) | #499 |
| 6.2.33 | #668 | `G1.11` | C | **[Implemented, in `develop` via #669]** As a Gatekeeper, I want to suggest that a song is a version of another song when I cannot link them myself (not when I own both songs; admins never; a reviewer never decides their own suggestion; on my own public song I see both the link and the suggest action) | #499 |
| 6.2.34 | #650 | `G1.6` | C | **[Planned, not started]** As a Member, I want to see existing songs that look like the one I am adding so that I can open the existing song, suggest my song as a version of it, or cancel instead of creating a duplicate | #598 |
| 6.2.32 | #667 | `G1.10` | C | **[Planned, not started]** As a Gatekeeper, I want to propose a change to a song's details (title, aliases, authors, original artist) so that quality improves without editing songs I do not own; decided by the owner, an admin or another gatekeeper; members too with tighter limits | #498 |
| 6.2.35 | #779 | — | B | **[Implemented]** As a Gatekeeper or Admin, I want a `Link suggestions` link with open count badge in the Sidebar navigation so I can reach `/suggestions` directly without opening the avatar menu (`components/common/Sidebar.tsx` via `isSuggestionReviewer` and `useOpenSuggestionCount`; gatekeepers do not see `Users Overview`; spec: `testing/bdd/features/navigation/sidebar-suggestions.feature`) | #598 |

**Story 6.2.2 acceptance criteria** (superseded by Story 6.1.40 / #586, owner decision Nov 13, 2026: Practice shows one availability dot for media or takes; kept for history; executable: `testing/bdd/features/reader/song-action-bar.feature` `@e2e`, with component coverage in `songActionBarComponent.test.tsx`):

```gherkin
Scenario: Practice indicates reference media on the selected version
  Given the selected song version has one or more YouTube, Spotify or SoundCloud URLs
  When I view the song action bar
  Then Practice shows a visible reference-media indicator
  And the indicator has an accessible text equivalent

Scenario: Practice does not indicate media from another version
  Given the selected song version has no reference media URLs
  And another version of the song has reference media URLs
  When I view the song action bar
  Then Practice shows no reference-media indicator
  When I select the version with reference media
  Then Practice shows the reference-media indicator

Scenario: The recording count remains independent
  Given the selected song version has reference media and saved recordings
  When I view the song action bar
  Then Practice indicates reference media
  And the saved-recording count is still shown
```

**Story 6.2.6 acceptance criteria** (executable: `testing/bdd/features/reader/version-labels.feature`, `@unit` and `@e2e`):

```gherkin
Scenario: Versions are named after their book
  Given a song with versions from "Songbook A" and "Songbook B"
  Then the switch shows both book names

Scenario: A translation in any language tag is named after that language
  Given a song with an original from "Songbook A" and a translation named "lkt"
  Then the switch shows "Songbook A" and "Lakota"

Scenario: A translation whose language is not recognised shows its songbook
  Given a song with an original from "Songbook A" and a translation named "Singable" from "Songbook B"
  Then the switch shows "Songbook A" and "Songbook B"

Scenario: Two translations in one language are told apart by songbook
  Given a song with an original from "Songbook A" and two translations named "English" from "Songbook B" and "Songbook C"
  Then the switch shows "Songbook A", "English · Songbook B" and "English · Songbook C"

Scenario: Many versions fit a phone
  Given a song with 4 versions on a 375 px screen
  Then every option is reachable without the page scrolling sideways
```

**Story 6.2.13 acceptance criteria** (executable: `testing/bdd/features/i18n/language-switch.feature`, `@unit` and `@seed`):

```gherkin
Scenario: Reader switches to the English translation
  Given a song with an English translation
  When I pick "English" in the language switch
  Then the English lyrics are shown

Scenario: A song without translations has no switch and takes no space
  Given a song without translations
  Then the song has no language switch

Scenario: Switching version returns to the original language
  Given a song with an English translation
  And the address says "?lang=en&recording=r1"
  When I pick another version
  Then the address is "?version=v2"

Scenario: Switching language keeps the version and the view
  Given the address says "?version=v2&lang=nl&view=both"
  When I pick the language "en"
  Then the address is "?version=v2&lang=en&view=both"

Scenario: A deep link opens the translation
  Given a song with an English translation
  When I open the song with "?lang=EN"
  Then the English lyrics are shown

Scenario: A guest reads the translations of a public song only
  Given a public song and a private song, each with a Dutch translation
  Then a guest reads the Dutch translation of the public song
  And a guest reads no translation of the private song
  And the owner reads the translation of the private song

Scenario: A translation version moves, with its recordings and playlist items, to the original
  Given a song with an original version and a translation version named "English" with a recording and a playlist item
  When the translation migration runs
  Then the song has an "en" translation with the lyrics of that version
  And the recording and the playlist item are on the original version
  And the translation version is gone

Scenario: A translation whose language cannot be determined stays where it is
  Given a song with an original version and a translation version named "Singable"
  When the translation migration runs
  Then the song has no translation
  And the translation version is still there

Scenario: A translation with chords in another key than the original stays where it is
  Given a song with an original version in key "G" and a translation version named "English" with chords in key "C"
  When the translation migration runs
  Then the translation version is still there

Scenario Outline: A translation version with its own <field> stays where it is
  Given a song with an original version and a translation version named "English" with its own "<field>"
  When the translation migration runs
  Then the translation version is still there
  # <field>: melody_notation, song_note, beats, youtube_url, spotify_url, soundcloud_url, vote_count

Scenario: Moved takes go after the takes of the original version
  Given a song whose original version has two takes and whose translation version named "English" has two takes
  When the translation migration runs
  Then the original version has the takes "original one", "original two", "translation newer" and "translation older" in that order

Scenario: The version switch no longer lists the translation afterwards
  Given a song with an original version, a variant and a translation version named "English"
  When the translation migration runs
  Then the version switch of the song lists "Standard" and "Live" and no translation
```

**Story 6.2.14 acceptance criteria** (executable: `testing/bdd/features/reader/translation-both.feature`, `@unit` and `@seed`; layout in `testing/unit/tests/song/SongBilingualDisplay.test.tsx`):

```gherkin
Scenario: Both languages on a phone
  Given a song with a translation on a 375 px screen
  When I pick "Both"
  Then each stanza is followed by its translation

Scenario: Desktop shows two columns aligned per stanza
  Given a song with a translation on a desktop screen
  When I pick "Both"
  Then stanza 1 of the original and stanza 1 of the translation share a row

Scenario: The original has more stanzas than the translation
  Given a song whose original has 3 stanzas and whose translation has 2
  When I pick "Both"
  Then 3 rows are shown
  And the last row holds only the original

Scenario: A chord intro does not shift the pairs
  Given a song whose original starts with a chord intro before 2 stanzas, with a translation of 2 stanzas
  When I pick "Both"
  Then the intro has a row of its own

Scenario: A song without a translation shows no reader switch
  Given a song without a translation
  Then the reader shows no reader switch
  And the reader shows no language switch

Scenario: Chords stay on the original
  Given a song with chords and a translation with chords
  When I pick "Both"
  Then the original shows its chords
  And the translation shows no chords

Scenario: A− and A+ size both columns
  Given a song with a translation on a desktop screen
  When I pick "Both"
  And I press "A+"
  Then both columns use the larger lyric size

Scenario: A right-to-left translation flows right to left
  Given a song with a Hebrew translation
  When I pick "Both"
  Then the translation column has language "he" and direction "rtl"
  And the original column has direction "ltr"

Scenario: In Both, transpose and the source line follow the original
  Given a musician reading a song with chords and a translation by "Ana"
  When I pick "Both"
  And I transpose 2 semitones up
  Then the original is transposed 2 semitones and its source line is shown
  And the reader names the translator "Ana"

Scenario: A song opens on the original with the three-option switch
  Given a song with a translation on a 375 px screen
  Then the reader switch offers "Original", "Translation" and "Both" with "Original" chosen
  And the reader shows no language switch

Scenario: Translation shows the translation alone
  Given a song with a translation on a 375 px screen
  When I pick "Translation"
  Then the translation "en" is shown alone
  And the address reads "?lang=en&view=translation"

Scenario: Original goes back to the original and clears the address
  Given a song with a translation on a 375 px screen
  When I pick "Both"
  And I pick "Original"
  Then the reader shows the original language
  And the address reads ""

Scenario: Translation and Both use the language of the language switch, the first one by default
  Given a song with a Dutch and an English translation
  When I pick "Translation"
  Then the translation "nl" is shown alone
  And the language switch lists "Dutch" and "English"
  When I tap the language "en"
  And I pick "Both"
  Then both languages are shown with "en"
  And the address reads "?lang=en&view=both"

Scenario: The view is kept in the address and in the share link
  Given a song with a translation on a 375 px screen
  When I pick "Both"
  Then the address reads "?lang=en&view=both"
  And the share link ends with "?lang=en&view=both"

Scenario: Another version returns to the original and remembers the language
  Given a song with a Dutch and an English translation
  When I pick "Translation"
  And I tap the language "en"
  And I pick "Both"
  And I read another version of the song
  Then the address reads "?version=v2"
  And the reader shows the original language

Scenario Outline: Links open the right view and stale values are cleaned from the address
  Given a song with a Dutch and an English translation opened with "<link>"
  Then the reader shows "<view>"
  And the address reads "<address>"
  # ?lang=en → translation; ?view=both → both in the first language (nl); ?lang=xx → original, address "";
  # ?view=original&lang=en → original, address ""; ?lang=en&view=side → translation
```

Decisions (owner decision Nov 13, 2026): the toggle is *Original · Translation · Both*; *Translation* and *Both* use the language picked in the language switch (its first language by default), which lists languages only (no *Original language*: one "Original" on screen) and shows next to *Translation* / *Both* with two or more languages, so every state is at most two taps away. The view is a URL parameter (`?lang=<tag>&view=translation|both`, none for the original; a `?lang=` link without a view still opens the translation; stale values are replaced), not a device preference, because it belongs to the song being read and travels with the share link; chords stay on the original (they belong to its melody and rarely fit the translated words). There is no print or presentation mode on the reader; the playlist PDF export is unchanged.

**Story 6.2.20 acceptance criteria** (executable: `testing/bdd/features/reader/edit-version-meta.feature`, `@unit` and `@seed`; the rendered form in `testing/unit/tests/songs/songFormVersionMeta.test.tsx`):

```gherkin
Scenario: Contributor corrects the beats
  Given a catalog version with beats "8"
  When a contributor changes it to "6" and saves
  Then the song page shows beats 6

Scenario: Clearing beats and note saves NULL, not an empty string
  Given a catalog version with beats "8" and the note "Old note"
  When a contributor clears both and saves
  Then beats and note are saved as NULL

Scenario: The note keeps its paragraph breaks and is saved as plain text
  When a contributor saves a note with a blank line and "<b>" markup
  Then the note is saved as typed and "About this song" shows 2 paragraphs with the markup as plain text

Scenario: Beats validation (1-99, or counts joined with y & + / - or a comma)
  Then "8", "6", "8y4", "8 y 4", "3/4" and blank are accepted
  But "0", "100", "waltz", "8y" and "<b>8" are refused

Scenario: Editing an untouched form does not rewrite beats or note
  When a contributor changes only the lyrics and saves
  Then the save writes neither beats nor note, and a stored beats value that fails the format check does not block it

Scenario: The source line is read-only for everyone and the correct link is for admins only
  Then the edit form shows "Songbook A · p. 38 · compiled by Compiler A" as text
  And an admin is offered "Correct source"; a member, a gatekeeper and a guest are not
```

Also: an admin's correction writes only the changed page or original title of the primary source (blank as NULL); a member's save never sends it, and the database refuses it too. Another member's save changes no row; the catalog keys stay admin-only. Not in this story: editing the songbook itself (title, compiler), adding or removing a source, the create form.

**Story 6.2.13 release notes** (read before promoting `feat/ux-v3`):

- Importers must write translations to `song_translations` before migration `20261112140000_translation_versions_to_translations.sql` runs on real data: the migration deletes each moved translation version together with its `catalog_source_id`, so an importer that still upserts translations as versions would create them again, and they would not be migrated again (see `docs/guides/importing-songbooks.md`).
- Offline copies that refer to a deleted translation version id go stale when the migration runs: a version, playlist entry or take stored offline under that id no longer matches anything until the copy is refreshed online.
- A playlist entry that opened a translation opens the song's first original version in the original language afterwards (`playlist_items` has no language column); its transposition was relative to the translation's key, which is why a translation with chords in another key, capo or tuning than the original is not moved.
- Moved takes are appended after the takes already on the original version. The translation's songbook and page are reported with `RAISE NOTICE` and not kept (#517 may add a source to translations).

**Story 6.2.21 acceptance criteria** (executable: `testing/bdd/features/reader/protect-app-edits.feature`, `@unit` and `@seed`):

```gherkin
Scenario: Re-import keeps an app correction
  Given a catalog version corrected in the app
  When an importer that follows the contract runs again
  Then the correction stays and is reported as skipped

Scenario: A version without a catalog key is never marked
  Given the member added a version of their own without a catalog key
  When the member changes the lyrics of their own version in the app
  Then their own version is not marked as edited

Scenario: An importer write does not mark the row as edited
  When the importer updates the lyrics of the catalog version and the song title as service_role
  Then the catalog version is not marked as edited
  And the catalog song is not marked as edited

Scenario: Song-level corrections mark the catalog song
  When the admin changes the title, aliases and authors of the catalog song in the app
  Then the catalog song is marked as edited in the app now

Scenario: The export lists edited rows with their catalog keys and changed fields
  When the admin exports the catalog edits
  Then the export lists version "songbook-a" of "bdd-protect-song" with its new lyrics, key and capo

Scenario Outline: Only admins can read the export
  Then the <account> cannot export the catalog edits
  Examples: guest, member, expert, gatekeeper, importer

Scenario: "Taken over" leaves a correction made after the download
  Given the admin downloaded the catalog edits before a later correction
  When the member changes the lyrics, key and capo of the catalog version in the app
  And the admin marks the downloaded correction of the catalog version as taken over
  Then the admin hears that the catalog version changed since the download

Scenario: Linking a catalog song into a song that keeps its slug marks what moved
  When the admin links the catalog song as a version of the other song in the app
  Then the catalog version is marked as edited in the app now
  And its edited fields are "composition_id, version_kind"
  And the moved version "songbook-b" lost its catalog key and its edited fields are "catalog_source_id"
  And the other song's edited fields are "aliases"
  And an importer that looks up "bdd-protect-song" writes only its versions to the other song

Scenario: Catalog slugs resolve through the database lookup
  Given "bdd-merged" was linked in the app into a song that kept its own slug
  And "bdd-moved" was linked in the app into a song without a slug, which took it
  When an importer resolves the catalog slugs "bdd-merged", "bdd-moved" and "bdd-fresh"
  Then it writes no song content for "bdd-merged" and upserts its versions under the song it was merged into
  And it writes "bdd-moved" to the song that carries that slug now, honouring its markers
  And it creates "bdd-fresh" as a new song
```

Which edits count (decision): a tracked column of a row that has a catalog key (`compositions.catalog_slug`, the version's own `catalog_source_id`), changed by a signed-in app user (JWT role `authenticated`), directly or through a database function the user calls. Song level: `title`, `original_author`, `aliases`, `authors`. Version level: lyrics and chords, version name, melody, key, capo, tuning, the three media links, `version_kind`, `beats`, `song_note`, and a move to another song (linking a song as a version, #512, is a gatekeeper's or admin's decision, so the moved catalog versions are marked). Not marked: the service role (importers), writes without a signed-in user (data migrations such as `20261112140000`), saves without a change, derived flags (`has_chords`, `has_melody`), visibility, new rows. Song-level and version-level markers are separate, so an importer can still add new versions to a corrected song. No snapshot of the imported values is stored: the export lists the edited fields and their current values, the source catalog holds the old ones.

**Story 6.2.1 acceptance criteria** (executable: `testing/bdd/features/songs/songbook-data-model.feature`, `@seed`):

```gherkin
Scenario: Existing songs keep working after the migration
  Given the current schema plus the new migration
  When a member opens a song created before the migration
  Then it renders exactly as before

Scenario: A songbook variant keeps its own musical data
  Given a version with catalog_source_id "songbook-a", capo 5, beats "8" and a song note
  Then the row is stored with those values and is unique per song and book

Scenario: A member cannot claim a catalog slug
  Given the member owns a song with a version they contributed
  Then the member cannot give that song a catalog slug
  And the member cannot add a version with a catalog_source_id to that song
  But the member can change the version kind, beats and song note of that version
```

**Story 6.2.8 acceptance criteria** (executable: `testing/bdd/features/reader/about-this-song.feature`, `@unit`; disclosure semantics in `testing/unit/tests/aboutThisSong.test.tsx`):

```gherkin
Scenario: Note is collapsed until opened
  Given a version with a song note
  Then 'About this song' is shown collapsed
  When I open it
  Then the note is shown
```

Also: a whitespace-only note counts as empty (hidden); switching version shows that version's note and hides the panel when it has none; paragraph breaks are kept and the note is plain text (never HTML); design intent (not yet asserted by an E2E spec): the collapsed panel keeps the first lyric line above the fold at 390 × 844.

**Story 3.6.2 acceptance criteria** (executable: `testing/bdd/features/admin/admin-invite-users.feature`, `@unit`, `@seed`):

```gherkin
Scenario: Invite a new user by e-mail
  Given I am logged in as an Admin
  When I invite "New.Person@example.com" as "member"
  Then an invitation is sent to "new.person@example.com" that returns to "/auth/finish-registration"
  And the new account has the role "member" and the status "Invited"
  And the audit log records that I invited "new.person@example.com" as "member"

Scenario: Create a user directly
  Given I am logged in as an Admin
  When I create a user "gate@example.com" as "gatekeeper"
  Then the account is confirmed and has the role "gatekeeper"
  And I am shown a one-time password once
  And the audit log does not contain the one-time password

Scenario: Invalid or duplicate e-mail
  Given I am logged in as an Admin
  And "member@sfs.example" is already registered
  When I invite "Member@sfs.example" as "member"
  Then I see the error "duplicate" and no account or invitation is created

Scenario: Non-admins cannot invite or create users
  Given I am logged in as a "member"
  When I call the invite action directly with "new@example.com" as "member"
  Then the request is rejected as "unauthorized" and nothing is created
```

**Story 6.2.27 acceptance criteria** (executable: `testing/bdd/features/i18n/email-templates.feature`, `@unit`):

```gherkin
Scenario: Every e-mail uses the shared UX v3 layout
  Given all e-mails of the app
  Then each uses the shared layout: wordmark header, body text, a muted footer
  And no e-mail contains gradients, glow or box shadows, or an emoji logo

Scenario: Only UX v3 token colours are used
  Given all e-mails of the app
  Then every colour is one of the UX v3 token hex values
  And the accent colour appears only on the primary button

Scenario: The primary link always works
  Given all e-mails of the app
  Then the action URL is also shown as a plain-text link below each button

Scenario: Every auth e-mail type has a template
  Given the auth e-mail types confirmation, invite, magic link, recovery, e-mail change, re-authentication, password changed and e-mail changed
  Then each has a template in "docs/design/emails/" that is generated from the layout code
  And each is wired in "supabase/config.toml" with its content_path
  And the two security notices stay disabled

Scenario: New templates use the right placeholders
  Given the invite template
  Then it contains "{{ .ConfirmationURL }}" in the button and the fallback link
  And the re-authentication template shows "{{ .Token }}" as the code in large text
  And the password changed and e-mail changed notices contain no sign-in link
```

**Story 6.2.26 acceptance criteria** (executable: `testing/bdd/features/reader/suggest-song-link.feature`, `@unit`, `@seed` as the real database roles, `@e2e`):

```gherkin
Scenario: A member suggests a link
  Given the public songs "Siento la medicina" and "Siento la medica"
  When the member suggests "Siento la medica" as a version of "Siento la medicina"
  Then an open suggestion is saved with the member as the suggester
  And both songs are unchanged

Scenario: A gatekeeper accepts a suggestion on songs they own neither
  Given an open suggestion "Siento la medica" → "Siento la medicina" by a member
  When the gatekeeper accepts the suggestion
  Then "Siento la medicina" has the versions of both songs
  And the suggestion is accepted with the gatekeeper as the reviewer
  And the member is notified that the songs were linked

Scenario: An admin declines a suggestion with a reason
  Given an open suggestion "Pipe song 58" → "Pipe song 65" by a member
  When the admin declines it with the reason "Different songs"
  Then both songs are unchanged
  And the member is notified that it was declined with the reason

Scenario: Suggestions on a linked song are re-pointed
  Given open suggestions "Siente la medicina nai" → "Siento la medica" and "Siento la medica" → "Siento la medicina"
  When the admin links "Siento la medica" directly into "Siento la medicina"
  Then the first suggestion now points at "Siento la medicina"
  And no open suggestion points from or to a deleted song
```

Also: one open suggestion per pair in either direction, at most 10 open per member, a note and a reason of at most 280 characters, public songs only, gatekeepers suggest on songs they cannot link directly (admins never), a reviewer never decides their own suggestion, the member withdraws, an admin reopens a declined suggestion, the reviewer can keep the other song; the count badge on the user menu shows what waits.

**Story 6.2.9 acceptance criteria** (executable: `testing/bdd/features/reader/link-song-version.feature`, `@unit` and `@seed`):

```gherkin
Scenario: Linking merges two songs
  Given the gatekeeper's songs "Weyo wey yanna" and "Weyo Wey Yanna (Songbook B)"
  When a gatekeeper links the second as a version of the first
  Then the first song has both versions
  And the old link opens the first song
  And recordings and playlist entries of the second still work

Scenario: A gatekeeper cannot link another member's song
  Given the second song belongs to another member
  When a gatekeeper links the second as a version of the first
  Then the link is refused as not their own

Scenario: A public song cannot be linked into a private song
  Given the first song is private
  When a gatekeeper links the second as a version of the first
  Then the link is refused as a visibility mismatch
```

Also: the first song keeps its own version first (a moved `original` becomes a `variant`), gains the old title as an alias and the categories of both songs, and an audit entry names who linked what; the preview changes nothing; members (and every role below gatekeeper) are refused, and so is linking a song to itself; **gatekeepers link only songs they own** — both the source and the target (the menu item is hidden on someone else's song, the search lists only their own songs, the database refuses with *You can only link songs you own.*); admins link any song; **both songs must be public or both private**, for everyone (admins included), and the preview shows that refusal before any confirm; a guest cannot see a redirect to a private song; redirect chains collapse (a song linked earlier into the source now leads to the target; linking the source again is refused as already linked; a target that was itself linked is followed to the song it lives in); catalog slug: the target takes the source's slug when it has none (also in a gatekeeper's link: the link deliberately moves catalog keys past the admin-only catalog guards, the values only ever come from the source song), otherwise keeps its own and the source's slug still resolves to the target (`fn_song_id_for_catalog_slug`); two versions from the same songbook do not collide on `(composition_id, catalog_source_id)` (the moved one keeps its content and loses the key); a member who favourited both songs keeps one favourite, on the target's first version; an old `/songs/<id>?version=…&recording=…` continues at the target with the same query. Undo: none — a clear confirm with the preview instead (reasoning: `application-analysis&design.md` §6.19, "Confirm, not undo").

**Story 6.2.10 acceptance criteria** (executable: `testing/bdd/features/library/songbook-source.feature`, `@unit` and `@seed`):

```gherkin
Scenario: Source line credits the book
  Given a version from "Songbook A" page "38" compiled by "Compiler A"
  Then the song page shows the line "Songbook A · p. 38 · compiled by Compiler A"

Scenario: Page notation decides between "p." and "pp."
  Given pages "38–39", "38 & 40" and "38 y 40"
  Then the line says "pp." for each of them
  But "A-12", "II-4", "12a" and a "p. 38" copied from the book say "p."

Scenario: The original title shows only when it really differs
  Given the song "Rise Up" has a version with the original title "Subir"
  Then the line ends with "Original title: Subir"
  But "Pachamamá" for "Pachamama", "Mother’s" for "Mother's" and "Rise Up!" for "Rise Up" show nothing

Scenario: Several books are listed, the primary source first
  Given a version printed in "Songbook B" and as the primary source in "Songbook A"
  Then the song page lists "Songbook A" first and the list is labelled "Sources"

Scenario: The line follows the selected version
  When the reader opens the song with "?version=" the second version
  Then the song page shows the line of that version

Scenario: Nothing is shown without sources
  Given a version without sources, or cached song data from before the sources existed
  Then the song page shows no source line and leaves no space

Scenario: A guest reads the source of a public song, not of a private one
  Then a guest reads the book, page and compiler of the public version
  And a guest reads no source of the private version

Scenario: The song page's real query is accepted by the local API
  Then the select of the song page runs without error and returns the sources of each version as a list
```

**Story 6.2.11 acceptance criteria** (executable: `testing/bdd/features/library/songbook-pages.feature`, `@unit` and `@seed`; the rendered pages in `testing/unit/tests/songbooks/`):

```gherkin
Scenario: Songbook page lists songs by page
  Given the songbook "Songbook A"
  When I open its page
  Then its songs are listed in page order with links to each song

Scenario Outline: Pages are ordered as a person reads them, not as text
  # "10, 2, 1" -> "1, 2, 10"; "12a, 12, 13, 2" -> "2, 12, 12a, 13"; "A-10, A-2, A-1" -> "A-1, A-2, A-10"; "iv, ix, v, x, xii" -> "iv, v, ix, x, xii"

Scenario: Songs without a page come last, then by title

Scenario: A song printed on two pages is listed once per page and links to the right version
  Then "Song A" is listed twice, on page "4" and on page "30"
  And the row on page "4" links to version "v1" and the row on page "30" links to version "v2"

Scenario: Two versions of a song on the same page are one row

Scenario: The list shows books by title with their song counts
  Then the list reads "Songbook A (1 song)", "Songbook B (3 songs)"      # a book with 0 readable songs is left out

Scenario: The source line links to the songbook page
  Then the source line of the version links to the page of "Songbook A" at the row of that source

Scenario: An unknown songbook answers 404

Scenario: A guest sees the public songs of a book, not the private ones
Scenario: A book with only private songs does not exist for a guest
Scenario: The owner of a private song sees it in the book
Scenario: The songbook page's real query is accepted by the local API
```

Decisions: a song printed on several pages of one book is listed once per distinct page (a printed book is read by page); versions on the same page are one row. A book the viewer can read no song of is a 404, the same answer as an unknown id (no leak of private-only books); an admin reading a book without songs sees an empty state. Roman-numeral front matter sorts after the numbers (plain text compare).

**Story 6.2.17 acceptance criteria** (executable: `testing/bdd/features/reader/pdf-export.feature`, `@unit` and `@seed`):

```gherkin
Scenario: Exported sheet matches the screen
  Given a playlist with a catalog song version with capo 5, beats "8", repeats and the source "Songbook A" page "38" compiled by "Compiler A"
  When I export it to PDF
  Then the sheet shows the meta line "By Author A · Key E · Capo 5 · Beats 8"
  And the sheet shows the repeat bars "‖:" and ":‖ ×2" around the repeated lines
  And the sheet shows the source line "Songbook A · p. 38 · compiled by Compiler A" under the lyrics

Scenario: A song without capo, beats or source prints no empty labels
  Given a playlist with a song without key, capo, beats, tuning, author or source
  When I export it to PDF
  Then the sheet prints none of the labels "Key", "Capo", "Beats", "Standard", "compiled by"

Scenario: A playlist item prints the version it is pinned to
  Given a song with a first version in key "E" with capo 5 and a second version in key "G" without capo, both from different books
  And a playlist item pinned to the second version
  When the export reads the playlist item
  Then the exported song has the key, capo, beats, sources and lyrics of the second version

Scenario: The item's transposition moves the printed key and chords
  Given a playlist item with a song in key "E" transposed by 2 semitones
  When I export it to PDF
  Then the sheet shows the meta line "Key F#"

Scenario: A translation is never printed
  Given a song that has a translation
  Then the export asks for no translations, so the sheet shows the original lyrics

Scenario: A wrapped row never runs into the footer
  Given a playlist with a song of 40 short lines followed by one very long line
  When I export it to PDF
  Then no lyric is printed below the bottom margin on any page

Scenario: The closing bar never lands on the last word
  Given a playlist with a song with a repeated line of words that fill the line up to the right margin
  When I export it to PDF
  Then the closing bar overlaps no text and stays inside the right margin

Scenario: An item without a title prints the translated untitled-song label
  Given a playlist item whose song has no title
  Then the sheet shows the translated untitled-song label in "nl"

Scenario: The order the database returns the sources in does not change the cached PDF
  When the database returns the sources in another order
  Then the cached PDF is still reused
```

**Story 6.2.18 acceptance criteria** (executable: `testing/bdd/features/search/search-aliases.feature`, `@unit` and `@seed`):

```gherkin
Scenario: Found by alias
  Given a song "Huey Tonantzin" with alias "Gran Venerable Madre Tierra"
  When I search "Venerable"
  Then the song is in the results

Scenario: Found by a co-author that is only in the authors list
  Given a song "Huey Tonantzin" by "Anna Lee" with authors "Anna Lee" and "Ben Cruz"
  When I search "Ben Cruz"
  Then the song is in the results

Scenario: Found by the original title in a songbook (any version)
  Given a song "Huey Tonantzin" printed as "Canto a la Madre Tierra" in a songbook
  When I search "madre tierra"
  Then the song is in the results

Scenario Outline: Case and accents do not matter
  Examples: "venerable" / "VENERABLE" for "Venerable"; "pachamama" for "Pachamamá" and the reverse; "LA NUSTA" for "Ñusta"

Scenario: The hint names why, only when the title did not match
  Then "Also known as Gran Venerable Madre Tierra", "Matched by songbook title: …" or "Matched by author: Ben Cruz"
  But no hint when the title matched, even if an alias matches too

Scenario: A song is listed once however many fields match
  Then the results are the song "Huey Tonantzin" once

Scenario: A guest never finds a private song through its alias or songbook title (RLS)
  Given a private song of a member with alias "Gran Venerable Secreta" printed as "Canto Secreto"
  Then a guest's search finds neither; the owner's finds it; a guest finds a public catalog song by alias and by songbook title
```

**Story 6.2.19 acceptance criteria** (executable: `testing/bdd/features/search/browse-filters.feature`, `@unit`):

```gherkin
Background:
  Given songs "Huey Tonantzin" (Songbook A, Spanish), "Fire Song" (Songbook B, English), "Water Song" (Songbooks A and B, English) and "Loose Song" (no book, no language)

Scenario: Filter on a songbook
  When I filter on "Songbook B"
  Then only "Fire Song" and "Water Song" are listed

Scenario: A song printed in several books is listed under each of them
  When I filter on "Songbook A"
  Then only "Huey Tonantzin" and "Water Song" are listed

Scenario: Filter on a language
  When I filter on the language "English"
  Then only "Fire Song" and "Water Song" are listed

Scenario: Songbook and language combine
  When I filter on "Songbook A" and on the language "English"
  Then only "Water Song" is listed

Scenario: Every option shows how many songs it holds
  Then the songbook options read "Songbook A (2)", "Songbook B (2)" and the language options "English (2)", "Spanish (1)"

Scenario: Counts follow the other filter but never their own
  When I filter on the language "English"
  Then the songbook options read "Songbook A (1)", "Songbook B (2)"
  When I filter on "Songbook B"
  Then the language options read "English (2)", "Spanish (0)" and the songbook options "Songbook A (2)", "Songbook B (2)"

Scenario: A songbook that is not in the catalog is called "Unknown songbook"
  When I filter on the songbook id "bk-old"
  Then the songbook options read "Songbook A (2)", "Songbook B (2)", "Unknown songbook (0)"

Scenario: A songbook is read from the one sources embed of the song list
  Then the song list select embeds `song_version_sources (` once and nests the songbook in it

Scenario Outline: The filter sheet is translated (en, nl, es, it, ru, qu, fr, pt)
```

**Story 6.2.22 acceptance criteria** (executable: `testing/bdd/features/library/add-songs-search.feature`, `@unit`; the rendered sheet in `testing/unit/tests/playlists/AddSongsSheet.test.tsx`):

```gherkin
Scenario: Add a song by its alias
  Given a song "Madre Tierra" with the alias "Pachamama"
  When I search "pachamama" in the "+ Add Songs" sheet of a playlist
  Then "Madre Tierra" is offered with the hint "Also known as Pachamama"

Scenario: Add a song by a co-author, or by its title in a songbook
  Then "Matched by author: Ben Cruz" / "Matched by songbook title: Canto a la Madre Tierra" is the hint

Scenario: A title match needs no hint and comes before an alias match
Scenario: Case and accents do not matter
Scenario: The sheet reads the song list's rows, not a select of its own (no second song_version_sources embed)
```

**Story 6.2.23 acceptance criteria** (executable: `testing/bdd/features/search/search-translations.feature`, `@unit` and `@seed`):

```gherkin
Scenario: Find a song by its translated title
  Given a song "Madre Tierra" with a Dutch translation titled "Moeder Aarde"
  When I search "moeder aarde"
  Then "Madre Tierra" is in the results with the hint "Dutch: Moeder Aarde"

Scenario: The hint names the language in the app language
  Then, in Dutch, the hint reads "Nederlands: Moeder Aarde"

Scenario: Translation lyrics are not searched (titles only)
  Given a Dutch translation without a title but with the lyrics "Zingen voor de aarde"
  When I search "zingen"
  Then the song is not in the results

Scenario: A guest never finds a private song through the title of its translation (RLS)
  Then a guest's search finds a public catalog song by its translated title, and not a private one
```

**Story 6.2.24 acceptance criteria** (executable: `testing/bdd/features/i18n/language-filter-only.feature`, `@unit`):

```gherkin
Scenario: The tag selector has no Languages group
  Given the taxonomy has a "Languages" group with "Dutch" and "Spanish"
  When I open Search options on /songs
  Then the category and tag selector shows no "Languages" group
  And I can choose "Dutch" in the Language filter

Scenario: Searching tags does not offer languages
  Given the taxonomy has a "Languages" group with "Dutch"
  When I type "dut" in the category and tag selector
  Then "Dutch" is not offered there

Scenario: An old language link still filters
  Given a bookmarked link "/songs?category=dutch"
  When I open the bookmarked link
  Then only songs in the Dutch language category are listed
  And the Language filter shows "Dutch"

Scenario: An old tag language link still filters
  Given a bookmarked link "/songs?tag=dutch"
  When I open the bookmarked link
  Then only songs in the Dutch language category are listed
  And the Language filter shows "Dutch"
```

**Story 6.2.25 acceptance criteria** (executable: `testing/bdd/features/search/global-search-filters.feature`, `@unit` and `@seed`; UI in `testing/unit/tests/search/globalSearchBrowseFilters.test.tsx`):

```gherkin
Scenario: Closed window loads nothing
  Given I am on the home page with the search window closed
  When I do not open the search window
  Then no songbook or language counts are requested

Scenario: Filter by songbook from another page
  Given I am on the home page
  And the count source returns songbook "Book A" with id "book-a" and 12 songs
  When I open the search window
  Then the global search window offers a Songbook option "Book A (12)"
  When I choose the songbook "book-a" and submit the global search
  Then the global search navigates to "/songs?songbook=book-a"

Scenario: Filter by language from another page
  Given I am on a playlist page
  And the count source returns language "Spanish" with slug "spanish" and 7 songs
  When I open the search window
  Then the global search window offers a Language option "Spanish (7)"
  When I choose the language "spanish" and submit the global search
  Then the global search navigates to "/songs?language=spanish"

Scenario: Counts respect what I may read
  Given a test songbook "book-570" titled "Book 570" with 3 public songs and 2 private songs of another user
  When a guest requests search filter counts
  Then the guest sees songbook "book-570" with count 3
  When the private songs' owner requests search filter counts
  Then the owner sees songbook "book-570" with count 5
  When an admin requests search filter counts
  Then the admin sees songbook "book-570" with count 5
```

## Phase 7: Domain Integrity

Business rules that must hold under failure and concurrency: one user action that changes several rows is one transaction. Personas: **Contributor**, **Member**, **singer**. GitHub epic **#550** (DDD audit of Nov 13, 2026, re-audited Nov 14). Only the stories with a visible effect for users are listed here; the maintainer stories 7.1.5 (one server-side write path, #555), 7.1.6 (recordings module split, #556) and 7.1.7 (glossary and context map, #557) live in the issue only.

### Epic 7.1: Domain Integrity

| Story | Issue | Code | Pri | Title | Blocked by |
|---|---|---|---|---|---|
| 7.1.1 | #551 | `D1.1` | A | **[Implemented]** As a Contributor, I want the chords and melody badges of a song to always match its versions so that filters and badges never lie after an edit | — |
| 7.1.2 | #552 | `D1.2` | A | **[Planned, not started]** As a Contributor, I want saving a song to succeed or fail as a whole so that I never end up with a song without a version or without its categories | #551 |
| 7.1.3 | #553 | `D2.1` | A | **[Planned, not started]** As a Member, I want my Favorites to be a real system playlist so that a playlist I name "My Favorites" can never break it or get locked | — |
| 7.1.4 | #554 | `D2.2` | B | **[Planned, not started]** As a Member, I want a song to appear at most once in a playlist, in a stable order, so that a double tap or two devices never create duplicates | #553 |
| 7.1.8 | #558 | `D5.1` | A | **[Implemented]** As a singer, I want a take to be public only with a recorded consent and on a public song so that the consent record can be trusted | — |
| 7.1.12 | #751 | `D1.5` | A | **[Implemented]** As a Contributor, I want every artist I add to be saved, also when a similar name exists, so that no artist silently disappears from a song | — |
| 7.1.14 | #753 | `D5.2` | B | **[Implemented]** As a singer, I want every take file tied to its owner and cleaned up with its take so that no audio is left behind or reachable after deletion | — |

Priority **A** = start first, **B** = after its blocker. Acceptance criteria (Gherkin) live in each GitHub issue and move to an executable feature file when a story starts.

## Phase 8: Integrations (MCP & API)

Members use Sacred Fire Songs from an AI assistant (Claude, ChatGPT, Cursor, …) through a **Model Context Protocol (MCP) server** built into the app, authenticated with a **personal access token** created in their settings. Example: *"Find three Spanish songs about water in the key of D, and put them in my playlist for Saturday's circle."* Personas: **Member**, **Musician**, **Admin**, **self-hoster**. GitHub epic **#681**.

### Epic 8.1: MCP Server & Personal Access Tokens

**Non-negotiables**
- **RLS stays the only gatekeeper.** An MCP call runs as the token's owner (role `authenticated`) or as `anon`; no tool reads with the service role. A token never sees or does more than its owner can in the browser; scopes only narrow that.
- **Tokens are secrets:** stored as a hash only, shown once, scoped, expiring, revocable, and checked against the owner's current status on every request.
- **One write path:** MCP tools call the same server queries, Server Actions and database functions as the UI.
- **No bulk export:** paged results, a hard page-size cap and rate limits.
- **Off by default for self-hosters:** `FEATURES.mcp` plus an env switch; when off, the route returns 404 and the settings tab is hidden.

**API exposed to AI clients** (`/api/mcp`, MCP Streamable HTTP, `Authorization: Bearer sfs_pat_…`)

| Tier | Scope | Tools | Release |
|---|---|---|---|
| 1 Read the songbook | `songs:read` (anonymous: public songs only) | `search_songs`, `get_song`, `get_song_version` (ChordPro / text / lyrics only, transpose, capo), `list_categories`, `list_songbooks` / `get_songbook`, `list_artists`; resources `sfs://songs/{id}` and `sfs://songs/{id}/versions/{versionId}`; prompts `plan_playlist`, `explain_song` | 1 |
| 2 My library | `library:read`, `library:write` | `list_playlists` / `get_playlist`, `create_playlist`, `add_to_playlist` / `remove_from_playlist` / `reorder_playlist`, `list_favorites` / `set_favorite`, `recently_viewed` | 1 |
| 3 Contribute | `songs:write` | `create_song_draft` (always a private draft), `add_version_draft`, `suggest_song_link` | 2 |

Deliberately **not** exposed: recordings and takes, deleting songs, versions or playlists, publishing a song, admin and gatekeeper decisions, account settings and tokens themselves (a token cannot create tokens).

| Story | Issue | Group | Title | Release |
|---|---|---|---|---|
| 8.1.1 | #707 | `G1.1` Tokens | **[Implemented]** As a Member, I want my access tokens stored safely so that a database leak never exposes a usable token | 1 |
| 8.1.2 | #708 | `G1.2` Tokens | **[Implemented, off without `MCP_ENABLED`]** As a Member, I want to create, see and revoke access tokens in my settings so that I can connect an AI assistant to my songbook and cut it off again | 1 |
| 8.1.3 | #709 | `G1.3` Tokens | **[Implemented]** As a Member, I want a request with my token to act exactly as me and never more so that an AI assistant cannot see or change what I could not | 1 |
| 8.1.4 | #710 | `G2.1` Server | **[Implemented, off without `MCP_ENABLED`]** As a Member, I want the app to offer an MCP endpoint so that my AI client can connect to Sacred Fire Songs | 1 |
| 8.1.5 | #711 | `G3.1` Read | **[Implemented, off without `MCP_ENABLED`]** As a Member, I want my AI assistant to search and browse the songbook so that it can find songs by words, language, theme or songbook | 1 |
| 8.1.6 | #712 | `G3.2` Read | **[Implemented]** As a Musician, I want my AI assistant to fetch a song's lyrics and chords in the key I play so that I can prepare without copying from the screen | 1 |
| 8.1.7 | #713 | `G4.1` Library | **[Implemented, off without `MCP_ENABLED`]** As a Member, I want my AI assistant to read and build my playlists and favourites so that I can plan a circle by talking to it | 1 |
| 8.1.8 | — | `G5` Contribute | **[Planned, no issue yet]** As a Member, I want my AI assistant to create private song drafts and suggest song links so that I can add songs without typing them into the form | 2 |
| 8.1.9 | #915 | `G6.1` Ops | **[Implemented, off without `MCP_ENABLED`]** As an Admin, I want to view and revoke any access token and switch MCP off globally so that I can respond to abuse | 1 |
| 8.1.10 | #916 | `G6.2` Docs | **[Implemented]** As a self-hoster, I want a guide to enable MCP and set up Claude Code, Cursor and Claude Desktop so that my members can connect | 1 |
| 8.1.11 | — | `G7` Later | **[Planned, no issue yet]** As a Member, I want my AI client to sign in with OAuth 2.1 instead of a pasted token so that connectors such as claude.ai and ChatGPT work without copying secrets | later |

**Epic 8.1 acceptance criteria** (main scenarios from #681; every story issue holds its own):

```gherkin
Feature: MCP access with personal access tokens

  Scenario: A member creates a token and sees it only once
    Given I am signed in as a member
    And the MCP feature is enabled
    When I create an access token named "Claude Code" with scope "songs:read" that expires in 90 days
    Then the full token is shown once with a copy button
    And afterwards the token list shows only its name, prefix, scopes, expiry and last use

  Scenario: Only the hash is stored
    When a member creates an access token
    Then the database holds a hash of the token, never the token itself

  Scenario: A token reads what its owner may read
    Given my token has scope "songs:read"
    When my AI client calls "search_songs" with query "agua"
    Then it gets public songs and my own private songs that match
    And it never gets another member's private song

  Scenario: Anonymous clients see the public catalog only
    Given an MCP client without a token
    When it calls "get_song" for a private song
    Then the answer is "not found"

  Scenario: Scopes narrow what a token may do
    Given my token has only scope "songs:read"
    When my AI client calls "create_playlist"
    Then the call is refused with an "insufficient scope" error
    And no playlist is created

  Scenario: A token never escalates privileges
    Given I am an admin and my token has every scope
    When my AI client tries to change a member's role through any tool or database function
    Then the call is refused

  Scenario: A revoked or expired token stops working at once
    Given I revoked my token "Claude Code"
    When my AI client calls any tool with it
    Then the call is refused with 401 and no data is returned
```

## Roles & Permissions Summary

> **Updated Nov 23, 2026 (#642 follow-up), checked against the code.**
> **Database role** (`profiles.role`, enum `user_role`): `admin`, `expert`, `member`, `musician` (legacy name, kept for existing accounts) and `gatekeeper`. A guest has no account.
> **Musician / Expert** is one column: `is_musician` is derived (`role IN ('musician','expert')`, view `public_profiles`), not a profile setting. A member cannot switch it on; an admin changes a role on the user's detail page (#277, built).
> A gatekeeper has the Member rights (not transpose) plus the Gatekeeper rows below. Only `admin` opens `/admin/*`.
> Status: ✅ built, ❌ not allowed, **planned (#…)** = intended for that role but not built yet.

| Feature / Action | Guest | Member | Musician / Expert | Gatekeeper | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Browse & Search Songs** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **View Chords & Lyrics** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Listen to Audio/Video** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Play Melody (Synth)** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Favorite Songs** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Vote on Versions** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Add/Create Songs** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Edit Own Songs** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Create/Edit Playlists** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Export/Print PDF** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Submit New Version** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Record & Store Private Audio** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Install as App (PWA)** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Transpose Chords** (`canTranspose`) | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Sheet Music / ABC Notation** | ❌ | ❌ | planned (Story 2.1.2) | ❌ | planned (Story 2.1.2) |
| **Edit/Reorder Any Public Playlist** (#197) | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Link a Duplicate Song as a Version** (#512; gatekeeper only on songs they own) | ❌ | ❌ | ❌ | ✅ (own songs) | ✅ (any song) |
| **Edit Metadata & Links (any song)** | ❌ | ❌ | ❌ | planned (#107) | ✅ |
| **Flag Songs (needs improvement, duplicate)** | ❌ | ❌ | ❌ | planned (#106) | planned (#106) |
| **Merge Duplicate Songs** | ❌ | ❌ | ❌ | planned (#108; partial through link-as-version) | planned (#108; partial through link-as-version) |
| **Feature / Unfeature Playlists** | ❌ | ❌ | ❌ | planned (#109) | planned (#109) |
| **Edit Lyrics/Chords (any song)** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Delete Songs** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **View Users Overview & Details** (#258) | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Manage Users & Roles** (invite, suspend, change role) | ❌ | ❌ | ❌ | ❌ | change role ✅ (#277); invite and suspend planned (#275, #276) |

*Musician and Expert have the same rights; "musician" is the legacy role name. Members and gatekeepers cannot transpose (`canTranspose` in `lib/reader/transpose.ts`).*


**Story 1.1.8: [Implemented]** As a Member, I want my new song drafts to be saved automatically to my browser's local storage so that I don't lose my work if I navigate away.

```
Scenario: Draft Auto-Save
  Given I am on the "Add Song" page
  When I type in the Title, Author, Lyrics, or Metadata fields
  Then the data should be saved to localStorage

Scenario: Restore draft
  Given I have unsaved changes
  And I navigate away
  When I return to the "Add Song" page
  Then the fields should be populated with the saved data
```

    *   **Acceptance Criteria:**
        *   Form data (Title, Author, Lyrics, Metadata) is saved to `localStorage` on change.
        *   Returning to `/songs/add` restores the saved data.
        *   Submitting the song successfully clears the draft.
        *   Draft persistence only applies to the "Add" mode, not Edit.

**Story 1.1.9: [Implemented]** As a User, I want a Spotify-style mobile bottom navigation bar with Home, Search and Your Library tabs so that I can navigate the app with one hand. (Decision UXD-1, Story 6.1.24: Create is a "+" inside Library, not a fourth tab.)

```
Scenario: Bottom bar visible on mobile
  Given I am viewing any page on a screen narrower than 1024 px (below the `lg` breakpoint)
  Then I should see a fixed bottom navigation bar with three tabs: Home, Search and Your Library
  And the bottom bar should not appear from 1024 px up, where the side menu is always visible

Scenario: Navigate via bottom bar
  Given I see the bottom navigation bar
  When I tap "Home"
  Then I should navigate to the Home page
  When I tap "Search"
  Then I should navigate to the songs page with the search field focused
  When I tap "Your Library"
  Then I should navigate to the playlists/library page

Scenario: Create from Library
  Given I am signed in and on the Library page of a mobile device
  When I tap "+"
  Then a sheet offers "Add Song" and "New Playlist"
  And guests see no "+" (the Library shows its sign-in preview)

Scenario: Active tab indicator
  Given I am on the songs page
  Then the "Search" tab in the bottom bar should be visually highlighted
  And the other tabs should appear in their default inactive state

Scenario: Menu button and avatar on a phone
  Given I am logged in on a screen narrower than 1024 px
  Then the header shows a menu button (hamburger) on the left and my avatar (or initials) on the right
  When I tap the menu button
  Then the side menu slides open with Home, Songs, the Library tabs and Create
  When I tap the avatar
  Then my account menu opens (settings, favourites, my private songs, playlists, recently viewed, Shared with me, language, sign out)

Scenario: Guest bottom bar
  Given I am not logged in on a screen narrower than 1024 px
  Then the bottom bar shows the same three tabs: Home, Search, and Your Library
  And the header keeps the menu button and shows a "Sign in" link instead of an avatar
```
