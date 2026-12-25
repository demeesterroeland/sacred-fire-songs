# Tasks

- [x] **Project Foundation (Dec 25-26)**
    - [x] Initialize Next.js Project & Config.
    - [x] Define Core Data Contract (`types.ts`).
    - [x] Create UI Component Architecture (`Header`, `SearchBar`, `SongCard`).
    - [x] Implement Tailwind CSS Design System (Dark Mode, Glassmorphism).
- [x] **Core Feature Sprint (Dec 29)**
    - [x] Implement Search Filter Logic (`useState`, `useEffect`).
    - [x] Integrate Supabase Client & Initial Schema (`compositions`, `song_versions`).
    - [x] Build ChordPro Parser & Renderer logic.
    - [x] Create UX Polish Features (Skeletons, 404 Page, Animations).
    - [x] Implement Offline Support with React Query.
    - [x] Create "Add Song" Mutation Logic.
- [x] **Infrastructure & Roles (Jan 04)**
    - [x] Establish CI/CD Pipeline (`deploy-db.yml`).
    - [x] Refactor Initial Roles (User->Member, Moderator->Musician).
    - [x] Refactor Category Schema (Hierarchical Tree).
- [x] Investigate local `supabase/migrations` directory and compare with reported missing timestamp. <!-- id: 0 -->
- [x] Analyze `.github/workflows` to understand deployment configuration. <!-- id: 1 -->
- [x] Formulate a plan to resolve the migration mismatch (syncing or repairing). <!-- id: 2 -->
- [x] Guide user or apply fixes to local codebase if applicable. <!-- id: 3 -->
- [x] Check if `doc/db-schema.sql` is up to date with recent migrations. <!-- id: 4 -->
- [x] If outdated, generate a new full schema dump and update `doc/db-schema.sql`. <!-- id: 5 -->
- [x] Document the process for fresh installs (using migrations vs schema file). <!-- id: 6 -->
- [x] Create automation plan (Workflow). <!-- id: 7 -->
- [x] Create `.agent/workflows/update-schema.md`. <!-- id: 8 -->
- [x] Test workflow with detailed steps (Dummy migration -> Run Workflow -> Verify). <!-- id: 9 -->
- [x] Create `.agent/rules/schema-migration-policy.md` to instruct agent behavior. <!-- id: 10 -->
- [x] Verify the rule by performing a migration and observing agent behavior (optional/manual). <!-- id: 11 -->
- [x] Resolve RLS warning for `public.setlist_items`. <!-- id: 12 -->
    - [x] Create migration to enable RLS.
    - [x] **RULE CHECK**: Update `doc/db-schema.sql` to reflect this.
- [x] specific verified that this triggers a deploy-db workflow and resolves RLS warning (via push). <!-- id: 13 -->
- [x] Resolve additional security warnings. <!-- id: 14 -->
    - [x] Enable RLS on `setlists`.
    - [x] Fix mutable search_path on `check_is_subcategory`.
    - [x] Harden INSERT policies for `compositions` and `song_versions`.
    - [x] Investigate/Fix SECURITY DEFINER on views.
    - [x] **RULE CHECK**: Sync `doc/db-schema.sql`.
- [x] Resolve 8 performance warnings. <!-- id: 15 -->
    - [x] Optimize `auth.uid()` calls with `(select auth.uid())`.
    - [x] Consolidate "Multiple Permissive Policies" (overlap between Public and Auth roles).
    - [x] **RULE CHECK**: Sync `doc/db-schema.sql`.
- [x] Resolve `setlists` "Multiple Permissive Policies" warning. <!-- id: 16 -->
    - [x] Consolidate overlapping SELECT policies for `setlists`.
    - [x] **RULE CHECK**: Sync `doc/db-schema.sql`.
    - [x] **RE-FIX**: Apply specific Supabase suggestion (TO public / TO authenticated). <!-- id: 17 -->
- [x] Create Roles & Permissions Summary Table. <!-- id: 18 -->
    - [x] Analyze `doc/epic&user stories.md`.
    - [x] Generate table and append to documentation.
- [x] Setup Doc Changelog Automation. <!-- id: 19 -->
    - [x] Analyze file headers in `doc/`.
    - [x] Create `.agent/rules/doc-changelog-policy.md`.
    - [x] Create `.agent/workflows/update-doc-changelog.md`.
    - [x] **VERIFY**: Manually applied changelog update to `doc/epic&user stories.md` (Version 1.4). <!-- id: 20 -->
- [x] Expand Song Management Permissions. <!-- id: 21 -->
    - [x] Plan: Add `owner_id` to `compositions` and update policies.
    - [x] Doc: Update `doc/epic&user stories.md` (Stories + Role Table).
    - [x] Migration: Add column and update RLS.
    - [x] **RULE CHECK**: Sync `doc/db-schema.sql`.
- [x] **CORRECTION**: Apply `doc-changelog-policy` to files from Task 21. <!-- id: 22 -->
    - [x] Update `doc/epic&user stories.md` (v1.5).
    - [x] Update `doc/db-schema.sql` (v2.1).
- [x] Sync Other Docs with Permission Changes. <!-- id: 23 -->
    - [x] Review `test-cases.md`, `user-guide.md`, `screen4_song_upload.html`.
    - [x] Update content to reflect "Users can Create" and "Owners can Edit".
    - [x] **RULE CHECK**: Apply `doc-changelog-policy` to all updated files.
- [x] Refactor "Song Upload" to "Add Song". <!-- id: 24 -->
    - [x] Rename `doc/screen4_song_upload.html` to `doc/screen4_add_song.html`.
    - [x] Update text in `doc/epic&user stories.md`.
    - [x] Update text in `doc/test-cases.md`.
    - [x] Update text in `doc/user-guide.md`.
    - [x] Update text in `doc/screen1_home.html` (Dashboard links).
    - [x] **RULE CHECK**: Apply `doc-changelog-policy` to all updated files.
- [x] Implement "Edit Own Song" Feature. <!-- id: 25 -->
    - [x] Create `components/song/SongForm.tsx` (Create/Edit modes).
    - [x] Delete `components/admin/UploadForm.tsx`.
    - [x] Refactor Route: `app/admin/upload` -> `app/songs/add`.
    - [x] Create `app/songs/[id]/edit/page.tsx`.
    - [x] Update `app/songs/[id]/page.tsx` (Edit Button).
    - [x] Update Navigation Links (`/admin/upload` -> `/songs/add`).
    - [x] Update Navigation Links (`/admin/upload` -> `/songs/add`).
    - [x] **RULE CHECK**: Docs already in sync, no changelog needed.
- [x] Sync User Info in UI (Sidebar & MobileMenu). <!-- id: 26 -->
    - [x] Update `Sidebar.tsx` to fetch and show real email.
    - [x] Update `MobileMenu.tsx` to fetch and show real email & ID.
- [x] Restrict Edit Access. <!-- id: 27 -->
    - [x] Create `doc/screen5_access_denied.html` (HTML Mockup).
    - [x] Create `components/common/AccessDenied.tsx` (React Component).
    - [x] Implement server/client-side owner check in `edit/page.tsx`.
    - [x] Implement server/client-side owner check in `edit/page.tsx`.
    - [x] Show Denial page if user is guest or non-owner.
- [x] Implement Mock Role Switcher (Test Feature). <!-- id: 28 -->
    - [x] Create `hooks/useAuth.tsx` (Wraps Supabase + LocalStorage Mock).
    - [x] Refactor `Sidebar.tsx`, `MobileMenu.tsx` to use `useAuth`.
    - [x] Refactor `app/songs/[id]/page.tsx` (Detail) to use `useAuth`.
    - [x] Refactor `app/songs/[id]/edit/page.tsx` (Edit) to use `useAuth`.
    - [x] Refactor `app/songs/[id]/edit/page.tsx` (Edit) to use `useAuth`.
    - [x] Add Role Switcher Dropdown to `Sidebar` and `MobileMenu`.
    - [x] Rename Test users to Mock users and migration DB data. <!-- id: 29 -->
- [x] Implement Logout Functionality. <!-- id: 30 -->
    - [x] Update `useAuth` to include `logout` method.
    - [x] Connect Logout button in `Sidebar` and `MobileMenu`.
    - [x] Connect Logout button in `Sidebar` and `MobileMenu`.
- [x] Refactor 'Musician' Role to 'Expert'. <!-- id: 31 -->
    - [x] Update Documentation (`stories`, `analysis`, `schema`, `user-guide`).
    - [x] Create Database Migration (Rename ENUM, Update Profiles).
    - [x] Update Code (`useAuth`, Components, Types).
    - [x] Update Seed Data (`seed_mock_data.sql`).
- [x] Refactor Code to Next.js Guidelines. <!-- id: 32 -->
    - [x] Convert `Sidebar`, `MobileMenu`, `SongForm`, `useAuth` to Arrow Functions.
    - [x] Ensure event handlers start with `handle`.
- [x] Move `doc/screen*.html` to `doc/screens/` folder.
- [x] **GitHub Issue Migration (Jan 13)**
    - [x] Create script to convert `doc/logbook/epic&user stories.md` to GitHub Issues.
    - [x] Link historical commits to new issues.
    - [x] Reconcile Stories vs Issues (Identified missing/duplicates).
    - [x] Fix Duplicates (Removed dupes for 1.2.1 and 2.3.2).
    - [x] **RULE CHECK**: Ensure `doc/logbook/epic&user stories.md` is updated (Version 1.7).
- [x] Create Pull Request Template (`.github/pull_request_template.md`).
- [x] **User Implementation (Jan 14)**
    - [x] Redesign Add Song Screen (Story 1.1.2).
        - [x] Create Expandable Upload UI.
        - [x] Implement File Parsing Logic (.cho).
        - [x] Verify Import Flow (Browser Subagent).
- [x] **Story 1.1.3: Delete Song (Issue #2)**
    - [x] Create Feature Branch.
    - [x] Create Implementation Plan.
    - [x] Implement Backend (Delete Action/API).
    - [x] Implement UI (Delete Button + Confirmation Modal).
    - [x] Verify Access Control (Admin only).
    - [x] Verify with Test Case (Browser Subagent).

- [x] **Infrastructure Enhancements**
    - [x] Create `code-review` skill.

- [x] **Critical Bugs**
    - [x] **Bug #30: RLS Violation on Add Song**
        - [x] Create Fix Branch (`fix/issue-30-rls-add-song`).
        - [x] Investigate RLS Policy for `INSERT` on `compositions`.
        - [x] Apply Fix (Created Migration `allow_public_inserts.sql`).

    - [x] **Bug #31: Song Update Failure**
        - [x] Create Issue & Branch.
        - [x] Reproduce Bug (Confirmed RLS blocking Mock Mode).
        - [x] Fix & Verify (Applied public update policy).

- [x] **Session Jan 17: SongForm Styling & Sync**
    - [x] Update SoundCloud icon in `song_add_expanded.html`
    - [x] Add "Save Draft" button to Footer
    - [x] Align Cancel/Upload buttons right
    - [x] Sync `song_add_collapsed.html`
    - [x] Update `SongForm.tsx`:
        - [x] Add Language, Tags, Links fields
        - [x] Add Save Draft button
    - [x] Fix Styling Regressions:
        - [x] Update mockups primary color to Red
        - [x] Verify global CSS and Tailwind config
        - [x] Restore exact colors from mockup
    - [x] **Documentation Sync**:
        - [x] Run `/sync-artifacts` (Task Restore)
        - [x] Run `/sync-doc-and-code` (Audit & Rectify)




- [x] **Issue #33: Auto-convert "Chords over Lyrics" to ChordPro** <!-- id: 31 -->
    - [x] Create Feature Branch `feat/issue-33-chords-over-lyrics` <!-- id: 32 -->
    - [x] Create Implementation Plan <!-- id: 33 -->
    - [x] Install `ongsongtxt-2-chordpro` (or port logic) <!-- id: 34 -->
    - [x] Refactor `SongForm` and `chordProParsing.ts` <!-- id: 35 -->
    - [x] Verify with Browser Subagent (Paste Simulation) <!-- id: 36 -->
- [x] **Bug: Parser fails on "Down to the River"** <!-- id: 37 -->
    - [x] Create reproduction script <!-- id: 38 -->
    - [x] Debug and Fix `isChordLine` logic (Added robustness for comments) <!-- id: 39 -->
    - [x] Verify fix <!-- id: 40 -->
- [x] **Refactor: Move Code to Lib** <!-- id: 41 -->
    - [x] Move `chordProParsing` to `lib/` <!-- id: 42 -->
    - [x] Move `utils/supabase` to `lib/supabase` (consolidated) <!-- id: 43 -->
    - [x] Update imports in `SongForm`, `deleteSong`, etc. <!-- id: 44 -->
    - [x] Move tests to `lib/unit-tests` <!-- id: 45 -->
- [x] **Refactor: Deduplicate Chord Parsing** <!-- id: 46 -->
    - [x] Analyze `chordUtils.ts` vs `chordProParsing.ts` <!-- id: 47 -->
    - [x] Consolidate into `lib/chordProParsing.ts` <!-- id: 48 -->
    - [x] Update `chordUtils` to use shared parser <!-- id: 49 -->
    - [x] Verify functionality <!-- id: 50 -->
- [x] **Bug: "Error loading song" on Edit** <!-- id: 51 -->
    - [x] Investigate `app/songs/[id]/edit/page.tsx` <!-- id: 52 -->
    - [x] Create reproduction/test case <!-- id: 53 -->
    - [x] Fix data fetching/permissions (Created Migration) <!-- id: 54 -->
    - [x] Verify fix (User executed SQL) <!-- id: 55 -->

- [x] **Refinement: Paste Logic & Test Coverage** <!-- id: 56 -->
    - [x] Add `DonneRicche` unit test (Chords over Lyrics) <!-- id: 57 -->
    - [x] Fix `SongForm` paste detection (Allow multi-line without tags) <!-- id: 58 -->
    - [x] Verify Fix <!-- id: 59 -->
- [x] **UI Polish: Standardize Submit Button** <!-- id: 60 -->
    - [x] Create branch `ui/standardize-button-text` <!-- id: 61 -->
    - [x] Update `SongForm.tsx` to use "Publish Song" <!-- id: 62 -->
    - [x] Merge to main <!-- id: 63 -->
- [x] **Story 1.1.7: Media Links** <!-- id: 64 -->
    - [x] Create `MediaEmbeds.tsx` <!-- id: 65 -->
    - [x] Update `SongForm.tsx` persistence <!-- id: 66 -->
    - [x] Update `app/songs/[id]/page.tsx` fetching & display <!-- id: 67 -->
    - [x] Merge fix `ui/publish-button-color` <!-- id: 68 -->
- [x] Initialize Time Tracking Log <!-- id: 0 -->
- [x] Refactor Base Path from `/songbook` to `/` <!-- id: 1 -->
    - [x] Search for hardcoded `/songbook` strings <!-- id: 2 -->
    - [x] Update documentation links if necessary <!-- id: 3 -->
    - [x] Verify `middleware.ts` logic <!-- id: 4 -->
    - [x] Verify `next.config.ts` correctness <!-- id: 5 -->
- [x] Push changes to remote `main` <!-- id: 6 -->
- [x] Audit Active Branches <!-- id: 7 -->
    - [x] List all branches <!-- id: 8 -->
    - [x] Check merged status of each branch <!-- id: 9 -->
    - [x] Report findings to user <!-- id: 10 -->
- [x] Verify Story 1.1.6 (Auto-convert Chords) Implementation <!-- id: 11 -->
- [x] Plan Extended Metadata Feature (Story 1.1.7) <!-- id: 12 -->
    - [x] Analyze Schema & UI gaps <!-- id: 13 -->
    - [x] Create GitHub Issue Draft <!-- id: 14 -->
    - [x] Plan UI Mockup Updates <!-- id: 15 -->
    - [x] Present Plan to User <!-- id: 16 -->
- [x] Create GitHub Issue [Story 1.1.7] <!-- id: 17 -->
- [x] Create UI Mockup for Validation <!-- id: 18 -->
    - [x] Consolidate into `song_add.html` <!-- id: 21 -->
    - [x] Replicate 'Upload' UI inside details <!-- id: 22 -->
    - [x] Reorder: Key, Capo, Tuning <!-- id: 23 -->
- [x] Create Workflow: `create-issue` <!-- id: 19 -->
- [x] Create Feature Branch `feat/extended-metadata-1.1.7` <!-- id: 29 -->
- [x] Commit & Push `.agent` configuration <!-- id: 20 -->
- [x] Database Migration (Add `tuning` column) <!-- id: 24 -->
    - [x] Create migration file <!-- id: 25 -->
    - [x] Update `doc/db-schema.sql` <!-- id: 26 -->
- [x] Frontend Implementation (`SongForm.tsx`) <!-- id: 27 -->
- [x] Refine Dashboard Display Logic (Dynamic Key) <!-- id: 30 -->
- [x] Enhance ChordPro Parsing (Extract Key/Capo) <!-- id: 31 -->
- [x] Update Unit Tests for Parsing (Refactored to Vitest) <!-- id: 32 -->
- [x] Refine Metadata Logic (Defaults & Edit Mode) <!-- id: 33 -->
- [x] Polish UI (Left-align Metadata) <!-- id: 34 -->
- [x] Verify Implementation <!-- id: 28 -->
- [x] **Story 1.1.4: Advanced Authentication (Issue #3)** <!-- id: 69 -->
    - [x] Implement Auth Routes (/login, /signup, etc.) <!-- id: 70 -->
    - [x] Implement Auth Proxy for secure session validation <!-- id: 71 -->
    - [x] Harden RLS policies for Compositions and Profiles <!-- id: 72 -->
    - [x] Optimize Middleware for performance <!-- id: 73 -->
    - [x] Implement glassmorphism UI for all Auth forms <!-- id: 74 -->
    - [x] Documentation Sync & Time Tracking <!-- id: 75 -->

- [x] **Chord Detection & Melody Feature (Issue #5)** <!-- id: 84 -->
    - [x] Implement `hasChords` detection logic in `lib/chordProParsing.ts` <!-- id: 85 -->
    - [x] Add `has_chords` and `has_melody` SQL migration and backfill <!-- id: 86 -->
    - [x] Update `Song` interface and `fetchSongs` utility <!-- id: 87 -->
    - [x] Implement auto-detection in `SongForm.tsx` <!-- id: 88 -->
    - [x] Add vibrant badges to `SongCard.tsx` (Guitar & Music icons) <!-- id: 89 -->
    - [x] Implement dual filters (Chords & Melody) on `/songs` page <!-- id: 90 -->
    - [x] Enhance Song Detail page with badges <!-- id: 91 -->
- [x] **Private Song Aesthetic Polish (Issue #6)** <!-- id: 92 -->
    - [x] Implement dashed-border and dark theme for private song cards <!-- id: 93 -->
    - [x] Apply consistent dashed styling to library filter tabs <!-- id: 94 -->
- [x] **Session Jan 29: Auth Redesign & Rate Limits**
    - [x] **Email Templates**
        - [x] Design email-safe patterns for dark theme & flame aesthetic.
        - [x] Generate templates for Magic Link, Signup, and Password Reset.
        - [x] Persist templates to `doc/emails/` as standalone HTML files.
    - [x] **Auth UI Redesign**
        - [x] Create mockups for Login (Magic/Password), Signup, and Forgot/Update Password.
        - [x] Implement glassmorphism & flame aesthetic across all auth pages.
        - [x] Add password confirmation validation to Signup and Update Password.
    - [x] **Infrastructure & Scripts**
        - [x] Create `supabase_rate_limits.sh` helper script.
        - [x] Implement secure environment variable loading for scripts.
- [x] **Infrastructure & Scripts**
        - [x] Create `supabase_rate_limits.sh` helper script.
        - [x] Implement secure environment variable loading for scripts.
- [x] **Verification**
    - [x] Perform full E2E test of magic link flow in production.
# Task: Redesigned Login Flow

- [x] **Email Templates**
    - [x] Design email-safe patterns for dark theme & flame aesthetic.
    - [x] Generate templates for Magic Link, Signup, and Password Reset.
    - [x] Persist templates to `doc/emails/` as standalone HTML files.

- [x] **Migration Cleanup**
    - [x] Identify correct creation times for today's migrations.
    - [x] Rename files to use standard `YYYYMMDDHHMMSS` format (17:57 slot).

- [x] **Planning & Design**
    - [x] Research existing screen mockups.
    - [x] Create design proposal for Magic Link & Password flow.
    - [x] Update `app/auth/forgot-password/page.tsx`:
        - Match `screen3d_forgot_password.html` design.
        - Use the same glassmorphism design and icons.
    - [x] Update `app/auth/update-password/page.tsx`:
        - Match `screen3e_update_password.html` design.
        - Add confirm password field.
    - [x] Update logout logic/UI if needed.
- [x] **Favorites Feature (Rolled Back)**
    - [x] Re-implement `toggleFavorite` server action.
    - [x] Update `SongCard` with heart icon.
    - [x] Update `app/songs/[id]/page.tsx` toggle.
    - [x] Add "Favorites" filter to Library.
- [x] **Infrastructure**
    - [x] Implement Vercel Speed Insights.
- [x] **Debug: Persistent Loading Hang**
    - [x] Investigate cause (Supabase client/session stall).
    - [x] Implement request timeout in `fetchSongs` to prevent UI freeze.
- [x] **Debug: Update Password Stall**
    - [x] Investigate `update-password/page.tsx`.
    - [x] Add safety timeout and error handling.
- [x] **Verification**
    - [x] Verify heart icons load promptly in song lists.
    - [x] Verify Magic Link flow.
    - [x] Verify Password login works.
    - [x] Verify Signup works with automatic Profile creation.
    - [x] Verify song owners can edit/delete their songs.
- [x] **Verification & Output**
    - [x] Create Walkthrough Artifact
    - [x] Synchronize Logbook
    - [x] Prepare Pull Request (`feat/test-preview` -> `main`)

## Maintenance & Optimization
- [x] Generate TypeScript Types (`types/supabase.ts`)
- [x] Database Performance Analysis
    - [x] Check for Index Advisor
    - [x] Analyze Missing Foreign Key Indexes
    - [x] Apply Foreign Key Indexes (`compositions`, `song_versions`, etc.)
    - [x] Check Cache Hit Ratios

## Bug Fixes (Preview)
- [x] Debug "Invalid API Key" on Signup
    - [x] Verify Client Initialization (`lib/supabase/client.ts`)
    - [x] Check Vercel Environment Variables for Preview
    - [x] Fix: Reverted to strict `PUBLISHABLE_KEY` (User confirmed `ANON_KEY` is deprecated)

- [x] Debug Redirect URL (Preview)
    - [x] Informed user about Supabase Redirect URL Allow List requirement.
- [x] **Environment Indicator**
    - [x] Create `components/common/EnvironmentBanner.tsx`
    - [x] Integrate into `app/layout.tsx`
    - [x] Integrate into `Sidebar.tsx` and `Header.tsx`
    - [x] Verify detection of `preview` vs `production`

- [x] **Planning & Design**
    - [x] Research existing screen mockups.
    - [x] Create design proposal for Magic Link & Password flow.
    - [x] Update `app/auth/forgot-password/page.tsx`:
        - Match `screen3d_forgot_password.html` design.
        - Use the same glassmorphism design and icons.
    - [x] Update `app/auth/update-password/page.tsx`:
        - Match `screen3e_update_password.html` design.
        - Add confirm password field.
    - [x] Update logout logic/UI if needed.
- [x] **Favorites Feature (Rolled Back)**
    - [x] Re-implement `toggleFavorite` server action.
    - [x] Update `SongCard` with heart icon.
    - [x] Update `app/songs/[id]/page.tsx` toggle.
    - [x] Add "Favorites" filter to Library.
- [x] **Infrastructure**
    - [x] Implement Vercel Speed Insights.
- [x] **Infrastructure: 3-Tier Environment**
    - [x] Define strategy: Local (dev), Staging (Preview), Prod (Live).
    - [x] Create `doc/guides/environment-setup.md` for manual user steps.
    - [x] Update `deploy-db.yml` to support Staging vs Prod deployments.
- [x] **Debug: Persistent Loading Hang**
    - [x] Investigate cause (Supabase client/session stall).
    - [x] Implement request timeout in `fetchSongs` to prevent UI freeze.
- [x] **Debug: Persistent Loading Hang**
    - [x] Investigate cause (Supabase client/session stall).
    - [x] Implement request timeout in `fetchSongs` to prevent UI freeze.
- [x] **Debug: Update Password Stall**
    - [x] Investigate `update-password/page.tsx`.
    - [x] Add safety timeout and error handling.
- [x] **Fix: Migration Payload**
    - [x] Split `rename_musician_to_expert.sql` to avoid enum transaction error.
    - [x] Make policy migrations idempotent (`DROP POLICY IF EXISTS`).
    - [x] Fix idempotency for `add_is_public` and subsequent migrations.
- [x] **Fix: UI bugs**
    - [x] Sidebar active state for `/songs` and `/songs/add`.
- [x] **Fix: Song Deletion Permissions** (Added during execution)
- [x] **Fix: Song Deletion Permissions** (Added during execution)
- [x] **Verification**
    - [x] Verify heart icons load promptly in song lists.
    - [x] Verify Magic Link flow.
    - [x] Verify Password login works.
    - [x] Verify Signup works with automatic Profile creation.
    - [x] Verify song owners can edit/delete their songs.

## Session Jan 31, 2026 (Auth Fixes & Role Switcher)

# Task: Address PR Feedback (Role Switcher)

## Repository State
- **Branch**: `chore/role-switcher`
- **Current Status**: All changes verified, including local Quick Login, Database Identities, and Redirects.

- [x] Fix "Connection Refused" by updating site_url to localhost <!-- id: 9 -->
- [x] Research PR comments (Check emails and security concerns) <!-- id: 0 -->
- [x] Configure Supabase email settings (Confirmations & Rate limits) <!-- id: 8 -->
- [x] Fix GoTrue Scan errors (NULL tokens) in `seed.sql` <!-- id: 7 -->
- [x] Fix "Database error querying schema" by linking auth identities <!-- id: 6 -->
- [x] Refactor mock data to `supabase/seed.sql` with randomization <!-- id: 3 -->
- [x] Create permanent cleanup migration for Production <!-- id: 4 -->

## Session Feb 1, 2026 (Category Browsing Design)

# Task: Design Explore by Category Screen (#44)

- [x] Create `screen7_explore_categories.html` with category grid <!-- id: 1 -->
- [x] Implement glassmorphism and flame aesthetic in the mockup <!-- id: 2 -->
- [x] Add subcategory tag cloud for each category <!-- id: 3 -->
- [x] Verify responsivity and visual consistency <!-- id: 4 -->
- [x] Create `screen8_category_detail.html` for filtered song list <!-- id: 6 -->
- [x] Implement category-specific header and active filter pills <!-- id: 7 -->
- [x] Integrate SongCard grid for results <!-- id: 8 -->
- [x] Run `/sync-artifacts` to update logbook <!-- id: 5 -->

# Task: Design 404 Error Screen

- [x] Research existing design system from `screen5_access_denied.html` <!-- id: 0 -->
- [x] Create `screen9_404_not_found.html` with mystical 404 theme <!-- id: 1 -->
- [x] Implement ambient glow and ember animations <!-- id: 2 -->
- [x] Add "Path Lost" copy and navigation back to home <!-- id: 3 -->
- [x] Verify visual consistency with the error screen set <!-- id: 4 -->
- [x] Run `/sync-artifacts` to update logbook <!-- id: 5 -->

# Task: Design Error Suite Mockups

- [x] Planning & Background Research <!-- id: 0 -->
    - [x] Analyze `screen9_404_not_found.html` for reusable components <!-- id: 1 -->
    - [x] Define thematic copy for each error state <!-- id: 2 -->
- [x] Implement Error Screens (Mockups) <!-- id: 3 -->
    - [x] `screen10_500_server_error.html` ("The Fire has Flickered") <!-- id: 4 -->
    - [x] `screen11_401_unauthorized.html` ("Approach the Hearth") <!-- id: 5 -->
    - [x] `screen12_429_too_many_requests.html` ("The Winds are Too Strong") <!-- id: 6 -->
    - [x] `screen13_503_maintenance.html` ("Tending the Sacred Fire") <!-- id: 7 -->
    - [x] `screen14_offline.html` ("Lost in the Wilderness") <!-- id: 8 -->
- [x] Verification & Documentation <!-- id: 9 -->
    - [x] Visually verify each screen via browser subagent <!-- id: 10 -->
    - [x] Update `master-walkthrough.md` with the new suite <!-- id: 11 -->
    - [x] Run `/sync-artifacts` <!-- id: 12 -->

# Task: Refine Song Detail Mockup

- [x] Planning & UI Analysis <!-- id: 13 -->
    - [x] Compare `screen2_song_detail.html` with provided screenshot <!-- id: 14 -->
    - [x] Create implementation plan for responsive layout <!-- id: 15 -->
- [x] Implement UI Updates <!-- id: 16 -->
    - [x] Create responsive container (sidebar + content) <!-- id: 17 -->
    - [x] Update title and badge styling <!-- id: 18 -->
    - [x] Add metadata (Key, Capo, Tuning) <!-- id: 19 -->
    - [x] Refine lyrics/chord display <!-- id: 20 -->
- [x] Verification & Documentation <!-- id: 21 -->
    - [x] Verify widescreen vs mobile view <!-- id: 22 -->
    - [x] Update walkthrough and sync artifacts <!-- id: 23 -->

# Task: Refine Song Detail Layout (Admin Navigation)

- [x] Planning & UI Adjustment <!-- id: 24 -->
    - [x] Analyze current header/sidebar structure <!-- id: 25 -->
    - [x] Update implementation plan for layout swap <!-- id: 26 -->
- [x] Implement Structural Changes <!-- id: 27 -->
    - [x] Move User Badge section to top of sidebar <!-- id: 28 -->
    - [x] Move Logo/Site Title to main page header <!-- id: 29 -->
    - [x] Clean up sidebar footer and mobile header alignment <!-- id: 30 -->
- [x] Verification <!-- id: 31 -->
    - [x] Verify layout on widescreen and mobile <!-- id: 32 -->
    - [x] Sync walkthrough and logbook <!-- id: 33 -->


# Task: Interlink and Refine Administrative Screens

- [x] Planning & Audit <!-- id: 0 -->
    - [x] Read `screen1`, `screen2`, `screen7`, and `screen8` <!-- id: 1 -->
    - [x] Identify all navigation points needing inter-linking <!-- id: 2 -->
    - [x] Create implementation plan <!-- id: 3 -->
- [x] Rename "Settings" to "Playlists" <!-- id: 4 -->
    - [x] Update `screen1_home.html` <!-- id: 5 -->
    - [x] Update `screen2_song_detail.html` <!-- id: 6 -->
    - [x] Update `screen7_explore_categories.html` <!-- id: 7 -->
    - [x] Update `screen8_category_detail.html` <!-- id: 8 -->
- [x] Implement Inter-screen Links <!-- id: 9 -->
    - [x] Link Home -> Explore & Song Detail <!-- id: 10 -->
    - [x] Link Song Detail -> Home & Explore <!-- id: 11 -->
    - [x] Link Explore -> Category Detail <!-- id: 12 -->
    - [x] Link Category Detail -> Song Detail & Explore <!-- id: 13 -->
- [x] Verification & Sync <!-- id: 14 -->
    - [x] Verify links and renaming via browser <!-- id: 15 -->
    - [x] Update walkthrough and sync artifacts <!-- id: 16 -->
- [x] Refine Specific Navigation Links <!-- id: 17 -->
    - [x] Update `screen7_explore_categories.html` tags <!-- id: 18 -->
    - [x] Update `screen1_home.html` song cards <!-- id: 19 -->
    - [x] Update `screen8_category_detail.html` song cards <!-- id: 20 -->
# Task: Refine Sidebar and Create Library/Playlist Screens (Feb 1, 2026)

- [x] Planning & UI Audit <!-- id: 0 -->
    - [x] Analyze new menu requirements <!-- id: 1 -->
    - [x] Analyze "Library" screenshot <!-- id: 2 -->
    - [x] Create implementation plan <!-- id: 3 -->
- [x] Sidebar Menu Standardization <!-- id: 4 -->
    - [x] Update `screen1_home.html` <!-- id: 5 -->
    - [x] Update `screen2_song_detail.html` <!-- id: 6 -->
    - [x] Update `screen7_explore_categories.html` <!-- id: 7 -->
    - [x] Update `screen8_category_detail.html` <!-- id: 8 -->
    - [x] Update `actions/screen4_song_add.html` <!-- id: 9 -->
    - [x] Update auth and error screens (Minimalist - no sidebar needed) <!-- id: 10 -->
- [x] New Screen Implementation <!-- id: 11 -->
    - [x] Create `screen15_library.html` (Merge of screenshot + screen8) <!-- id: 12 -->
    - [x] Create `screen16_playlists.html` <!-- id: 13 -->
- [x] Final Interlinking and Verification <!-- id: 14 -->
    - [x] Verify all sidebar links <!-- id: 15 -->
    - [x] Sync artifacts and walkthrough <!-- id: 16 -->

- [x] Enhance Library Hub (Replace Screen 8) <!-- id: 17 -->
    - [x] Audit Screen 8 and Screen 15 differences <!-- id: 18 -->
    - [x] Update Library Hub (`screen15_library.html`) with category filters <!-- id: 19 -->
    - [x] Update Explore Category (`screen7_explore_categories.html`) links <!-- id: 20 -->
    - [x] Deprecate/Update references to `screen8_category_detail.html` <!-- id: 21 -->

# Task: Category Navigation & Library Refinement

- [x] Create `screen17_category_library.html` (Duplicate of Screen 15)
- [x] Implement Active Sidebar State for Categories
- [x] Implement Active Filter Pills for Categories
- [x] Populate Screen 17 with category-specific mock songs
- [x] Update `screen7_explore_categories.html`:
    - [x] Make entire category cards clickable
    - [x] Ensure sub-tags remain interactive (z-index fix)
    - [x] Link cards to `screen17_category_library.html`
- [x] Perform final artifact sync

# Task: Visual Polish & Mechanics (Feb 1, 2026)

- [x] **Song Detail Typography**:
    - [x] Import "JetBrains Mono" from Google Fonts.
    - [x] Apply fixed-width font to both Chords and Lyrics in `screen2_song_detail.html`.
    - [x] Ensure distinct `.font-lyrics` class usage.
- [x] **Category Logic Visuals**:
    - [x] Reset hardcoded highlighting in `screen17_category_library.html`.
    - [x] Implement "Match Any" badge in the sidebar header to explain OR logic.
- [x] **Artifact Sync**: Update logbooks and commit.
# Session Feb 1, 2026 (Sidebar & Library Implementation)

# Task: Align Mobile and Desktop design
- [x] Adapt Sidebar Menu Structure
    - [x] Rename "Browse Songs" to "Library"
    - [x] Add "Explore", "Playlist", "Add Song" links
    - [x] Correct Icons (Compass, Library, ListMusic, PlusCircle)
    - [x] Move User Profile to top (matching Design)
- [x] Enhance Library Hub (`/songs`)
    - [x] Implement Tag display in SongCards as colored pills
    - [x] Ensure Dynamic Filters appear in sidebar
    - [x] Pass category data to SongCard
- [x] Implement Static Playlists Page (`/playlists`)
    - [x] Create page with static placeholder data
    - [x] Apply consistent Fire/Water/Heart icons logic
- [x] Refine UI Styling
    - [x] Centralize category styling in `lib/uiUtils.ts`
    - [x] Update SongCard layout to match layout in Design
- [x] **Library Filter Design Refinement (Feb 1, 2026)**
    - [x] Implement Sticky Header with centered search bar.
    - [x] Implement multi-pill filter display for categories and tags.
    - [x] Add individual removal logic for filter pills.
    - [x] Restructure controls row with Sort, Visibility, and Chords/Melody filters.
    - [x] Remove notification bell from header.
- [x] **Simplified Navigation Refinement (Feb 1, 2026)**
    - [x] Implement fixed-width (260px) desktop sidebar.
    - [x] Remove collapse toggle for consistent identity.
    - [x] Hide site title on mobile header (logo only).
    - [x] Update mobile drawer to hover over content.
    - [x] Add close icon (PanelLeftClose) to mobile drawer.
    - [x] Adjust breakpoint from `md` to `lg` for navigation transition.
    - [x] Verify responsive transitions and song grid alignment.

## Session Feb 1, 2026 - Evening (UI & Guest Access)
- [x] **UI Polish: Song Detail Action Buttons**
    - [x] Relocate Action buttons to title row (Fixes overlap with User Menu).
    - [x] Integrate UserProfile fix for build success.
- [x] **Middleware: Guest Access Fix**
    - [x] Allow guest access to `/explore` and `/playlists` in `lib/supabase/proxy.ts`.
- [x] **Infrastructure: Production Repair**
    - [x] Repair production migration history (Remove ghost migration `20260201053000`).
    - [x] Apply `icon_name` column to production `categories` table.
- [x] **Documentation & Issue Tracking**
    - [x] Create GitHub Issue #50 for guest access fix.
    - [x] Update Epic & User Stories documentation.
- [x] **Final Sync**: Reconciled migration history manually via CLI.

- [x] **Session Feb 2, 2026 - Filters & Rebranding**
    - [x] **Rebranding: "Private" to "Draft"**
        - [x] Update `SongsPageContent.tsx` tabs and types.
        - [x] Update `SongCard.tsx` badge.
        - [x] Update `SongForm.tsx` action button.
        - [x] Update `user-guide.md` (v2.1).
    - [x] **Logic: Combinable URL Filters**
        - [x] Synchronize filter state with `useSearchParams`.
        - [x] Update `updateQuery` helper for URL persistence.
        - [x] Verify filter mixing (Category + Chords + Status).

- [x] **Session Feb 2, 2026 - Filters & Required Categories**
    - [x] Create migration script `20260202013000_add_required_categories.sql`
    - [x] Update consolidated `doc/design/db-schema.sql` (v2.5)
    - [x] Rebrand "Private" to "Draft" in UI and code
    - [x] Implement URL-driven combinable filters in `SongsPageContent.tsx`
    - [x] Verify categories and filters on staging
    - [x] Merge and push to `main`

- [x] **Refactor: Rename 'espanol' slug to 'spanish'**
    - [x] Create migration script.
    - [x] Update seed scripts.
    - [x] Update documentation (`db-schema.sql`).
- [x] **UI:** Style User Profile Pill to match Song Detail (Session: UI Polish)
- [x] **Feat:** Implement Draft Auto-Save (Story 1.1.7)
- [x] **Fix:** Update Song Detail page header to use shared UserProfile component (Session: UI Consistency)


- [x] **Session Feb 3, 2026 (Draft Auto-Save & User Profile)**

# Task: Implement Tag Editing in Song Form

- [x] **Planning**
    - [x] Analyze `SongForm.tsx` and submission logic
    - [x] Identify optimal UI for category selection
    - [x] Create implementation plan
- [x] **Execution**
    - [x] Create API/Action to fetch categories (`lib/actions/category.ts`)
    - [x] Update `SongForm.tsx` with category selector (`CategorySelector.tsx`)
    - [x] Update persistence logic to save `song_category_map`
    - [x] Handle `check_is_subcategory` constraint (Filtered query)
    - [x] **Fix RLS Policies**:- [x] Debug RLS Policy for `song_category_map` <!-- id: 4 -->
- [x] Make "Categories / Tags" section collapsible (default collapsed on Add, expanded if data exists) <!-- id: 5 -->
- [x] Implement Chord Highlighting in Lyrics Editor <!-- id: 6 -->
- [x] Refine Song Form Layout (Align upload link) <!-- id: 7 -->
- [x] Implement Draft Auto-Save <!-- id: 8 -->ssions.
- [x] **Verification**
    - [x] Verify adding a new song with tags
    - [x] Verify editing an existing song's tags
    - [x] Ensure validation passes (Browser UI check success)

- [x] **Creating GitHub Issue & Archiving Stories**
    - [x] Draft Issue content from `doc/design/epic&user stories.md`
    - [x] Create GitHub Issue for Story 1.1.7 (Issue #56)
    - [x] Append story to `doc/logbook/epic&user stories.md`
    - [x] Clear `doc/design/epic&user stories.md`


- [x] **Production Updates**
    - [x] Apply Migration `20260201135800_add_icon_name_to_categories.sql` (Verified Already Applied)
    - [x] Execute Seed `06_random_chords_melody.sql`
    - [x] Execute Seed `05_random_ownership.sql` (Adjusted for Prod IDs)

## Session Feb 4, 2026 (Production Sync & Database Reset)

- [x] **Audit and Sync Production Songs**
    - [x] Audit production songs against seed files
    - [x] Batch `supabase/seeds/04_songs_nina_urku.sql` for easier dashboard import
    - [x] Perform full production database reset and sync

### Session Feb 4, 2026 (Seed Refactor & Deterministic Visibility)

- [x] **Refactor Seed Data Visibility**
    - [x] Identify user IDs and roles
    - [x] Create implementation plan
    - [x] Update `supabase/seeds/03_songs_initial.sql` (42 private songs)
    - [x] Update `supabase/seeds/04_songs_nina_urku.sql` (179 public songs)
    - [x] Remove randomization from `05_random_ownership.sql` and `06_check_chords_melody.sql`
    - [x] Perform full database reset and verify counts (179 public / 42 private / 221 total)
# Task: Refactor Seed Data Visibility

- [/] **Planning**
    - [x] Identify user IDs and roles
    - [x] Create implementation plan
- [x] **Execution: Initial Songs (Private/Member)**
    - [x] Update `supabase/seeds/03_songs_initial.sql`
- [x] **Execution: Nina Urku Songs (Public/Musician)**
    - [x] Update `supabase/seeds/04_songs_nina_urku.sql`
- [x] **Execution: Remove Randomization**
    - [x] Refactor `supabase/seeds/05_random_ownership.sql`
    - [x] Refactor `supabase/seeds/06_check_chords_melody.sql` (Melody detection enabled)
- [x] **Verification**
    - [x] Run local database reset
    - [x] Verify composition counts by visibility
    - [x] Verify owner assignments
    - [x] Verify Library display on local dev
- [x] **Staging & PR**
    - [x] Resynchronize Git branches (switched to main)
    - [x] Repair Staging Database link (ghost migrations)
    - [x] Create GitHub PR for Seed Refactoring
    - [x] Create GitHub Issue for Caching Problem (#62)
# Task: Create Issue for ChordPro Spacing Bug

- [x] **Planning**
    - [x] Analyze bug report and screenshots
    - [x] Create issue draft
    - [x] Get user approval
    - [x] Create issue on GitHub
- [x] **Execution**
    - [x] Create GitHub Issue via CLI (#63)
    - [x] Clean up temporary files
- [x] **Documentation**
    - [x] Update master logbooks
# Task: Fix ChordPro Stanza Spacing Bug

- [x] **Planning**
    - [x] Research current ChordPro rendering implementation
    - [x] Create implementation plan
    - [x] Verify bug with local dev server
- [x] **Execution**
    - [x] Implement fix for whitespace preservation
    - [x] Verify fix visually in song detail view
- [x] **Documentation**
    - [x] Update master logbooks
    - [x] Create walkthrough
# Task: Implement Melody Badge Logic (#60)

- [x] **Planning**
    - [x] Research `has_melody` calculation in `SongForm.tsx`
    - [x] Create implementation plan
    - [x] Verify existing behavior on local dev
- [x] **Execution**
    - [x] Update `SongForm.tsx` to dynamically set `has_melody`
    - [x] Update any other relevant components (e.g., song list fetching)
    - [x] Verify fix visually in library and detail views

- [x] **Documentation**
    - [x] Update master logbooks
    - [x] Create walkthrough
    - [x] Create Pull Request

# Task: Nina Urku Media Integration
- [x] Analyze category page structure and single page extraction logic
- [x] Create and run scraper for SoundCloud URLs (Found 34)
- [x] Update scraper to include YouTube ID extraction (Found 21+)
- [x] Generate and append SQL UPDATE seeds to `04_songs_nina_urku.sql`
- [x] Verify media linking for "Abuelito Tatewari" and "Abuelo (adida, adide)"

# Task: Song-Circle Scraping & Searchbar Refinement
- [x] Audit Song-Circle categories for Rainbow, Beija-flor, Condor, Halleluyah, Sufi, Bhajans
- [x] Create and refine `scripts/scrape_song_to_sql.js` for dynamic single song scraping
- [x] Extract Title, Author, Category, YouTube, and Lyrics from Song-Circle
- [x] Handle image download and SQL generation for Supabase import
- [x] Refactor `SearchBar` component to match library design
- [x] Unify search bar across Dashboard and Library pages
- [x] Update placeholder to "Search 200+ medicine songs..."
- [x] Handle TypeScript type mismatches for search state
- [x] Sync documentation to master logbooks
- [x] **Tag Filtering UI Improvements (Feb 7, 2026)**
    - [x] Implement dynamic tag search field with pills
    - [x] Implement autocompletion logic for tags
    - [x] Implement tag addition and removal logic
    - [x] Verify UI aesthetics and functionality in browser
- [x] **Refine Tag Filtering Layout (Feb 7, 2026)**
    - [x] Separate Tag Field from Search Bar
    - [x] Adjust height and placement of Tag Field
    - [x] Update JavaScript logic for separate fields
    - [x] Verify refined UI in browser
- [x] **Port Refined Tag Layout to Library Hub (Feb 7, 2026)**
    - [x] Port CSS Styles and Logic
    - [x] Implement 3-row header in screen15_library.html
    - [x] Sync Sidebar and Autocomplete interactions
    - [x] Verify in browser
- [x] **Sync Tag UI across Library Screens (Feb 7, 2026)**
    - [x] Port Tag UI to screen17_category_library.html
    - [x] Implement universal "Clear All" button across all relevant screens
    - [x] Ensure 3-row layout consistency
    - [x] Verify total synchronization in browser
- [x] **Implement Tag Filtering in React Code (Feb 7, 2026)**
    - [x] Create reusable `TagSelector.tsx` component
    - [x] Refactor `SongsPageContent.tsx` to 3-row header layout
    - [x] Integrate `TagSelector` and `fetchCategoryTree`
    - [x] **Granular Color Synchronization**: Mapped ALL tags (e.g. Fire, Water, Air) to a 12-color system in `uiUtils.ts`, ensuring unique colors within categories and exact parity with the sidebar indicators.
    - [x] Verify individual tag color consistency in browser
- [x] **Mobile Refinement & Tag Cleanup (Feb 7, 2026)**
    - [x] Fix vertical spacing between search and tag filter on mobile.
    - [x] Create and apply migration to remove deprecated tags (`andean`, `amazonian`, `native-american`, `medicine-songs`).
    - [x] Update `uiUtils.ts` to remove deprecated tag mappings.
    - [x] Implement "Enter to select top suggestion" in `TagSelector.tsx`.
    - [x] Verify all changes in the browser (Spacing, Cleanup, UX).

- [x] Implement Backspace-to-remove in `TagSelector.tsx` (Remove tags, then category)
- [x] Update `sync-artifacts` workflow to exclude Evidence sections
- [x] Verify Backspace behavior in browser
- [x] Update `sync-artifacts.md` to restrict execution to PR creation or pre-merge.

- [x] **Mobile Layout Refinement (Feb 17, 2026)**
    - [x] Fix mobile header overflow (title truncation & button spacing)
    - [x] Reorder mobile meta information (Title/Author grouping)
    - [x] Implement robust lyrics hanging indent (Flexbox approach)
    - [x] Update ChordPro parser with lyric atomization for better wrapping
- [x] Create issue for screen wake lock <!-- id: 0 -->
    - [x] Identify Epic and Story ID <!-- id: 1 -->
    - [x] Draft issue content with Gherkin AC <!-- id: 2 -->
    - [x] Review with user <!-- id: 3 -->
    - [x] Create GitHub issue <!-- id: 4 -->
    - [x] Sync `epic&user stories.md` <!-- id: 5 -->
- [x] Plan Screen Wake Lock solution <!-- id: 6 -->
    - [x] Research API and structure <!-- id: 7 -->
    - [x] Draft implementation plan <!-- id: 8 -->
- [x] Implement UserPreferencesContext <!-- id: 9 -->
- [x] Implement useWakeLock hook <!-- id: 10 -->
- [x] Implement Settings page with toggle <!-- id: 11 -->
- [x] Integrate with Song Detail page <!-- id: 12 -->
- [x] Fix local network connectivity issue <!-- id: 14 -->
- [x] Verify persistence and behavior <!-- id: 13 -->
- [x] Refine Settings UI for mobile <!-- id: 14 -->
    - [x] Replace manual toggle with standard `Switch` component <!-- id: 15 -->
- [x] Implement Sidebar Auto-Close on Mobile <!-- id: 16 -->
    - [x] Add close handler to main NavLinks
    - [x] Add close handler to Library browse filters
- [x] Merge `feat/72-screen-wake-lock` into `main` <!-- id: 17 -->

# Task: Simplify Home Page and Rename Links (Feb 23, 2026)
- [x] Remove Search box from Home page <!-- id: 18 -->
- [x] Rename "Browse Songs" card on Home to "Search Songs" <!-- id: 19 -->
- [x] Rename "Library" sidebar link to "Search Songs" <!-- id: 20 -->
- [x] Update documentation (User Guide, Analysis & Design, Stories) <!-- id: 21 -->
- [x] Update project walkthrough <!-- id: 22 -->


## Session: Feb 23, 2026
- [x] Fix ChordPro Editor vertical and horizontal scrolling misalignment.
- [x] Refactor ChordProEditor to use a unified scroll container to physically prevent scroll drift between textarea and backdrop.
- [x] Adjust SongDisplay chorus margin/padding for premium spacing on mobile and desktop.
- [x] Orient the 'Chorus' label vertically on mobile screens for visual consistency.
- [x] Remove excess margin on inline comments to ensure flush left alignment.


---

## Session Feb 26, 2026 — Server Components Migration & Audit

- [x] Discuss architecture: API routes vs Server Components vs Server Actions
- [x] Create `lib/songs/serverQueries.ts` — `fetchSongsServer()` and `fetchCategoryTreeServer()` using cookie-aware server Supabase client
- [x] Convert `app/page.tsx` to async Server Component — remove `useQuery`/`useAuth`/skeleton, fetch songs server-side
- [x] Convert `app/songs/page.tsx` to async Server Component — pre-fetch songs + taxonomy with `Promise.all`, pass as props
- [x] Update `SongsPageContent.tsx` — accept `initialSongs`/`initialTaxonomy` props, wire as `initialData` in React Query
- [x] Open PR #74 (`feat/server-components-data-fetching`)
- [x] Fix 406 Not Acceptable in `useAuth` — `.single()` → `.maybeSingle()` for profile fetch (handles missing profile row gracefully)
- [x] Audit implementation status of stories 1.1.4, 1.1.5, 1.1.6
- [x] Update `doc/logbook/epic&user stories.md` v1.22 — mark 1.1.4 [Partial], 1.1.5 [Not Implemented], 1.1.6 [Implemented]
## Session: Onboarding & Account Settings (Feb 5, 2026)
- [x] Update `app/auth/confirm/route.ts` defaults for signup/recovery
- [x] Update `SignUpForm.tsx` success redirect
- [x] Design "Finish Registration" mockup (`screen3f_finish_registration.html`)
- [x] Sync `doc/design/db-schema.sql` with `full_name` and `avatar_url`
- [x] Implement `FinishRegistrationForm.tsx` component
- [x] Create `/auth/finish-registration` page
- [x] Refine onboarding visuals (Embers, Alert style, Flame logo)
- [x] Finalize onboarding copy ("Welcome at the Fire")
- [x] Design Account Settings mockup (`screen4_settings.html`)
    - [x] Profile Tab (Removed Display Name, added Avatar controls)
    - [x] Account Tab (Email, Password, Logout)
    - [x] Privacy & Data Tab (Privacy, Data Takeout, Delete)
- [x] **Account Settings Refinements (Feb 5, 2026)**
    - [x] Fix Toast styling consistency (Centered, Unstyled, Emerald theme)
    - [x] Implement Avatar upload functionality (Supabase Storage)
    - [x] Debug Full Name persistence issue (RLS Policies)
    - [x] Verify functionality and design matching
- [x] Sync `application-analysis&design.md` with new settings architecture

- [x] **Next.js 16 & React 19 Framework Audit Fixes** <!-- id: 76 -->
    - [x] Refactor `lib/supabase/proxy.ts` to ensure session refresh on all routes (including public).
    - [x] Refactor `DeleteConfirmationModal.tsx` to remove synchronous `setState` in `useEffect` (use `framer-motion` or derived state).
    - [x] Refactor `useAuth.tsx` to align with React 19 state loading (avoid effect-based syncing).
    - [x] Address high-priority ESLint errors (`react/no-unescaped-entities`, `next/image`, `any` types).

- [x] **Planning Session — Feb 28, 2026 (Gatekeeper, Musician, PWA, Tooling)**
    - [x] Fix TypeError on playlists page (`accent="amber"` → `accent="rose"`)
    - [x] Fix Favorites card layout on homepage dashboard
    - [x] Add Epic 3.3 (PWA Installability) stories 3.3.1–3.3.2
    - [x] Add Epic 4.5 (PWA Offline Reliability) story 4.5.1
    - [x] Brainstorm and design Gatekeeper role (Epic 3.4)
    - [x] Add Epic 3.4 stories 3.4.1–3.4.5 to MD
    - [x] Create `docs/plans/2026-02-28-gatekeeper-role-design.md`
    - [x] Remove Musician as role; add `is_musician` profile setting (Epic 3.5)
    - [x] Add Epic 3.5 stories 3.5.1–3.5.2 to MD
    - [x] Create `docs/plans/2026-02-28-musician-profile-setting-design.md`
    - [x] Create `docs/plans/2026-02-28-musician-to-profile-setting.md` (8-task plan)
    - [x] Update gatekeeper design doc: role hierarchy, permissions, QuickSwitch spec
    - [x] Add Story 3.5.2 onboarding question as Task 8 to musician plan
    - [x] Fix 5 bugs in sync-stories script and skill
    - [x] Audit GitHub issues: fix missing/incorrect labels, retroactively add epic-* to 55 issues
    - [x] Full MD↔GH sync comparison — fix 6 sync issues (duplicates, title normalisation)
    - [x] Sync MD status: mark 1.1.5, 4.1.1, 4.1.2 as [Implemented]
    - [x] Merge PR #113 into main

- [x] **Session — Jun 9, 2026 (Beta Deployment Guide & Vercel-Migration Tracking)**
    - [x] Author `docs/beta-deployment.md` (beta cutover off Vercel onto VPS + staging Supabase)
    - [x] Update README deployment row to link the beta deployment guide
    - [x] Open PR #147 (docs: add beta deployment guide)
    - [x] Investigate existing Vercel-migration research (none found; context outside this repo)
    - [x] Create a private-infrastructure issue to migrate Songbook prod off Vercel (prod-cutover scope)
    - [x] Cross-link a blocking dependency in the same private tracker
    - [x] Remove stray `issue_draft.md` from main → PR #148

# Task: Implement Dedicated Artist Filtering (#165) & "No Artist" Grouping

- [x] **Phase 1: Discovery** <!-- id: 0 -->
    - [x] Analyze codebase, routing, and database queries for author/artist handling <!-- id: 1 -->
- [x] **Phase 2: Planning** <!-- id: 2 -->
    - [x] Create detailed implementation plan and verify requirements <!-- id: 3 -->
- [x] **Phase 3: Context Assembly** <!-- id: 4 -->
    - [x] List all active files needed for the changes <!-- id: 5 -->
- [x] **Phase 4: Implementation** <!-- id: 6 -->
    - [x] Update `mapCompositionToSong` to keep `original_author` empty/null instead of mapping to `"Unknown"` <!-- id: 7 -->
    - [x] Update `SongCard` to render `"Unknown"` fallback visually <!-- id: 8 -->
    - [x] Refactor `fetchArtistsServer` to aggregate unspecified authors as "No Artist" at the bottom of the list <!-- id: 9 -->
    - [x] Add `artist` parameter to `SongFilterState` and declarative filter config <!-- id: 10 -->
    - [x] Update `useSongsFilter` hook to support URL parsing/serialization for `artist` <!-- id: 11 -->
    - [x] Update `ArtistsPageContent` and `SongDetail` pages to link using `?artist=` <!-- id: 12 -->
    - [x] Update `TagSelector` and `SearchFiltersModal` to display and clear the `Artist` filter pill <!-- id: 13 -->
- [x] **Phase 5: Verification** <!-- id: 14 -->
    - [x] Create unit tests for query/search matching and "No Artist" grouping <!-- id: 15 -->
    - [x] Run vitest to ensure all tests pass <!-- id: 16 -->
    - [x] Manually verify behavior via local dev server <!-- id: 17 -->
- [x] **Phase 6: Self-Correction** <!-- id: 18 -->
    - [x] Fix any linting or test failures <!-- id: 19 -->
- [x] **Phase 7: Finalization** <!-- id: 20 -->
    - [x] Create `walkthrough.md` <!-- id: 21 -->
    - [x] Document in project logs and commit changes <!-- id: 22 -->

- [x] **Session — Jun 23, 2026 (Private-network Database Setup & PR #163 Merge)**
    - [x] Expose the Kong gateway API on the private network interface, port 8000.
    - [x] Re-route `SITE_URL` and `API_EXTERNAL_URL` in self-hosted Supabase configuration to the private network.
    - [x] Rebuild and restart the `songbook` stack against the private Supabase endpoint.
    - [x] Fix Traefik dynamically registered routers by restarting the proxy stack.
    - [x] Replace all legacy database domain references in stacks and admin dashboard config.
    - [x] Merge PR #163 and clean up local branch structures.

- [x] **Session — Jun 23, 2026 (E2E Test Database Isolation)**
    - [x] Create `/scripts/setup-test-db.mjs` using `pg` to dynamically clear public tables, purge `auth.users`, and run seeds in order.
    - [x] Hook setup script to Playwright via `globalSetup` (`e2e/global-setup.ts`) with bypass configuration support.
    - [x] Configure Playwright (`playwright.config.ts`) to use `globalSetup`.
    - [x] Sync CI/CD workflow (`.github/workflows/e2e.yml`) to pass staging DB password.
    - [x] Document database isolation in `docs/design/application-analysis&design.md` and `docs/testing/e2e-test-overview.md`.

- [x] **Session — Jun 23, 2026 (Supabase API Proxy for Beta)**
    - [x] Configure client-side relative Supabase URL fallback dynamically using `window.location.origin` in `lib/supabase/client.ts`.
    - [x] Implement Next.js rewrites mapping `/supabase-api/:path*` to target Kong endpoint in `next.config.ts`.
    - [x] Add `/supabase-api` path exceptions to isPublicRoute check in Next.js middleware `lib/supabase/proxy.ts`.
    - [x] Rebuild and redeploy `songbook` container using internal docker URL `http://supabase-beta-kong:8000` to prevent mixed content blocking.
    - [x] Update `admin-dashboard` layout card configurations to split Supabase Studio into Staging and Dev.

- [x] **Session — Jun 23, 2026 (E2E Programmatic Random Seeder & DB Privileges Repair)**
    - [x] Create programmatic random data seeder (\`scripts/random-seeder.mjs\`) generating realistic medicine songs and setlists mapped to categories.
    - [x] Integrate random seeder in \`scripts/setup-test-db.mjs\` triggered by \`E2E_RANDOM_SEED=1\` (preserving static taxonomy categories from truncation).
    - [x] Diagnose client-side PostgREST query failures (\`permission denied for schema public\`) on \`supabase-dev\` database.
    - [x] Restore default Supabase privileges (USAGE and table CRUD) on the \`public\` schema for \`anon\`, \`authenticated\`, and \`service_role\` roles on \`supabase-dev\`.
    - [x] Fix development database URL \`NEXT_PUBLIC_SUPABASE_URL_DEV\` in \`.env.local\` to point to port 5002 (API Gateway) instead of port 3002 (Studio).
    - [x] Configure GitHub Actions workflow (\`.github/workflows/e2e.yml\`) to set \`E2E_RANDOM_SEED=1\` and \`E2E_RANDOM_SONGS_COUNT=80\` so cloud staging is dynamically seeded with random datasets on E2E CI runs.
    - [x] Verify Playwright E2E smoke tests run successfully and result in a 100% green run (13 passed) on both desktop and mobile chrome.
    - [x] Create GitHub issue #171 to track implementation of the multi-environment CI/CD branching and deployment strategy.
    - [x] Create Pull Request #172 for branch \`chore/142-e2e-test-overview\`, squash and merge into \`main\` by bypassing branch protection policies as administrator.
    - [x] Delete and prune all obsolete local and remote tracking branches (\`feat/light-mode\`, \`chore/clone-prod-to-staging-script\`, \`chore/disable-local-supabase-analytics\`, \`chore/gitignore-studio-snippets-and-pdfs\`, \`claude/email-sending-system-ibC1f\`), leaving only \`main\` active.
    - [x] Fix Playwright webServer startup check URL in \`playwright.config.ts\` to target static \`favicon.svg\` to prevent database query timeouts during concurrent schema resets on CI.
- [x] **Session — Jun 27, 2026 (Duplicate Avatar Fix)**
    - [x] Create GitHub Issue #173 to track duplicate avatar widget.
    - [x] Create branch and worktree `bug/issue-173-duplicate-avatar`.
    - [x] Replace `AccountInfoPanel` with `UserProfile` inside global `Header.tsx` (first line).
    - [x] Delete duplicate `UserProfile` inside song detail `page.tsx` (second line).
    - [x] Delete obsolete `AccountInfoPanel.tsx` navigation component file.
    - [x] Align detail page mockup `screen2_song_detail.html` to reflect change.
    - [x] Update version history in `application-analysis&design.md`.
    - [x] Validate build and TypeScript type safety locally.
    - [x] Commit, push, and merge branch to main.
- [x] **Session — Jun 27, 2026 (Duplicate Edit/Delete Actions)**
    - [x] Create GitHub Issue #175 for duplicate edit/delete buttons bug.
    - [x] Create branch and worktree `bug/issue-175-duplicate-actions`.
    - [x] Remove duplicate Edit/Delete buttons from mobile song detail page body.
    - [x] Reduce vertical whitespace top padding on container and metadata margin.
    - [x] Align detail page mockup `screen2_song_detail.html`.
    - [x] Update version history in `application-analysis&design.md`.
    - [x] Validate build and TypeScript type safety locally.
    - [x] Commit, push, and merge branch to main.
- [x] **Session — Jun 27, 2026 (Header and Avatar UX Polish)**
    - [x] Create GitHub Issue #177 to track header and avatar UX polish.
    - [x] Create branch and worktree `ux/issue-177-header-polish`.
    - [x] Remove the flame logo circle from the global header (`Header.tsx`) and mockups.
    - [x] Remove the theme switcher from the global header (`Header.tsx`).
    - [x] Sync the dropdown avatar's background with the header trigger's purple gradient (`UserProfile.tsx`).
    - [x] Update version history in `application-analysis&design.md`.
    - [x] Validate build and TypeScript type safety locally.
    - [x] Commit, push, and merge branch to main.
- [x] **Session — Jun 27, 2026 (Spotify-style Bottom Drawer Context Menu and Bottom Nav Auto-Hide)**
    - [x] Create GitHub Issue #179.
    - [x] Create branch and worktree `feat/issue-179-spotify-menu`.
    - [x] Implement mobile slide-up bottom drawer context menu in `page.tsx`.
    - [x] Remove mobile back button and heart button from header in `page.tsx`.
    - [x] Update `PlaylistPicker` to support text labels and add it to bottom drawer.
    - [x] Add `autoHideBottomNav` preference and setting toggle.
    - [x] Implement bottom nav auto-hide and user interaction scroll/touch reveal in `MobileBottomNav.tsx`.
    - [x] Update version history in `application-analysis&design.md`.
    - [x] Validate build and TypeScript type safety locally.
    - [x] Commit, push, and merge branch to main.
- [x] **Session — Jun 27, 2026 (Sticky Mobile Header, Env Banner Offset & Marquee Title)**
    - [x] Add "like" action toast notification on mobile (matching playlist toast pattern).
    - [x] Implement sticky mobile header (`lg:hidden`) that scrolls the first header out of view while the title header sticks.
    - [x] Fix sticky header not working on mobile — diagnose and resolve `position: sticky` override issues.
    - [x] Offset sticky header below the always-visible `EnvironmentBanner` using `--env-banner-height` CSS variable.
    - [x] Implement Spotify-style auto-scrolling marquee for long song titles in the sticky header.
    - [x] Fix marquee layout bug: long titles pushing the ⋮ context menu button off-screen.
    - [x] Root-cause the flex overflow bug: `w-full` resolving to scroll width (445px) instead of viewport width (390px) when child has `whitespace-nowrap`.
    - [x] Apply `width: 100vw; max-width: 100vw` on the sticky header to enforce viewport-width constraint.
    - [x] Switch marquee span to `display: block` so `overflow: hidden` on parent correctly clips without breaking flex.
    - [x] Verify layout with Playwright in mobile viewport (390×844) — confirmed `headerW: 390`, `btnRight: 374`, button fully visible.
    - [x] Run production build (`npm run build`) — no errors.
- [x] **Session — Jun 28, 2026 (Infinite Skeleton Hang Fix & Seeder Optimization)**
    - [x] Create GitHub Issue #181 to track infinite skeleton loader hang.
    - [x] Create branch and worktree `fix/issue-181-skeleton-hang`.
    - [x] Add 5-second timeout to `useAuth` user and profiles query via `Promise.race()` to fall back to guest mode.
    - [x] Add cancellation token to `useAuth` hook to resolve state update race condition on mount.
    - [x] Add 10-second skeleton timeout fallback to SongDetailPage displaying a "Taking too long..." Retry UI.
    - [x] Handle and display React Query fetch errors with Retry buttons on detail page.
    - [x] Implement browser console warning and error logging for timeouts and fetch issues.
    - [x] Add timeouts E2E test suite `e2e/tests/timeouts.spec.ts` verifying auth and skeleton loading timeout fallbacks.
    - [x] Diagnose database seeder bottleneck: identified ~480 sequential private-network roundtrips taking 70s.
    - [x] Rewrite `random-seeder.mjs` to execute completely database-side inside a single PL/pgSQL `DO` block (reducing run time to under 3s, total E2E run down to 51s).
    - [x] Solve PL/pgSQL local variable/column name collisions by prefixing table-interacting variables.
    - [x] Fix PL/pgSQL random selection bug by querying `public.categories` table directly with `ORDER BY random()` instead of array `unnest` subquery (which was optimized away).
    - [x] Implement database-side seeder self-recovery: seeds base taxonomy and all 23 subcategories if the categories table is empty on staging.
    - [x] Implement normally distributed tag assignment (1 to 5 tags, centered at 3) using Box-Muller normal distribution.
    - [x] Implement 100% taxonomy coverage: force-assign each of the 44 subcategories at least once during first loop iterations.
    - [x] Validate build and TypeScript type safety locally.
    - [x] Verify Playwright E2E tests run successfully locally and on staging.
    - [x] Commit, push, and merge branch to main.

## Session June 29, 2026 (Private Rehearsal Audio Recording)

- [x] Create branch and worktree `feat/private-rehearsal`
- [x] Update database migration `20260629152000_private_rehearsals.sql` adding private rehearsals storage bucket and user_recordings table.
- [x] Sync `docs/design/db-schema.sql` (added user_recordings schema and policies).
- [x] Implement client-side API actions `lib/actions/rehearsal.ts`.
- [x] Implement microphone audio recorder component `components/song/AudioRecorder.tsx` (using browser native MediaRecorder API).
- [x] Implement sliding bottom drawer component `components/song/RehearsalDrawer.tsx` (using Framer Motion for smooth transitions).
- [x] Integrate "Record Rehearsal" trigger buttons in `app/songs/[id]/page.tsx` for desktop header and mobile context menu.
- [x] Implement Playwright E2E test suite `e2e/tests/recording.spec.ts`.
- [x] Apply migrations to remote test database and run E2E tests successfully.
- [x] Update seeder (`random-seeder.mjs`) to seed private recordings for 30% of songs (staggered) and multiple takes (2 to 5) for 50% of songs.
- [x] Fix E2E delete take selector to use `div.rounded-2xl` to prevent strict mode violations when list is populated.
- [x] Set 3-minute (180s) recording duration limit in client-side recorder and stop automatically.
- [x] Implement client-side size check blocking uploads larger than 10MB.
- [x] Create database migration `20260629154000_limit_rehearsals_bucket.sql` setting `max_file_size` to 10MB and restricting allowed mime types to audio formats on the rehearsals storage bucket.
- [x] Update documentation `docs/design/application-analysis&design.md` (Version 1.31).

## Session July 14, 2026 (Search UX Polish, Vercel Fix, Merge & Deploy)

- [x] Diagnose Vercel preview 404: `"framework": null` disables Next.js route/lambda generation
- [x] Fix `vercel.json`: `"framework": null` → `"framework": "nextjs"` (<parent-project>)
- [x] Add Enter key handler to search modal (`SearchFiltersModal.tsx`)
- [x] Equalize header spacing: menu/search/signin gaps both 8px
- [x] Reduce menu button padding `p-2` → `p-1.5`
- [x] Create GitHub issue #188 (UI overflow on <500px screens)
- [x] Merge PR #186 (sacred-fire-songs) to main
- [x] Merge PR #8 (<parent-project>) to main — resolve `.gitmodules` conflict
- [x] Verify Vercel production deploy completes successfully
- [x] Close issue #185
- [x] Clean up feat/issue-185-mobile-search-ux branches (both repos)
- [x] Update logbooks (walkthrough, tasks, timetracking)


## Session July 14, 2026 (Focus check safeguard, timeouts, build fixes, submodule alignment)

- [x] Implement Header search input focus check safeguard to prevent query reset race conditions in `Header.tsx`
- [x] Add client-side database query timeout protection in `app/songs/[id]/page.tsx`
- [x] Resolve Next.js compilation/TypeScript errors by wrapping builders in `Promise.resolve` and adding assertions in `app/songs/[id]/page.tsx`
- [x] Fix Vercel preview builds by adding `vercel.json` configuration in `<parent-project>`
- [x] Align submodule branch tracking across all active branches and delete obsolete branches

## Session July 14, 2026 (Media Player UX & E2E Test Lint Fixes)

- [x] Fix TypeScript and ESLint type warnings in `e2e/tests/recording.spec.ts` (untyped page parameters and window assertions).
- [x] Correct `@typescript-eslint/ban-ts-comment` error by adding explanation to `@ts-expect-error` comment.
- [x] Align submodule references and push to remote to trigger Vercel build.

## Session July 14, 2026 (Mobile UI Overflow Fixes for Issue #188)

- [x] Configure `_DEV` environment variables in `.env.local` to resolve private-network Supabase DEV connection
- [x] Fix card constraints on `PlaylistCard` and `PublicPlaylistCard` to prevent horizontal overflow on mobile
- [x] Refactor metadata grid and action buttons in `SongForm` to stack vertically on mobile screens (<640px)
- [x] Refactor `CardContent` subtitle container to use simple block-level `truncate` for reliable responsive sizing
- [x] Add layout constraints (`min-w-0`) to `app/layout.tsx` main grid content and `app/library/layout.tsx` container
- [x] Validate and build locally on port 4188

## Session July 15, 2026 (Add Guaraní and Camino Rojo categories)

- [x] Insert the Guaraní subcategory under the Languages category directly in production database
- [x] Insert the Camino Rojo subcategory under the Lineage & Tradition category directly in production database
- [x] Update database schema setup file `docs/design/db-schema.sql` to include the categories and bump version to v2.7
- [x] Update existing seed/script files (`scripts/random-seeder.mjs` and legacy SQL) with the new categories
- [x] Create GitHub issue #197 / Story 3.4.6 for Public Playlist curation by Gatekeepers/Admins
- [x] Update roadmap documentation (`epic&user stories.md`) and Roles & Permissions table

## Session July 15, 2026 (Part 2) (Implement Public Playlist Curation)

- [x] Check out implementation branch `feat/story-3.4.6-public-playlist-curation`
- [x] Create database migration `20260715173000_gatekeeper_public_playlists.sql` to add `'gatekeeper'` value to the `user_role` enum and define the update RLS policy for public setlists
- [x] Apply and verify the database migration on the remote DEV database
- [x] Update frontend role types (`UserRole`) and `MOCK_USERS` in `hooks/useAuth.tsx` to include `'gatekeeper'` and `'mock-gatekeeper'`
- [x] Update `MockRoleSwitcher.tsx` with a mock gatekeeper option for local development
- [x] Update server actions in `playlistActions.ts` with authorization helper `checkPlaylistModifyAccess` to grant curation capabilities on public playlists to Admin and Gatekeeper roles
- [x] Update frontend components `PlaylistDetailClient.tsx` and `PlaylistDetailHeader.tsx` to enable song addition, removal, reordering, and description editing for curators
- [x] Update `PlaylistPicker.tsx` to display and allow curators to select other users' public playlists
- [x] Seed local development auth and profiles seed files (`01_auth_users.sql` and `02_profiles.sql`) with the gatekeeper user details
- [x] Update consolidated schema document `docs/design/db-schema.sql`
- [x] Write E2E integration tests in `e2e/tests/public-playlist-curation.spec.ts` with self-contained pg setup blocks
- [x] Verify all unit tests and Playwright E2E tests pass successfully
- [x] Push the implementation branch and open Pull Request #200

- [x] **July 16, 2026 (Song Reorganization & Production DB Sync)**
    - [x] Move all songs from `doc/extracted_songs` to `data/extracted_songs` using `git mv`
    - [x] Create Python database sync and PDF compiler script `scripts/prod_songs_2_pdf.py`
    - [x] Fetch all songs from Production DB (read-only)
    - [x] Format songs to clean ChordPro `.cho` files, merging DB and text metadata
    - [x] Write files to `data/extracted_songs/production_db/`
    - [x] Update `.gitignore` to ignore the `production_db/` folder to prevent committing to Git
    - [x] Create Python utility `scripts/compile_songbook.py` utilizing the local `chordpro` CLI tool to generate PDF songbooks

## Session July 26, 2026 (Streamline Tag UX & Universal TagPill Architecture - Issue #210)

- [x] Create universal `<TagPill />` component in `components/ui/TagPill.tsx` supporting `badge`, `filter`, and `selectable` variants with dynamic category colors (`getCategoryColor(slug)`) and database category emojis (`emoji`)
- [x] Create `useTaxonomy()` hook in `lib/hooks/useTaxonomy.ts` returning parent-grouped categories in canonical `CATEGORY_ORDER`
- [x] Refactor `CategorySelector.tsx` on `/songs/add` & `/songs/[id]/edit` to a Hybrid Tag Selector (search filter input, selected tags summary bar with "Clear all", clean parent headers without count numbers, real-time live filtering)
- [x] Refactor `TagSelector.tsx` in Advanced Search Modal to use `<TagPill />` and visual grouped tag dropdown
- [x] Update Song Detail page (`app/songs/[id]/page.tsx`) to select `emoji` in Supabase query and render dynamic `<TagPill variant="badge" />` badges under song titles
- [x] Refactor Homepage Category Cards (`CategoryGrid.tsx`) and Song Cards (`SongCard.tsx`) to use `<TagPill />`
- [x] Enforce neutral gray theme for all Language category headers and language tag pills across the entire application
- [x] Reposition `Languages` to the 6th block in `CATEGORY_ORDER` for a balanced 3-column Explore grid layout
- [x] Add 0ms cached category song count calculation (`song_count`) to `getAvailableCategories()` and `fetchCategoryTree()`, displaying song count badges on filter tag pills
- [x] Verify Next.js production build (`next build`) and 108 unit tests pass cleanly
- [x] Merge `feat/210-streamline-tag-ux` into `main` on both `sacred-fire-songs` and `<parent-project>` and clean up feature branches

## Session July 27, 2026 (Release v1.2.0, VPS Deployment, Live DB Sync, Security Audit, Performance Framework & HTML Reporting)

- [x] Merge Release Please PR #209 & PR #212, publishing release tag **`v1.2.0`** and updating `CHANGELOG.md`
- [x] Deploy `ghcr.io/demeesterroel/sacred-fire-songs:latest` (`v1.2.0`) to VPS (`<prod-stack>` stack)
- [x] Update `engine` submodule pointer in `<parent-project>` to `v1.2.0` (`524f069`) to trigger Vercel production build for `https://app.example.com`
- [x] Perform live database sync from Supabase Cloud to VPS `supabase-prod-db`, restoring 14 new songs, 2 users, and 2 setlists (100% parity across all 252 songs and 12 users)
- [x] Audit and remove hardcoded production database connection strings from `<parent-project>` scripts, moving secrets to `.env.production`
- [x] Update `stacks/scripts/backup-secrets.sh` with 3-phase diff comparison, colorized line diffs, interactive validation prompt, and VPS hostname check (`ubuntu-8gb-nbg1-1`)
- [x] Run live HTTP performance benchmark suite comparing Vercel Edge (`app.example.com`) vs VPS (`prod.example.com`), confirming VPS is 2x to 4.8x FASTER for DB-driven pages
- [x] Configure 10-minute (600s) ISR revalidation on `app/page.tsx` and `app/songs/page.tsx` (`export const revalidate = 600;`) and Traefik `Cache-Control` headers
- [x] Create persistent performance benchmark framework with JSON song fixtures (`testing/performance/benchmark-song-fixtures.json`) and single CLI runner script (`./run-performance-benchmark.sh` / `npm run test:perf`)
- [x] Create automated HTML benchmark report generator (`testing/performance/scripts/generate-html-report.mjs`) compiling dark-mode HTML reports to `testing/performance/reports/index.html`
- [x] Open Pull Requests #213, #214, and #215 on feature branches and merge into `main` per the Verification Rule and Artifact Sync Policy
- [x] Update `engine` submodule pointer in `<parent-project>` to commit `0fec94a`




## Session September 25, 2026 (Server-Seeded Hybrid Auth Fix for Issue #233)

- [x] Analyze Flash of Incorrect Content (FOIC) bug during initial page load for authenticated users
- [x] Investigate and reject client-side only `getSession()` fixes (PR #234) due to CSR traps and Hydration errors
- [x] Write E2E Playwright test `auth-hydration.spec.ts` reproducing the FOUC on authenticated navigation
- [x] Implement Next.js 16 Server-Seeded Hybrid Auth pattern in `app/layout.tsx` to read secure cookies (`supabase.auth.getUser()`)
- [x] Patch `hooks/useAuth.tsx`, `Header.tsx`, and `UserProfile.tsx` to accept and hydrate `initialUser` directly from server
- [x] Record multiple Playwright test recordings demonstrating the before/after behavior
- [x] Push `feat/233-auth-hydration-fix` branch to resolve FOUC entirely natively

## Session September 26, 2026 (Rehearsal Playback & SongCard Hydration Fix for Issue #230)

- [x] Investigate Rehearsal playback issue (#230) and identify unhandled missing signed URLs / orphaned metadata rows
- [x] Create isolated worktree `.worktrees/issue-230` on branch `fix/230-rehearsal-playback`
- [x] Patch `components/song/RehearsalDrawer.tsx` to gracefully handle missing `audioUrl`: disable playback button with tooltip, render "Missing File" badge, and retain delete functionality
- [x] Diagnose Playwright E2E suite failures and identify `<SongCard>` nested `<a>` hydration error
- [x] Refactor `components/home/SongCard.tsx` using modern clickable card pattern with stretched link (`absolute inset-0 z-0`) and pointer event partitioning
- [x] Write new explicit file upload E2E test `Can explicitly upload a file from disk and play it back` in `e2e/tests/recording.spec.ts`
- [x] Generate mock audio fixture `e2e/fixtures/dummy-audio.wav`
- [x] Run both Rehearsal E2E tests (mic recording & disk file upload) against production build and capture video recordings
- [x] Add download button to rehearsal recordings list with cross-origin blob fetch and verify in Playwright E2E suite
- [x] Open Pull Request #236 to merge `fix/230-rehearsal-playback` into `main`

## Session September 27, 2026 (Unified Audio Experience for Issue #237)

- [x] Bootstrapped multi-agent parallel development architecture (UI/UX, Audio State, Data & Navigation subagents).
- [x] Refactor `useAudio()` context to house and persist HTML5 `<audio>` element management globally.
- [x] Hoist `useSongRecordings` fetch logic in `SongDetailPage` to proactively load data.
- [x] Implement dynamic count pill and animated equalizer state on header `Recordings` button.
- [x] Build unified "Source Switcher" Shadcn DropdownMenu with custom dark glassmorphism styling in MiniPlayer.
- [x] Fix top-edge progress bar CSS clipping by implementing a separate visual clipping mask and unclipped interactive hit area.
- [x] Fix double vertical scrollbar layout issue on `SongDetailPage` by removing duplicate `min-h-screen` and `overflow-y-auto`.
- [x] Sanitize terminology: replaced auto-generated "Rehearsal" filenames and placeholders with "Recording".
- [x] Merge subagent branches, resolve React hook order bugs, and adapt Playwright E2E suite to the new UX flow.
- [x] Fix audio pop
- [x] UI recording metadata

## Session September 27, 2026 (Finalizing v1.6.0 Release)
- [x] Fix Audio Hardware Pop (Issue #242) with a 3-second visual countdown
- [x] Implement Recording Metadata UI (Issue #251) for duration and file sizes
- [x] Debug and fix Preview database migrator failing to run on server
- [x] Remove `build:` context blocks from `docker-compose.yml` to enforce GHCR pulling (Issue #253)
- [x] Rename root app Docker image to `sacred-fire-songs-app` to prevent naming collisions (Issue #254)
- [x] Patch `.gitignore` bug swallowing new Supabase `.sql` migration files
- [x] Fix local `scripts/restart.sh` port conflict errors using `fuser`
- [x] Deploy and verify Preview environment

## Session October 8-9, 2026 (Epic 3.6: Administrative Management & Story 3.6.1: User Overview & Contributions)

- [x] Create GitHub Epic #257 (`[Epic 3.6] Administrative Management`) and Story #258 (`[Story 3.6.1] User Overview, Details & Contributions`)
- [x] Create branch `feat/userstory-3.6` and isolated worktree `.worktrees/feat-userstory-3.6`
- [x] Update documentation roadmap: `docs/logbook/epic&user stories.md` (v1.36) and `docs/design/application-analysis&design.md` (v1.33)
- [x] Create Supabase migration `20261009194500_admin_profiles_policy.sql` introducing `public.fn_is_admin()` security definer function and admin read RLS policies on `profiles` and `setlists`
- [x] Update `docs/design/db-schema.sql` to keep single-file setup script in sync
- [x] Define TypeScript data contracts in `lib/admin/types.ts`
- [x] Implement backend queries in `lib/admin/serverQueries.ts` (`checkAdminAccess`, `getAdminUsersList`, `getAdminUserDetails`) with aggregated contribution counts
- [x] Create `components/admin/AccessDeniedNotice.tsx` and `components/admin/AdminHeader.tsx`
- [x] Implement server layout `app/admin/layout.tsx` with server-side role check and access-denied fallback
- [x] Implement Admin Users Overview page `app/admin/users/page.tsx` with client table `AdminUsersTable.tsx` (real-time search, role filter, multi-criteria sorting, stats counters)
- [x] Implement Admin User Detail page `app/admin/users/[id]/page.tsx` and `AdminUserDetailView.tsx` with tabs for created songs, contributed versions, and playlists
- [x] Add Admin Portal navigation entry in `components/common/navigation/UserProfile.tsx` and `components/common/Sidebar.tsx` (only visible when `role === 'admin'`)
- [x] Add comprehensive vitest suite `lib/unit-tests/adminQueries.test.ts` (7 tests covering role verification, list aggregation, and detail mapping)
- [x] Validate TypeScript compilation (`npx tsc --noEmit`) with zero errors
- [x] Verify production build (`npm run build`) compiles all `/admin` routes successfully

## Session October 30, 2026 (Move Song Collection Out of the App Repository)
- [x] Audit references to `data/songs`, `data/extracted_songs`, `data/scripts` and the songbook scripts in code, tests, CI, Docker and docs (none outside `data/` itself)
- [x] Export the collection with full history via `git filter-repo` (18 commits, 357 files) and import it into `../sacred-fire-songs-collection`
- [x] Fix script paths for the new layout, add `README.md` and `.gitignore` in the collection repo
- [x] Remove `data/`, `scripts/prod_songs_2_pdf.py` and `scripts/compile_songbook.py` on branch `chore/move-song-collection-out`
- [x] Drop the collection-specific `.gitignore` rules; keep test fixtures (`supabase/seeds`, `lib/unit-tests`, `testing/unit/tests`, `e2e/fixtures`)
- [x] Bump `application-analysis&design.md` to v1.33 and run the unit suite (385 passed)
- [ ] Push `sacred-fire-songs-collection` to its GitHub origin and merge the branch (awaiting user)

## Session October 30, 2026 (Part 2: Seeded Songs Out, Seeder Coverage, song.feature)
- [x] Move `supabase/seeds/03_*.sql` … `10_*.sql` (221 songs + dependent tags/playlists/recordings seeds) to `sacred-fire-songs-collection/seeds/` with history
- [x] `setup-test-db.mjs`: always seed accounts + random songs; retire `E2E_RANDOM_SEED` (workflow, performance specs)
- [x] Catalogue every song situation in unit, e2e and manual tests
- [x] Rewrite `scripts/random-seeder.mjs`: 20 anchor songs + weighted random templates, artists, versions, recordings per user, favorites, song_views, fixed playlist ids
- [x] Validate seeder in a rolled-back transaction at 10 / 80 / 1000 songs (54 ms for 80, 332 ms for 1000)
- [x] Write `docs/testing/song.feature` (Gherkin catalogue)
- [x] Update design doc (v1.34), e2e overview, e2e README
- [ ] Run the Playwright suite against the new seeder (not run in this session: it wipes the local database)
- [x] Add `scripts/export-random-seed.mjs` + `npm run seed:generate`; check in `supabase/seeds/03_songs_random_generated.sql` (200 songs) so `supabase db reset` still seeds ~200 songs

## Session October 30, 2026 (Part 3: Cucumber Runner Setup for BDD - Issue #263)
- [x] Create isolated git worktree `.worktrees/issue-263` on branch `chore/263-cucumber-runner` from `chore/move-song-collection-out`
- [x] Install `@cucumber/cucumber` and `tsx` as devDependencies in `package.json`
- [x] Create `cucumber.json` targeting `docs/testing/song.feature` with `default` (`@unit or @seed`), `unit` (`@unit`), and `seed` (`@seed`) profiles
- [x] Configure Cucumber support code and custom World in `testing/bdd/support/world.ts`
- [x] Wire smoke step definitions for the initial `@unit @chordProParsing` scenario ("Inline chords in square brackets") and pending stubs for remaining `@unit` (#264) and `@seed` (#265) scenarios in `testing/bdd/steps/smoke.steps.ts`
- [x] Add `test:bdd`, `test:bdd:unit`, and `test:bdd:seed` npm scripts in `package.json`
- [x] Verify `npm run test:unit`, `npm run test:bdd`, and `npm run build` succeed cleanly in under 10 seconds

## Session October 30, 2026 (Part 4: Story 4.2.1 / Issue #18 - Musician Setlist PDF Export)
- [x] Write BDD specification `docs/testing/setlist-pdf-export.feature` (cover headers, pagination, transpositions, directives)
- [x] Write TDD unit tests `testing/unit/tests/pdfExport.test.ts` (12 passing tests)
- [x] Implement PDF generator `lib/export/pdfExport.ts` using `chordsheetjs` and `jspdf` with ceremony firelight styling
- [x] Implement `getPlaylistSongsForExport` server action in `app/actions/playlistActions.ts`
- [x] Add PDF export trigger buttons to `PlaylistDetailHeader.tsx` and `PlaylistContextMenu.tsx`
- [x] Rebase on `origin/main` after song collection migration (#269) and verify full unit test suite (66/66) & production build
- [x] Push commit to PR #220 and verify GitHub Actions E2E checks succeed

## Session October 30, 2026 (Part 5: Story 3.6.1 Review, Bug Fix & Test Pyramid - #258, PR #259)

- [x] Merge `origin/main` (song collection move #269, git guide #260, Cucumber runner #271) into `feat/userstory-3.6`; resolve logbook/.brain/design-doc conflicts by combining both sides
- [x] Review the implementation against the Story 3.6.1 acceptance criteria
- [x] Fix the user detail query: `compositions.artist` → `original_author`, `song_versions.song_id`/`name` → `composition_id`/`version_name` (contribution tabs were always empty); log query errors
- [x] Add per-user activity status, `expert` role (musician status), public playlist counts, "Musician / Expert" filter, separate empty states, `User Not Found` page, accessible tabs/list/account-menu labels
- [x] Extract `lib/admin/userOverview.ts` (pure helpers) and `lib/admin/userQueries.ts` (client-injected queries); `serverQueries.ts` becomes a thin wrapper
- [x] TDD: `testing/unit/tests/adminUserOverview.test.ts` + `adminQueries.test.ts` (moved from `lib/unit-tests`), 48 tests, against the schema-checking `testing/support/fakeSupabase.ts`
- [x] Gherkin `docs/testing/admin-users.feature` (@unit/@seed/@e2e, @adminUsers) registered in `cucumber.json`
- [x] Cucumber steps `testing/bdd/steps/admin-users.steps.ts` + `testing/bdd/support/db.ts` (20 scenarios pass)
- [x] Playwright `e2e/tests/admin-users.spec.ts` (24 passed, 2 skipped on mobile)
- [x] Apply migration `20261009194500` to the local Supabase stack
- [x] Doc sync: design doc v1.37, epic & user stories v1.37, e2e overview v1.5

## Session October 30, 2026 (Part 6: Multi-Language Support i18n - Issue #246)

- [x] Add es, it, ru, qu, fr, pt dictionaries + select-based LanguageSwitcher (I18N-12)

## Session October 30, 2026 (Part 7: Admin UI polish, Stories 3.6.5 / 3.6.6 - #278, #279, PR #259)
- [x] Fix the sticky admin header overlapping the summary cards; move admin pages onto the Library layout (scroll container, title + pill tabs, breadcrumb, LibrarySummary-style cards)
- [x] Stop clipping the focus ring on the filter pickers
- [x] Create issues #275 (invite/create), #276 (suspend), #277 (change role), #278 (sort), #279 (clickable rows) under #257
- [x] Add `components/common/ui/WickSelect.tsx` + `lib/ui/listbox.ts` (listbox picker in the style of the i18n language picker), 6 unit tests
- [x] #278: sort by name Z-A, most/fewest songs, persisted in localStorage (`useSyncExternalStore`), unit + BDD + e2e
- [x] #279: whole user row opens the details (stretched link), e2e
- [x] Doc sync: design doc v1.43, epic & user stories v1.39, e2e overview v1.8, admin-users.feature v1.1
- [x] PR #259 had already been merged into `main` before these commits; moved them to `feat/278-admin-sort-pickers` from `origin/develop` (Gitflow), translated the new sort options into all eight languages (`admin.sort.nameDesc/songsDesc/songsAsc`), and shared the listbox key logic with the i18n `LanguageSwitcher`

## Session October 30, 2026 (Part 8: Gitflow CI/CD Migration — Planning, Epic 5.1)
- [x] Create worktree branch `docs/gitflow-migration-plan`
- [x] Online research: Gitflow (nvie + 2020 note), env mapping, merge strategies, Release Please multi-branch/prerelease, protection & action pinning
- [x] Gap analysis of workflows, repo settings, scripts, tests and docs (found: no PR CI, E2E false green due to missing staging secrets, `deploy-db.yml` deleted but still referenced, `main` allows force-push / no required checks, `--admin` merge in `preview2prod.sh`, wrong image names in `dev2preview.sh`, duplicate unit-test dirs)
- [x] Write plan `docs/plans/2026-10-30-gitflow-cicd-migration.md` (6 phases, pipeline matrix, test pyramid / TDD / BDD strategy, orchestration, open decisions D1–D7)
- [x] Write executable acceptance spec `docs/testing/gitflow-cicd.feature` (test-first, `@ci-contract` / `@script` / `@manual`)
- [x] Add Phase 5 / Epic 5.1 with stories 5.1.1–5.1.14 to `docs/logbook/epic&user stories.md` (v1.37)
- [x] Owner decisions D1–D7 recorded in the plan (v1.2); tick work already done (develop + default branch, main ruleset, #302, #305, #273)
- [x] Create GitHub issues for Epic 5.1 via `scripts/setup_github_roadmap.py` (masterplan-orchestrator): #280 master, #281–#286 phases, #287 Task 5.1.0, #288–#301 stories; #267 moved under #288; #274 blocks #294
- [x] Plan PR #308 into `develop`
- [ ] Phase 0 onwards: implementation, one PR into `develop` per phase

## Session October 30, 2026 (Part 9: PDF footer QR code #303 & PDF reuse cache #304)
- [x] Footer shows only the site host + 1 cm QR code to the page's song (`footerSiteLabel`, `songPageUrl`, `QR_SIZE_PT`)
- [x] Fix continuation pages missing the song URL (QR now on every page of a song)
- [x] `lib/export/pdfCache.ts`: SHA-256 fingerprint, `getOrCreatePdf`, IndexedDB store per user + playlist, cleared on sign-out
- [x] TDD: `pdfExport.test.ts` (+6), `pdfCache.test.ts` (17); QR decoded from a rendered 300 dpi PDF
- [x] Docs: Stories 4.2.3/4.2.4, design doc 1.43, `setlist-pdf-export.feature`

## Session October 30, 2026 (Part 10: Gitflow Phase 0 — Spec & Test Harness, #287)
- [x] Record owner decisions D1–D7 in the plan (v1.2), tick work done in the orchestrator session; merge plan PR #308 into `develop`
- [x] Branch `chore/287-gitflow-ci-harness` from `origin/develop`
- [x] `testing/support/workflowContract.ts` + Vitest `testing/unit/tests/ci/workflowContract.test.ts` (9 tests green)
- [x] Cucumber profile `ci` + `testing/bdd/steps/gitflow-cicd.steps.ts` (`npm run test:bdd:ci`: 1 passed, 11 pending, 11 failed — expected red)
- [x] bats `testing/scripts/start-issue.bats` (`npm run test:scripts`: 6 pass, 1 skip)
- [x] `npm run lint` / `npm run typecheck`; baseline recorded (tsc clean, eslint 118 errors / 128 warnings)
- [x] Doc sync: plan v1.3, design doc v1.46 (§6.6), testing README
- [ ] Finding for Phase 1 (task 1.4): `vitest run` also collects Playwright specs in `e2e/` + `testing/e2e/` (17 files fail to load)

## Session October 31, 2026 (Gitflow Phase 1 — CI Quality Gate, #282, PR #310)
- [x] Merge Phase 0 PR #309 into `develop`
- [x] Investigate E2E target: cloud staging/prod Supabase projects are paused; owner chose a self-hosted E2E Supabase prepared outside this repo (private network only); then owner deferred all E2E work (Story 5.1.2)
- [x] `ci.yml`: lint (ratchet `--max-warnings 182`), typecheck, unit, bdd, build, pipeline (actionlint, shellcheck, bats, strict `test:bdd:ci-gate`)
- [x] One unit-test tree `testing/unit/tests/` (removed `lib/unit-tests/`, stale `testing/e2e/tests/`); Vitest `include` restricted (286 tests)
- [x] Wire `setlist-pdf-export.feature` with pending stubs; `ci-gate` profile (6/6)
- [x] SHA-pin all actions, top-level permissions, Dependabot → `develop`
- [x] Fix shellcheck/actionlint findings; ESLint ignores `.worktrees/**`
- [x] Docs: CLAUDE.md, git-workflow v1.2, e2e overview v1.9, design doc §6.6, plan v1.4, epic stories; issue #288 body aligned with D4
- [x] Required checks on the `main` ruleset + classic protection removed (applied by the owner; agent was blocked by the permission classifier)
- [ ] Deferred: Story 5.1.2 (E2E fail-closed, secrets, docker gating), rollout of the E2E database, CI access to it

## Session October 31, 2026 (Part 2: Reorganize scripts/ into cicd/, db/, dev/, #274)
- [x] Branch `chore/274-reorganize-scripts` from `chore/282-gitflow-quality-gate` (PR #310)
- [x] TDD: `testing/scripts/scripts-layout.bats` written red (4/6 failing), green after the move
- [x] `git mv` into `scripts/cicd/` (start-issue, restart, dev2preview, preview2prod, run-performance-benchmark, setup_github_roadmap.py, story-sync scripts + `lib/parseStories.mjs` from `.claude/scripts/`), `scripts/db/` (run-migrations, setup-test-db, random-seeder, export-random-seed, clone-prod-to-staging, supabase_rate_limits), `scripts/dev/` (generate-icons, debug_chordpro, test_chord_parsing)
- [x] Fix root resolution inside moved scripts (`../..`, `parents[2]`), usage strings and misnamed headers; `restart.sh` and `run-performance-benchmark.sh` now cd to the repo root (`npm run test:perf` pointed at a missing root file)
- [x] Update references: `package.json`, `Dockerfile.migrator`, `e2e/global-setup.ts`, `.claude/settings.json`, `.claude/commands/sync-stories.md`, `parseStories.test.mjs`, `start-issue.bats`, `ci.yml` shellcheck glob (`scripts/*/*.sh`), e2e README/perf spec, BDD db support, seed SQL header, `gitflow-cicd.feature`
- [x] `scripts/README.md`; docs: design doc v1.48, git-workflow v1.3, development-workflow v1.1 (header added), e2e overview v1.10, song.feature v1.1, plan v1.5
- [x] Verified: lint (182 warnings, cap unchanged), typecheck, unit 286, BDD unit, bats 13 (1 skip), ci-gate 6/6, build, shellcheck, actionlint, `npm run seed:generate`

## Session October 31, 2026 (Part 2: Gitflow Phase 2 — Branch & PR Policy, #283)
- [x] Merge #318 (scripts reorg #274 + task 1.9 docs, stranded on the old Phase 1 branch) into `develop`; delete `chore/282-gitflow-quality-gate`
- [x] 2.4 `start-issue.sh` type + issue-number validation (bats red → green, 9/9)
- [x] 2.6 `dev2preview.sh`: `sacred-fire-songs-app` names, metadata-action tag sanitising (no lowercasing), `--dry-run`, refuses `main`/`develop` (bats 5/5)
- [x] 2.5 `scripts/cicd/lib/prPolicy.mjs` + `pr-lint.yml` (`pr-policy`), Vitest 44 cases, Cucumber @story-5.1.5 steps; `ci-gate` 16/16
- [x] 2.1 rulesets as code `.github/rulesets/main.json` + `develop.json`, contract test `rulesets.test.ts`
- [x] Skipped bats guard against `gh pr merge --admin` (task 4.7, Phase 4 approval)
- [x] Docs: git-workflow v1.4, design doc §6.6, plan v1.6, epic statuses, CLAUDE.md, scripts/README.md
- [ ] Owner: apply `.github/rulesets/develop.json` (POST) and `main.json` (PUT, adds `pr-policy`)

## Session October 31, 2026 (Part 3: Gitflow Phase 3 — Staging CD from develop, #284)
- [x] Verify owner-applied rulesets (`main` 12237277, `develop` 26249878); close Story 5.1.4 (#292)
- [x] Investigate access: public SSH (key-only) reachable from runners; staging web reachable on a private network only; preview stack has a migrator; the server stack had uncommitted preview + prod compose drift (prod runs `-app:v1.6.0`)
- [x] Rewrite @story-5.1.7 scenarios for the SSH forced-command design (red → green, `ci-gate` 18/18)
- [x] `docker.yml`: build on `develop`, short SHA on push, remove `:latest`
- [x] `deploy-staging.yml`: workflow_run after develop build, `environment: Staging`, pinned host key, only `deploy develop <sha>`
- [x] Server deploy script outside this repo (bats 8/8, shellcheck), preview `IMAGE_TAG`, prod compose = running state
- [x] D6: Vercel tokens removed from `performance.yml`
- [ ] Owner: merge the private-infrastructure change; server rollout; `Staging` environment + secrets; first deploy
- [ ] Deferred: 3.4 nightly E2E/k6 (private network), app-level Vercel code

## Session October 31, 2026 (Part 4: Fix New Playlist auth redirect, #321)
- [x] Issue #321, branch `fix/321-playlist-add-auth-redirect`
- [x] RED: unit test for `useAuth` first-render `loading`; e2e spec reproduces redirect to `/`
- [x] `useAuth`: `loading` starts `true` when no server user is passed (`undefined`), stays `false` for server user / server guest
- [x] `/library/playlists/add`: server-side auth guard with `next=`, client form `CreatePlaylistForm`
- [x] Audit `useAuth()` call sites; design doc §6.7, lint cap 182 → 181
- [ ] Follow-up: fix stale selector in `e2e/tests/auth-hydration.spec.ts`; add `next=` to `SongForm` guest redirect
- [ ] Owner: OK to merge PR into `develop`, then verify on <staging-app>

## Session November 3, 2026 (Public-repo isolation)
- [x] Security scan: tree, history, secrets, environments
- [x] Remove `deploy-staging.yml` and tracked `graphify-out/`; scrub deployment names to placeholders
- [x] `performance.yml` without default target; preview repro spec skips without `PREVIEW_URL`
- [x] `scripts/dev/isolation-guard.sh` + `.githooks/{pre-commit,commit-msg}` + Claude Code hook + `isolation` CI job
- [x] Canonical root `AGENTS.md`; `CLAUDE.md` imports it; `GEMINI.md` symlink; `.agents/AGENTS.md` removed
- [x] Story 5.1.7 contract scenarios rewritten (images only, no SSH, no deployment environment)
- [ ] Owner: set `ISOLATION_DENYLIST` secret, add `isolation` to the required checks, remove the deployment environments
- [ ] History rewrite of the public repo (owner decision taken; separate step)

## Session November 3–4, 2026 (Test credentials, per-role E2E passwords, local E2E green)
- [x] #336: `setup-test-db.mjs` no longer seeds shared test DBs with the public seed password; LAN IP moved to `ALLOWED_DEV_ORIGINS`
- [x] #337: per-role E2E passwords (`E2E_PASSWORD_<ROLE>`, `passwordFor()` fallback to `NEXT_PUBLIC_DEV_TEST_PASSWORD`) + unit test
- [x] Epic #338 (#339–#346): full local E2E suite green on `develop` (162 passed, 6 skipped) via #347
- [x] #347 app fix: `RehearsalDrawer` invalidates `song-recordings` after save/delete
- [x] #347 config: local `DATABASE_URL` default, `@headed` grep split, `E2E_FORCE_HEADLESS`; lint cap 202
- [x] #348: isolation guard passes commits without added lines (message-only amend, deletion-only); bats contract tests
- [x] Profile and playlist item access rules: migration `20261106120000`, `public_profiles` view, `fn_can_edit_setlist`, `db-schema.sql` installs cleanly (v2.8), `@seed` role scenarios in `access-policies.feature`
- [ ] Owner: per-role E2E password secrets in CI; release v1.7.0 (`develop` → `main`)
- [ ] Follow-up: offline navigation shows "page not found" instead of an offline message

## Session November 4, 2026 (Part 2: Offline navigation fallback, #353)
- [x] Reproduced: offline client navigation → Next.js "Failed to fetch RSC payload, falling back to browser navigation" → browser error page (service worker had no fetch handler)
- [x] `public/sw.js`: stores `public/offline.html` on install; answers GET page navigations only while offline; online path stays native
- [x] `public/offline.html`: self-contained, 8 languages from `offline.*` keys, Retry + auto-reload on `online`
- [x] Unknown song id: `lib/songs/fetchSong.ts` with `.maybeSingle()` → "Song Not Found" instead of a load error
- [x] Test pyramid (#262): vitest + Cucumber @unit via Node `vm` harness (35 checks), 2 Playwright journeys; full desktop E2E 87 passed
- [x] Docs: `docs/testing/offline.feature`, design doc 1.53, stories 1.47 (Story 4.5.1 [Partial]), e2e overview 1.13
- [ ] Owner: review PR, verify offline page on a phone; Story 4.5.1 second scenario (cached songs offline) open

## Session November 4, 2026 (Part 3: Private Song Sharing, DRM-lite & Singer Attribution)
- [x] Schema migration: `20261104160000_recording_sharing_and_attribution.sql` extending `user_recordings` with `is_public`, `singer_consent_confirmed`, `singer_profile_id`, `singer_name`, `singer_email`; created `recording_shares` table with cascade delete and foreign keys
- [x] Search RPC `search_users_for_sharing(search_term)` and hardened RLS policies on `user_recordings`, `recording_shares`, `storage.objects` (rehearsals bucket), and `profiles`
- [x] Synced `docs/design/db-schema.sql` (v2.8)
- [x] Backend server actions in `lib/actions/rehearsal.ts`: `shareRecording`, `unshareRecording`, `publishRecording`, `unpublishRecording`, `updateSingerAttribution`, `getRecordingDownloadUrl`, `searchUsersForSharing`
- [x] DRM-lite security: shared recipients cannot download audio (action-level rejection & hidden UI controls) and cannot reshare
- [x] Singer consent disclaimer: mandatory confirmation checkbox in `RecordingPublishModal` before transitioning private recordings to public
- [x] Singer attribution & musician profile: `RecordingAttributionModal`, `UserProfileView`, and route `/users/[id]` displaying musician badges and public attributed recordings; graceful fallback for unregistered singers
- [x] Integrated into `components/song/RehearsalDrawer.tsx` (`SortableRecordingItem` badges, DRM enforcement, modal hooks, query invalidations)
- [x] i18n key parity: added `recording.sharing.*`, `recording.publish.*`, `recording.attribution.*`, `user.profile.*` in all 8 locales (`en`, `nl`, `es`, `fr`, `it`, `pt`, `qu`, `ru`) — 73 unit tests passed
- [x] Testing: 12 Vitest unit tests (`testing/unit/tests/recordingSharing.test.ts`), 7 BDD scenarios (`docs/testing/recording-sharing.feature`), typecheck clean (`npx tsc --noEmit`), lint clean (201 warnings <= 202 cap)
- [x] Docs & plans: `docs/plans/2026-11-04-private-song-sharing-and-recording-attribution.md`, stories v1.49, design doc v1.54 (plan removed after implementation)

## Session November 5, 2026 (Epic 5.1: promotion develop → main, #297)
- [x] Live status check of Epic 5.1; closed #288, #291, #295 (owner-approved)
- [x] Owner decision: CI + image delivery in this repo, any deployment (CD) outside it; Story 5.1.8 re-scoped
- [x] Spec first: `@story-5.1.8` scenarios rewritten (release images, no `deploy*` workflow, promotion script); `@deferred` tag; 5.1.8 added to strict `ci-gate`
- [x] `scripts/cicd/develop2main.sh` replaces `preview2prod.sh`: PR `develop` → `main`, merge commit, owner confirmation, Release Please PR, `vX.Y.Z` images; no `--admin`
- [x] bats: `develop2main.bats` (stubbed `gh`), `--admin` guard un-skipped (Story 5.1.6 complete)
- [x] Docs: design doc 1.57, stories 1.53, git-workflow guide 1.7, scripts README
- [x] PR #422 merged into `develop` (owner)
- [x] #298: `back-merge.yml` (push `main` → PR `main` → `develop`, PAT, fail closed, conflict label, no self-merge); contract scenarios in `ci-gate`; docs
- [x] PR #423 merged (owner); #299 code deliverables ticked, end-to-end hotfix check moved to the 5.1.14 dress rehearsal (owner decision)
- [x] #300: `development-workflow.md` 2.0, Gitflow PR template, `/start-story` + `/sync-artifacts` + README aligned; `@story-5.1.13` documentation contract in `ci-gate`
- [ ] Owner: confirm changes to the global ship triggers in the private `~/.claude/CLAUDE.md` (merge = into `develop`; release = `develop2main.sh`)
- [ ] Next: 5.1.14 dress rehearsal (#301, incl. hotfix); 5.1.2/5.1.11 once CI access to a private E2E database and its secrets are in place

## Session November 4–5, 2026 (Story 4.6.6: share notifications, #373)
- [x] Migration `20261104190000_recording_share_notifications.sql`: `notifications` inbox (trigger-created only, recipients may only set `read_at`), `recording_shares.email_sent_at`, `profiles.email_notifications`, `claim_recording_share_email` RPC (idempotent, owner-only); `docs/design/db-schema.sql` v3.0
- [x] Header bell (`NotificationBell`) with unread badge, "Mark all as read", 60 s polling; Settings → Preferences "Email notifications" switch
- [x] Transactional email via `nodemailer` (`SMTP_*`, `SITE_URL`; skipped when no SMTP host, never blocks the share); footer links to `/account/settings?tab=preferences` (`?tab=` opens the matching settings tab)
- [x] Recording permalink `/recordings/[id]` → `/songs/:id?recording=:id` (version, Recordings tab, highlighted row); "Copy link" in the ⋯ menu with an owner-only hint; guest sign-in keeps `?recording=`; no drag-handle gap for shared rows
- [x] Spec first: `docs/testing/share-notifications.feature` (3 `@unit`, 5 `@seed` + outline), Vitest `shareNotifications`, `recordingLink`; 8 locales; lint cap 202 → 201
- [x] Seed audio: `heartbeat-of-the-earth.mp3` (90 s) added; `seed:audio` stores each file's real duration; #371 implementation plan removed
- [x] Follow-up `fix/373-recording-not-found`: unopenable recording links show "Recording Not Available" (same copy for no access, unknown and malformed ids; `NotFound` takes optional keys), design doc 1.58
- [ ] Open: #372 (DRM-lite stream route), #420 (personal reordering of shared recordings); pre-existing `docs/design/db-schema.sql` fresh-install failure at `idx_compositions_is_public_true`; emails use the default locale until profiles store a language

## Session November 5, 2026 (Epic 6.1 UX v2, Wave A, #375)
- [x] Integration branch `feat/ux-v2`; story PRs squash-merged after green CI + cross-review by a different Claude model (UXD-6)
- [x] #385 type scale + tokens (PR #429), #417 E2E fixture teardown (#430), #392 (#435), #407 (#437), #391 song meta lines (#438), #390 reader toolbar (#440), #406 real 404 (#433)
- [x] #410 GuestGate on every members-only screen, guest read of public takes needs singer consent (#439)
- [x] #398 one name, Practice (#436); #396 mini player only after play (#434); #386 compact song rows (#441)
- [x] #399 My takes / Shared with me / Public takes (#442); #387 readable labels, axe contrast test (#443); #400 take status in words (#444)
- [x] Decisions UXA-006…018 in `docs/ux-research/ux-v2-decisions.md`, owner checklist in #431; validation script `docs/ux-research/ux-v2-validation.md`
- [x] Wave A sync: lint cap 201 → 188, palette baseline 2535, UXA-010 now needs owner confirmation
- [ ] Next: preview build `ux-v2-preview`, Wave B (#388, 393, 401, 402, 403, 408, 411, 413, 414), Wave C, #418 last
- [ ] Follow-ups: hard-coded English toasts in `useToggleFavorite`; guest Listen list for consented takes (UXA-012); admin/auth/settings pages not axe-covered; unused `YouTubeEmbed.tsx`; native-speaker check qu/ru

## Session November 5, 2026 (Epic 6.1 UX v2, Wave B, #375)
- [x] #388 (PR #447), #408 bottom bar Home · Search · Library (#446), #411 guest song draft kept through sign-in (#450), #401 take actions bottom sheet (#448), #413 recent searches + category chips (#451)
- [x] #393 sticky Practice · Playlist · ♥ action bar on the song page (#449), #414 Add to playlist bottom sheet with check marks (#452)
- [x] #402 Share dialog explains who can be found and what a private song does (#453), #403 Shared with me page, "n new" entries, mark read on Practice (#454)
- [x] Decisions UXA-019…029, owner checklist #431 updated; validation script sections per story
- [x] Wave B sync: lint cap 188 → 177, palette baseline 2252; UX capture scripts look seeded song ids up by title (ids change on every reseed)
- [ ] Next: preview build `ux-v2-preview`, Wave C (#389, 394, 395, 397, 404, 405, 409, 412, 415, 416), #418 last
- [ ] Follow-ups: native-speaker check qu (share, shared-with-me copy) and nl/qu action-bar labels; concurrent tabs can add a playlist item twice (no unique constraint); Library sub-pages use h2 while Shared with me has h1; pre-existing security finding on member search reported to the owner privately

## Session November 6, 2026 (Epic 6.1 UX v2, Wave C, #375)
- [x] #389 unfinished features hidden (#456), #394 auto-scroll and transpose in the reader toolbar (#459), #395 version switch (#464), #397 calm player (#458), #404 recording meter (#460), #405 publish dialog consent and guest public takes (#465), #409 auth pages (#457), #412 guest Home (#462), #415 Add Song preview (#463), #416 New Playlist line (#461), #418 accessibility audit (#471)
- [x] All 34 stories on `feat/ux-v2`: Wave A 14/14, Wave B 9/9, Wave C 11/11
- [x] Decisions up to UXA-053, owner checklist #431 updated; validation script sections per story; lint cap 158, palette baseline 1721
- [x] Whole Playwright suite on a fresh build of `feat/ux-v2`: 274 passed, 5 skipped, 0 failed
- [ ] Owner: phone validation on the preview, decisions in #431, sign-off of `feat/ux-v2` → `develop`
- [x] Owner: manual VoiceOver / TalkBack pass (`docs/ux-research/2026-11-06-a11y-audit.md` section 5) validated by the owner (recorded Nov 15, 2026); #418 closed
- [ ] Follow-ups: Quechua native check, Songs / Add Song / Edit nest a second `main`, focus after deleting a song far down the list lands off-screen, `useDeleteSong` English alert, `useToggleFavorite` English toasts, `npm run test:bdd:ci` has 3 failing scenarios about `e2e.yml` and `docker.yml` (not part of CI)

## Session November 6, 2026 (Epic 6.1 UX v2, validation round 1, #375)
- [x] Fix 1 auto-scroll only when the lyrics run below the fold; fix 2 expanded meta line; fix 3 one focus style for text fields; fix 4 suggestions panel in the page flow; fix 5 search options on tokens and category names; fix 6 translated hook feedback and Settings intro; fix 7 song flags across versions (migration + page follows the version shown)
- [x] Tests per fix (unit, component, BDD unit, Playwright), before/after screenshots at 390 px light and dark, validation script section, UXA-054…060, db-schema v3.3
- [x] Lint cap 158 → 157, palette baseline 1721 → 1564
- [ ] Owner: re-run the *Validation round 1* section of `docs/ux-research/ux-v2-validation.md` on a phone; decide whether to apply `20261106180000_recompute_song_flags.sql` where data is older than the any-version rule
- [ ] Follow-ups: server-action error strings shown as toasts are still English; `PlaylistDetailHeader` still has palette classes outside its edit fields

## Session November 7, 2026 (Epic 6.1 UX v2, review round on validation round 1, PR #474, #375)
- [x] B1 press on a song under the open suggestions opens that song (close on click); H1 desktop column keeps its scroll position (sticky slot, no `scrollIntoView`); H2 auto-scroll fold = lyric text above the fixed bars; M1 tools sheet closes when empty, focus to A+; M2 one focus cue per field (`.field-composite`, selects, `<Input>`); M3 tag counts AA; M4 localised error toasts (`lib/errors/actionError.ts`); M5 Search options one column on phones; M6 chord token rule in JS and SQL (+ BOM, U+0085); L4, L6, L7
- [x] Parity test SQL versus JS runs in an in-memory Postgres (PGlite, new devDependency), so it also runs in CI
- [x] Palette baseline 1564 → 1559; lint cap stays 157 (157 warnings)
- [ ] Owner: decide whether lower case, German and solfège chord spellings (`[am]`, `[Hm]`, `[Re]`) should count as chords (UXA-066)
- [ ] Follow-ups: auth forms still show the authentication service's message; `qu` has the generic sentence for every `errors.*` key; the song page button still says "Add to Liked Songs"; two nested `<main>` elements on some pages

## Session November 7, 2026 (Epic 6.1 UX v2, validation round 2, batch 2, #375)
- [x] Items 1 to 15 (Sign In button, floating +, heading size, counts in parentheses, version links, full title, neutral desktop buttons, recording wording and the Your recordings card, Screen stays on switch, one song menu, Terms and Privacy pages, own drafts, favourites term, one `<main>`)
- [x] Items 16, 17, 19, 20, 22 (first part) applied from the other thread's patch; 18, 21 and 22 (second part: auth and form errors by code) done here
- [x] Tests first per fix, before/after screenshots, validation script section 16 checks, UXA-068, feature file `ux-v2-validation-2.feature`
- [x] Lint cap 157 → 143, palette baseline 1559 → 1507
- [ ] Owner: approve the Terms and Privacy wording (remove the Draft note), decide the open points listed in the pull request
- [ ] Owner: set `OPERATOR_NAME` and `OPERATOR_CONTACT_EMAIL` on every server that runs the image
- [ ] Follow-ups: native-speaker check (Runasimi uses English for the legal text and a loanword for "recording"), real iPhone check of the empty-space tap, `docs/design/screens` mockups for the song page and Library, `/auth/error` prints the `error` query parameter, the `?status=draft` list still shows every draft to an admin

## Session November 7, 2026 (Epic 6.1 UX v2, validation round 2, review of PR #477)
- [x] Auth pages: messages by code; auto-scroll with the menu open; version switch and recording link; My Drafts list; Runasimi coverage; `.env.example`; draft banner button; chord-like labels; right-click on plain text; unused message and starter component removed
- [ ] Owner: Runasimi native-speaker check; approve the Terms and Privacy wording
- [x] Favourites lookups filter on the owner (admin saw 6 on the card and an empty list)
- [x] Remove Vercel Speed Insights; privacy text: operator access to stored data
- [x] Write rules for profile fields, categories, playlists and song versions: migration `20261106130000`, trigger `trg_guard_profile_fields`, column privileges on `setlists` and `song_versions`, `db-schema.sql` v2.9, `access-policies.feature` v1.1 (104 `@seed` scenarios).

## Session November 10, 2026 (profile e-mail privacy)
- [x] Other members are read through `public_profiles` (new `is_musician` column): Listen tab, share and singer dialogs, `/users/:id`, shared-with-me list
- [x] User search matches a name or a complete e-mail address and returns names only; singer address readable by the take's owner only (`own_recording_singer_emails`)
- [x] Sharer named by profile name or *Unnamed member* (`user.unnamed`, 8 locales); migration `20261110120000`, `db-schema.sql` v3.6, `access-policies.feature` v1.2 (new `@seed` scenarios)

## Session November 10, 2026 (Story 6.1.36, #488, Home grid)
- [x] Recently added in the /songs and category grid: 10 songs row by row, 5 on a phone; titles, category headings, links and labels on one 16 px inset; Home padding as /songs
- [x] E2E `ux-v2-home-grid.spec.ts` (390, 768, 1280 px), feature `ux-v2-home-grid.feature`, before/after screenshots

## Session November 11, 2026 (Story 6.1.36, #488, owner review)
- [x] Section labels at the x of the search field; members get the guest layout with Your library on top
- [x] Your library: six personal counts (New songs out; Your recordings, Shared with me, Shared by me in), two groups of three on the content columns
- [x] New page Shared by me (`/library/shared-by-me`), GuestGate `sharedByMe`, 5 keys in 8 locales
- [x] One dark background: `bg-bg` on /songs, /library and /admin
- [x] Validation: no "Shared with me" row on the Library pages; "Your recordings" counts the songs that /songs?myRecordings=true lists
- [x] Validation: Playlists and Smart rows lose their leading icon, so all five Library tabs start their rows at the same x, 16 px in like /songs
- [x] E2E home grid (member layout, Shared by me count, dark background), unit tests for the summary and the grouping, docs

## Session November 11, 2026 (#492, no delete button on song rows)
- [x] Song rows (`SongCard`) have no delete button; `/songs` has no delete flow; deleting stays in the song page's ⋮ menu
- [x] Unit test (`SongCard.test.tsx`), E2E (`ux-v2-song-rows.spec.ts`, admin), feature `ux-v2-song-rows.feature` 1.1, test matrix SONG-08; lint cap 141 → 140


## Session November 11, 2026 (privacy, share e-mails claimed by the server)
- [x] Migration `20261111120000_share_email_server_claim.sql`: `claim_recording_share_email` takes the owner and only `service_role` may execute it
- [x] Server-only client `createAdminClient()` (`lib/supabase/admin.ts`, `SUPABASE_SECRET_KEY`); `sendRecordingShareEmail` passes the signed-in user as owner
- [x] `.env.example`, `docker-compose.yml`, fresh-install schema 3.7, design doc 2.09, feature `share-notifications.feature` 1.2
- [x] Unit tests (action, admin client), `@seed` scenario (signed-in user cannot run the claim)

## Session November 11, 2026 (#490, play recordings from a singer profile)
- [x] Plan `docs/plans/2026-11-11-profile-recording-playback.md`
- [x] `fetchMusicianProfile` signs each recording file with the viewer's session; `lib/users/profileRecordings.ts`
- [x] `ProfileRecordingRow`: 44 px ▶/❚❚ through the shared audio player, row opens the song with that take; keys `user.profile.play` / `user.profile.pause` in 8 locales
- [x] Tests: Vitest/RTL, `@unit` feature `ux-v2-profile-playback.feature`, E2E `ux-v2-profile-playback.spec.ts`; docs (design doc 2.10, epics 1.97 story 6.1.37, member guide 0.20, E2E overview 1.23)

## Session November 11, 2026 (local sample audio)
- [x] `npm run seed:audio` fills only takes whose file is missing (`--force` replaces all), retries storage time-outs; unit test `uploadSampleRecordings.test.ts`

## Session November 11, 2026 (Story 6.2.1, #504, songbook data model)
- [x] Migration `20261111150000_songbook_data_model.sql`: catalog columns on `compositions` / `song_versions`, tables `songbooks`, `song_version_sources`, `song_translations`, RLS (read follows the song, admins write), column privileges
- [x] `@seed` feature `songbook-data-model.feature` (18 scenario definitions: 15 scenarios and 3 outlines; 25 executed scenarios), unit test `schemaSongbookTables.test.ts`
- [x] `db-schema.sql` v3.8 (fresh install verified), design doc 2.12, epics 1.98 (Epic 6.2 + story 6.2.1), `types.ts`, `docs/guides/importing-songbooks.md`
- [x] Cross-review by another Claude model (orchestrator, #498)
- [x] Review fixes (PR #527): `trg_guard_catalog_slug` / `trg_guard_catalog_source_id` (only service role and admins set catalog keys), keys without surrounding spaces, lowercase translation languages, `song_version_sources.songbook_id` `on delete restrict`, guide: explicit increasing `created_at` and a write-rights table; `@seed` scenarios for the guards, ordering and runtime privileges

## Session November 11, 2026 (Story 6.2.10, #513, songbook source line)

- [x] Failing tests first: formatter, component, `fetchSong` select, BDD `ux-v3-songbook-source.feature`
- [x] `lib/songs/versionSources.ts`, `components/song/SongSourceLine.tsx`, `fetchSong` embed, song page, 5 keys in 8 locales
- [x] Docs: design doc 2.16, epics 2.02 (story 6.2.10), guest guide 0.26, member guide 0.23
- [x] Cross-review by another Claude model (orchestrator, #498)
- [x] Review fixes (PR #531, Nov 12): one `song_version_sources` embed (`SONG_SELECT`, guard test, `primarySource()` for #530), `@seed` contract on the real select, page notation (`pp.`, `A-12`, importer prefixes), original-title normalisation, `sortSources` tie-break and locale, plural list label (`song.source.labelMany`), es `pág.`, fr no-break space, epic doc acceptance criteria, renumbered docs after merging `feat/ux-v3`

## Session November 13, 2026 (Story 6.2.11, #514, songbook pages)

- [x] Failing tests first: page order and grouping (`songbookPage.test.ts`), selects, components, route files, BDD `ux-v3-songbook-pages.feature`
- [x] `lib/songbooks/*`, `components/songbooks/*`, `app/songbooks/*`, Library tab, source line link, 8 keys in 8 locales
- [x] Real page checked against the local API with temporary data (removed again): found and fixed the URL-encoded book id
- [x] Docs: design doc 2.25 (§6.21), epics 2.11 (story 6.2.11), guest guide 0.32, member guide 0.30, user guide 2.10, e2e overview 1.25
- [ ] `qu` copy for the songbook pages needs a native check
- [x] Cross-review findings fixed (roman page order, merged-anchor highlight, page column, tab title, wording); merged `feat/ux-v3`
- [ ] Cross-review by another Claude model (orchestrator, #498)

## Session November 13, 2026 (Story 6.1.38, #534, role badge on a profile)
- [x] Plan `docs/plans/2026-11-13-role-badges.md`
- [x] Migration `20261113120000_public_profiles_role.sql`: `public_profiles.role`, NULL for a guest; `db-schema.sql` v3.9
- [x] `RoleBadge` + `lib/users/roleBadge.ts` (admin Shield, gatekeeper KeyRound, expert Award, musician Music, member UserCheck; labels `admin.role.*`); `user.profile.verifiedMusician` / `user.profile.member` removed from 8 locales
- [x] Tests: `@unit` feature `ux-v2-profile-role-badge.feature`, Vitest/RTL `roleBadge.test.tsx`, `@seed` role scenario in `access-policies.feature` (v1.3), E2E `ux-v2-profile-role-badge.spec.ts`; docs (design doc 2.15, epics 1.99)
- [x] Cross-review by another Claude model; review fixes (seed column list, guest/member role scenario, e2e naming)

## Session November 13, 2026 (privacy, placeholder addresses for seeded accounts)
- [x] Seeds, E2E fixtures, BDD steps, UX script, feature files (admin-users v1.2, song v1.4), mockups and CHANGELOG use `<role>@sfs.example` and placeholder names
- [x] `scripts/db/rename-seed-accounts.mjs` + `npm run seed:rename-accounts` + `scripts/README.md` row; unit test `renameSeedAccounts.test.ts`
- [x] Local stack converted; tsc, lint (137), Vitest, BDD unit + seed and the admin-users / role badge / auth E2E specs green

## Session November 13, 2026 (sync develop into feat/ux-v3)
- [x] Merge `origin/develop` into `feat/ux-v3` with a merge commit (PR `chore/sync-develop-into-ux-v3`); doc conflicts resolved keeping both sides, develop's clashing version rows renumbered
- [x] Role badge migration `20261113120000_public_profiles_role.sql` checked in the shared local database
- [ ] Follow-up: `feat/ux-v3`-only tests and fixtures still use the old seed addresses (develop uses `<role>@sfs.example`)
## Session November 13, 2026 (#564 / #565, Private and No artist)
- [x] `@unit`/`@e2e` feature `ux-v2-private-and-no-artist.feature`; Vitest `privateAndNoArtist.test.ts`, `songMetaNoArtist.test.tsx`; song-rows/meta tests now expect "No artist"
- [x] 8 locales: song-visibility labels say Private (filter, empty state, song form "Save as private", status, `/terms` and `/privacy`); new `song.noArtist`; `admin.detail.unknownArtist` = No artist
- [x] `songAuthors()` falls back to `song.noArtist`; song menu subtitle without "by"; "No artist" is plain text in `SongMetaLines`
- [x] E2E `ux-v2-private-and-no-artist.spec.ts` (fixture `NO_ARTIST_FIXTURE_IDS`, removed in global teardown); `search.spec.ts` skips "No artist"
- [x] Docs: design doc 2.16, user guide 2.4, member guide 0.21, glossary 0.7, E2E overview 1.25

## Session November 13, 2026 (#574, /explore redirect)
- [x] `redirects()` in `next.config.ts`: `/explore` → `/songs`, permanent, query kept
- [x] Tests: feature `ux-v2-explore-redirect.feature`, Vitest `exploreRedirect.test.ts`, E2E `ux-v2-explore-redirect.spec.ts`; `ux-v2-bottom-bar.spec.ts` updated
- [x] Docs: design doc 2.17, E2E overview 1.26

## Session November 13, 2026 (#578, broken song links and load error)
- [x] `isUuid()` (`lib/validation/uuid.ts`) guards `[id]` routes (`/songs/[id]`, `/songs/[id]/edit`, `/users/[id]`, `/library/playlists/[id]`, `/admin/users/[id]`) and `fetchSong` / `fetchMusicianProfile` / `getAdminUserDetails` so malformed ids render `notFound()`
- [x] `app/songs/[id]/page.tsx` load-error state shows `t('song.error.unexpected')` instead of raw `songError.message` (logged to console)
- [x] Tests: feature `ux-v2-broken-song-links.feature` (`@unit`, `@e2e`), Vitest `brokenSongLinks.test.ts` + `fetchSong.test.ts`, E2E `ux-v2-broken-song-links.spec.ts`
- [x] Docs: design doc 2.18, E2E overview 1.27

## Session November 13, 2026 (Story 6.1.35, #485, group 6: playlists)
- [x] `PlaylistContextMenu`, `AddSongsSheet` and `PlaylistDetailHeader` use semantic colour tokens
- [x] Removed 85 palette classes; ratchet lowered 581 → 496
- [x] Tests: `ux-v2-sober-playlists.feature` (`@unit`, `@e2e`), Playwright axe colour-contrast checks in light and dark mode, including the guest export dialog
- [x] Docs: design doc 2.21, E2E overview 1.30; no new translation keys

## Session November 13, 2026 (Story 6.1.40, #586, media availability on Practice)
- [x] Owner decision: one dot on Practice for media and/or takes; Listen and Record tab counts say where; nothing on Playlist (issue #586 rewritten)
- [x] `practiceAvailability()` (`lib/song/practiceAvailability.ts`) drives the dot (phone bar, desktop header) and the drawer tab counts; zero hidden
- [x] `practice.available` in all 8 locales; replaces the headphones cue and take count of Story 6.2.2 (#583) after the rebase on the UX v3 promotion
- [x] Tests: Vitest `practiceAvailability.test.ts`, `songActionBarComponent.test.tsx`; BDD `ux-v2-practice-availability.feature` (`@story-6.1.40`); `ux-v2-song-action-bar.feature` 1.3 and `ux-v2-variant-slot.spec.ts` updated
- [x] Docs: mockups screen21 1.6 / screen23 1.3, design doc 2.39, user stories 2.24

## Session November 15, 2026 (#599, logbook sync with GitHub)
- [x] Status sync after the Nov 14 audit: Epic 6.1 and 6.2 stories, Story 3.1.4 family, Epic 5.1 rows, 4.6.5 / 4.6.7 numbering (changelog 2.25 of `epic&user stories.md`)
- [x] #418 manual screen reader pass recorded as validated by the owner (audit section 5, validation script, README)
- [x] ADR 0001 corrected (`/explore` redirects to `/songs`; three bottom items)
- [x] #266 (option A): `@e2e` is documentation only; `song.feature` names the Playwright spec per scenario; E2E overview note; PL-11 corrected
- [x] #301 run URLs recorded in `master-walkthrough.md`
- [x] Isolation: private-network and private-infrastructure details removed from docs
- [ ] In review, not merged: https://github.com/demeesterroeland/sacred-fire-songs/pull/611 (#605 palette baseline 496), https://github.com/demeesterroeland/sacred-fire-songs/pull/612 (#604), https://github.com/demeesterroeland/sacred-fire-songs/pull/613 (#603), https://github.com/demeesterroeland/sacred-fire-songs/pull/610 (#607), https://github.com/demeesterroeland/sacred-fire-songs/pull/614 (#602 never tag `latest`), https://github.com/demeesterroeland/sacred-fire-songs/pull/609 (#608 back-merge), https://github.com/demeesterroeland/sacred-fire-songs/pull/615 (#606, into `feat/offline-library`), https://github.com/demeesterroeland/sacred-fire-songs/pull/616 (#600), https://github.com/demeesterroeland/sacred-fire-songs/pull/617 (#586 follow-up), https://github.com/demeesterroeland/sacred-fire-songs/pull/618 (#510), https://github.com/demeesterroeland/sacred-fire-songs/pull/619 (#393), https://github.com/demeesterroeland/sacred-fire-songs/pull/620 (#488)
- [ ] Owner: decide whether to remove the stray `latest` tag on both GHCR images (same digest as v1.9.0)
- [ ] Owner decisions open (#601): #516, #515, #520, #512, language-filter limit, #578 copy, `@seed` tests in CI; #600: Drafts GuestGate or empty state (#232)
- [x] Seed run (Nov 15, 2026, `develop` a6e11ab7): 268 scenarios, 255 passed, 0 failed, 13 pending (stub steps in `song.feature`)
- [ ] Not done in this sync: roles table, Gherkin wording fixes, issue numbers on 3.4.x / 4.1.x / 4.2.x rows, GitHub issue text edits

## Session November 15, 2026 (#608, back-merge after hotfix 1.7.1)
- [x] Root cause: `back-merge.yml` was not on `main` yet when hotfix 1.7.1 was pushed (pushes to `main` run the copy on `main`), so there were no runs and the back-merge (#484) was done by hand
- [x] The conflict comment lists the conflicting files; the manual start (`gh workflow run`) and the conflict procedure are documented
- [x] Tests: `@story-5.1.9` contract step (TDD), ci-gate 29/29
- [x] Docs: git-workflow 1.9, development-workflow 2.1, design doc 2.42, user stories 2.26

## Session November 15, 2026 (#607, Add Song draft on shared devices)
- [x] The draft records its owner; a member's draft is only restored for that member, otherwise it is removed
- [x] Sign-out (`logout`, `SIGNED_OUT`) removes the draft next to the query cache and PDF cache
- [x] A guest draft is kept through sign-in (#229); drafts in the old format are dropped
- [x] Tests: Vitest (owner rules, useAuth sign-out), BDD `ux-v2-guest-draft.feature` 1.1, E2E guest draft round trip
- [x] Docs: design doc 2.43, user stories 2.27

## Session November 23, 2026 (#485 group 7, song form)
- [x] Red test first: `testing/unit/tests/design/soberSongForm.test.tsx`; `ux-v2-sober-song-form.feature` (`@unit`, `@e2e`)
- [x] `SongForm`, `MediaEmbeds`, `YouTubeEmbed`, `SongDetailSkeleton` on semantic tokens; one accent button (Publish Song), Save as private `outline`; neutral link icons
- [x] `PALETTE_BASELINE` 496 → 354
- [x] Docs: design doc 2.53, design tokens 1.13, E2E overview 1.30
- [ ] Owner decisions open: keep neutral link icons? category tag emojis (💧🔥🌎 …)?

## Session November 23, 2026 (#639, logbook follow-ups from the Nov 14 sync)
- [x] Gherkin aligned with the code: Stories 1.1.5, 1.1.6 (path), 1.1.9, 1.2.1, 1.3.3, 2.3.2, 4.1.1, 4.1.5, 4.2.1; 6.1 rows #390, #398, #399, #403, #408 (`epic&user stories.md` 2.28)
- [x] Rewritten issue Gherkin mirrored: #140 (3.1.3), #108 (3.4.4), #112 (4.5.1), #245 (4.6.2)
- [x] Issue numbers on the 3.4.x, 3.6.1, 4.1.x, 4.2.x and 4.5.1 rows; Epic 3.6 status (#257 reopened, #275–#277 not started); Epic 4.3 note (`feat/offline-library` stale, #606 step 0)
- [x] GitHub issue text: #403, #7, #408
- [ ] Owner: Roles & Permissions table (musician / expert are roles, `is_musician` is derived, transpose rule, planned Gatekeeper actions, admin view-only), Story 4.6.5 numbering on GitHub (#372 still says 4.6.5), where #481 lives in the stories file (see the PR description)
- [ ] Not stories, not mirrored: #267, #356 and #266 (test-infrastructure chores: docs/testing, CI, test helpers)

## Session November 23, 2026 (#642 follow-up, owner answers: roles table, Story 4.6.8)
- [x] Owner answered the PR #642 questions: 1 = A, 2 = A, 3 = A, 4 = confirmed
- [x] Roles & Permissions Summary rewritten to match the code (Musician / Expert column, `is_musician` derived, `canTranspose`, planned rows marked, Epic 3.5 note fixed): `epic&user stories.md` 2.29, `roles-and-glossary.md` 0.14, design doc 2.58
- [x] Story 4.6.8 [Planned] (#481, Library › Shared) added under Epic 4.6; the GitHub issue is not edited
- [x] #372 renamed to "[Story 4.6.7]" on GitHub (done before this PR)
- [x] #267, #356 and #266 stay chores, no rows (no change)
- [ ] Planned, not built: flag songs (#106), edit any song's metadata (#107), merge (#108, partial via #512), feature playlists (#109), Manage Users & Roles (#275–#277), Sheet Music / ABC (Story 2.1.2)

## Session November 23, 2026 (Story 6.2.26, #598, design: suggest a song as a version)
- [x] Branch target checked: no PR targets `feat/ux-v3`, UX v3 is in `develop` via #585, so the work goes to `develop`
- [x] Plan `docs/plans/2026-11-23-598-version-suggestion.md`: data model (`song_link_suggestions`, `song_link_audit.suggestion_id`), functions, row-level security, review queue UX, notifications, undo and audit, Gherkin, test plan, files
- [x] Mockup `docs/design/screens/v2/screen26_suggest_version_link.html`
- [x] Draft PR with the numbered open questions for the owner
- [ ] Owner answers the open questions (split of #598 into three stories, gatekeeper scope, private songs, queue location)
- [ ] Build test-first (feature file, helpers, migration, UI, 8 locales, docs) after the answers

## Session November 24, 2026 (#485, drop tag emojis)
- [x] Owner decision Nov 24: tags and tag categories show no emoji (sober greyscale, one accent, no decoration)
- [x] Red test first: `testing/unit/tests/design/noTagEmoji.test.tsx` (fails on the old code for `CategorySelector` and `TagSelector`)
- [x] `TagPill` loses its `emoji` prop; `TagSelector` and `CategorySelector` draw the name only; `SongCard` / `Song` types, `SONGS_SELECT` and `songSelect.ts` no longer carry the category emoji
- [x] DB column, seeds and migrations untouched (data may stay for now)
- [x] Docs: design doc 2.59, design tokens 1.14, home mockup `screen24_home.html` 1.1
- [x] `tsc`, `lint` (126 warnings, cap 132 unchanged), `npm run test` (2746), `test:bdd:unit`; `PALETTE_BASELINE` stays 0
- [ ] Owner closes #485 after the PR merges (the PR says "Part of #485")

## Session November 24, 2026 (Chore #573, rename setlist to playlist)
- [x] Scan of the local database and the UI for "setlist": only internal names, the PDF fallback title (`pdf.untitledPlaylist`, en/nl/fr/ru), the default PDF file name and one seed description were visible to users
- [x] Migration `20261124120000_rename_setlist_to_playlist.sql`: tables, column, constraints, indexes, 12 policies, `fn_can_edit_playlist`, bodies of `fn_song_link_summary` / `fn_link_song_as_version`, safety check; no compatibility views
- [x] Applied to the local database (`supabase migration up`); rows, ids and order unchanged
- [x] `docs/design/db-schema.sql` v3.15 (replayed on a scratch database and compared with the migrated one)
- [x] Mechanical rename in `types.ts`, `lib/`, `app/`, `hooks/`, tests, BDD steps, `e2e/`, `scripts/`, seeds; feature and steps file renamed to `playlist-pdf-export`
- [x] New tests: `docs/testing/playlist-rename.feature` (@seed) and `schemaSongLink.test.ts` compares with the renamed old migration text
- [x] Docs: design doc 2.60, epic doc 2.30, ux-v2 decisions 1.45, member guide 0.41, E2E overview 1.31, test matrix 1.7, README
- [x] tsc, lint, Vitest (2742), BDD unit and seed green locally
- [ ] CI green, cross-review by claude-opus-5-5, owner merge
- [ ] Follow-up: Supabase CLI 3.x rejects `[inbucket]` in `supabase/config.toml` (use `local_smtp`), separate chore

## Session November 24, 2026 (#544, local E2E baseline)
- [x] Baseline on a clean `develop` (`fdc4ec2c`), local Supabase stack, `E2E_REUSE_DB=1`, desktop + mobile headless: 706 passed, 11 failed
- [x] Guest-gate `:67` / `:75` already fixed by #648 (layout-aware Playlist / heart buttons); green on both projects
- [x] Performance budgets, `reader-tools:193`, `validation-2:367` and `recording-meter` pass locally now: no threshold change
- [x] Test bugs fixed: `reader-tools:144` (mouse press on the desktop project, touch tap on phones), `search:18` (selectors after the token restyle), `validation-2:92/:141/:168/:215` (phone-only checks skip on desktop, Share from the desktop header), `variant-slot:128` (fixture song has chords since #566), `recording-meter:104` (pointer hover colour), `profile-role-badge:37` (loading screen h1)
- [x] Shared helper `openPracticeRecordTab` waits for the Practice drawer to finish sliding in (5 specs: "Element is outside of the viewport")
- [x] App bug filed, not hidden: #664 (focus does not always move into the Practice drawer; `a11y-audit:319` `@smoke` flaky on mobile)
- [ ] Owner merge; #544 stays open until #664 is fixed
- [x] Follow-up: Supabase CLI 3.x rejects `[inbucket]` in `supabase/config.toml` (use `local_smtp`): done in chore #651

## Session November 24, 2026 (Chore #651, Supabase CLI 3.x config)

- [x] Compared `supabase/config.toml` with the `supabase init` template of the pinned CLI 3.2.0: `[inbucket]` -> `[local_smtp]` (ports 54324 / 54325 unchanged), `enable_signup` -> `enabled` under `[auth.email]` / `[auth.sms]` (two CLI deprecation warnings)
- [x] Guard test `testing/unit/tests/supabaseConfig.test.ts` (red on the old config, green on the new)
- [x] Docs: README (local Supabase and mail catcher), development workflow 2.2, design doc 2.61, `.env.example`, E2E spec comment
- [x] `npx supabase status` and `migration list` parse the config without warnings; mail catcher receives a test message on SMTP 54325 and serves it on 54324
- [ ] CI green, cross-review by claude-opus-5-5, owner merge

## Session November 24, 2026 (Chore #654, self-host ports vs. CLI dev stack)

- [x] Guard test `testing/unit/tests/composePorts.test.ts`: no host port of `docker-compose.yml` is also a port in `supabase/config.toml`; default Supabase URLs follow the API port (red on the old compose file)
- [x] `docker-compose.yml`: API `${SFS_API_PORT:-55321}`, Postgres `${SFS_DB_PORT:-55322}`, Studio `${SFS_STUDIO_PORT:-55323}`; default `NEXT_PUBLIC_SUPABASE_URL` / `API_EXTERNAL_URL` on 55321; `docker compose config` valid, overrides work
- [x] `.env.example`, README port table, development workflow 2.3, design doc 2.62
- [ ] CI green, owner merge (owner asked to fix and merge into develop)


## Session November 24, 2026 (#664, Practice drawer focus)
- [x] Red unit test first: `useModalFocus` with a dialog that ignores its first two `focus()` calls (hidden on the first frames)
- [x] `hooks/useModalFocus.ts`: retry focus on each animation frame until it is inside the dialog (max 30 frames), cancelled on close
- [x] Vitest 2759 green, `tsc`, `eslint`; E2E "Practice is a labelled dialog" (`@smoke`) 10/10 on `mobile-chrome-headless`
- [x] Design doc 2.65
- [ ] Owner merge (closes #664; then #544 can close)
- [ ] Follow-up: Supabase CLI 3.x rejects `[inbucket]` in `supabase/config.toml` (use `local_smtp`), separate chore

## Session November 24, 2026 (Story 6.2.26, #598: suggest a song as a version of another song)
- [x] Owner answers read (issue comment, Nov 24, 2026); plan `docs/plans/2026-11-23-598-version-suggestion.md` updated to 2.0 (gatekeeper reviews every suggestion, gatekeepers and admins review instead of suggesting, public songs only)
- [x] Split: sub-issues of #499 created, not built: #655 (Story 6.2.30, contributors keep editing their own version) and #656 (Story 6.2.31, unlink my version); `feat/ux-v3` left alone
- [x] Spec first: `docs/testing/ux-v3-suggest-song-link.feature` (@unit, @seed, @e2e), `testing/bdd/steps/ux-v3-suggest-song-link.steps.ts`, Vitest `linkSuggestion*.test.ts`, `suggestSongSheet.test.tsx`, `suggestionsView.test.tsx`, `schemaSongLinkSuggestions.test.ts`, `linkSuggestionBell.test.tsx`
- [x] Migration `20261124150000_song_link_suggestions.sql` (applied locally with `migration up`, idempotent): table + RLS, 7 `SECURITY DEFINER` functions, reviewer check, link core shared with the direct link, delete trigger, notification types, `song_link_audit.suggestion_id`
- [x] `docs/design/db-schema.sql` v3.16 (replayed on a scratch database)
- [x] Server actions `app/actions/linkSuggestion.ts`, queries `lib/suggestions/*`, helpers `lib/songs/linkSuggestion.ts`
- [x] UI: `SuggestSongSheet`, song menu item, `/suggestions` (`SuggestionsView`, `ReviewSuggestionSheet`), user-menu entry with count badge, bell items; 83 keys in all 8 locales
- [x] Playwright spec `e2e/tests/suggest-song-link.spec.ts` + fixtures and teardown (not run locally; CI)
- [x] Docs: design doc 2.61 (new section 6.22, table I), stories file 2.31, mockup 0.3, plan 2.0
- [x] tsc, lint (126 warnings, cap 132 unchanged), Vitest, BDD unit and seed
- [ ] CI green, cross-review by claude-opus-5-5 (security / RLS), owner merge

## Session November 24, 2026 (Story 6.2.26, #598: review fixes)
- [x] Opus review of PR #658 (no blockers): 3 should-fix, 4 nits, test gaps
- [x] Visibility trigger closes open suggestions; core re-checks the pair and that both songs are public; reopen holds both songs (`FOR KEY SHARE`) and keeps the limit of 10; suggest checks readability first; decline notification loss documented
- [x] Queue reads every open suggestion (history capped at 200); pair text is the key `suggest.pair` in 8 locales
- [x] New @seed scenarios (visibility, reopen limit, internal functions closed, guest table and badge, preview by member/expert, withdraw after decision), Vitest for the queries and the schema parity, Playwright badge test (CI only)
- [x] db-schema.sql v3.17; design doc 2.63; feature 1.1
- [ ] CI green, owner merge

## Session November 24, 2026 (Story 6.2.26, #598: gatekeepers suggest too)
- [x] Owner decision: gatekeepers suggest links on songs they cannot link directly (not when they own both; never an admin); a reviewer never decides their own suggestion and it is not counted in their badge
- [x] New migration `20261124180000_gatekeepers_suggest_links.sql` (suggest, decline, core, count; PR #658 was already merged), helpers `canSuggestLink` / `canDecideSuggestion`, review tab, error text in 8 locales, 7 new @seed scenarios, docs (plan 2.1, design doc 2.65, mockup 0.4, feature 1.2)
- [x] New story for "propose a change" (song metadata, approvers: owner, admin, other gatekeeper; members with tighter limits) written up as #667 (Story 6.2.32), not built

## Session November 24, 2026 (Story 6.2.33, #668: review fixes of PR #669)
- [x] Opus review of PR #669 (approve with should-fix); merged origin/develop (#666), timetracking total recomputed from the rows
- [x] `fn_preview_song_link_suggestion` refuses the suggester; accept checks it before any song check; a direct link by the suggester supersedes their own suggestion (migration `20261124180000` extended, `db-schema.sql` v3.19)
- [x] A gatekeeper on their own public song sees both menu items; `canDecideSuggestion` and the review tab fail closed without a user id; second guard in `SuggestionsView`
- [x] New @seed scenarios (other gatekeeper decides, self-accept with swap, self-preview, gatekeeper with one own song, limit of ten for gatekeepers, direct link by the suggester); feature 1.3
- [ ] CI green, owner merge



## Session December 5, 2026 (Story 3.6.4, #277: admin changes a user's role)
- [x] Feature file `docs/testing/admin-user-roles.feature` (@unit, @seed, @e2e) and failing tests first
- [x] Migration `20261205100000_admin_set_user_role.sql`: `admin_audit_log` (admins read, nobody writes through the API), `admin_set_user_role()` with the guards (own role, last active admin), `fn_guard_profile_fields` refuses any role UPDATE from the API
- [x] `lib/admin/roleChange.ts`, `changeUserRoleAction`, audit-log query, role selector with confirmation dialog, History section on the user detail page, 8-locale i18n
- [x] Docs: design doc 2.68, epic & stories 2.34, `db-schema.sql` 3.20, `access-policies.feature` 1.4
- [ ] CI green, owner merge

## Session December 5, 2026 (Story 3.6.3, #276: suspend and reactivate users)
- [x] Gherkin first: `docs/testing/admin-suspend-users.feature` (`@unit`, `@seed`, `@e2e`), unit tests for the suspension core, the Server Actions, the proxy and the admin queries
- [x] Migration `20261205110000_suspend_reactivate_users.sql`: `profiles.status` + suspension fields, `admin_audit_log` (same definition as #277), `fn_admin_set_user_suspension`, guards (own account, last active admin, status fields), `fn_is_admin()` false for a suspended admin, restrictive write policies for suspended users; `db-schema.sql` v3.20
- [x] Server Actions with the server-only secret-key client (Auth ban, rollback when it fails); proxy clears the session of a banned user and shows a notice on sign-in
- [x] Admin detail panel with confirm dialog (reason when suspending), `SuspendedBadge` in list and detail, 28 keys in 8 locales
- [x] Checked on the local Auth server: a ban refuses the old access token (`user_banned`), sign-in and refresh; unban restores sign-in
- [ ] CI green, owner review and merge; owner to confirm the assumed decisions (reason required, suspended admin loses admin rights)
- [x] #632: UX v3 e-mail layout, 8 auth templates incl. the new invite wired in `supabase/config.toml`, recording-shared design reference, tests, docs (Dec 5, 2026). <!-- id: 632 -->
- [x] #275: admin invites or creates users with a role (server actions, secret-key client, audit log, "Invited" status, dialog, 8 locales, tests, docs) (Dec 5, 2026). <!-- id: 275 -->

<!-- logbook:generated-below — generated by `npm run docs:logbook` from docs/logbook/sessions/; do not edit below this line -->

## Session December 5, 2026 (Story 3.6.3, #276: suspension rollback review fixes)
- [x] Add failing tests for Auth exceptions and suspension metadata restoration
- [x] Handle thrown Auth errors and preserve metadata during reactivation rollback
- [x] Add the migration, schema sync, BDD seed scenario and documentation updates
- [x] Apply the migration locally and run the seed scenario, unit tests, typecheck and build
- [ ] Complete CI and owner review; merge only after explicit approval

## Session December 5, 2026 (Chore, #670: conflict-free logbook and changelogs via fragment files)
- [x] Read the issue (incl. the Dec 5 scope extension), `AGENTS.md`, the two commands, the masters and `develop2main.sh`
- [x] Logbook: `parseSessionFragment`, `buildMasters` (frozen history + marker + generated block, computed total), `docs:logbook` CLI with `--check`; masters migrated, history hash-checked
- [x] Changelogs: fragment parser, `applyFragments` for markdown, HTML and SQL headers (tested on every versioned file of `docs/`), `docs:release-changelogs` / `docs:release` CLI
- [x] Guard: pure `checkDocsGuard`, CLI in `pr-policy` (warning-only, `DOCS_GUARD_STRICT=1` fails)
- [x] `develop2main.sh` stops while fragments are pending or masters lag (`--skip-docs-check`); bats tests
- [x] Story status: one line per story in Epic 3.6 and the design doc progress list
- [x] Proof test with real git: two branches, same base, no conflict, same result whichever merges first
- [x] Rules: `AGENTS.md`, `/sync-artifacts`, `/update-doc-changelog`, `/start-story`, PR template, workflow guides, `scripts/README.md`, `docs/testing/docs-fragments.feature`
- [ ] CI green, owner review and merge; owner to confirm the assumed decisions (release step as a reviewed PR, guard warning-only)

## Session December 5, 2026 (Chore 10.1.1, #721: remove stale test config, stray files and duplicate npm test scripts)
- [x] Red contract test (`testing/contracts/vitest/layout/cleanup.test.ts`) asserting single root `playwright.config.ts`, removal of `testing/e2e/` and `pr_issue-237.txt`, moved docs in `e2e/docs/`, and distinct resolving npm test scripts
- [x] Pure `git mv` of `testing/e2e/doc/*.md` to `e2e/docs/` without content changes
- [x] Delete `testing/e2e/other/playwright.config.ts` and `pr_issue-237.txt`, drop duplicate scripts (`test:unit`, `test:e2e:smart`, `test:e2e:laptop`) from `package.json`, and update live references in `testing/README.md`, `docs/testing/offline.feature`, `docs/testing/i18n.feature`, and `.gitignore`
- [ ] CI green, cross-review, and owner merge

## Session December 5, 2026 (Chore 10.1.3, #723: pgTAP RLS contracts and schema test layout)
- [x] Add pgTAP coverage for song-link suggestion lifecycle and catalog-edit behavior
- [x] Restore fresh-install schema contracts and enforce database-test file placement
- [x] Document the pgTAP and schema-contract test layers
- [x] Verify pgTAP, Vitest, BDD CI gate, lint, typecheck, and isolation guard
- [ ] CI green, owner review and merge

## Session December 5, 2026 (Chore 10.1.4, #724: prune UX research screenshots and guard against large binaries)
- [x] Red: add failing contract test `testing/contracts/vitest/layout/binaries.test.ts` enforcing the 500 KiB non-LFS binary limit, 25 MiB screenshot budget, and markdown link resolution
- [x] Record owner decision (prune to referenced screenshots rather than Git LFS) in ADR `docs/design/adr/0008-ux-research-screenshots-pruned.md`
- [x] Green: `git rm` 544 unreferenced screenshot dumps under `docs/ux-research/screenshots/` while keeping all 185 referenced images
- [ ] CI green, owner review and merge

## Session December 5, 2026 (Chore 10.1.5, #725: CI database job)
- [x] Added red contract coverage for the CI db job and required ruleset checks
- [x] Added the SHA-pinned Supabase CLI db job and fresh-install schema verification
- [x] Restored migration/API grants needed by pgTAP and @seed scenarios
- [ ] Run the remaining full verification and open the PR

## Session December 5, 2026 (Chore 10.1.6, #726: move executable Gherkin features out of docs)
- [x] Add and run the failing layout contract test
- [x] Move feature files from docs/testing to testing/bdd/features with git mv
- [x] Update cucumber profiles to one shared feature glob
- [x] Update code, test, and documentation references
- [ ] Push and open the PR

## Session December 5, 2026 (Chore 10.1.7, #727: source-mirrored unit test layout)
- [x] Added the unit-test layout contract and confirmed its red state
- [x] Moved unit tests into source-mirrored folders and centralized fixtures
- [x] Updated import, fixture, contract-exception, and script-comment paths
- [ ] CI green, owner review and merge

## Session December 5, 2026 (Chore 10.1.8, #728: E2E domain layout)
- [x] Added the E2E layout contract and red committed it
- [x] Moved Playwright specs into product-domain folders
- [x] Renamed round and repro specs after behavior and folded review coverage into domain specs
- [x] Fixed nested spec imports and the action-bar contract path
- [x] Verified structural Playwright discovery and the affected contract suites
- [ ] Owner review and merge

## Session December 6, 2026 (#246: the language test waits for the sign-in form)
- [x] Find the cause of the failed full E2E run on develop
- [x] Wait for the password field instead of checking once for the switch button
- [ ] Full E2E run green, owner review and merge

## Session December 6, 2026 (Story 7.1.1, #551: review fixes of PR #792 (song flags))
- [x] B1: three `@seed @concurrent` scenarios (two connections, committed fixtures) first, then `fn_recompute_song_flags` locks the song row (`FOR NO KEY UPDATE`) before it recomputes; a move recomputes both songs in id order
- [x] S1: layout contract (no raw invisible or format Unicode in migrations and `db-schema.sql`) first, then the `\u` escapes of the whitespace class are back
- [x] S2: the parity test loads the newest migration that defines `fn_has_chords`
- [x] N1: pgTAP first, then EXECUTE on the three pure rule helpers is revoked from `anon` / `authenticated`
- [x] N3 / N4: wording of the TypeScript rule's user (the reader) and §6.19 of the design doc; changelog fragments
- [ ] CI green, re-review, owner merge

## Session December 6, 2026 (Story 7.1.1, #551: song flags derived in the database)
- [x] Parity test first: the SQL rule and `hasChords()` / `versionHasMelody()` / `songFlags()` give the same answers on one fixture list (PGlite), then migration `20261206150000_song_flags_rule.sql` (`fn_has_chords`, `fn_split_alternative_chords`, `fn_version_has_melody`)
- [x] `@seed` scenarios of the issue's Gherkin (plus a contributor on another owner's song and a moved version) first, then migration `20261206150100_song_flags_trigger.sql` (`trg_sync_song_flags`, backfill)
- [x] pgTAP first (a written flag is derived again, security of the functions), then `trg_derive_song_flags` and `fn_song_flags`
- [x] RTL test first, then `SongForm` no longer writes `has_chords` / `has_melody` or reads the other versions
- [x] `db-schema.sql` section 9, design doc §5.1 A and §7.5, importer guide, story status, changelog fragments
- [ ] CI green, cross-review by another Claude model, owner review and merge

## Session December 6, 2026 (Story 7.1.8 / D5.1, #558: take public consent and public-song invariants)
- [x] Added a failing pgTAP recording test for consent, private-song, privacy-cascade, and signed-in audience invariants
- [x] Added the database migration and kept the fresh-install schema synchronized
- [x] Updated the design document and story status
- [ ] CI, owner review and merge

## Session December 6, 2026 (Story 3.6.7, #674: invite a credited singer by e-mail)
- [x] Scenarios for the issue's Gherkin, the limits, the privacy of the record and the sign-up link (`@unit`, `@seed`, `@seed @concurrent`)
- [x] Mail text: neutral owner and song text (`safeMailText`), the singer invitation in the UX v3 layout, copy in all 8 locales
- [x] Mailer gives up on a mail server that does not answer (connection, greeting and socket timeouts)
- [x] Migration `20261206220000_invite_credited_singer.sql`: private record `singer_invitations`, `fn_process_singer_invite` (suspension check, member and address advisory locks, 5 per day, one per address per 30 days, member link without mail), `fn_finish_singer_invite`, `own_recording_singer_invited`, purge after a year; pgTAP 66/66; `db-schema.sql` and its contract
- [x] Server action `updateSingerAttribution` replaces the browser update: session, ownership and suspension on the server, conditional update (a link made in the meantime by #675 is not undone), the attribution is always saved
- [x] Dialog: stale-dialog message, hint about the invitation; take list: "Pending invite" only for a really sent invitation, otherwise "Singer not linked"
- [x] Design document, story status, e-mail design reference `singer-invite.html`, changelog and story fragments
- [x] Real flow on a throwaway stack with a mail catcher: unknown address, real mail, sign-up, confirmation, take linked; member case; both limits; simultaneous requests; failing mail server
- [x] Review fixes of #842 (red test, then green, per behaviour): one plain address and an address object for the mailer (M1); crediting an address again links a member, behind the daily limit (M2); the owner's own suppressed record counts for the status (M3); links and long numbers cannot get past the name filter, ordinary names stay intact (M4); an unclear send leaves the record reserved and blocks the address, the finish call is retried once (S1); a `+tag` does not get round the 30-day rule (S2); records go with the account, retention documented, privacy text in 8 locales (S3); a slow save cannot close another take's dialog (S4); manual (S5); index on `recording_id` and wording (nits)
- [ ] CI green, full browser suite, owner merge

## Session December 6, 2026 (Story 3.6.8, #675: credited recordings are linked when the singer signs up)
- [x] Feature file with `@seed` scenarios and pgTAP first (red), one behaviour at a time
- [x] Migration `20261206210000_link_credited_recordings.sql`: linking function, two triggers on `auth.users`, lookup index, notification type
- [x] Bell item for the new notification in all 8 locales
- [x] `db-schema.sql` mirror with a contract test, design doc, manual, changelog fragments, story status
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Chore 9.1.12, #694: mutation testing with Stryker (nightly, scoped))
- [x] Red → green: Stryker packages (one exact version), `npm run test:mutation`, `stryker.config.json`, Dependabot group, ignores for git and lint
- [x] Red → green: nightly `mutation.yml` (schedule + manual, read-only, no secret, pinned actions, report artifact), not a required check
- [x] Red → green: unit tests only in the sandbox, no `@ts-nocheck` (the first dry run failed on a contract test)
- [x] Red → green: score ratchet `thresholds.break` 80, baseline 80.99%
- [x] Red → green: `package-lock.json` (now over 500 KiB) is not a "large binary" for the layout contract
- [x] Design §6.6, development workflow §3, `testing/README.md`, changelog fragments
- [x] Full run of the complete scope (81.20%)
- [ ] First nightly run on `develop`, owner review and merge
- [ ] Strengthen the weakest files (below), later PRs

## Session December 6, 2026 (Chore 9.1.13, #695: property-based tests for ChordPro and transposing)
- [x] `fast-check` as an exact devDependency
- [x] Property tests for transposing, ChordPro reading and the display parser
- [x] Red → green for every counterexample, kept as example tests too
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Chore 9.1.13, #695: review fixes on the property tests)
- [x] Wider generators: everyday chord vocabulary above the lyrics, songs that mix both layouts, sections, comments and stanza breaks
- [x] Red → green for what the wider generators found (`♭`/`♯`, then `ma7`, above the lyrics)
- [x] `fn_has_chords` in step with `hasChords` (migration + backfill, parity test)
- [x] `FC_SEED` / `FC_NUM_RUNS` override, documented in `testing/README.md`
- [ ] Owner decision on `♭`/`♯` spelling after a round trip, review and merge

## Session December 6, 2026 (Chore 9.1.14, #696: unit-test coverage report and ratchet)
- [x] Contract tests first (config and ratchet floors, CI unit job, job summary)
- [x] `@vitest/coverage-v8` pinned to the vitest version, coverage block with thresholds, `npm run test:coverage`
- [x] `unit` job: run with coverage, upload `reports/coverage/` (14 days), table in the job summary
- [x] Design doc §6.6, development workflow §3, README
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Chore 9.1.15, #697: replace weak and vacuous assertions)
- [x] Contract test + AST detector for data-dependent skips, `toBeTruthy` / `toBeDefined` and tautologies (red → green)
- [x] Reader toolbar, reader tools, mini-player, meta, sticky-title and library-count specs fail on a seed gap instead of skipping
- [x] About 90 weak assertions replaced by value, type or shape assertions
- [x] Reader toolbar loops assert their length first
- [x] Review fixes (Opus review): the guard also flags `not.toBeUndefined()`, Playwright locators in `e2e/`, project conditions mixed with data (`isMobile || !songId`), `testInfo.skip` and `test.describe.skip` / `.fixme` (four red → green pairs)
- [x] App-bug quarantine `test.fixme(true, '#<issue>: …')` accepted, so the #797 quarantines pass the guard (red → green)
- [ ] Triage the source-text (`readFileSync`) tests (listed in the PR, coordinate with #356)
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Story 8.1.1, #707: personal access tokens database)
- [x] Added red pgTAP and Vitest database-contract tests
- [x] Added personal access token table, RLS and suspension guards
- [x] Added secure token creation RPC and admin/member revoke boundaries
- [x] Updated database and application design documentation
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Story 8.1.2, #708: access tokens in the settings)
- [x] MCP switch (`FEATURES.mcp` and `MCP_ENABLED`), tab hidden when off
- [x] Create with one-time reveal and copy, list, revoke with confirmation, connect hint, 8 locales
- [x] BDD scenarios, Playwright spec for the hidden tab, manual browser check against the local database
- [ ] CI green, owner review and merge
- [ ] `FEATURES.mcp` switched on once the `/api/mcp` endpoint exists (#710)

## Session December 6, 2026 (Story 8.1.3, #709: review fixes for the token → session bridge)
- [x] Contract red → green: compose passes no hard-coded JWT secret to the app; `.env.example` leaves `SUPABASE_JWT_SECRET` commented out
- [x] Vitest red → green: a refused-token slot is reserved before the lookup, so concurrent unknown tokens cause at most the limit's worth of lookups
- [x] Vitest red → green: `X-Forwarded-For` is only read with `MCP_TRUST_PROXY=true`
- [x] Vitest red → green: a JWT secret under 32 characters answers 503 `not_configured`
- [x] Pinned: the minted JWT is never returned and the token client has no auth API; pgTAP for a deleted owner and direct role/status updates by an admin token session
- [x] Design §7.15, changelog fragment, `.env.example` and compose `MCP_TRUST_PROXY`
- [ ] Owner decisions: guard the song-link functions for token sessions; lockout trade-off of the refused-token limit

## Session December 6, 2026 (Story 8.1.3, #709: personal access token → session bridge)
- [x] pgTAP red → green: `fn_resolve_pat` (live token of an active, unbanned owner only; service role only)
- [x] pgTAP red → green: `last_used_at` at most once per minute
- [x] pgTAP red → green: sensitive functions and token rows refuse token sessions (`fn_refuse_pat_session`)
- [x] Vitest red → green: bearer parsing and hashing, owner JWT with `sfs_pat`, `requireScope`, rate limiter, `authenticateMcpRequest`
- [x] BDD `testing/bdd/features/mcp/pat-session-bridge.feature` (`@seed` through the real lookup and RLS, `@unit` for scopes and the anonymous limit)
- [x] `db-schema.sql`, design §7.15, story status, `.env.example` and compose env `SUPABASE_JWT_SECRET`
- [ ] CI green, cross-review, owner review and merge

## Session December 6, 2026 (Story 3.6.9, #714: admin resends an expired invitation)
- [x] Measured on a throwaway auth server what a second `inviteUserByEmail` does for an invited, unconfirmed address, and compared it with `generateLink({ type: 'invite' })`
- [x] Vitest red → green: `resendInvitation` core (admin check, suspended and banned refusals, only for an open invitation read from the auth user, rate limit, failing audit insert keeps the account)
- [x] Vitest red → green: server action, detail-page state (`fetchInvitationPanelState`), invitation panel, audit history line
- [x] Vitest red → green: an expired invitation link says to ask an admin (`flow=invite` on `/auth/error`)
- [x] BDD scenarios (`@unit`, `@seed`), 8-locale i18n, design doc, story status, changelog fragments
- [x] Review of !836 (independent review): note for someone who opened the link, message kept after the refresh, the auth user's own address, sign-in sentence in the expired text, no token in the `/auth/confirm` log
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Bug #717: suspended accounts cannot write through SECURITY DEFINER functions)
- [x] Red: `@seed` scenario outline (one example per writing function, caller allowed while active, plus an active-user control) and a catalog scenario that lists the writing SECURITY DEFINER functions `authenticated` can execute (`testing/bdd/features/admin/admin-suspend-users.feature`)
- [x] Green: migration `20261206170000_suspended_definer_write_guard.sql` and `db-schema.sql`: `IF public.fn_is_suspended() THEN RAISE EXCEPTION … 42501` at the top of nine functions
- [x] Schema contract tests follow the newest text of each function; the "last active admin" scenario also stubs `fn_is_suspended()`
- [x] Design document §5 (account status), changelog fragments, comment that named the gap
- [ ] CI green, cross-review by another Claude model, owner review and merge

## Session December 6, 2026 (Story 3.6.10, #719: force a password change after a one-time password)
- [x] Probe the real auth server on a throwaway stack (same-password rule, sessions, metadata merge)
- [x] Red → green: proxy rule with an allow-list (`lib/auth/forcedPasswordChange.ts`) and its proxy wiring
- [x] Red → green: the flag is set together with the password in `inviteOrCreateUser` (create) and `regenerateUserOtp`
- [x] Red → green: `changePassword` (one admin call for password and cleared flag), `POST /auth/update-password/submit`, the "Choose a new password" page
- [x] 8-locale copy, BDD `@unit` and `@seed` scenarios, CI passes the local secret key to the seeded run
- [x] Sync design doc, story 3.6.10 and changelog fragments
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Chore 10.1.9, #729: BDD domain layout)
- [x] Recorded baseline Cucumber scenario counts for every verification profile
- [x] Added the BDD capability layout contract and committed its red state
- [x] Moved features and step definitions into product capability folders
- [x] Updated nested imports and living documentation path references
- [ ] Run full verification and open the pull request

## Session December 6, 2026 (Chore 10.1.10, #730: unified test reports)
- [x] Added a red layout contract for unified report paths and CI uploads
- [x] Consolidated Playwright, Cucumber, Vitest, coverage, and performance output under `reports/`
- [x] Added always-run CI artifact uploads with 14-day retention
- [x] Updated testing documentation and design documentation
- [ ] Push the work and verify the pull request checks and reviews

## Session December 6, 2026 (Chore 10.1.11, #731: PR E2E smoke tests use local Supabase)
- [x] Added a failing CI workflow contract for PR local-Supabase smoke tests
- [x] Split PR smoke and hosted staging full E2E jobs
- [x] Updated E2E and architecture documentation
- [ ] CI green and owner review

## Session December 6, 2026 (Story 7.1.12, #751: every artist added to a song is saved)
- [x] Red: `@seed` scenarios (`testing/bdd/features/songs/artist-creation.feature`) and pgTAP suite (`supabase/tests/database/artists.test.sql`) for literal, normalised artist matching
- [x] Green: migration `20261206140000_artist_find_or_create.sql` (`fn_artist_name_key`, unique index `categories_artist_name_key`, merge of existing duplicates, `fn_ensure_artist_categories`) and `db-schema.sql`
- [x] Red → green: a similar name ("José" next to "Jose") gets its own artist with a free slug suffix; names without Latin letters get a stable hashed slug (`fn_artist_slug`)
- [x] Red → green: `ensureArtistCategoryIds` calls the database function and rejects with `ArtistNotSavedError` instead of dropping an artist
- [x] Red → green: the song form saves the artists before any other write and shows `errors.artistNotSaved` (8 locales)
- [x] Design doc, story status, glossary entry **Artist**, changelog fragments
- [ ] CI green, cross-review by another Claude model, owner review and merge

## Session December 6, 2026 (Story 7.1.12, #751: review follow-ups of #790)
- [x] Red → green: `ensureArtistCategoryIds` reports only the database's refusal (hint `sfs_artist_not_saved`) as an unsaved artist; other errors pass through
- [x] Red → green: artist names are matched and stored in Unicode NFC (migration `20261206190000_artist_name_nfc.sql`, `db-schema.sql`, pgTAP)
- [x] Corrected the comments that called artist matching "the same rule as the artist filter"
- [x] Glossary **Artist** reworded; stale artist link on edit filed as #803
- [x] Red → green (review of #816): the merge migration runs in one explicit transaction, also under `scripts/db/run-migrations.sh`
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Story 3.6.11, #766: regenerate one-time password for existing users)
- [x] File Story 3.6.11 (#766) under Epic 3.6 (#257)
- [x] Add red → green core domain and server action tests (`regenerateUserOtp`)
- [x] Add red → green UI control (`AdminUserOtpControl`), `AdminUserAuditLog` support, and 8-locale i18n keys
- [x] Add BDD `@unit` and `@seed` scenarios (`docs/testing/admin-regenerate-otp.feature`)
- [x] Sync design doc, epic & user stories, and changelog fragments
- [ ] Complete CI and owner review; merge only after explicit approval

## Session December 6, 2026 (Story 6.1.42, #768: show/hide toggle on all password fields once a character is entered)
- [x] Create issue [#768](https://github.com/demeesterroeland/sacred-fire-songs/issues/768) under Epic 6.1 and branch `feat/768-password-visibility-toggle`
- [x] Add BDD spec (`testing/bdd/features/ux-v2-password-visibility.feature`) and red → green unit/RTL tests (`testing/unit/tests/components/auth/passwordVisibility.test.tsx`, `testing/unit/tests/lib/design/soberAccount.test.tsx`)
- [x] Extract shared `PasswordInput` (`components/ui/password-input.tsx`) and replace all raw `type="password"` inputs across auth and security settings forms
- [x] Sync design doc, epic & user stories, and changelog fragments
- [ ] Run full CI verification suites and open PR into `develop`

## Session December 6, 2026 (Story 6.1.43, #770: remember preferred sign-in mode via cookie)
- [x] Create issue [#770](https://github.com/demeesterroeland/sacred-fire-songs/issues/770) under Epic 6.1 and branch `feat/770-remember-login-mode`
- [x] Add BDD spec (`testing/bdd/features/ux-v2-remember-login-mode.feature`) and red → green RTL + SSR tests (`testing/unit/tests/auth/loginMode.test.tsx`)
- [x] Implement `lib/auth/loginMode.ts`, SSR cookie hydration in `app/auth/login/page.tsx`, client persistence in `components/login-form.tsx`, and re-login resilience in `e2e/tests/i18n/i18n.spec.ts`
- [x] Sync design doc, epic & user stories, and changelog fragments
- [ ] Complete CI verification and open PR into `develop`

## Session December 6, 2026 (Bug #777: sync useAuth when server clears a suspended session)
- [x] File bug issue [#777](https://github.com/demeesterroeland/sacred-fire-songs/issues/777) and branch `fix/777-sync-useauth-signout`
- [x] Add red → green RTL hook tests (`testing/unit/tests/hooks/useAuthServerSync.test.tsx`) reproducing stale state after `initialUser` becomes `null`
- [x] Sync `initialUser` changes in `hooks/useAuth.tsx` and trigger `supabase.auth.signOut({ scope: 'local' })` + cache cleanup on `user → null` transitions
- [x] Update §6.7 of `application-analysis&design.md` and add changelog fragment
- [ ] Run CI verification suites and open PR into `develop`

## Session December 6, 2026 (Story 6.2.35, #779: show Link suggestions in the Sidebar for reviewers)
- [x] File Story 6.2.35 (#779) under Epic 6.2 and branch `feat/779-sidebar-suggestions-link`
- [x] Add BDD spec (`testing/bdd/features/ux-v3-sidebar-suggestions.feature`) and red → green RTL tests (`testing/unit/tests/components/common/SidebarSuggestionsLink.test.tsx`)
- [x] Add role-gated `Link suggestions` (`/suggestions`) entry with shared `useOpenSuggestionCount` badge in `components/common/Sidebar.tsx`
- [x] Sync design doc (§6.22), epic & user stories, and changelog fragments
- [ ] Run CI verification suites and open PR into `develop`

## Session December 6, 2026 (Chore, #784: story rows and progress bullets from per-story fragment files)
- [x] `docs/logbook/stories.d/<issue>-<slug>.md` format, parser and `scripts/docs/release-stories.mjs`, red → green per behaviour
- [x] `npm run docs:release` folds the fragments; `develop2main.sh` waits for them
- [x] Docs guard warns about a story table row or progress bullet added by hand
- [x] AGENTS.md, workflow guide, sessions README, agent commands, PR template, design doc
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Bug #785: header keeps the avatar after the server clears a suspended session)
- [x] Root cause: `initialUser` comes from the root layout, which a soft navigation never re-renders
- [x] Red → green: BDD cookie check, then header tests for pathname change, focus / visibility and single sign-out
- [x] Remove the #777 prop sync and its test
- [x] Update §6.7 of the design document and add a changelog fragment
- [ ] CI green, owner verification on a preview and merge

## Session December 6, 2026 (Chore 10.1.13, #786: migrator refuses duplicate migration versions)
- [x] Bats contract tests with a stubbed `psql`, red → green per behaviour
- [x] Pre-flight checks in `scripts/db/run-migrations.sh`, docs
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Bug #791: malformed changelog fragments block npm run docs:release)
- [x] Red → green: contract test that every committed changelog and story fragment parses; rewrite seven fragments (#726, #729, #730) to the front matter format
- [x] Red → green: `npm run docs:release` validates the changelog fragments before the story step writes
- [x] Note the check in the development workflow guide (§7) with a changelog fragment
- [ ] CI green and merge

## Session December 6, 2026 (Chore #797: run the full Playwright suite in CI against local Supabase, sharded)
- [x] Red → green: contract tests for the `e2e-full` job (schedule, dispatch, push to `develop`; four shards, blob reports, merged HTML report; no secrets; concurrency never cancels schedule or manual runs) and for the smoke coverage list (`e2e/nightly-only.txt`)
- [x] BDD: `e2e-full-suite.feature` (story 10.1.14, in `ci-gate`); the 5.1.1, 5.1.2 and 5.1.11 scenarios no longer expect staging secrets in `e2e.yml`
- [x] Remove the hosted `e2e-hosted` job; comment on #296 (its E2E half moves here, k6 stays)
- [x] Fix the test bugs the first full runs surfaced; quarantine three app bugs (#811, #812, #813)
- [x] Docs: design document §6.3 / §6.6, `docs/testing/e2e-test-overview.md`, `e2e/README.md`, `e2e/docs/*`, changelog fragments
- [ ] Owner review and merge

## Session December 6, 2026 (Chore 10.1.15, #798: link every @e2e scenario to the Playwright test that proves it (part 1))
- [x] Red → green: a scenario id (`@scenario:<id>`) is lowercase letters, digits, dots and dashes, so it never matches the `@smoke` and `@headed` filters
- [x] Red → green: the contract reads all features and all specs (outlines, Feature/Rule tags, loops, `describe` tags) and fails on an unlinked scenario, a dangling link, a duplicate id and a stale allowlist entry
- [x] Red → green: a test quarantined with `test.fixme` or declared with `test.skip`/`test.fixme` proves nothing
- [x] Every `@e2e` scenario (180) carries an id; shrink-only allowlist `testing/bdd/e2e-unlinked.json`
- [x] Link the existing specs: 153 scenarios linked, 27 stay on the allowlist
- [x] Review fixes, red → green: the contract rejects a `test(...)` call with its body after the third argument; two false performance links moved to the allowlist
- [x] Red → green: both acceptance scenarios run in the strict `ci-gate` profile (`@story-10.1.15`)
- [x] Testing guide, e2e README, design §6.6 and changelog fragment
- [ ] CI green, owner review and merge
- [ ] Burn down the 27 scenarios on the allowlist: write the missing specs, one red → green per scenario (later PRs)

## Session December 6, 2026 (Chore 10.1.15, #798: review follow-up of the @e2e traceability (PR #823 was merged first))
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

## Session December 6, 2026 (Chore 10.1.16, #799: review fixes on the pending-scenario ratchet)
- [x] Red → green: example rows of a scenario outline have their own id (a swap within one outline fails)
- [x] Red → green: replacement baseline entry on a rename; clear error for a report that is not a list; pending hook locked in
- [x] Red → green: `pr-policy` warns when a baseline count goes up
- [x] Red → green: `@ci-contract` scenario for "A new pending scenario fails CI" in the strict `ci-gate` profile
- [x] Red → green: the `db` job uploads the seed Cucumber reports
- [ ] Owner review and merge

## Session December 6, 2026 (Chore 10.1.16, #799: shrink-only ratchet for pending BDD scenarios)
- [x] Red → green: count pending/undefined scenarios, fail on new ones, fail when the baseline was not lowered, CLI that fails closed
- [x] Red → green: CI runs the ratchet after the `unit` and `seed` profiles; committed baseline
- [x] Testing guide, scripts README, design §6.6 and changelog fragment
- [ ] CI green, owner review and merge
- [ ] Burn down the 60 scenarios (later PRs)

## Session December 6, 2026 (Bug 8.1.1, #801: a revoked access token stays revoked)
- [x] pgTAP assertions and `@seed` scenarios first (red)
- [x] Migration with a write-once trigger, `db-schema.sql` mirror (green)
- [x] Design doc sentence and changelog fragments
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Story 8.1.3, #808: token limits never lock out valid tokens; song-link guard)
- [x] Vitest + BDD red → green: concurrent valid tokens wait for a lookup slot; junk tokens do not block a valid token, also without a trusted proxy
- [x] Vitest red → green: bounded queue and wait, own slots for tokens that worked before, a known token over its limit causes no lookup, 5-second lookup timeout
- [x] Vitest red → green: an error of the session client never leaks the JWT (the old test could not fail); IPv6 clients grouped by /64
- [x] Contract + BDD red → green: a literal app JWT secret in `docker-compose.yml` is rejected; `.env.example` sets no demo `JWT_SECRET`
- [x] pgTAP, `@seed` and schema contract red → green: the four song-link functions refuse a token session (owner decision), migration 20261206200000
- [x] Design §7.15, `.env.example`, changelog fragments
- [x] Review fixes, red → green: a port or a non-address makes no new limit bucket; a failed lookup answers 503 `unavailable`; a test pins that a revoked token leaves the known lane

## Session December 6, 2026 (Chore 9.1, #821: db-schema.sql is generated from the migrations)
- [x] Compare the old file with the migrations and list every real difference (in the PR)
- [x] Generator `npm run db:schema` with a throwaway stack, stable output, `--check` mode (red → green per behaviour)
- [x] `db` CI job checks the file instead of loading it; workflow contract and BDD feature updated
- [x] Text contract tests of `testing/contracts/vitest/db/` kept, moved to pgTAP (`api_privileges.test.sql`) or dropped with a coverage table in the PR
- [x] Docs fragment flow skips the generated file; pending fragments kept as notes in `docs/design/db-schema-notes.md`
- [x] AGENTS.md, `/update-schema`, `.agent/`, guides and `scripts/README.md` updated
- [x] Review of PR #839: `develop` merged and the file regenerated; the two credited-singer schema tests moved to pgTAP and `schemaFunctionRules.test.ts`; the privilege test fixed for CLI 3.5.0; header names the left-out default grants and the scope; interrupts remove the stack and exit non-zero; the rules of the deleted tests restored (mutation-checked); a migration the file cannot show fails the build
- [x] Second review of PR #839: session `SET` lines that move in the dump are no false alarm; an exported `SUPABASE_PROJECT_ID` cannot point the script at another stack; the header names what is not checked; the `search_path` tests require the empty path
- [ ] CI green, owner review and merge

## Session December 6, 2026 (Story 8.1.3, #822: token sessions cannot curate the catalog; the self-host stack needs its own JWT secret)
- [x] Probe every INSERT / UPDATE / DELETE on the catalog tables as admin, gatekeeper, member and guest, with and without a token session, before and after
- [x] pgTAP, `@seed` and schema contract red → green: restrictive policies for translations, songbooks and sources; songs; versions and category links; categories (migration 20261207000000)
- [x] pgTAP red → green: a token session cannot set `catalog_slug` or `catalog_source_id`
- [x] Contract + BDD red → green: `docker compose config` fails without `JWT_SECRET` and names it
- [x] Contract + BDD red → green: literal JWT secrets are found in every service and in `build.args`; pass-through entries are accepted
- [x] README (secret, keys, upgrade), `.env.example`, design §7.15, changelog fragments

## Session December 6, 2026 (#830: "Playlist not found" page)
- [x] Failing unit test, corrected E2E test and scenario
- [x] Playlist not-found page with text in 8 languages
- [x] Design document and changelog fragment
- [ ] CI green, owner review and merge

## Session December 6, 2026 (#834: fixed seed song for the reader toolbar test)
- [x] Find the cause of the failed full E2E run on develop
- [x] Open a fixed seed song instead of the first random one
- [ ] Full E2E run green, owner review and merge

## Session December 7, 2026 (Story 9.1.12, #694: mutation check on the changed lines of a pull request)
- [x] Pure logic and CLI (`scripts/cicd/lib/mutationChanged.mjs`), red → green per behaviour
- [x] Warning-only workflow `mutation-pr.yml` and `npm run test:mutation:changed`
- [x] Proven locally with real Stryker runs on an unpushed scratch branch
- [x] Docs and changelog fragments
- [ ] CI green, owner review and merge

## Session December 7, 2026 (Chore 9.1.12, #694: unit tests for the mutation gaps that matter)
- [x] Tests for `lib/songs/filterConfig.ts`, `lib/songs/linkSuggestion.ts`, `lib/chordProParsing.ts` and `lib/chordUtils.ts`
- [x] One-file mutation runs after the tests
- [x] Full mutation run on GitHub (86.40%) and break value raised from 80 to 85
- [x] Independent review; findings fixed
- [ ] Owner review and merge; owner decides on the suspected bugs

## Session December 7, 2026 (#715, #845: auth link redirects and the name step for new members)
- [x] Redirects of `/auth/confirm` and `/auth/callback` on `SITE_URL`, else relative (#715)
- [x] Error page takes `reason=`; `error_code` of the auth server shown; `HEAD` does not use up a link (#715)
- [x] A sign-up link that cannot sign in leads to sign-in and keeps the return page, 8 locales (#715)
- [x] Name step first after sign-up, once at sign-in for members without a name; no admin target (#845)
- [x] Real flow with a production build, a throwaway stack with a mail catcher and a local reverse proxy
- [x] Review fixes: chosen password recorded on every path, `.env.example` without `SITE_URL` and README upgrade note, plain name-step text at sign-in (8 locales), signed-in account named on the sign-up error page, return page kept, small points
- [ ] CI green, owner review and merge

## Session December 7, 2026 (No code field after sign-up (before #718))
- [x] Remove the code field, its divider and its button from `/auth/sign-up-success`
- [x] Remove the unused texts in 8 languages
- [x] Vitest, design doc, guest guide
- [ ] Review, owner check and merge

## Session December 7, 2026 (Follow-up of #791: a dry run of npm run docs:release that writes nothing)
- [x] Red → green: `npm run docs:release -- --dry-run` previews every step and writes nothing
- [x] Red → green: the same without the `--`
- [x] Red → green: an unknown option is refused before anything is written
- [x] Red → green (review): an invalid session file stops a real release before anything is written
- [x] Workflow guide, design document, scripts README and changelog fragments

## Session December 7, 2026 (#799: the last three pending song scenarios)
- [x] Category and tag filter scenario reworded to one category and run against the song filter
- [x] Ordering scenario reworded to the whole list, newest first, and run against the server page and the browser refresh
- [x] Red → green: a bar is neither a chord nor a word, in the app
- [x] Red → green: the same rule in the database, with a recompute of the stored song flags
- [x] Red → green: strict mode for the Cucumber profiles with nothing pending
- [x] Review: repeat bars, `%`, `N.C.` and `/` are not counted either
- [ ] CI green, owner review and merge

## Session December 7, 2026 (Chore 10.1.16, #799: playlist PDF export scenarios run against the app)
- [x] Check that the app has the behaviour of the 9 pending scenarios (footer QR code #303, PDF reuse and privacy #304)
- [x] Real steps for all 9, pending baseline of the `unit` profile 47 → 38
- [x] Red → green: signing out everywhere clears the cached playlist PDFs
- [x] Design §6.5 and changelog fragment
- [x] Independent review; findings fixed, two of them red → green
- [ ] CI green, owner review and merge

## Session December 7, 2026 (Chore 10.1.16, #799: the 13 pending song @seed scenarios run)
- [x] Step definitions per capability for the 13 pending `@seed` scenarios of `song.feature`
- [x] Seeder: the long anchor title is longer than 100 characters (red, green)
- [x] Seeder: an 80-song seed always holds every listed shape (red, green)
- [x] 200-song snapshot regenerated, pending baseline of the `seed` profile lowered from 13 to 0
- [x] Review findings fixed: shares checked on 1000 songs, exact artist links and playlist sizes, local database only
- [ ] Merge after the song `@unit` scenarios (#870)

## Session December 7, 2026 (Chore 10.1.16, #799: the pending @unit scenarios of song.feature)
- [x] Make 35 of the 38 pending `@unit` scenarios of `testing/bdd/features/songs/song.feature` executable
- [x] Lower `testing/bdd/pending-baseline.json` from 47 to 12 unit scenarios
- [ ] Owner decides the three scenarios that stay pending
- [x] Independent review; findings fixed
- [ ] Merge

## Session December 7, 2026 (#813: view history on a fresh database, and table rights outside row-level security)
- [x] Red pgTAP tests, then the grants on `song_views` (SELECT, UPDATE of the upserted columns)
- [x] Red pgTAP test over every table and view, then revoke TRUNCATE, REFERENCES, TRIGGER and MAINTAIN from `anon` and `authenticated`, also from the default privileges
- [x] Run the two quarantined History E2E tests again (scenario 6.1.23 leaves the unlinked list)
- [x] Correct the header of the generated schema reference
- [ ] CI and full E2E run green, owner review and merge

## Session December 7, 2026 (#838: more @e2e scenarios are proven (batch 1))
- [x] Link 14 scenarios to a Playwright test that asserts every step; the allowlist goes from 31 to 17
- [x] Scenario 6.1.10 says that the reader toolbar may wrap on a phone (owner decision)
- [x] Scenario 6.1.36 uses the names the app shows (owner decision)
- [x] Full E2E run on the branch: 746 passed, 76 skipped, none failed or retried
- [x] Independent review; its findings on the tests are fixed
- [ ] Merge

## Session December 7, 2026 (#838: the song @e2e scenarios are proven (batch 2))
- [x] Run the three story 10.1.17 acceptance scenarios of the traceability contract in CI
- [x] Link 16 song scenarios to a Playwright test that asserts every step; the allowlist goes from 17 to 1
- [x] Correct the recording limit and the media reference scenarios (owner decisions)
- [x] Time the search and filter interactions instead of the page load before them
- [x] Correct four more scenarios to what the app does: search feedback, filter dialog, slow profile lookup, page load budgets without the 500 and 1000 song rows (owner decisions)
- [ ] Merge

## Session December 7, 2026 (#844: dialogs under their own overlay)
- [x] Check the suspected cause against the portal structure of Radix
- [x] Failing tests first, then dialog, bottom sheet and delete confirmation
- [x] Keep auto-scroll pausing on a touch inside a sheet
- [ ] CI green, owner check on beta with the password manager, and merge

## Session December 7, 2026 (Story 4.6.9, #846: plain wording for the singer of a recording)
- [x] BDD scenarios and Vitest tests first, red then green per behaviour
- [x] New copy in all 8 locales (values only; keys and code names unchanged)
- [x] A linked take never shows "Singer has no account"
- [x] Playwright specs, take sheet mockup, manual, design document
- [x] Review fixes of #851: French save texts, story document
- [ ] Native speaker check, mainly Quechua
- [ ] Owner decision on the known limit of the new label
- [ ] Owner review and merge

## Session December 7, 2026 (Stories 3.6.12 and 4.6.10, #847 and #848: suspended accounts and singer notifications)
- [x] #847: red/green per behaviour (search, singer link, share, credited address, invitation, reactivation)
- [x] #848: red/green per behaviour (notification, grouping, self, privacy, daily limit, restore, failure, suspended, bell, account menu)
- [x] `db-schema.sql`, design document, stories, changelog fragments, 8-locale texts
- [x] Round 2: only openable recordings are announced; publishing announces; each recording once
- [x] Review fixes: member search privileges on a fresh install, reactivation retry and admin message, docs about what a suspension reveals
- [ ] CI green, owner review and merge

## Session December 7, 2026 (Story 4.6.11, #849: making a recording private takes effect immediately)
- [x] Check on a throwaway Supabase stack what an old signed link does after a take became private
- [x] Access check at every play of somebody else's take, five-minute links, renewal of expired links
- [x] Refresh on return to the tab (song page and singer profile), messages in 8 languages
- [x] BDD (`@unit`, `@seed`, one `@e2e`), Vitest, design doc and manual
- [x] Review fixes: session refresh and plain 404 are not refusals, refused audio is unloaded, lock-screen buttons after closing the player, reference track during the check, jump on a paused take, auth server errors, list cleared when the user changes
- [ ] CI green, owner review and merge
- [ ] Owner check on a real iPhone: first play of a guest take, resume after more than five minutes, lock-screen play

## Session December 7, 2026 (#852: docs:release stops when a story is described in another section)
- [x] Red test: a story described in another section still gets its progress bullet
- [x] Fix: only the target section is searched for an existing bullet
- [x] Contract test: every committed story fragment can be folded into the documents
- [ ] CI green, review, owner merge

## Session December 7, 2026 (#863: isolation guard covers PowerShell and GitHub tools)
- [x] Failing bats tests first, one behaviour at a time
- [x] Hook checks PowerShell, GitHub MCP tools and text files named by `gh` or `git`
- [x] Hook blocks when `python3`, the denylist or the shell does not work
- [x] Live check in a Claude Code session on Linux
- [x] Live check in a Claude Code session on Windows; its findings fixed (other checkouts, full program paths, text files the guard cannot read)
- [ ] CI green, owner review and merge

## Session December 7, 2026 (#869: the Supabase ports are reserved in CI)
- [x] Contract test for every job that runs `supabase start` (red, green)
- [x] `db`, `e2e` and `e2e-full` reserve ports 54320 to 54329 before they start the stack
- [x] A failed start lists the connections on those ports
- [ ] Merge

## Session December 7, 2026 (#880: a warning when no singer invitation is sent)
- [x] The save tells the dialog that no invitation went out, without the cause
- [x] Warning in the dialog, texts in 8 languages
- [x] `INVITE_PLUS_ALIASES_SEPARATELY` for test servers, off by default (migration `20261207060000_singer_invite_separate_aliases.sql`)
- [x] Vitest, BDD, pgTAP, design doc, manual
- [ ] Review, owner check and merge
- [ ] Switch the setting on for the test server

## Session December 7, 2026 (Story 3.6.13, #887: admins see which singers members invited)
- [x] Migration `20261207070000_admin_singer_invitations.sql`: list with partly hidden addresses, one full address with a history entry
- [x] Page `/admin/singer-invitations` with filter and pages, tab, history line, texts in 8 languages
- [x] Privacy text in 8 languages
- [x] BDD, pgTAP, Vitest, design doc, manual
- [ ] Review, owner check and merge

## Session December 8, 2026 (Story 8.1.4, #710: the MCP endpoint)
- [x] Route `/api/mcp` with the MCP SDK, 404 unless `MCP_ENABLED=true`
- [x] 401, 403, 429 and 503 with the headers a client needs; retries of refused clients are spread
- [x] Tool registry filtered by scope, first tool `get_song`, page limit and cursor for list tools
- [x] Log lines for refused token lookups and for a session client that cannot be made
- [x] Vitest, BDD (`@unit`, and `@seed` with the SDK client against the local database), design doc
- [ ] Review and merge

## Session December 8, 2026 (Story 8.1.5, #711: MCP search and browse tools)
- [x] `search_songs`, extended `get_song`, `list_categories`, `list_songbooks`, `get_songbook`, `list_artists`
- [x] Resource `sfs://songs/{id}`, prompt `plan_playlist`, web links
- [x] 10-second limit on database requests of MCP callers (review of #914)
- [x] Vitest and Cucumber (`@unit`, `@seed`), design doc
- [ ] Cross-review, CI green, owner review and merge

## Session December 8, 2026 (Story 8.1.6, #712: lyrics and chords over MCP)
- [x] Tool `get_song_version` with `chordpro`, `text` and `lyrics-only`, transpose (semitones or key) and capo
- [x] Resource `sfs://songs/{id}/versions/{versionId}` and prompt `explain_song`
- [x] Scope refusals for resources and prompts, errors without internal detail
- [x] Vitest, BDD (`@unit`, and `@seed` on a local stack), design doc fragment
- [x] Review findings: target key with a stored capo, `{capo:}` fallback, chords and tablature in `lyrics-only`
- [x] Transpose and capo only for musicians, experts and admins
- [ ] Merge

## Session December 8, 2026 (Story 8.1.7 (#713): playlists and favourites over MCP)
- [x] Database limits on token sessions, owner decisions of Dec 8, 2026 (red, then green for each of the four)
- [x] `list_playlists`, `get_playlist`, `list_favorites`, `recently_viewed` (red, then green)
- [x] `create_playlist`, `add_to_playlist`, `remove_from_playlist`, `reorder_playlist`, `set_favorite` (red, then green)
- [x] One write path in `lib/playlists/` for the browser actions and the tools
- [x] Design document, story status, schema notes and changelog fragments
- [ ] Cross-review, CI green, owner review and merge

## Session December 8, 2026 (Chore 10.1.12, #732: one testing guide that matches the repo)
- [x] Contract: every folder, file, npm script and CI job that the guide names exists (red, then green)
- [x] Contract: no other markdown file describes the test folder layout in full (red, then green)
- [x] `TESTING.md` plus `testing/test-rules.md`; duplicates and the hand-kept E2E matrix deleted
- [x] References, `AGENTS.md`, design document §6.6 and its changelog fragment
- [ ] CI green, owner read-through and merge

## Session December 8, 2026 (Story 7.1.14, #753 (first part): the file of a recording stays with its owner)
- [x] Migration `20261208040000_recording_path_in_owner_folder.sql`: the path of a recording is in its owner's folder
- [x] Deleting removes the recording first, then the file stored with it; the path no longer comes from the page
- [x] Test data uses paths in the owner's folder
- [x] BDD, pgTAP, Vitest, design doc
- [ ] Review, owner check and merge
- [ ] Rest of #753: clean-up job for files without a recording, registration of a recording on the server (with #556)

## Session December 8, 2026 (Issue #877: the test database setup refuses a database that is not local)
- [x] One shared check for a local database, also for a host hidden in `?host=` (red, then green)
- [x] `setup-test-db.mjs` stops before it connects to another host (red, then green)
- [x] No database derived from a Supabase URL elsewhere; the code for a hosted test project removed (red, then green)
- [x] No clean-up in a database that the setup refused (review finding; red, then green)
- [x] `TESTING.md`, `.env.test.example`, scripts README, design document and changelog fragment
- [ ] CI and full browser run green, review, owner merge

## Session December 8, 2026 (Issue #878: tag counts use the natural logarithm)
- [x] `@seed` check: about 38% of the generated songs with tags carry exactly 3 (red)
- [x] `ln()` instead of `log()` in the random seeder, snapshot regenerated (green)
- [x] New pinned random seeds for the 80-song examples (review finding)
- [ ] CI and full browser run green, review, owner merge

## Session December 8, 2026 (Issue #879: the Background of song.feature checks the seeded database)
- [x] Scenarios for a database without an account, a role, a category, an anchor song or enough songs (red)
- [x] The three Background steps check the database for `@seed` scenarios (green)
- [ ] CI green, review, owner merge

## Session December 8, 2026 (Story 4.6.12, #892: the singer can hear the recording they are added to)
- [x] Migrations `20261208010000_singer_can_listen.sql` and `20261208020000_no_invitation_for_unheard_recording.sql`
- [x] Switch in the singer dialog, hints for a private song and a public recording, texts in 8 languages
- [x] Invitation e-mail and privacy text in 8 languages
- [x] BDD, pgTAP, Vitest, design doc, manual
- [ ] Review, owner check and merge

## Session December 8, 2026 (Chore 10.1.18, #896: move the browser tests to testing/e2e)
- [x] Layout contract: specs in `testing/e2e/`, no root `e2e/`, saved sign-in state ignored (red, then green)
- [x] Pure `git mv e2e testing/e2e` commit, paths in a separate commit
- [x] Playwright test list before and after is identical
- [x] `AGENTS.md`, `TESTING.md`, design document, required check `db` and changelog fragments
- [x] Review findings: browser performance results go to `reports/performance/browser/` (red, then green), both guides list the same required checks, the old `doc/` files stay removed
- [ ] Full browser run on the branch, CI green, owner review and merge

## Session December 8, 2026 (Issue #898: smoke tests work without a database connection again)
- [x] Pull request job runs the desktop smoke tests without a database, mobile apart, report holds both (contract red, then green)
- [x] Browser-only smoke tests for recording a take, playback across a drawer toggle and the guest song list (contract red, then green)
- [x] The versions that check the database keep their scenario links and run in the full suite only
- [x] Review findings: the recording smoke tests wait until their take is deleted, the download has content, the contract pins the exact commands
- [x] Removed the playback test that only ran by hand against one environment (owner decision); the playback smoke test replaces it
- [x] `TESTING.md`, test rules, design document and changelog fragment
- [ ] Pull request job and full browser run green, owner review and merge

## Session December 8, 2026 (Issue #903: the last test files named after behaviour, references to test files checked)
- [x] The layout contracts refuse a feature, step, browser or unit test file named after a release or review round (contract red, then green)
- [x] The seven round-named files split by product area; test and scenario counts unchanged
- [x] A contract test fails on a reference to a test file that does not exist (contract red, then green)
- [x] Comments, scripts, feature files and current documents name test files that exist
- [x] `TESTING.md`, design document and changelog fragments
- [ ] Pull request checks and full browser run green, owner review and merge

## Session December 8, 2026 (Issue #907: scripts and tests only open a local database)
- [x] Shared helper `localClient` / `localPool` that refuses a host that is not on this machine (red, then green)
- [x] The clean-up after a browser run warns and skips such a database (red, then green)
- [x] The Playwright config compares the host name of the Supabase URL exactly (red, then green)
- [x] The screenshot scripts keep working in a checkout without packages (red, then green)
- [x] All scripts, fixtures, specs, steps and the one Vitest test use the helper; contract that names any other file that loads the `pg` driver (red, then green)
- [x] `TESTING.md`, test rules, design document and changelog fragment
- [ ] CI and full browser run green, owner review and merge

## Session December 8, 2026 (Story 3.6.14, #912: delete a user account)
- [x] Migration `20261208030000_delete_accounts.sql`: request, undo, start and finish of a deletion
- [x] Removal of all files of one user (from #753), daily run endpoint, server actions
- [x] Panel, badge and history on the admin pages; *Delete My Account* in Settings, Security
- [x] E-mail to the person with the date and how to stop it (asked by the owner)
- [x] *Keep my account* button in that e-mail, the page behind it, and templates in `docs/design/emails/` (asked by the owner)
- [x] Texts and privacy page in 8 languages
- [x] BDD, pgTAP, Vitest, design doc, manuals, README
- [ ] Review, owner check and merge
- [ ] Name the backup period in the privacy text (to be confirmed)

## Session December 9, 2026 (Story 8.1.6, #712: re-review findings and merge with develop)
- [x] Merge `develop` (Story 8.1.5, #711) into the branch
- [x] `lyrics-only` keeps the words around a tablature that is never closed
- [x] `lyrics-only` gives no chord grid or tablature rows (grids without directives, `X` mutes, words behind a tablature string)
- [ ] CI green, owner review and merge

## Session December 9, 2026 (Story 7.1.14, #753 (follow-up): removed files on one log line)
- [x] The recording clean-up writes the removed files on one log line per 100 files
- [x] README and design doc
- [ ] Owner check and merge

## Session December 9, 2026 (Story 7.1.14, #753 (second part): no audio left behind)
- [x] Migration `20261209010000_check_recording_files.sql`: find audio files that no recording uses
- [x] `POST /api/cron/recording-cleanup`: report by default, remove up to `RECORDING_CLEANUP_MAX` files
- [x] README, `.env.example`, `docker-compose.yml`, design doc
- [x] BDD, pgTAP, Vitest, and a run against a real local storage service
- [x] Review fixes: limit up to 100000 removed in parts of 1000, removed files in the server log, folder placeholders and odd sizes, more database tests
- [ ] Owner check and merge
- Registering a recording on the server moves to #556, which already has it in its scope

## Session December 9, 2026 (Story 8.1.9, #915: admin view of access tokens and global MCP switch)
- [x] Migration: `mcp_settings`, `fn_mcp_switched_on`, `fn_admin_set_mcp_switch`, no new tokens while off
- [x] `/api/mcp` answers 503 while switched off
- [x] Admin tab *Access tokens*: switch, all tokens, revoke with confirmation; settings say when MCP is off
- [x] Vitest, pgTAP, Cucumber (`@unit`, `@seed`), 8 locales, design doc
- [ ] Cross-review, CI green, owner review and merge

## Session December 9, 2026 (Story 8.1.10, #916: guides brought up to date with develop)
- [x] Merge `develop` (#712, #713, #915) into the story branch
- [x] Client guide: all tools with their permission, prompts, resources, who may transpose, new error answers
- [x] Self-hosting guide: admin page `/admin/access-tokens`, global MCP switch, limits of a token
- [x] `mcp-setup-guides.feature` also checks permissions, resources, prompts, transpose roles and the admin page
- [ ] CI green, owner review and merge

## Session December 9, 2026 (Story 8.1.10, #916: MCP set-up and self-hosting guides)
- [x] `docs/guides/mcp-client-setup.md` (Claude Code, Cursor, Claude Desktop) and `docs/guides/mcp-self-hosting.md`
- [x] Link from Settings → Access tokens, copy in 8 locales
- [x] README section, `.env.example` pointer, design doc, story table
- [x] `mcp-setup-guides.feature` keeps tool names and rate limits of the guides in step with the code
- [ ] Cross-review, CI green, owner review and merge

## Session December 9, 2026 (Chore 12.1.1, #932: ci.yml runs on push only for develop and main)
- [x] Failing contract test and `@ci-contract` scenario first
- [x] `ci.yml` `on.push` limited to `develop` and `main`
- [x] AGENTS.md, TESTING.md and the design document updated
- [ ] CI green, owner review and merge

## Session December 9, 2026 (Chore 12.1.2, #933: move the full E2E run off every develop push)
- [x] Red → green: contract test and `@ci-contract` scenario (`e2e-full-suite.feature`) for push to `main`, none on push to `develop`, and the new concurrency rule
- [x] `e2e.yml`: push trigger `develop` → `main`; only pull request runs cancel an older run; job ids and rulesets unchanged
- [x] Docs: `TESTING.md`, design document §6.3 / §6.6 with changelog fragment, header of `testing/e2e/nightly-only.txt`
- [ ] CI green, owner review and merge

## Session December 10, 2026 (Epic 8.1, #681: optional review polish of the MCP server)
- [x] One code for a refused tool answer: `forbidden` (was also `not_allowed`)
- [x] `reorder_playlist` and the app reorder with one database function
- [x] Admin access tokens: the switch follows a refresh, stable paging, audit log entries
- [x] `get_song_version`, its resource and `explain_song` follow the old id of a linked song
- [ ] CI green, owner review and merge

## Session December 10, 2026 (Epic 12.1, #931: orchestration of the fast, tiered CI/CD pipeline)
- [x] Wave 1: #932 (`ci.yml` push only on `develop` and `main`, PR #936) and #933 (`e2e-full` nightly, by hand and on `main`, PR #937), each with an independent cross-model review
- [x] Wave 2: #934 (docs-only and draft PR gating, PR #938) and #935 (Vitest `unit` and contract tests in parallel, PR #940), each reviewed and re-reviewed after fixes
- [x] Follow-up #941 for two stale `@ci-contract` scenarios, opened as a draft PR to check #934 on GitHub
- [x] This logbook file as a docs-only PR, to check that #934 skips the heavy steps on GitHub
- [ ] Close epic #931 once both live checks hold

## Session December 10, 2026 (Chore 12.1.3, #934: smart CI gating for docs-only and draft pull requests)
- [x] Change classifier `scripts/cicd/lib/changedScope.mjs` with Vitest tests (docs-only, scope flags, fail-closed decision, git diff of the merge commit, step outputs)
- [x] `ci.yml` `db` and `build`, `e2e.yml` `e2e`: classifier step first, every later step guarded; jobs always run
- [x] `docker.yml`: no image for a docs-only push to `develop` when the previous commit got its image
- [x] Draft pull requests: `ready_for_review` trigger, `<job> (draft)` check names, `@story-12.1.3` BDD scenarios in `ci-gate`
- [x] AGENTS.md, TESTING.md, development workflow guide and design document §6.6 updated, with changelog fragments
- [x] Review fixes (PR #938): `scripts/README.md` row (B1), base-copy classifier and `.github/`/`scripts/cicd/` never docs-only (S1), exact contract tests (S2), docker job check name `image` (S3), Tailwind `@source not` for docs and Markdown (nit 1), image wording (nit 2)
- [ ] CI green, owner review and merge; check on a real docs-only PR and a real draft PR that the required checks report as described

## Session December 10, 2026 (Chore 12.1.4, #935: run Vitest unit and contracts in parallel)
- [x] Benchmark both Vitest projects, with and without coverage, and read the recent CI timings
- [x] Failing contract tests first, then the CI change: contract tests out of the `unit` coverage run
- [x] AGENTS.md, TESTING.md, design document and guides updated
- [x] Rework after review: contract tests run in the `pipeline` job, no new required check; `develop` (#934) taken in with a merge
- [ ] CI green, owner review and merge

## Session December 10, 2026 (Chore 12.1.5, #944: the full E2E suite runs nightly and as the release gate)
- [x] Red → green: no full E2E run on a push to `main` (push trigger and Release Please commit check removed)
- [x] Red → green: the whole suite is the required `e2e` check on a ready pull request into `main`; gate job `e2e` with `always()` that fails unless the needed run succeeded; smoke job renamed `e2e-smoke` (pull requests into `develop` only)
- [x] Red → green: nightly at 02:00 UTC on `develop`, job `nightly` skips it when the last successful nightly run tested the same commit (fail closed)
- [x] Red → green: `develop2main.sh` merges the promotion and Release Please PRs only after the required `e2e` check passed
- [x] Docs: TESTING.md, development-workflow §4 (no manual run), git-workflow, design document §6.3/§6.6, scripts/README, changelog fragments
- [x] Review B1, red → green: the gate job is `e2e-gate`; outside a pull request it is skipped as `e2e gate (pull requests only)`, never `e2e`; every job name of every workflow is evaluated per event in the contract
- [x] Review S2 (owner decision), red → green: `main` also requires `e2e-release`, reported only by job `e2e-release` on a ready pull request into `main` and green only when every shard succeeded
- [x] Review S1, red → green: `develop2main.sh` counts only the `pull_request` rows of `e2e` and `e2e-release`, waits up to 90 minutes, then `--watch`es the rest; the Release Please PR waits the same way
- [x] Review nits: docs-only wording (into `develop` only), `nightly-only.txt` header, #898 decision in design doc §6.6, changelog fragments extended
- [ ] CI green, owner review and merge; the pull-request-into-`main` behaviour is proven live at the next promotion
- [ ] After this reaches `main`: update the live `main` ruleset from `.github/rulesets/main.json` (owner approval); until then `main` requires only `e2e`

## Session December 15, 2026 (Issue #950: less prefetching, and no blank screen when a request is refused)
- [x] Links no longer prefetch: one `AppLink`, ESLint forbids `next/link` elsewhere
- [x] Service worker shows the fallback page on 403, 429, 5xx and an unreachable server, in 8 locales
- [x] `error.tsx` and `global-error.tsx`
- [ ] Owner review and merge

## Session December 15, 2026 (Docs, #957: README deployment row)
- [x] Replace the outdated Deployment row in the README Tech stack table
- [x] Remove the link to the deleted `docs/beta-deployment.md`
- [ ] CI green, owner review and merge

## Session December 24, 2026 (Perf, #962: cache the song list for guests)
- [x] Find where the song list and the public count are read (`/songs` server render, browser refresh, root layout, filter counts)
- [x] Red → green: `lib/songs/guestSongs.ts` (public-only cached list and counts, anonymous cookieless client, tag `songs`, 5 minute TTL)
- [x] Guests read the cache in `fetchSongsServer` and `getPublicSongCount`; signed-in people stay live
- [x] Guests' browsers read `GET /api/songs/public` and `GET /api/songs/public/counts`
- [x] Edits expire the cache: link, accept suggestion and delete actions, plus `revalidateSongCatalog` for song form, delete hook and "make public"
- [x] Measured on a private local stack with `pg_stat_statements`
- [ ] CI green, independent review, owner review and merge

## Session December 24, 2026 (Fix, #966: the own song list right after signing in)
- [x] Red: unit test on `useAuth` (guest → member, same person again, unknown first event, person A → B, sign-out → B)
- [x] Green: `useAuth` tracks whose cache it holds and invalidates the song list, favourites and filter counts on guest → member
- [x] Check the login form's navigation (`router.push`, no cached guest route in the client router cache)
- [x] Design document §6.2 bullet and changelog fragment
- [x] Review fixes (Gemini): A → B makes B the user at once and clears draft and PDFs; whose cache it is per query client (`lib/auth/queryCacheOwner.ts`); song pages and takes stale on guest → member; filter counts prefix in four mutations; sharper tests
- [ ] CI green, owner review and merge

## Session December 24, 2026 (Feature, #967: optional analytics script tag)
- [x] Read the analytics settings from the server environment (`lib/analytics/config.ts`), off unless `ANALYTICS_SCRIPT_URL` is a safe URL
- [x] Render one deferred, cookieless script for guests only (`components/common/AnalyticsScript.tsx`), wired in `app/layout.tsx`
- [x] No tag for signed-in visitors, `DNT: 1` or `Sec-GPC: 1`; ask the tool to leave out query strings and fragments
- [x] Pin that the service worker leaves analytics requests alone and that the app sets no CSP
- [x] Pass the variables through `docker-compose.yml`; document them in `.env.example`, README and design document §6.23
- [x] Review fixes: no tag on `/auth/*`, `/admin/*` or with a session cookie; sign-in leaves with a full page load; a site id over 300 characters turns analytics off; extra tests; README warning on e-mail addresses and tools that ignore the attributes
- [ ] CI green, independent review, owner review and merge
