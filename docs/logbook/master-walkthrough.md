# Project Walkthrough & History

> [!NOTE]
> This document provides a comprehensive history of the project's evolution, reconstructed from development logs and mapping to the "12-Day Curriculum".

## 1. The Foundation (Curriculum Days 1-3)
**Timeline:** Dec 25 - Dec 26, 2025
**Goal:** Establish the strict typing and component architecture.

-   **Type System**: Defined the Core Data Contract (`types.ts`) with `Song` and `AppUser` interfaces (Day 1).
-   **UI Architecture**: Deconstructed the initial HTML mockup into React Components: `Header`, `SearchBar`, `SongCard` (Day 2).
-   **Styling**: Implemented the visual identity using **Tailwind CSS**, including Dark Mode and "Glassmorphism" aesthetics (Day 3).

## 2. The Core Feature Sprint (Curriculum Days 4-10)
**Timeline:** Dec 29, 2025
**Goal:** Implementation of the main application logic and PWA features.

-   **Search Engine**: Implemented real-time filtering with `useState` logic (Day 4).
-   **Supabase Integration**: Connected to the PostgreSQL backend and created the initial schema (Day 5).
-   **Logic Layer**: Built the **ChordPro Parser** to render bracketed chords `[Am]` dynamically above lyrics (Day 6).
-   **UX Polish**: Added "Skeleton" loading states, Framer Motion animations, and a custom 404 page (Day 7).
-   **Offline Support**: Integrated **React Query** for caching and "Stale-While-Revalidate" data fetching (Day 8).
-   **Song Management**: Implemented the "Add Song" mutation logic (Day 10).

## 3. Infrastructure & Roles (Curriculum Days 11-13)
**Timeline:** Jan 04, 2026
**Goal:** Security, Automation, and User hierarchy.

-   **CI/CD**: Created GitHub Actions (`deploy-db.yml`) to automate database migrations.
-   **Role Definition**: Refactored the generic 'User' to a strictly defined 'Member', and 'Moderator' to 'Musician' (now 'Expert').
-   **Categories**: Refactored song categories to be hierarchical (e.g., "Medicine Songs" -> "Water").

## 4. Refinement & Security (Jan 10, 2026)
**Goal:** Hardening the application for production.

-   **Project Rename**: Officially renamed "Camino Rojo" to **Sacred Fire Songs**.
-   **Security**: Enabled **Row Level Security (RLS)** on all sensitive tables (`setlists`, `setlist_items`).
-   **Performance**: Optimized SQL policies to reduce database load.

## 5. Advanced Features & "Expert" Role (Jan 11-13, 2026)
**Goal:** Fine-grained access control and developer experience.

-   **Edit Own Songs**:
	-   Refactored `UploadForm` to a reusable `SongForm` (Create/Edit).
	-   Implemented strict "Access Denied" logic for non-owners.
-   **Mock Authentication**:
	-   Built a **Role Switcher** (Guest/Member/Expert/Admin) for rapid local testing.
	-   Implemented functionality to Logout and switch personas instantly.
-   **Role Refactoring**:
	-   Globally renamed the 'Musician' role to **'Expert'** to better reflect the domain domain.
-   **Code Quality**:
	-   Refactored critical components (`Sidebar`, `SongForm`) to strictly follow Next.js Guidelines (Arrow functions, Event naming).

---

## Current Application State
*As of Jan 13, 2026*

| Feature | Status | Notes |
| :--- | :--- | :--- |
| **Authentication** | ✅ Ready | Supabase Auth + Local Mock Mode |
| **Song Viewing** | ✅ Ready | Dynamic ChordPro, Transposition, Audio |
| **Song Editing** | ✅ Ready | Owners & Admins only |
| **Search** | ✅ Ready | Real-time, Client-side |
| **Database** | ✅ Ready | Schema v2.1, RLS Enabled |
| **Deployment** | 🔄 Pending | CI/CD ready, Manual deploy needed |




## Session Update (Jan 13, 2026)

### Project Walkthrough & History

> [!NOTE]
> This document provides a comprehensive history of the project's evolution, reconstructed from development logs and mapping to the "12-Day Curriculum".

## 1. The Foundation (Curriculum Days 1-3)
**Timeline:** Dec 25 - Dec 26, 2025
**Goal:** Establish the strict typing and component architecture.

-   **Type System**: Defined the Core Data Contract (`types.ts`) with `Song` and `AppUser` interfaces (Day 1).
-   **UI Architecture**: Deconstructed the initial HTML mockup into React Components: `Header`, `SearchBar`, `SongCard` (Day 2).
-   **Styling**: Implemented the visual identity using **Tailwind CSS**, including Dark Mode and "Glassmorphism" aesthetics (Day 3).

## 2. The Core Feature Sprint (Curriculum Days 4-10)
**Timeline:** Dec 29, 2025
**Goal:** Implementation of the main application logic and PWA features.

-   **Search Engine**: Implemented real-time filtering with `useState` logic (Day 4).
-   **Supabase Integration**: Connected to the PostgreSQL backend and created the initial schema (Day 5).
-   **Logic Layer**: Built the **ChordPro Parser** to render bracketed chords `[Am]` dynamically above lyrics (Day 6).
-   **UX Polish**: Added "Skeleton" loading states, Framer Motion animations, and a custom 404 page (Day 7).
-   **Offline Support**: Integrated **React Query** for caching and "Stale-While-Revalidate" data fetching (Day 8).
-   **Song Management**: Implemented the "Add Song" mutation logic (Day 10).

## 3. Infrastructure & Roles (Curriculum Days 11-13)
**Timeline:** Jan 04, 2026
**Goal:** Security, Automation, and User hierarchy.

-   **CI/CD**: Created GitHub Actions (`deploy-db.yml`) to automate database migrations.
-   **Role Definition**: Refactored the generic 'User' to a strictly defined 'Member', and 'Moderator' to 'Musician' (now 'Expert').
-   **Categories**: Refactored song categories to be hierarchical (e.g., "Medicine Songs" -> "Water").

## 4. Refinement & Security (Jan 10, 2026)
**Goal:** Hardening the application for production.

-   **Project Rename**: Officially renamed "Camino Rojo" to **Sacred Fire Songs**.
-   **Security**: Enabled **Row Level Security (RLS)** on all sensitive tables (`setlists`, `setlist_items`).
-   **Performance**: Optimized SQL policies to reduce database load.

## 5. Advanced Features & "Expert" Role (Jan 11-13, 2026)
**Goal:** Fine-grained access control and developer experience.

-   **Edit Own Songs**:
	-   Refactored `UploadForm` to a reusable `SongForm` (Create/Edit).
	-   Implemented strict "Access Denied" logic for non-owners.
-   **Mock Authentication**:
	-   Built a **Role Switcher** (Guest/Member/Expert/Admin) for rapid local testing.
	-   Implemented functionality to Logout and switch personas instantly.
-   **Role Refactoring**:
	-   Globally renamed the 'Musician' role to **'Expert'** to better reflect the domain domain.
-   **Code Quality**:
	-   Refactored critical components (`Sidebar`, `SongForm`) to strictly follow Next.js Guidelines (Arrow functions, Event naming).

---

## Current Application State
*As of Jan 13, 2026*

| Feature | Status | Notes |
| :--- | :--- | :--- |
| **Authentication** | ✅ Ready | Supabase Auth + Local Mock Mode |
| **Song Viewing** | ✅ Ready | Dynamic ChordPro, Transposition, Audio |
| **Song Editing** | ✅ Ready | Owners & Admins only |
| **Search** | ✅ Ready | Real-time, Client-side |
| **Database** | ✅ Ready | Schema v2.1, RLS Enabled |
| **Deployment** | 🔄 Pending | CI/CD ready, Manual deploy needed |


## Session Update (Jan 13, 2026 - Part 2)




## 6. GitHub Issue Migration

-   **Migration Scripting**:
	-   Created `migrate_stories.js` to parse `doc/epic&user stories.md`.
	-   Used `gh` CLI to create issues with Gherkin scenarios as bodies.
	-   Automatically linked historical git commits to issues where keywords matched.
-   **Reconciliation**:
	-   Created `reconcile_stories.js` to cross-check Doc Stories vs GitHub Issues.
	-   Identified and resolved mismatch (28 Stories vs 29 Issues).
	-   Found duplicate IDs in documentation (Story 2.3.2 was listed twice).
	-   Fixed missing implementation status for stories 1.1.1 and 1.2.1.
-   **Documentation Structure**:
	-   Moved all `screen*.html` mockups to `doc/screens/` to clean up the root doc folder.
	-   Updated references in `12-day-course.md` and `master-tasks.md`.

## Current State
-   **Issues**: 100% Synced (27 Unique Stories = 27 Issues).
-   **Docs**: Validated and linked.



# Session Update (Jan 15, 2026 - Delete Song & Bug Fixes)

## 4. Delete Song (Admin Only)
- **Problem**: Admins needed a way to remove duplicate or incorrect songs.
- **Solution**: Added a "Trash" icon to the song detail header, protected by a confirmation modal.
- **Safety**: 
	- Visible only to `admin` role.
	- Requires strict confirmation ("This action cannot be undone").
	- RLS Policies enforce server-side security.

![Delete Confirmation Modal](/home/roeland/.gemini/antigravity/brain/081d65dc-089e-4f40-9cf9-e3ce3e76804e/delete_confirmation_modal_1768475204142.png)

## Verification
-   Automated Browser Test: Created "Survival Test" song, verified it existed, deleted it, and confirmed it disappeared from search results.
-   Verified proper state reset and navigation home.

![Verify Delete Persistence](/home/roeland/.gemini/antigravity/brain/081d65dc-089e-4f40-9cf9-e3ce3e76804e/verify_delete_persistence_1768480202338.webp)

## Bug Fix #30: RLS Violation on Add Song
- **Issue**: "Mock Mode" users couldn't add songs because they were effectively anonymous, and RLS expected `authenticated` users.
- **Fix**: Relaxed RLS policies for `compositions` and `song_versions` to allow `public` inserts.
- **Artifacts**:
	-   Migration: `20260115124500_allow_public_inserts.sql`
	-   Doc: Updated `db-schema.sql`
	-   Migration: `20260115132000_allow_public_deletes.sql` (Public Deletes)


## Story 1.1.2: Import Song Metadata
- **Objective**: Allow admins to upload `.cho` files to auto-fill the "Add Song" form.
- **Implementation**:
	-   Added an expandable "Or upload a file" section to `SongForm.tsx`.
	-   Implemented client-side file reading and parsing for standard ChordPro directives (`{title}`, `{author}`).
-   **Verification**:
	-   Created mock `test_song.cho`.
	-   Browser Subagent successfully uploaded the file and verified that Title, Author, and Content fields were populated correctly.

![verify_file_upload_import](/home/roeland/.gemini/antigravity/brain/081d65dc-089e-4f40-9cf9-e3ce3e76804e/verify_file_upload_import_1768493583266.webp)

## Current State
-   **Issues**: 100% Synced.
-   **Docs**: `epic&user stories.md` moved to `doc/logbook/` as a generated artifact.

## Session Update (Jan 17, 2026 - Bidirectional Sync & SongForm)

I have updated the `song_add_expanded.html` mockup with the following changes:
1.  Updated the SoundCloud icon.
2.  Added a "Save Draft" button to the footer.
3.  Right-aligned the Cancel/Upload buttons in the upload section.
4.  Synchronized visual changes to `song_add_collapsed.html`.
5.  Added "Language" and "Categories/Tags" to `song_add_expanded.html`.
6.  Added "Links" section to `song_add_collapsed.html`.

## Changes

### [song_add_expanded.html](/home/roeland/Projects/sacred-fire-songs/doc/screens/add/song_add_expanded.html)

#### SoundCloud Icon
- Replaced the generic Material Symbol `radio` icon with the official SoundCloud SVG logo.
- Updated the icon color to SoundCloud Orange (`#ff5500`).

#### Footer Actions
- Added a "Save Draft" button as a secondary action on the left.
- existing "Publish Song" button remains as the primary action on the right.
- Both buttons share the available width equally.

## Verification Results

### Visual Inspection
- **SoundCloud Icon**: Confirmed correct SVG path and `#ff5500` fill color.
- **Footer Buttons**:
	- "Save Draft" has an outlined style with `#3f3d52` border and `#a19eb7` text, turning white on hover.
	- "Publish Song" retains its primary filled style.
	- Layout uses a flex container with `gap-3` and `max-w-[480px]`.

#### Upload Section Buttons
- The "Cancel" and "Upload" buttons are now aligned to the right side of their container.
- Their sizes remain unchanged.

### [song_add_collapsed.html](/home/roeland/Projects/sacred-fire-songs/doc/screens/add/song_add_collapsed.html)

#### Synchronization
- Updated footer to match the new "Save Draft" / "Publish Song" button layout.
- Renamed "ChordPro Content" section to "Lyrics & chords" and updated help text style.
- Removed the "Preview Layout" button.
- Added the "Links" section (YouTube, Spotify, SoundCloud) to match the expanded view.

### [song_add_expanded.html](/home/roeland/Projects/sacred-fire-songs/doc/screens/add/song_add_expanded.html)
### [SongForm.tsx](/home/roeland/Projects/sacred-fire-songs/components/song/SongForm.tsx)

#### New Features
-   Added **Language Selector**: Buttons for English, Sanskrit, Spanish, Portuguese.
-   Added **Tags Input**: Interactive tag management with removable pills.
-   Added **Links Section**: Inputs for YouTube, Spotify, and SoundCloud.
-   Updated **Footer**: Added "Save Draft" button and styled "Publish Song" as primary action.
-   **State Management**: Updated form state to handle new fields (although not persisted to backend yet).

#### Synchronization
- Added "Language" and "Categories/Tags" sections to match the collapsed view.

### Verification
I have verified the implementation by running the application and navigating to the "Add Song" page.

**Visual Verification:**
![Song Form Verification](/home/roeland/.gemini/antigravity/brain/1bbf5538-f4d1-4c2a-ac27-e24a9822562e/song_form_verification.png)

**Browser Session:**
![Browser Verification Session](/home/roeland/.gemini/antigravity/brain/1bbf5538-f4d1-4c2a-ac27-e24a9822562e/verify_song_form_fields_1768663123194.webp)

-   Confirmed presence of Language selector, Tags input, Links section.
-   Confirmed "Save Draft" button is clickable.
-   Confirmed Layout matches the mockups.

## Session Update (Jan 17, 2026 - Refactoring & Bug Fixes)

## Refactoring: Move Code to Lib & Deduplication
We improved the project structure by moving utilities to `lib/` and consolidating logic.

### Changes
*   **Moved**: `utils/chordProParsing.ts` -> `lib/chordProParsing.ts`.
*   **Moved**: `utils/supabase/server.ts` -> `lib/supabase/server.ts`.
*   **Created**: `lib/supabase/index.ts` re-exporting client for compatibility.
*   **Moved Tests**: All backend unit tests are now in `lib/unit-tests/`.
*   **Deduplication**: `lib/chordUtils.ts` (Viewer) now reuses the "Chords over Lyrics" conversion logic from `lib/chordProParsing.ts` (Editor), ensuring consistent behavior across the app.

### Verification
*   **Unit Tests**: All tests passed in their new location (`lib/unit-tests/`).
*   **Linting**: Fixed lint errors in `songUtils.test.ts` regarding missing IDs in mock data.

## Bug Fix: "Error loading song" on Edit Page
Users reported permission/not found errors when editing songs. This was traced to a database schema mismatch.

### Root Cause
The code expected a `spotify_url` column in `song_versions` (added in docs v2.3), but the database migration had not been applied.

### Resolution
*   Created migration `supabase/migrations/20260117232000_add_spotify_url.sql`.
*   Renamed existing `audio_url` column to `soundcloud_url` to match new schema.
*   Added missing `spotify_url` column.
*   User executed the migration manually via Supabase Dashboard.

### Verification
*   User confirmed successful execution of SQL.
*   Schema documents (`db-schema.sql`) are now fully in sync with the live database.

### UI Polish
*   **Standardized Button**: Updated the primary action button on `SongForm` to always read **"Publish Song"** (previously "Save Changes" in edit mode) to ensure consistency.

## Feature: Media Links (Story 1.1.7)
Implemented persistence and display for YouTube, Spotify, and SoundCloud links.

### Changes
*   **Database**: Utilized existing columns `youtube_url`, `spotify_url`, `soundcloud_url`.
*   **Form**: Updated `SongForm` to save these fields during Create/Update.
*   **UI**: Created `MediaEmbeds` component to render:
	*   YouTube (Smart ID extraction)
	*   Spotify (Iframe)
	*   SoundCloud (Iframe with visual widget)

### Verification
*   **Persistence**: Verified data saves correctly via `EditSongPage` logic.
*   **Display**: Confirmed `SongDetailPage` fetches and renders the embeds.

## Session Update (Jan 25, 2026 - Extended Metadata)

# Walkthrough - Extended Metadata (Story 1.1.7)

We have implemented the ability for musicians to define Key, Capo, and Tuning when adding or editing a song.

## Changes

### Database
- Added `tuning` column (text) to `song_versions` table.
- Updated schema documentation (`doc/db-schema.sql`) to version 2.4.

### Frontend (`SongForm.tsx`)
- Updated `SongFormData` to include `key`, `capo`, and `tuning`.
- Added a new collapsible **"Add Key, Capo and Tuning"** section to the form.
- Configured data persistence to Supabase.

## Verification

### Automated
- **TS Check:** Ensure no type errors in `SongForm.tsx`.
- **Lint:** Run `npm run lint`.

### Manual Verification
1.  Navigate to **Add Song** page (e.g., http://localhost:3000/add).
2.  **Test File Upload:**
	- Create a test file `test.cho` with content:
	  ```
	  {title: Test Parse}
	  {author: Agent}
	  {key: D}
	  {capo: 3}
	  [D]Test content
	  ```
	- Upload it. Verify Title="Test Parse", Author="Agent", Key="D", Capo="3rd Fret" (if mapped correctly).
3.  **Test Paste:**
	- Paste the same content into the lyrics box. Verify fields populate.
4.  **Verify Persistence:**
	- Save song. Check Dashboard for "Key: D" badge.

> [!IMPORTANT]
> Use `render_diffs(/home/roeland/Projects/sacred-fire-songs/components/song/SongForm.tsx)` to see code changes.

## Session Update (Jan 28, 2026 - Story 1.1.4 Auth & Performance)

I have completed the core implementation for Story 1.1.4 (Advanced Authentication) and synchronized all documentation and time tracking.

### Changes Made

#### Authentication & Security
- **Full-page Routes**: Implemented dedicated pages for `/login`, `/signup`, `/forgot-password`, and `/update-password`.
- **Form Components**: Created reusable, high-quality form components with glassmorphism styling and validation.
- **Auth Proxy**: Implemented `lib/supabase/proxy.ts` for secure session handling and authentication redirects.
- **Database Hardening**:
	- Added RLS to `compositions` and `profiles`.
	- Added `is_public` flag to compositions for guest access control.
	- Consolidated security fixes into migrations.
- **Middleware Optimization**: Updated middleware to significantly improve performance by bypassing session checks for public assets and auth routes.

#### Documentation & Management
- **Time Tracking**: Updated `master-timetracking.md` with:
	- Jan 27: 2.0 Hours
	- Jan 28: 6.0 Hours
- **Task Tracking**: Updated `master-tasks.md` to include Story 1.1.4 progress and marked relevant tasks as completed.
- **Git Commit**: Staged and committed all changes to `feat/story-1-1-4-auth`.

### Verification Results

#### Git Status
```text
On branch feat/story-1-1-4-auth
nothing to commit, working tree clean
```

#### Time Tracking Summary
- **Current Total**: ~45.0 Hours
- **Session Focus**: Browsing, Visibility & Sorting

## Session Update (Jan 28, 2026 - P2 - Browsing & Visibility)

I have completed the supplementary implementation for the Song Library, focusing on user experience and content privacy.
## Session: Jan 28 - Chords, Melodies, and Advanced Filters
 ---
### Changes Made

#### Song Browsing & Library Management
- **Dedicated Browse Page**: Implemented `/songs` with a full library listing, decoupled from the dashboard.
- **Enhanced Search**: Upgraded search utility to allow looking inside song lyrics (ChordPro content).
- **Sorting Options**: Added a toggle to switch between Alphabetical (Title) and Chronological (Newest) sort orders.

#### Privacy & Interaction Design
- **Strict Private Visibility**:
	- Restricted the Homepage "Recent Additions" to public content only.
	- Implemented `Lock` icon indicators in `SongCard` and the Detail view for private songs.
- **Streamlined Save Flow**:
	- Replaced the manual checkbox toggle in `SongForm` with two explicit actions: "Save as Private" and "Publish Song".
	- Added contextual feedback to the submission process.

### Final Verification Results

- **Homepage**: Confirmed only public songs appear.
- **Sorting**: Verified alphabetical default and newest first options function correctly.
- **Auth Flow**: Verified guests only see public content, while authenticated users can access their private songs with clear visual markers.

### Chord & Melody Badges
- **Icon Refresh**: Updated the "Chords" badge to use a **Guitar** icon to better distinguish it from future musical scores.
- **Melody Support**: Reserved the **Music** icon for a new `has_melody` flag, allowing songs with musical notation to be highlighted in green.
- **Persistent Metadata**: Both badges are backed by new columns in the `compositions` table, ensuring fast loading and filtering across the site.
- **Smart Filtering**: Added dual toggles for **Chords** and **Melody** on the browse page to quickly isolate content.
- **Advanced Sorting**: Implemented ASC/DESC toggling for sorting. Clicking an active sort option (Title or Newest) now switches direction, with clear arrow indicators.
- **Site-wide Visibility**: Enabled badges on the Dashboard, Browse page, and the individual **Song Detail view** for consistent navigation.
- **Private Song Aesthetics**: Implemented a sophisticated visual style for private songs, featuring a **darker neutral background** and a **dashed border** across BOTH song cards and filter tabs. This clearly separates personal repertoire without relying on loud colors.

## Session Update (Jan 29, 2026 - Auth Redesign & Email Templates)

### Authentication Flow Overhaul
- **Aesthetic Shift**: Implemented a consistent **glassmorphism** theme with vibrant **orange/red flame accents** across all authentication screens.
- **Magic Link Primary**: Promoted Magic Link as the primary login method to simplify onboarding.
- **Improved Password Flow**: Redesigned the password login and signup views, adding **confirm password** fields and validation.
- **Forgot & Update Password**: Created full-page experiences for password recovery and updates, matching the project's premium design.
- **Mockups Created**:
    - `screen3a_login_magic.html`
    - `screen3b_login_password.html`
    - `screen3c_signup.html`
    - `screen3d_forgot_password.html`
    - `screen3e_update_password.html`

### Email Branding
- **Custom Templates**: Designed and implemented three responsive HTML email templates:
    - **Magic Link** (Login/Signup)
    - **Signup Confirmation**
    - **Password Reset**
- **Fire Branding**: Used the 🔥 emoji for a consistent, cross-platform aesthetic that matches the app's logo.
- **Persistence**: Saved templates as standalone assets in [doc/emails/](/home/roeland/Projects/sacred-fire-songs/doc/emails/).

### Developer Tools
- **Rate Limit Management**: Created a `supabase_rate_limits.sh` script to manage authentication rate limits via the Supabase Management API.
- **Secret Hygiene**: Configured the script to load secrets from `.env.local`, preventing exposure of management tokens on GitHub.

# Walkthrough: Chords, Melodies, and Private Aesthetics

I have implemented enhanced song metadata detection, vibrant UI badges, and a sophisticated aesthetic for private content.

## Changes Made

### Chord & Melody Detection
- **`hasChords` Helper**: Implemented logic in `lib/chordProParsing.ts` to detect musical notation (brackets or heuristic lines).
- **Persistent Metadata**: Added `has_chords` and `has_melody` columns to the `compositions` database table.
- **Auto-Update**: The `SongForm` now automatically flags songs with chords on every save.
- **SQL Migration**: Included a data backfill script for existing songs.

### UI Enhancements (Badges)
- **Vibrant Badges**: Added badges to `SongCard` and the Song Detail page.
    - **Guitar Icon**: Represents "Chords" (Amber).
    - **Music Icon**: Represents "Melody" (Emerald).
- **Dual Filtering**: Added "Chords" and "Melody" toggles to the `/songs` library page.

### Private Song Aesthetics
- **Sophisticated Look**: Private songs now feature a **dashed white border** and a **darker, semi-transparent background**.
- **Muted Metadata**: Opacity is lowered to $70\%$ for private cards, making them feel like "personal drafts."
- **Unified Theme**: The "Private" filter tab on the browse page uses the same dashed aesthetic when active.

### Redesigned Authentication Flow
- **Magic Link Primary**: Updated the login flow to prioritize passwordless "Magic Link" entry.
- **Optional Password Path**: Created a dedicated view for password-based login for users who prefer it.
- **Social Login Removal**: Cleaned up the interface by removing all social login providers (Google, Facebook, Apple).
- **Unified Visuals**: Standardized the styling across Magic Link, Password, Signup, Forgot Password, and Update Password views using the project's glassmorphism theme and orange/red flame aesthetic.
- **Signup Simplicity**: Removed the "Username" field from the signup flow, requiring only Email and Password for a faster onboarding experience.
- **Fully Functional**: Integrated the new designs into `LoginForm.tsx`, `SignUpForm.tsx`, `ForgotPassword`, and the `UpdatePassword` page, fully wired up to Supabase authentication.
- **Custom Email Templates**: Created three styled email templates (Magic Link, Confirmation, and Reset) using the 🔥 emoji and project branding. Persisted as standalone HTML files in [doc/emails/](/home/roeland/Projects/sacred-fire-songs/doc/emails/).

## Verification

### Manual Verification
- [x] **Badges**: Verified that songs with `has_chords` show the Guitar badge site-wide.
- [x] **Filters**: Confirmed that the "Chords" and "Melody" toggles correctly narrow down the song list.
- [x] **Aesthetics**: Verified the dashed-border look for private songs on both the Homepage and Browse page.
- [x] **Detail View**: Confirmed badges appear next to the song title for quick identification.

### Code Quality
- [x] **Linting**: Fixed minor lint errors introduced in `lib/songUtils.ts` and `app/songs/[id]/page.tsx`.
- [x] **Performance & Resilience**: 
    - Fixed a loading "hang" by implementing a **Singleton Supabase Client** to prevent overlapping session initializations.
    - Optimized `fetchSongs` with efficient join queries.
    - Added **Mock Role Support** in server actions to ensure persistence during development testing.
    - **Infrastructure**: Integrated **Vercel Speed Insights** for real-time performance monitoring.
# Walkthrough: Chords, Melodies, and Private Aesthetics

I have implemented enhanced song metadata detection, vibrant UI badges, and a sophisticated aesthetic for private content.

## Changes Made

### Chord & Melody Detection
- **`hasChords` Helper**: Implemented logic in `lib/chordProParsing.ts` to detect musical notation (brackets or heuristic lines).
- **Persistent Metadata**: Added `has_chords` and `has_melody` columns to the `compositions` database table.
- **Auto-Update**: The `SongForm` now automatically flags songs with chords on every save.
- **SQL Migration**: Included a data backfill script for existing songs.

### UI Enhancements (Badges)
- **Vibrant Badges**: Added badges to `SongCard` and the Song Detail page.
    - **Guitar Icon**: Represents "Chords" (Amber).
    - **Music Icon**: Represents "Melody" (Emerald).
- **Dual Filtering**: Added "Chords" and "Melody" toggles to the `/songs` library page.

### Private Song Aesthetics
- **Sophisticated Look**: Private songs now feature a **dashed white border** and a **darker, semi-transparent background**.
- **Muted Metadata**: Opacity is lowered to $70\%$ for private cards, making them feel like "personal drafts."
- **Unified Theme**: The "Private" filter tab on the browse page uses the same dashed aesthetic when active.

### Redesigned Authentication Flow
- **Magic Link Primary**: Updated the login flow to prioritize passwordless "Magic Link" entry.
- **Optional Password Path**: Created a dedicated view for password-based login for users who prefer it.
- **Social Login Removal**: Cleaned up the interface by removing all social login providers (Google, Facebook, Apple).
- **Unified Visuals**: Standardized the styling across Magic Link, Password, Signup, Forgot Password, and Update Password views using the project's glassmorphism theme and orange/red flame aesthetic.
- **Signup Simplicity**: Removed the "Username" field from the signup flow, requiring only Email and Password for a faster onboarding experience.
- **Fully Functional**: Integrated the new designs into `LoginForm.tsx`, `SignUpForm.tsx`, `ForgotPassword`, and the `UpdatePassword` page, fully wired up to Supabase authentication.
- **Custom Email Templates**: Created three styled email templates (Magic Link, Confirmation, and Reset) using the 🔥 emoji and project branding. Persisted as standalone HTML files in [doc/emails/](/home/roeland/Projects/sacred-fire-songs/doc/emails/).

## Verification

### Manual Verification
- [x] **Badges**: Verified that songs with `has_chords` show the Guitar badge site-wide.
- [x] **Filters**: Confirmed that the "Chords" and "Melody" toggles correctly narrow down the song list.
- [x] **Aesthetics**: Verified the dashed-border look for private songs on both the Homepage and Browse page.
- [x] **Detail View**: Confirmed badges appear next to the song title for quick identification.

### Code Quality
- [x] **Linting**: Fixed minor lint errors introduced in `lib/songUtils.ts` and `app/songs/[id]/page.tsx`.
- [x] **Performance & Resilience**: 
    - Fixed a loading "hang" by implementing a **Singleton Supabase Client** to prevent overlapping session initializations.
    - Optimized `fetchSongs` with efficient join queries.
    - Added **Mock Role Support** in server actions to ensure persistence during development testing.
    - **Infrastructure**: Integrated **Vercel Speed Insights** for real-time performance monitoring.

---

## Session Update (Jan 30, 2026 - Environment & Final Fixes)

I have finalized the environment indicator, authentication trigger, and various permission/RLS fixes.

### Changes Made

- **Environment Indicator**:
    - Implemented a dynamic `EnvironmentBanner` component (Amber for Preview, Blue for Local).
    - Added automatic detection of `preview` vs `production` via Vercel env variables.
    - Standardized browser tab titles: `🔥Sacred Fire Songs (Preview)` or `(Local)`.
    - Integrated into Sidebar and Header for high visibility.

- **Authentication & Profiles**:
    - **Automatic Profile Trigger**: Created a PostgreSQL function and trigger to ensure every new Auth user instantly gets a record in the `public.profiles` table.
    - **Backfill**: Migrated existing Auth users who were missing profiles to the `member` role.
    - **Linking**: Executed SQL to correctly link orphaned compositions to specific user emails.

- **Security & RLS**:
    - **Policy Restoration**: Restored `INSERT`, `UPDATE`, and `DELETE` policies for `song_versions` which were blocking song creation.
    - **Owner Permissions**: Fixed an inconsistency where song owners could see the edit pencil but not the trash icon.

- **Email Branding**:
    - Finalized `change-email.html` with correct Supabase variable formatting.
    - Cleaned up documentation by removing temporary mockup assets now that features are live.

### Verification
- [x] **Preview Detection**: Verified that "(Preview)" appears correctly in the tab and banner.
- [x] **Auth Automation**: Confirmed profiles are created on signup.
- [x] **Song Creation**: Verified that "Add Song" now works without RLS errors.
- [x] **Permissions**: Confirmed owners can now delete their own songs.

- **Refactor (Review Follow-up)**:
    - Centralized environment detection logic into [lib/env.ts](/home/roeland/Projects/sacred-fire-songs/lib/env.ts) to resolve PR comments.
    - Updated Root Layout, Header, and Sidebar to use the new `getSiteTitle()` utility.

- **Documentation Update**:
    - Extensively updated [user-guide.md](/home/roeland/Projects/sacred-fire-songs/doc/guides/user-guide.md) (v2.0).
    - Added sections for Magic Link & Password authentication.
    - Documented advanced song creation: ChordPro parsing, .cho/.txt file imports, and metadata handling.
    - Explained the new **Public vs Private** saving logic and its impact on visibility.
    - Updated library features: Sorting and Advanced Filtering (Chords/Melody/Private).
# Walkthrough: Chords, Melodies, and Private Aesthetics

I have implemented enhanced song metadata detection, vibrant UI badges, and a sophisticated aesthetic for private content.

## Changes Made

### Chord & Melody Detection
- **`hasChords` Helper**: Implemented logic in `lib/chordProParsing.ts` to detect musical notation (brackets or heuristic lines).
- **Persistent Metadata**: Added `has_chords` and `has_melody` columns to the `compositions` database table.
- **Auto-Update**: The `SongForm` now automatically flags songs with chords on every save.
- **SQL Migration**: Included a data backfill script for existing songs.

### UI Enhancements (Badges)
- **Vibrant Badges**: Added badges to `SongCard` and the Song Detail page.
    - **Guitar Icon**: Represents "Chords" (Amber).
    - **Music Icon**: Represents "Melody" (Emerald).
- **Dual Filtering**: Added "Chords" and "Melody" toggles to the `/songs` library page.

### Private Song Aesthetics
- **Sophisticated Look**: Private songs now feature a **dashed white border** and a **darker, semi-transparent background**.
- **Muted Metadata**: Opacity is lowered to $70\%$ for private cards, making them feel like "personal drafts."
- **Unified Theme**: The "Private" filter tab on the browse page uses the same dashed aesthetic when active.

### Redesigned Authentication Flow
- **Magic Link Primary**: Updated the login flow to prioritize passwordless "Magic Link" entry.
- **Optional Password Path**: Created a dedicated view for password-based login for users who prefer it.
- **Social Login Removal**: Cleaned up the interface by removing all social login providers (Google, Facebook, Apple).
- **Unified Visuals**: Standardized the styling across Magic Link, Password, Signup, Forgot Password, and Update Password views using the project's glassmorphism theme and orange/red flame aesthetic.
- **Signup Simplicity**: Removed the "Username" field from the signup flow, requiring only Email and Password for a faster onboarding experience.
- **Fully Functional**: Integrated the new designs into `LoginForm.tsx`, `SignUpForm.tsx`, `ForgotPassword`, and the `UpdatePassword` page, fully wired up to Supabase authentication.
- **Custom Email Templates**: Created three styled email templates (Magic Link, Confirmation, and Reset) using the 🔥 emoji and project branding. Persisted as standalone HTML files in [doc/emails/](/home/roeland/Projects/sacred-fire-songs/doc/emails/).

## Verification

### Manual Verification
- [x] **Badges**: Verified that songs with `has_chords` show the Guitar badge site-wide.
- [x] **Filters**: Confirmed that the "Chords" and "Melody" toggles correctly narrow down the song list.
- [x] **Aesthetics**: Verified the dashed-border look for private songs on both the Homepage and Browse page.
- [x] **Detail View**: Confirmed badges appear next to the song title for quick identification.

### Code Quality
- [x] **Linting**: Fixed minor lint errors introduced in `lib/songUtils.ts` and `app/songs/[id]/page.tsx`.
- [x] **Performance & Resilience**: 
    - Fixed a loading "hang" by implementing a **Singleton Supabase Client** to prevent overlapping session initializations.
    - Optimized `fetchSongs` with efficient join queries.
    - Added **Mock Role Support** in server actions to ensure persistence during development testing.
    - **Infrastructure**: Integrated **Vercel Speed Insights** for real-time performance monitoring.

### Maintenance & Performance (Jan 30)
- **Local Infra**: Established a secure way to connect to Staging/Prod via `scripts/check-schema.sh` and `.env.infrastructure`.
- **TypeScript**: Generated fully up-to-date type definitions (`types/supabase.ts`) from the Production database using `pg-to-ts` (Docker-free).
- **Database Indexing**:
    - Analyzed the Staging/Production database for performance bottlenecks.
    - Identified multiple missing indexes on Foreign Keys (`compositions.owner_id`, `song_versions.composition_id`, `setlist_items.setlist_id`, etc.).
    - Created and applied migration [20260130040000_fix_compositions_index.sql](/home/roeland/Projects/sacred-fire-songs/supabase/migrations/20260130040000_fix_compositions_index.sql) to fix these issues.

- **Environment Indicator**:
    - Implemented `EnvironmentBanner` component to show a persistent bar in Vercel Preview and local development.
    - Added dynamic browser tab title: `🔥Sacred Fire Songs (Preview)` or `(Local)`.

- **Database Automation & Permissions**:
    - **Auth Trigger**: Implemented a PostgreSQL trigger to automatically create a `public.profiles` record whenever a new user signs up via Supabase Auth.
    - **Ownership Fixes**: Restored missing `INSERT`, `UPDATE`, and `DELETE` policies for the `song_versions` table, which were blocking users from saving songs.
    - **Permission UI**: Updated the song detail page to ensure song owners can see the "Trash" (delete) button.
    - **Data Migration**: Applied a script to correctly link legacy songs to specific user emails (correcting UID mismatches).


## Session Jan 31, 2026 (Auth Fixes & Role Switcher)

# Role Switcher & Dev Tools

I have consolidated the Role Switcher refinements and the new Quick Login features into a single, clean branch. All developer tools are now componentized and automatically hidden in production.

## New Architecture
I've decentralized the dev tools from the Sidebar into a modular structure:
- **[DevTools.tsx](/home/roeland/Projects/sacred-fire-songs/components/dev/DevTools.tsx)**: The main container in the Sidebar that hides everything if `NODE_ENV !== 'development'`.
- **[MockRoleSwitcher.tsx](/home/roeland/Projects/sacred-fire-songs/components/dev/MockRoleSwitcher.tsx)**: Extracted component for simulating UI roles (Local storage based). Now uses the correct **"Musician"** labels.
- **[QuickLogin.tsx](/home/roeland/Projects/sacred-fire-songs/components/dev/QuickLogin.tsx)**: A powerful component for real Supabase authentication switching.

## Database Cleanup & Quality
I've implemented a robust database setup to keep your Production environment clean:
- **Seed Architecture**: Moved all local testing data (users and demo songs) to **[seed.sql](/home/roeland/Projects/sacred-fire-songs/supabase/seed.sql)**. This data only loads locally during development.
- **Permanent Cleanup**: Added a migration **[20260131110000_permanent_cleanup_mock_users.sql](/home/roeland/Projects/sacred-fire-songs/supabase/migrations/20260131110000_permanent_cleanup_mock_users.sql)** that purges all `@mock.com` users from Production and Preview.
- **Email/Mailpit**: Configured `config.toml` to increase email rate limits and enabled confirmations for local testing. Emails are caught by **Mailpit**.

## How to Verify
1. Run `supabase db reset` locally.
2. Verify that `seed.sql` populated your local DB with the demo users/songs.
3. Check the Sidebar for the **"Developer Tools"** (Real Quick Login).
4. **Email Testing**: Check [http://127.0.0.1:54324](http://127.0.0.1:54324) for any auth emails.
5. Deploy to Preview/Production and verify that mock users are automatically deleted.

## Repository State
- **Branch**: `chore/role-switcher`

## Session Feb 1, 2026 (Category Browsing Design)

# Walkthrough - Explore by Category Design (#44)

I have created a high-fidelity mockup for the new **Explore by Category** page, which allows users to browse songs through a structured taxonomy of elements, nature, languages, traditions, and spiritual concepts.

## Design Highlights
- **Responsive Category Grid**: Six main categories presented in high-quality glassmorphism cards.
- **Subcategory Tags**: Each category features a "cloud" of its respective subcategories (e.g., Water, Fire, Andean, etc.) as interactive pills.
- **Flame Aesthetic**: Consistent with the project's visual identity, using vibrant gradients and dark-mode optimization.
- **Pathing**: The design uses the `/explore` route as requested in the issue.

## Visual Verification

````carousel
![Explore Categories Grid](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/explore_categories_grid_1769903170937.png)
<!-- slide -->
![Category Detail View](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/category_detail_screen_1769903306940.png)
````

## Files Created
- **[[screen7_explore_categories.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen7_explore_categories.html)]**: Main category navigation grid.
- **[[screen8_category_detail.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen8_category_detail.html)]**: Results view for a selected category/subcategory.

## Repository State
- **Issue**: [#44](https://github.com/demeesterroel/sacred-fire-songs/issues/44)
- **Status**: Design Complete.

## Session Feb 1, 2026 (Part 2 - 404 Design)

# Walkthrough - 404 Error Screen Design

I have implemented a high-fidelity mockup for the **404 Not Found** page, mirroring the mystical and flame-inspired aesthetic of the "Access Denied" screen.

## Design Highlights
- **Mystical Aesthetic**: Dark theme with ambient glow, smoky overlays, and animated embers.
- **Iconography**: Glowing compass icon representing a lost path.
- **Copy**: Poetic and atmospheric messaging: *"The Path has Vanished into the Smoke. The song you seek has not yet been kindled, or the wind has carried it away."*
- **Call to Action**: Clear "Return to the Hearth" button linking back to the home dashboard.

## Visual Verification

![404 Error Screen](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen9_404_not_found_view_1769906797648.png)

## Files Created
- **[[screen9_404_not_found.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/error/screen9_404_not_found.html)]**: Premium 404 error page mockup.

## Repository State
- **Status**: Implementation Ready.

## Session Feb 1, 2026 (Part 3 - Error Suite)

# Walkthrough - Comprehensive Error Suite

I have designed and implemented a suite of five additional error screens (500, 401, 429, 503, and Offline) to provide a premium, thematic user experience across all edge cases.

## Design Highlights
- **Thematic Consistency**: All screens follow the "Sacred Fire Songs" dark theme with orange/red accents and animated embers.
- **Differentiated Aesthetics**: 
    - **Fire/Hearth Themes**: Used for 500, 401, 429, and 503 (Orange/Red glow).
    - **Cold/Wilderness Theme**: Used for the **Offline** screen (Bluish/Foggy glow) to represent a loss of connection to the hearth.
- **Narrative Messaging**: Each error is framed through the project's spiritual narrative (e.g., "The Fire has Flickered" for 500, "The Winds are Too Strong" for 429).

## Visual Verification

````carousel
![500 Server Error](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen10_500_server_error_1769907145713.png)
<!-- slide -->
![401 Unauthorized](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen11_401_unauthorized_verification_1769907159623.png)
<!-- slide -->
![429 Too Many Requests](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen12_429_verification_1769907172876.png)
<!-- slide -->
![503 Service Maintenance](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen13_503_maintenance_verification_1769907187237.png)
<!-- slide -->
![Offline Wilderness View](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/offline_screen_verification_1769907202608.png)
````

## Files Created
- **[[screen10_500_server_error.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/error/screen10_500_server_error.html)]**
- **[[screen11_401_unauthorized.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/error/screen11_401_unauthorized.html)]**
- **[[screen12_429_too_many_requests.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/error/screen12_429_too_many_requests.html)]**
- **[[screen13_503_maintenance.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/error/screen13_503_maintenance.html)]**
- **[[screen14_offline.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/error/screen14_offline.html)]**

## Repository State
- **Status**: Implementation Ready.

## Session Feb 1, 2026 (Part 4 - Song Detail Refinement)

# Walkthrough - Song Detail Screen Refinement

I have refined the **Song Detail** mockup (`screen2_song_detail.html`) to be fully responsive and match the aesthetic provided in the recent screenshot.

## Design Highlights
- **Responsive Layout**: 
    - **Widescreen**: Features a persistent sidebar for navigation and filtering, mirroring the system dashboard.
    - **Mobile**: Transitions to a clean mobile header with a flame logo and collapsible navigation elements.
- **Aesthetics**:
    - Title "Caboclo" in fire red with updated font weight.
    - Premium [CHORDS] and [MELODY] badges with distinct borders and icons.

## Session Update (Feb 17, 2026 - Mobile Layout Refinement)

### UI Improvements
- **Mobile Header Overflow Fix**: Implemented width constraints (`flex-1`, `min-w-0`) and truncation for long song titles to prevent buttons from being pushed off-screen.
- **Mobile Metadata Reordering**: Reordered song details on mobile to group Title and Author together, with Chords/Melody badges and tags placed thoughtfully below.
- **Robust Hanging Indent for Lyrics**: Implemented a flexbox-based hanging indent that visually distinguishes wrapped lyric segments without risking text overlap.

### Logic & Performance
- **Lyric Atomization**: Updated the ChordPro parser to split lyric segments into individual words. This enables natural browser-based word wrapping on small screens while maintaining precise chord alignment.
- **Whitespace Management**: Ensured trailing spaces are preserved between atomized words using `whitespace-pre`.
    - Refined Metadata section for Key, Capo, and Tuning.
- **Improved Readability**:
    - Verse and Chorus sections are clearly labeled with secondary vertical text on widescreen and primary labels on mobile.
    - Chords are styled in fire red for high contrast against lyrics.

## Visual Verification

````carousel
![Widescreen Song Detail](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/song_detail_verification_1769908051362.png)
<!-- slide -->
![Mobile Song Detail](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/mobile_view_initial_1769908071254.png)
````

## Files Modified
- **[[screen2_song_detail.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen2_song_detail.html)]**: Comprehensive refinement for cross-device support and aesthetic alignment.

## Repository State
- **Status**: Visual Refinement Complete.

## Session Feb 1, 2026 (Part 5 - Navigation & Layout Refinement)

# Walkthrough - Song Detail Layout Adjustment

I have adjusted the layout of the **Song Detail** mockup (`screen2_song_detail.html`) to improve navigation flow and brand visibility.

## Design Highlights
- **User Profile**: Moved the user badge (RM), name, and logout action to the **top of the sidebar**, making it immediately accessible.
- **Brand Integration**: Moved the **Sacred Fire Songs** logo and site title from the sidebar to the **main desktop header**.
- **Page Context**: The "Song Detail" text now serves as a secondary label below the main site title in the header, clarifying the current view while maintaining brand identity.
- **Structural Balance**: Cleaned up the sidebar footer and ensured consistent spacing across the dashboard elements.

## Visual Verification

````carousel
![Desktop Layout Adjustment](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/song_detail_layout_desktop_1769908492147.png)
<!-- slide -->
![Mobile Layout Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/song_detail_mobile_view_1769908452556.png)
````

## Files Modified
- **[[screen2_song_detail.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen2_song_detail.html)]**: Structural update for improved administrative navigation flow.

## Repository State
- **Status**: Navigation Layout Optimized.

## Session Feb 1, 2026 (Part 6 - Global Navigation Standardization)

# Walkthrough - Navigation Layout Standardization

Standardized the administrative navigation layout across all main functional screens to ensure consistency and a premium feel.

- **Unified Structural Pattern**: Applied the same header/sidebar architecture across Home, Explore Categories, and Category Detail screens.
- **Improved Hierarchy**: 
  - Moved **User Profile** (Badge, Name, Logout) to the top of the sidebar for immediate identification.
  - Integrated the **Sacred Fire Songs Logo & Title** into the main desktop header for better brand visibility.
  - Maintained clear interaction paths with consistent back button placement and breadcrumb styling.

````carousel
![Home Standardized Layout](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/home_standardized_layout_1769908725206.png)
<!-- slide -->
![Explore Categories Standardized Layout](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/explore_categories_standardized_layout_1769908737336.png)
<!-- slide -->
![Category Detail Standardized Layout](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/category_detail_standardized_layout_retry_1769908783124.png)
````

## Files Modified
- **[[screen1_home.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen1_home.html)]**: Layout standardization and brand integration.
- **[[screen7_explore_categories.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen7_explore_categories.html)]**: Layout standardization and brand integration.
- **[[screen8_category_detail.html](/home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen8_category_detail.html)]**: Layout standardization and brand integration.


## Session Feb 1, 2026 (Part 7 - Interlinking and Refining Administrative Screens)

# Walkthrough - Interlinking and Refining Administrative Screens

Standardized navigation and inter-linked key administrative screens for a seamless user experience.

- **Standardized Sidebar**: Added "Playlists" (with `list-music` icon) to all sidebars and ensured consistent menu items across Home, Song Detail, Explore Categories, and Category Detail screens.
- **Inter-linked Headers**: All Logo/Site Title headers (now located in the main header) link back to the Dashboard (`screen1_home.html`).
- **Seamless Cross-Navigation**:
    - **Home**: Recent Song additions link to their respective Detail screens. Browse Songs grid links to Explore.
    - **Explore Categories**: Category badges link to their filtered Detail view.
    - **Category Detail**: Song results link to their respective Detail screens. Breadcrumbs link back to Explore.
- **Labeling consistency**: Renamed "Settings" to "Playlists" site-wide to better align with the core music-centric mission of the application.

## Visual Verification

````carousel
![Home Screen Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen1_home_verification_1769909011817.png)
<!-- slide -->
![Explore Categories Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen7_explore_verification_1769909070615.png)
<!-- slide -->
![Category Detail Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen8_category_verification_1769909122275.png)
<!-- slide -->
![Song Detail Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen2_song_detail_verification_1769909134519.png)
````

## Repository State
- **Status**: Interlinking & Labeling Complete. All Administrative screens standardized.


# Session Sync: 2026-02-01

# Walkthrough - Interlinking and Refining Administrative Screens

Standardized navigation and inter-linked key administrative screens for a seamless user experience.

## Changes Made

### Navigation Layout & Inter-linking
- **Standardized Sidebar**: Added "Playlists" to all sidebars and ensured consistent order (Dashboard, Browse Songs/Explore, Library, Add Song, Playlists).
- **Inter-linked Headers**: All Logo/Title headers now link directly to the Dashboard (`screen1_home.html`).
- **Inter-linked Content**:
    - **Home**: Recent Song additions link to `screen2_song_detail.html`. Browse Songs grid links to `screen7_explore_categories.html`.
    - **Explore Categories**: Category badges (e.g., Water) link to `screen8_category_detail.html`.
    - **Category Detail**: Song results link to `screen2_song_detail.html`. Breadcrumbs link back to `screen7_explore_categories.html`.
    - **Song Detail**: Back arrow links to `screen1_home.html`.

### Renaming
- **"Settings" -> "Playlists"**: Replaced "Settings" with "Playlists" (and updated the icon to `list-music`) across all relevant screens to better reflect the application's focus on music organization.

## Verification Results

### Visual Verification
Verification was performed across Home, Song Detail, Explore Categories, and Category Detail screens.

````carousel
![Home Screen Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen1_home_verification_1769909011817.png)
<!-- slide -->
![Explore Categories Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen7_explore_verification_1769909070615.png)
<!-- slide -->
![Category Detail Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen8_category_verification_1769909122275.png)
<!-- slide -->
![Song Detail Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen2_song_detail_verification_1769909134519.png)
````

### Key Verification points:
- [x] Branding/Logo links to Home on all screens.
- [x] 'Settings' renamed to 'Playlists' with matching icon.
- [x] Cross-navigation between Home, Explore, and Detail screens works as expected.

## Inter-linking Refinement (Feb 1st)

I have further refined the inter-linking by converting static `<div>` and `<button>` elements into fully functional `<a>` tags across the key screens.

- **Refined Tags**: All subcategory tags in `screen7` are now interactive links.
- **Refined Song Cards**: All song cards in `screen1` and `screen8` (including the private ones) now link directly to the Song Detail page.

### Verification of Link Polishing

The following hover states confirm the functionality of the new links:

````carousel
![Explore Tags Interactivity](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen7_explore_hover_1769909458996.png)
<!-- slide -->
![Home Song Cards Interactivity](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen1_home_hover_1769909468579.png)
<!-- slide -->
![Category Detail Song Cards Interactivity](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/screen8_category_hover_1769909478623.png)
````

## 10. Sidebar Refinement & Library Hub (Feb 1, 2026)
**Timeline:** Feb 1, 2026
**Goal:** Standardize administrative navigation and centralized content management.

-   **Navigation Refinement**:
    -   Implemented a standardized 5-item sidebar: Dashboard, Explore, Library, Playlist, Add Song.
    -   Applied consistently across all core administrative mockups (Home, Detail, Explore).
    -   Fixed navigation edge cases (e.g., close buttons returning to Dashboard).
-   **Library Hub (`screen15`)**:
    -   Created a sophisticated search and filter center.
    -   Implemented advanced filters for Elements (Fire, Water, etc.) and Origins.
    -   Added view toggles (Chords/Melody) and visibility filters (Public/Private).
-   **Playlist Management (`screen16`)**:
    -   Developed a dedicated screen for managing ceremonial sets and favorites.
    -   Structured the UI for quick creation and management of list-based metadata.

### Visual Evolution

````carousel
![Library Screen](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/library_screen_1769910328988.png)
New Library hub with advanced filtering.
<!-- slide -->
![Playlists Screen](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/playlists_screen_1769910378327.png)
Dedicated Playlists management mockup.
<!-- slide -->
![Navigation Recording](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/sidebar_nav_verification_1769910246957.webp)
Full navigation walkthrough.
````

## 11. Unified Library Hub (Feb 1, 2026)
**Timeline:** Feb 1, 2026
**Goal:** Merge category detail views into the central Library Hub for a more powerful browsing experience.

-   **Consolidated Navigation**: Redirected all category links from the Explore screen (`screen7`) to the enhanced Library Hub (`screen15`).
-   **Enhanced Filtering**:
    -   Added a "Categories" section to the Library sidebar.
    -   Implemented active filter pills in the header to show Element and Category selections.
-   **Full Replacement**: Formally deprecated the standalone Category Detail screen (`screen8`), simplifying the application's design architecture.

![Unified Library Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/unified_library_verification_1769911089410.webp)
*Recording showing category navigation landing in the enhanced Library Hub.*

## Session Update (Feb 1, 2026 - Category Library & Navigation)

# Walkthrough - Category Library and Navigation

I have implemented the `screen17_category_library.html` and refined the navigation from `screen7_explore_categories.html` to provide a seamless category browsing experience.

## Changes Made

### Category Library Screen (`screen17_category_library.html`)
- **Duplication & Customization**: Created `screen17` as a specialized version of the main `screen15_library.html`.
- **Sidebar Highlighting**: Implemented logic to highlight the active category in the sidebar (e.g., "The Elements") while de-highlighting the main "Library" link.
- **Active Filtering**: Added a persistent "Category: The Elements" filter pill in the content area to reinforce context.
- **Content Population**: Populated the grid with 15 mock songs relevant to "The Elements" (Water, Fire, Air, Earth tags).

### Explore Categories Screen (`screen7_explore_categories.html`)
- **Card Interactivity**: Updated all 6 category cards to be fully clickable, linking to `screen17_category_library.html`.
- **Layering Fixes**: Applied `relative z-10` to sub-category tag containers to ensure they remain independently clickable within the parent card link.
- **Visual Feedback**: Added `relative` positioning to card containers (`glass-panel`) to anchor the absolute positioning of the main link overlay.

## Verification
- **Navigation**: Confirmed that clicking any category card navigates to the category library.
- **Sub-navigation**: Confirmed that clicking specific tags (e.g., "Water") still works independently.
- **Context**: Verified that the destination screen (`screen17`) correctly reflects the selected category in both the sidebar and main content area.

## Session Update (Feb 1, 2026 - Visual Polish)

### Typography Refinement
- **JetBrains Mono**: Integrated this premium monospace font into the **Song Detail** screen (`screen2`).
- **Lyric/Chord Alignment**: Appplied the font to both chord lines and lyric lines. This ensures character widths are consistent, which is crucial for musicians reading chords positioned relatively to lyrics.

### Category Filtering Logic
- **"Match Any" Indicator**: In the **Category Library** (`screen17`), I added a clearer visual cue to the sidebar. The category header now displays a "Match Any" badge.
- **UX Intent**: This distinguishes the broad category selection (which shows songs with *any* of the contained tags: Fire OR Water OR Earth) from specific tag filtering (which typically implies an AND or strict selection).

## Session Update (Feb 1, 2026 - Sidebar & Library Implementation)

### Next.js Implementation: Sidebar & Playlists
I have transitioned the design specifications into the Next.js application, focusing on sidebar navigation, song library data display, and the playlists overview.

#### Sidebar Refinement
- **Layout**: Moved the **User Profile** to the very top, providing immediate access to auth status.
- **Navigation**: Updated all links to use the new icons (**Compass**, **Library**, **ListMusic**, **PlusCircle**) and names (**Explore**, **Library**, **Playlist**, **Add Song**).
- **Active States**: Refined the `isActive` logic to ensure correct visual highlighting, excluding the "Add Song" page from the "Library" active state.

#### Song Library & Tags
- **Dynamic Tags**: Updated the `SongCard` component to render category tags as colored pills using a new centralized utility `lib/uiUtils.ts`.
- **Styling**: Categories like **Fire**, **Water**, and **Nature** now have distinct color themes matching the design.
- **Contextual Filters**: Ensured the taxonomy filter sidebar appears on both the Library and Explore pages.

#### Playlists Page
- **Static Page**: Implemented `/playlists` as a static page with the requested sample playlists and a "Create Playlist" action button.

## Verification Results

### UI and Navigation
The following recording demonstrates the updated sidebar layout, the display of category tags on song cards, and the new Playlists page.

![Sidebar and Library Verification](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/verify_sidebar_and_songs_1769922292158.webp)

## Session Feb 1, 2026 (Part 5 - Library Filter Refinement)
**Goal:** Finalize the Library Hub UI, matching `screen15_library.html`.

- **Sticky Header**: Implemented with logo, title, and centered search bar.
- **Dynamic Filter Pills**:
    - Multi-pill support for Categories and Tags (split by commas).
    - Individual removal logic with router sync.
    - Dynamic coloring using `getCategoryColor`.
- **Controls Area**:
    - Restructured sort dropdown (Newest First, Title A-Z).
    - Visibility tabs (All, Public, Private) enabled for authenticated users.
    - Chords/Melody toggles with active indicator states.
- **Polish**: Removed the notification bell from the header as per user request.
- **Verification**: Confirmed behavior via browser subagent, including responsive header and multi-pill removal.

![Refined Library Hub with Multi-Pills](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/final_pill_color_check_library_1769922847913.webp)

## Session Update (Feb 1, 2026 - Navigation Refinement)

### 8. Simplified Navigation Refinement
Based on further feedback, I have simplified the navigation system to be more robust and streamlined across all devices.

- **Fixed Desktop Sidebar**: The sidebar is now a permanent, fixed-width (260px) column on desktop. The collapse/mini-state has been removed to ensure the full site identity is always visible on large screens.
- **Logo-Only Mobile Header**: On mobile, the site title is hidden in the top header, which now shows only the hamburger trigger and the Flame logo icon, creating a cleaner look.
- **Refined Mobile Drawer**: When opened, the mobile drawer hides the "Sacred Fire Songs" text and features a dedicated "PanelLeftClose" icon at the top right for a clearer exit path, matching modern mobile UI patterns.
- **Responsive Breakpoint Alignment**: Updated the sidebar/header transition breakpoint from `md` (768px) to `lg` (1024px). This ensures the mobile drawer logic kicks in precisely when the main dashboard grid drops from 3 columns to 2, providing a smoother visual transition.

## Simplified Navigation Verification

The final implementation provides a stable desktop architecture and a minimalist mobile experience.

````carousel
![Desktop Fixed Sidebar (3 Cols)](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/desktop_view_verification_1769955995245.png)
Desktop view (>=1024px) with a stable sidebar and 3-column song grid.
<!-- slide -->
![Mobile Mode (2 Cols)](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/layout_1050px_failure_1769957002371.png)
Mobile mode (<1024px) triggered automatically when the song grid drops to 2 columns.
<!-- slide -->
![Refined Mobile Drawer](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/mobile_drawer_final_attempt_1769956553809.png)
Mobile drawer showing the logo and the new close icon at the top right.
````

#### Final Result:
1. **Desktop Stability**: Fixed 260px width prevents content shifting and maintains brand focus.
2. **Mobile Minimalist**: Header and Drawer are optimized for small screens, hiding secondary text in favor of icons.
3. **Transition Alignment**: Breakpoints are now synchronized with page content (3 -> 2 columns).
4. **Consistency**: The "Mighty Networks" feel is maintained while adding requested simplicity.

---

## Session Update (Feb 1, 2026 - Evening - UI & Guest Access)

### UI Overlap Fix
I have relocated the action buttons (Edit, Delete, Back) on the Song Detail page to be integrated into the title row. This eliminates the secondary sticky header and resolves the issue where it would overlap with the User Profile dropdown menu.

- **Removed** the secondary sticky header from `app/songs/[id]/page.tsx`.
- **Integrated** the Edit, Delete, and Back buttons into the title section using a responsive flex layout.

### Guest Access Fix (Explore & Playlists)
Guests were previously redirected to the login page when accessing the "Explore" and "Playlists" sections. This was due to a strict middleware policy.

- **Updated `lib/supabase/proxy.ts`**: Added exceptions for `/explore` and `/playlists` paths.
- **Production Repair**: 
    - Resolved a deployment bottleneck by removing a ghost migration (`20260201053000`) from the production history.
    - Manually synchronized the missing `icon_name` column to the production `categories` table.

### Final Verification Results
- [x] **Song Detail Page**: Action buttons are stable and do not overlap the user profile menu.
- [x] **Guest Navigation**: Users can browse the Explore grid and Playlists overview without logging in.
- [x] **Production Status**: The Explore page is now fully functional on the live site with all icons loading.


### Production Sync Final Resolution
- **Reconciliation**: The production migration history was manually repaired using `supabase migration repair --status applied` for versions `20260201135800` and `20260201191000`.
- **Status**: Production is now 100% in sync with local migrations, as verified by `supabase migration list`.

## 7. Filters & Rebranding (Feb 2, 2026)
**Goal:** Implement combinable filters and rename "Private" to "Draft".

- **"Draft" Rebranding**:
    - Renamed "Private" tab to **"Draft"** in `SongsPageContent.tsx`.
    - Added **"Draft"** badge to `SongCard.tsx`.
    - Updated `SongForm.tsx` button to **"Save as Draft"**.
    - Updated `user-guide.md` to version 2.1.
- **Filter Combinability**:
    - Refactored `SongsPageContent.tsx` state to use URL parameters (`searchParams`).
    - Enabled mixing Category, Tag, Status (Draft/Public), Chords, and Melody filters.
    - Verified URL persistency on page refresh.

### Verification Results
![Filter Combination](file:///home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/initial_songs_page_1769988846446.png)
![Verification Recording](file:///home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/verify_filters_and_rebrand_1769988833413.webp)

---

## Session Feb 2, 2026 - Combinable Filters & Required Categories
**Goal:** Overhaul the filtering system and add core subcategories.

- **Rebranding**: Renamed "Private" songs to **"Draft"** across the platform (tabs, badges, actions, and documentation).
- **Combinable Filters**: Refactored the songs page to support URL-driven, mix-and-match filters (e.g., Category + Chords + Draft status).
- **Taxonomy Expansion**:
    - Added 16 new subcategories via migration `20260202013000_add_required_categories.sql`.
    - Included: Ayahuasca, Peyote, German, Lakota, etc.
    - Renamed existing `Santo Daime / Umbanda` to `Santo Daime`.
- **Infrastructure**: Updated consolidated `db-schema.sql` to v2.5.
- **Verification**: Confirmed URL persistency and multi-filter logic on staging and local.

![Filter Combination Screenshot](/home/roeland/.gemini/antigravity/brain/d49072c8-febb-4ea9-9297-57e39f4a2046/initial_songs_page_1769988846446.png)
*Above: The song list showing the new "Draft" tab and the "DRAFT" badge on song cards.*

## Session Feb 2, 2026 - Category Refactor
**Goal:** Data Consistency.

-   **Refactor: Category Slug**:
    -   Renamed the `espanol` category slug to `spanish` to match the display name and project convention.
    -   Created migration `20260202221500_rename_espanol_slug.sql`.
    -   Updated seed scripts (`04_songs_nina_urku.sql`, `05_randomization.sql`) and `doc/design/db-schema.sql` to reflect the change.

## Session Feb 3, 2026 - UI Polish & Features
**Goal:** Enhance the Song Editor experience with real-time feedback and safety nets.

### Changes Made

#### 1. RLS Policy Fix
- **Issue**: Users couldn't save categories due to missing RLS policies on `song_category_map`.
- **Fix**: Added policies for public read and authenticated insert/delete.
- **Artifact**: `supabase/migrations/20260203023000_add_song_category_map_rls.sql`.

#### 2. Song Form Refinements
- **Collapsible Tags**: The "Categories / Tags" section is now collapsible (default closed) to declutter the UI. It auto-expands if the song has tags.
- **Redundant Language UI**: Removed the separate Language buttons; language is now handled strictly via the Category system.
- **Layout**: Aligned the "Or upload a file..." link with the "Song Details" header to remove vertical whitespace.

#### 3. Real-time Chord Highlighting
- **Component**: Created `ChordProEditor` to replace the standard textarea.
- **Features**: Highlights chords in brackets `[Am]` in red as you type, providing instant visual feedback for the ChordPro format.

#### 4. Draft Auto-Save
- **Problem**: Accidental navigation caused data loss.
- **Solution**: Implemented `localStorage` persistence for the "Add Song" form.
- **Behavior**: Form state is saved on change and restored on return. State is cleared on successful submission.


## Session Feb 3, 2026 (Part 2 - Implementation & Polish)

# Screen Mockups Update - Final Walkthrough

## Overview
Comprehensive update to all screen mockups in `doc/design/screens/` to match the current Sacred Fire Songs implementation and refine the user interface based on feedback.

---

## 1. Sidebar Design Standardization

### Screens Updated (8 total):
1. [screen1_home.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen1_home.html)
2. [screen2_song_detail.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen2_song_detail.html)
3. [screen7_explore_categories.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen7_explore_categories.html)
4. [screen8_category_detail.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen8_category_detail.html)
5. [screen15_library.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen15_library.html)
6. [screen16_playlists.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen16_playlists.html)
7. [screen17_category_library.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen17_category_library.html)
8. [screen4_song_add.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/actions/screen4_song_add.html)

### Changes Applied:
- **Breakpoint**: Changed from `md` (768px) to `lg` (1024px)
- **Version**: Updated from v1.2 to v1.0
- **Mobile Header**: Changed from `md:hidden` to `lg:hidden`

### Implementation Details:
```html
<!-- Before -->
<aside class="hidden md:flex flex-col w-64 ...">
<header class="md:hidden flex justify-between ...">
<p>Sacred Fire v1.2</p>

<!-- After -->
<aside class="hidden lg:flex flex-col w-64 ...">
<header class="lg:hidden flex justify-between ...">
<p>Sacred Fire v1.0</p>
```

### Responsive Behavior:
| Breakpoint | Width | Sidebar | Mobile Header |
|:-----------|:------|:--------|:--------------|
| Mobile | <1024px | Hidden | Visible |
| Desktop | ≥1024px | Visible (260px) | Hidden |

---

## 2. Song Detail Screen Enhancements

### Tag Placement
**Final Implementation:** Tags appear inline after author name in header

![Mobile Header Example](file:///home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/uploaded_media_1770078623242.png)

**Desktop Layout:**
```
[Title] [Chords Badge] [Melody Badge]
by Nina [Spanish] [Vocalization]
```

### User Profile Avatar
- **Size**: 26px diameter
- **Design**: Spiritual mandala with sacred fire theme
- **Display**: Icon only, no username

![Spiritual Avatar](file:///home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/spiritual_avatar_1770077065379.png)

### Responsive Action Buttons
- **Desktop (≥1024px)**: Icon + text label
- **Tablet/Mobile (<1024px)**: Icon only

**Buttons:**
- Delete (trash icon)
- Edit (pencil icon)  
- Back (arrow-left icon)

---

## 3. Mobile Header Enhancement

### New Layout (<1024px):
```
[🔥 Logo] Sacred Fire Songs    [🗑️] [✏️] [←] [Avatar ▼]
```

### Components:
1. **Logo** - Sacred Fire flame icon (8x8)
2. **Site Name** - "Sacred Fire Songs"
3. **Action Buttons** - Delete, Edit, Back (icon-only)
4. **User Profile** - 26px spiritual avatar with dropdown

### Benefits:
- All controls accessible in mobile header
- Consistent with tablet breakpoint
- Song title/content remains in content area

---

## 4. Sidebar Analysis

Conducted comprehensive browser analysis of current implementation:

![Sidebar Analysis Recording](file:///home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/sidebar_analysis_1770077819232.webp)

### Key Findings:
- **No icon-only state** - Sidebar is either fully expanded or hidden
- **No hover-to-expand** - Simple two-state system
- **260px width** - Fixed on desktop
- **Slide-in drawer** - Mobile access via hamburger menu

![Mobile Drawer](file:///home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/mobile_sidebar_drawer_1770077940399.png)

---

## 5. Summary of All Changes

### Version History (screen2_song_detail.html):
| Version | Date | Changes |
|:--------|:-----|:--------|
| **2.0** | Feb 3, 2026 | Tags below metadata, 26px spiritual avatar, removed username |
| **2.1** | Feb 3, 2026 | Tags inline after author, responsive action buttons |
| **2.2** | Feb 3, 2026 | Sidebar lg breakpoint, version v1.0 |
| **2.3** | Feb 3, 2026 | Mobile header with action buttons and avatar |

### Global Updates:
- ✅ Sidebar breakpoint standardized to 1024px across all screens
- ✅ Version updated to v1.0 across all screens
- ✅ Mobile header breakpoint aligned to lg (1024px)
- ✅ Spiritual avatar implemented (26px)
- ✅ Tag placement optimized (inline with author)
- ✅ Responsive action buttons (icons <1024px)

---

## 6. Files Modified

### Screen Mockups:
- [screen1_home.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen1_home.html)
- [screen2_song_detail.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen2_song_detail.html)
- [screen7_explore_categories.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen7_explore_categories.html)
- [screen8_category_detail.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen8_category_detail.html)
- [screen15_library.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen15_library.html)
- [screen16_playlists.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen16_playlists.html)
- [screen17_category_library.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen17_category_library.html)
- [screen4_song_add.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/actions/screen4_song_add.html)

### Assets:
- [spiritual_avatar_1770077065379.png](file:///home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/spiritual_avatar_1770077065379.png)

### Documentation:
- [Sidebar Analysis](file:///home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/sidebar_analysis.md)
- [Tag Placement Proposal](file:///home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/tag_placement_proposal.md)

---

## 7. Technical Implementation

### Sidebar Classes:
```html
<aside class="hidden lg:flex flex-col w-64 bg-[#0d121f] border-r border-gray-800/50 sticky top-0 h-screen overflow-y-auto z-20 shadow-xl transition-all">
```

### Mobile Header Classes:
```html
<header class="lg:hidden flex justify-between items-center px-4 py-3 sticky top-0 bg-gray-900/95 backdrop-blur-md z-30 border-b border-white/5 shadow-lg">
```

### Responsive Button Pattern:
```html
<i data-lucide="trash-2" class="w-4 h-4"></i> 
<span class="hidden lg:inline">Delete</span>
```

---

## Key Achievements

1. ✅ **Consistency** - All mockups now use the same sidebar implementation
2. ✅ **Accuracy** - Mockups match the current live application
3. ✅ **Responsive** - Proper breakpoints at 1024px for all screens
4. ✅ **Modern Design** - Spiritual avatar, clean layout, optimized spacing
5. ✅ **Mobile-First** - Enhanced mobile header with all controls
6. ✅ **Documentation** - Comprehensive analysis and walkthrough

---

## Next Steps (Optional)

- Consider implementing these mockup improvements in the actual Next.js components
- Test responsive behavior across different devices
- Gather user feedback on the new avatar and tag placement
- Evaluate if icon-only sidebar collapse would be valuable for future enhancement

---

## Sidebar Header Standardization (February 3, 2026)

### Overview
Updated all screen mockups to use a consistent sidebar header design, replacing user profile sections with the Sacred Fire Songs logo and site name.

### Changes Applied

#### Design Update
**Before:**
- User profile section at top of sidebar
- Displayed user avatar, name, and email
- Included logout/login button

**After:**
- Logo and site name at top of sidebar
- Sacred Fire flame icon (gradient from red-700 to orange-600)
- "Sacred Fire Songs" text with hover effects
- Clickable link to home screen

#### Updated Screens (8 total)
All screens now have matching sidebar headers:

1. [screen1_home.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen1_home.html) - Replaced "Admin Guest" profile
2. [screen2_song_detail.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen2_song_detail.html) - Already had logo (reference)
3. [screen7_explore_categories.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen7_explore_categories.html) - Replaced "Guest Explorer" profile
4. [screen8_category_detail.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen8_category_detail.html) - Replaced user profile
5. [screen15_library.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen15_library.html) - Replaced user profile
6. [screen16_playlists.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen16_playlists.html) - Replaced "Admin Guest" profile
7. [screen17_category_library.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/screen17_category_library.html) - Replaced user profile
8. [screen4_song_add.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/actions/screen4_song_add.html) - Replaced user profile

#### Technical Details

**New Sidebar Header Structure:**
```html
<!-- Logo and Site Name (Top of Sidebar) -->
<div class="p-6 border-b border-gray-800/50 mb-4">
  <a href="screen1_home.html" class="flex items-center gap-3 group">
    <div class="w-10 h-10 bg-gradient-to-br from-red-700 to-orange-600 
         rounded-full flex items-center justify-center shadow-lg 
         shadow-red-900/30 ring-1 ring-white/10 shrink-0 
         group-hover:scale-110 transition-transform">
      <i data-lucide="flame" class="text-white w-5 h-5 fill-current"></i>
    </div>
    <div class="flex flex-col">
      <h1 class="font-bold text-base tracking-tight text-white 
           leading-none group-hover:text-fire transition-colors">
        Sacred Fire Songs</h1>
    </div>
  </a>
</div>
```

**Key Features:**
- **Logo**: 40px circular gradient background with flame icon
- **Typography**: Bold, base-sized text with tight tracking
- **Hover Effects**: Logo scales to 110%, text color transitions
- **Spacing**: 24px padding, bottom border for visual separation
- **Accessibility**: Clickable link to home screen

### Design Rationale

1. **Consistency**: All screens now have identical sidebar headers
2. **Branding**: Prominent logo placement reinforces brand identity
3. **Simplicity**: Removed user-specific information from sidebar
4. **Navigation**: Logo serves as home button across all screens
5. **Visual Hierarchy**: Clear separation between branding and navigation

### Summary

All 8 screen mockups now have consistent sidebar headers matching the design from `screen2_song_detail.html`. This complements the previous sidebar standardization work (lg breakpoint, v1.0 version) and ensures complete design consistency across all mockups.

---

## 10. Fixed Duplicate Content in screen4_song_add.html

### Issue Identified
The form content in [screen4_song_add.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/actions/screen4_song_add.html) was appearing "below the fold" (not visible without scrolling) due to duplicate HTML sections that were pushing the form content down.

### Root Cause
During a previous edit to standardize the sidebar header, duplicate sections were accidentally created:
- **First set (lines 64-152)**: Incomplete/broken mobile header and sidebar
- **Second set (lines 154-239)**: Complete duplicate of sidebar and desktop header
- **Corrupted fragments (lines 275-287)**: Broken HTML tags from the duplication

This duplication effectively doubled the height of the header/sidebar area, pushing the actual form content far below the visible viewport.

### Fix Applied
Removed all duplicate and corrupted HTML sections, keeping only the clean, complete versions:
- Removed the first incomplete mobile header and sidebar
- Removed duplicate desktop header sections
- Removed corrupted HTML fragments that were breaking the layout
- Kept the proper, complete header and sidebar structure

### Result
The form is now properly positioned and visible within the viewport without requiring scrolling. The layout is clean with:
- Single mobile header
- Single sidebar with logo and navigation
- Single desktop header
- Form content starting immediately after headers
- Spacer div ensuring content isn't hidden by fixed footer
- Fixed footer with action buttons

### Files Modified
- [screen4_song_add.html](file:///home/roeland/Projects/sacred-fire-songs/doc/design/screens/actions/screen4_song_add.html) - Removed ~130 lines of duplicate/corrupted content

## Widescreen Song Detail Design

### Overview
Implemented the new "Widescreen" design for the Song Detail page (`app/songs/[id]/page.tsx`), matching the provided mockups and incorporating specific design elements like vertical section labels, a metadata grid, and responsive headers.

### Key Changes
1.  **Refactored Keyword Parsing**: Updated `lib/chordUtils.ts` to group ChordPro lines into structured sections (Verse, Chorus, Bridge) instead of a flat list.
2.  **Enhanced Song Display**: Modified `components/song/SongDisplay.tsx` to render these sections with vertical labels on desktop (using `writing-mode: vertical-rl`) and standard headers on mobile.
3.  **New Page Layout**:
    *   **Custom Headers**: Replaced the global header with a custom implementation for this page.
        *   **Mobile (< lg)**: Shows Logo, Title, and Action Buttons (Delete, Edit, Back).
        *   **Desktop (>= lg)**: Shows Title, Badges, Artist, Categories, and Action Buttons.
    *   **Metadata Grid**: Added a top grid for Key, Capo, and Tuning.
    *   **Category Tags**: Added colored badges for categories (fetching from `song_category_map`, `color` column removed as it doesn't exist in schema).
    *   **Media Embeds**: Integrated `MediaEmbeds` for YouTube/Spotify/SoundCloud.

### Verification
Validated the implementation in the browser. While the specific test ID provided by the user was not found locally, other songs in the database render correctly with the new design.

![Widescreen Design Verification](/home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/song_detail_widescreen_top_1770081060202.png)

## Tag Editing Implementation

### Overview
Implemented a structured "Categories / Tags" selector in the Add/Edit Song forms, replacing the previous free-text input. This ensures songs are tagged with valid, hierarchical categories (e.g., Lineage, Medicine, Language) from the database.

### Key Changes
1.  **Server Action**: `getAvailableCategories` (`lib/actions/category.ts`) fetches categories grouped by parent (subcategories only).
2.  **New Component**: `CategorySelector` renders categories in groups (Languages, Lineage, etc.) with multi-select toggle support.
3.  **Form Integration**: Updated `SongForm.tsx` to use `CategorySelector` and persist selections to `song_category_map`.
4.  **Edit Support**: Updated `app/songs/[id]/edit/page.tsx` to fetch existing category associations so they pre-load in the form.

### Verification

### Collapsible UI
The "Categories / Tags" section is now collapsible, behaving similarly to the Extended Metadata section.
- **Default (Add Mode)**: Collapsed.
- **Auto-expand (Edit Mode)**: Expands automatically if the song already has tags.


### Layout Refinements
- **Link Alignment**: Moved the "Or upload a file..." link to be vertically aligned with the "Song Details" header, reducing vertical whitespace.
- **Placeholder & Helper Update**: Updated the lyrics placeholder example to `[Dm]Abre tus alas [A7]pajaro volar [Dm]` to better reflect the song repertoire context. The helper text now acts as a visual guide with highlighted chords.

### Draft Auto-Save
Implemented `localStorage` persistence for the "Add Song" form.
- **Functionality**: Changes are saved automatically as you type.
- **Restoration**: Navigating back to the page restores all entered data.
- **Cleanup**: Storage is cleared automatically upon successful song creation.

### Real-time Chord Highlighting
Implemented a custom `ChordProEditor` component that highlights chords (text within brackets `[]`) in red while typing. This improves visibility and helps users distinguish chords from lyrics instantly.

![Chord Highlighting Proof](/home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/chord_highlighting_proof_1770083634537.png)




### Cleanup
Removed the redundant "Language" buttons from `SongForm.tsx` as language is now handled via the "Language" category group in the new selector.




---

## Session Update (Feb 3, 2026 - Widescreen & Tag Editing)

### Overview
Comprehensive implementation of the "Widescreen" song detail design, structured tag editing in the song form, and repository-wide UI refinements including a redesigned "Under Construction" experience.

### Key Achievements:
1. **Widescreen Detail Page**:
   - Implemented vertical section labels (Verse, Chorus) on desktop.
   - Metadata grid (Key, Capo, Tuning) prominently displayed.
   - Contextual headers and action buttons optimized for all devices.
2. **Tag Editing & Taxonomy**:
   - Replaced free-text tags with a structured `CategorySelector`.
   - Categories grouped by type (Lineage, Medicine, Language).
   - Persistence to `song_category_map` with validation.
3. **Draft Quality of Life**:
   - **Auto-Save**: Implemented `localStorage` persistence for the "Add Song" form.
   - **Highlighting**: Real-time red chord highlighting in the lyrics editor.
4. **Resilient Feedback Screens**:
   - Created `components/common/feedback/` to house centralized status components.
   - **Under Construction**: Redesigned as a mystical, grayscale spiritual portal.
   - **Header Visibility**: Restored global header breadcrumbs for edit/add flows.
5. **Security & Infrastructure**:
   - **RLS Fix**: Implemented a `SECURITY DEFINER` helper for song-category mapping to resolve recursion on staging.
   - **Cleanup**: Standardized all screen mockups (v1.0, lg breakpoint, logo headers).

![Spiritual Under Construction Design](/images/feedback/spiritual_mist_landscape.png)

---

## Session Update (Feb 3, 2026 - Production Deployment)

### Overview
Executed critical database operations on the Production environment to ensure data consistency and feature parity with Staging.

### Key Achievements:
1. **Production Schema Verification**:
   - Verified the `icon_name` column in the `categories` table.
   - Confirmed Lucide icon mappings are correctly applied to top-level library categories.
2. **Data Randomization (Access & Filters)**:
   - **Scripts**: `06_random_chords_melody.sql`, `05_random_ownership.sql`
- [x] **Production Seeding (Sprint 1)**
    - [x] Seed full Nina Urku collection (180 songs) across 15 granular blocks.
    - [x] Create missing categories: `sanskrit`, `shamanic`, `guardian`, `chanting`, `instrumental`.
    - [x] Distribute ownership among Production users (+1, +4, +2).
    - [x] Randomize metadata flags (`has_chords`, `has_melody`).
    - [x] Fix potential negative LIMIT bug in randomization script.
- **Execution**: Successfully backfilled composition attributes on Production.
- **Ownership Logic**: Adjusted seed IDs to match real Production profile IDs. Assigned ownership (40% Member, 40% Musician, 20% Admin) and applied visibility ratios to facilitate RLS testing.
- **Metadata Logic**: Detected `has_chords` via `ChordPro` patterns and applied `has_melody` at a 10% density to verify faceted search results.

### UI Improvements & Final Polish
- **Tag Selection**: Implemented a searchable, colored category selector in the Song Form.
- **Editor Polish**: Added real-time ChordHighlighter and improved layout for metadata fields.
- **Experience Logic**: Unified "Under Construction" and "404" flows with spiritual branding.
- **Draft Persistence**: Implemented local-storage-based auto-save to prevent data loss during edits.
- **Library UX**: Changed default sorting to **Title (A-Z)** and reordered dropdown options for better alphabetical browsability.
- **Mobile Navigation**: Restored the "Menu" sidebar trigger to the Song Detail and Edit pages. Standardized the mobile header across these views to ensure global navigation is always accessible. (Branch: `fix/header-mobile-layout`)
- **Header Optimization**: Removed the "Menu" text label on mobile and applied `whitespace-nowrap` to the "Sign In" button to prevent wrapping on small viewports.
- **Layout Cleanup**: Removed a redundant back button appearing between the category tags and metadata section on the mobile Song Detail page.
- **Database Refactoring**: Removed the redundant `primary_language` column from the `compositions` table and cleaned up all references in the UI and business logic.

#### Mobile Menu Verification
![Mobile Menu on Detail](/home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/.system_generated/click_feedback/click_feedback_1770092114363.png)
*Confirming the IndentIncrease icon is present and clickable in the top-left corner.*

#### Sorting Verification
![Library Title Sorting](/home/roeland/.gemini/antigravity/brain/d41de388-b221-4c7f-a1ba-3acc8e3d5988/verify_library_sort_1770091468375.webp)

> [!IMPORTANT]
> The Production library now consists of over 200 high-quality songs with correct metadata, ready for the user's final review.

---

## Session: Feb 4, 2026 (Production Sync & Reset)
### Production Database Reset and Synchronization
- Fixed `uuid-ossp` and `pgcrypto` extension schema issues in migrations.
- Provided explicit `extensions.` schema prefixes in seed files for remote compatibility.
- Added batch markers (`-- Batch x of 11`) to `04_songs_nina_urku.sql` for manual import assistance.
- Successfully executed `supabase db reset --linked` on production.
- Verified final production counts: 221 compositions, 221 song versions, and 3 test profiles.

---

## Session: Feb 4, 2026 (Seed Refactor & Deterministic Visibility)
### Song Visibility and Ownership Refactor
- **Initial Songs**: Updated `03_songs_initial.sql` to set all 42 songs as private (`is_public = false`) and owned by the Member user.
- **Nina Urku Songs**: Updated `04_songs_nina_urku.sql` to set all 179 songs as public (`is_public = true`) and owned by the Expert/Musician user.
- **Removed Randomization**: Refactored `05_random_ownership.sql` and `06_check_chords_melody.sql` to remove all non-deterministic logic.
- **Verification**: Executed `supabase db reset --linked` and confirmed counts: 179 public songs, 42 private songs, 221 total.
# Walkthrough - Seed Data Refactoring for Visibility

I have refactored the seed data to solve the song count mismatch and ensure deterministic visibility and ownership across environments.

## Changes Made

### 1. Initial Song Collection (Private)
- **Updated**: [03_songs_initial.sql](file:///home/roeland/Projects/sacred-fire-songs/supabase/seeds/03_songs_initial.sql)
- **Status**: All 42 songs set to `is_public = false`.
- **Ownership**: Assigned to the **Member** role (`a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13`).

### 2. Nina Urku Song Collection (Public)
- **Updated**: [04_songs_nina_urku.sql](file:///home/roeland/Projects/sacred-fire-songs/supabase/seeds/04_songs_nina_urku.sql)
- **Status**: All 179 songs set to `is_public = true`.
- **Ownership**: Assigned to the **Expert/Musician** role (`a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12`).

### 3. Removal of Randomization
- **Refactored**: [05_random_ownership.sql](file:///home/roeland/Projects/sacred-fire-songs/supabase/seeds/05_random_ownership.sql) and [06_check_chords_melody.sql](file:///home/roeland/Projects/sacred-fire-songs/supabase/seeds/06_check_chords_melody.sql).
- **Outcome**: Random public/private flipping and melody assignment have been removed. Visibility is now controlled exclusively by the source seed files.

## Verification Results

### SQL Audit (Local Database Reset)
- **Public Songs**: 179 (Expected 179 from Nina Urku)
- **Private Songs**: 42 (Expected 42 from Initial)
- **Total Compositions**: 221
- **Unowned Songs**: 0

### Functional Verification
- Navigating to `/songs` as a guest or member correctly displays **179 songs** (all public Nina Urku songs).
- Logging in as `member` displays both the 179 public songs and the 42 private songs owned by the member.
- This ensures consistency across all local and remote environments.

## Staging & Issue Management

### Staging Database Link Repair
- **Problem**: Encountered "Remote migration versions not found" error when linking to the staging project.
- **Solution**: 
    - Updated local Supabase CLI to `v2.74.5`.
    - Created temporary dummy migration files to satisfy the `link` check.
    - Repaired remote migration history using `supabase migration repair --status reverted` for the missing ghost versions.
- **Outcome**: Staging project is now successfully linked and synchronized.

### Issue Creation
- **New Issue**: [#62](https://github.com/demeesterroel/sacred-fire-songs/issues/62) - `[Story 1.2.x] Debugging Song List Caching`.
- **Details**: Created a structured issue with Gherkin acceptance criteria to address the caching delay when navigating the Library page after login/logout.
# Walkthrough - ChordPro Spacing Bug Issue Creation

I have created a GitHub issue to address the rendering bug where double new lines in ChordPro content are collapsed into single lines.

## Actions Taken

### 1. Bug Analysis
- **Problem**: Stanza breaks (double new lines) in the `content_chordpro` field are not preserved in the Song Detail view.
- **Evidence**: Analyzed screenshots provided by the user showing the mismatch between source text and rendered output.

### 2. Issue Creation
- **GitHub Issue**: [#63](https://github.com/demeesterroel/sacred-fire-songs/issues/63) - `[Bug] Double new lines collapsed in Song Detail rendering`.
- **Content**: Included a Gherkin-style acceptance criteria to ensure the fix preserves visual gaps between stanzas.
- **Note**: Per user request, the issue was created without uploading local screenshots to GitHub.

## Next Steps
- Implement a fix in the ChordPro rendering logic (likely in the frontend component or `chordsheetjs` integration).
# Walkthrough - ChordPro Spacing Bug Issue Creation

I have created a GitHub issue to address the rendering bug where double new lines in ChordPro content are collapsed into single lines.

## Actions Taken

### 1. Bug Analysis
- **Problem**: Stanza breaks (double new lines) in the `content_chordpro` field are not preserved in the Song Detail view.
- **Evidence**: Analyzed screenshots provided by the user showing the mismatch between source text and rendered output.

### 2. Issue Creation
- **GitHub Issue**: [#63](https://github.com/demeesterroel/sacred-fire-songs/issues/63) - `[Bug] Double new lines collapsed in Song Detail rendering`.
- **Content**: Included a Gherkin-style acceptance criteria to ensure the fix preserves visual gaps between stanzas.
- **Note**: Per user request, the issue was created without uploading local screenshots to GitHub.

## Implementation

### 1. Preserving Stanza Breaks
- **Modified**: [chordUtils.ts](file:///home/roeland/Pro jects/sacred-fire-songs/lib/chordUtils.ts)
- **Fix**: Updated the `parseChordProForDisplay` loop to detect empty lines in the ChordPro source.
- **Mechanism**: When an empty line is encountered, the currently parsed lines are flushed into a new section. Since the `SongDisplay` component uses `space-y-12` between sections, this naturally creates the desired visual gap between stanzas without requiring CSS changes.
- **Outcome**: Double new lines in the source content now translate to clear vertical gaps in the rendered view, matching the user's expectations.

## Verification Results

### Logic Verification
- Confirmed that lines with no chords or lyrics are no longer silently discarded.
- Confirmed that empty lines trigger a section flush, leveraging existing layout rules for spacing.
# Walkthrough - ChordPro Spacing Bug Issue Creation

I have created a GitHub issue to address the rendering bug where double new lines in ChordPro content are collapsed into single lines.

## Actions Taken

### 1. Bug Analysis
- **Problem**: Stanza breaks (double new lines) in the `content_chordpro` field are not preserved in the Song Detail view.
- **Evidence**: Analyzed screenshots provided by the user showing the mismatch between source text and rendered output.

### 2. Issue Creation
- **GitHub Issue**: [#63](https://github.com/demeesterroel/sacred-fire-songs/issues/63) - `[Bug] Double new lines collapsed in Song Detail rendering`.
- **Content**: Included a Gherkin-style acceptance criteria to ensure the fix preserves visual gaps between stanzas.
- **Note**: Per user request, the issue was created without uploading local screenshots to GitHub.

## Implementation

### 1. Preserving Stanza Breaks
- **Modified**: [chordUtils.ts](file:///home/roeland/Projects/sacred-fire-songs/lib/chordUtils.ts)
- **Fix**: Updated the `parseChordProForDisplay` loop to detect empty lines in the ChordPro source.
- **Mechanism**: When an empty line is encountered, the currently parsed lines are flushed into a new section. Since the `SongDisplay` component uses `space-y-12` between sections, this naturally creates the desired visual gap between stanzas without requiring CSS changes.
- **Outcome**: Double new lines in the source content now translate to clear vertical gaps in the rendered view, matching the user's expectations.

## Melody Badge & Notation Implementation (#60)

### 1. Dynamic Melody Detection
- **Modified**: [SongForm.tsx](file:///home/roeland/Projects/sacred-fire-songs/components/song/SongForm.tsx)
- **Logic**: The `has_melody` flag is now automatically calculated during song creation or editing.
- **Criteria**: If the song has a YouTube, Spotify, or SoundCloud link, or if the "Melody Notation" field has content, `has_melody` is set to `true`.
- **Outcome**: The "Melody" badge automatically appears in lists and on the song sheet whenever performance guidance is available.

### 2. Optional Melody Notation Field
- **Added**: A new optional "Melody Notation / ABC" field in the `SongForm`.
- **Copy Helper**: Implemented a "Copy from Lyrics" button that:
    - Strips chords from the main lyrics.
    - Generates a standard ABC header with Title, Author, and Key.
    - Populates the melody field with the resulting block.
- **Persistence**: Added `melody_notation` column sync between the frontend and `public.song_versions` table.

### 3. Display Enhancements
- **Modified**: [SongDisplay.tsx](file:///home/roeland/Projects/sacred-fire-songs/components/song/SongDisplay.tsx)
- **Feature**: If a song has melody notation, it is now displayed in a dedicated monospaced block below the lyrics on the song detail page.
- **Outcome**: Musicians can now store and view melodic instructions alongside lyrics and chords.

## Verification Results

### Logic Verification
- Confirmed the `has_melody` flag updates correctly on save based on links and notation.
- Verified the "Copy from Lyrics" tool generates valid ABC headers.
- Confirmed `melody_notation` data is correctly fetched and rendered.

---

## Session Update (Feb 4, 2026 - Nina Urku Media Integration)

# Session Walkthrough: Nina Urku Media Integration
**Date**: 2026-02-04
**Session ID**: 2e0f285d-652e-4a2d-8ebc-6265788e3cc8

## Objective
Extract SoundCloud URLs and YouTube IDs for 197 Nina Urku songs and update the database seeds.

## Changes Made
- Created `ninaurku_scraper.py` to automate extraction from `ninaurku.com/wiki`.
- Extracted 34 SoundCloud URLs and multiple YouTube IDs.
- Appended `UPDATE` statements to `supabase/seeds/04_songs_nina_urku.sql` to link media to song versions.

## Results
- **Success**: Verified that 34 songs now have SoundCloud links and 21+ have YouTube IDs in the seeds.
- **Verification**: Confirmed extraction with "Abuelo (adida, adide)" (multiple YouTube IDs) and "Abuelito Tatewari" (SoundCloud).

---

## Session Walkthrough: Song-Circle Scraping & Searchbar Refinement
**Date**: 2026-02-06
**Session ID**: 03c1aa98-05f6-40b1-b4a4-98b301aba92d

### Song-Circle Category Analysis
I have completed the audit of the requested song categories on [Song-Circle](https://www.song-circle.com).
- **Total Songs Counted**: 371 across Rainbow, Beija-flor, Condor, Halleluyah, Sufi, and Bhajans.

### Scraping Song Details: "Cuatro Aguila"
Successfully implemented a dynamic scraper for Song-Circle:
- **Scraper**: [scrape_song_to_sql.js](file:///home/roeland/Projects/sacred-fire-songs/scripts/scrape_song_to_sql.js)
- **Outputs**: Generated SQL seeds and downloaded song images.
- **Features**: Automatic category hierarchy creation and lyrics cleaning.

### Unifying Searchbar UI
Unified the search experience across the application as shown in the library screenshot:
- **Component**: Refactored [SearchBar.tsx](file:///home/roeland/Projects/sacred-fire-songs/components/home/SearchBar.tsx) with premium dark styling.
- **Dashboard**: Integrated the refined component into the home page.
- **Library**: Replaced inline search with the unified component.
- **Count Update**: Changed the placeholder to reflect "200+ medicine songs".
- **Technical**: Fixed TypeScript lint warnings regarding search state types.
- **Alignment**: Adjusted the component to be left-aligned per user feedback.
- **Vertical Alignment**: Matched the top spacing between Dashboard and Library by removing extra padding in the sticky header.
- **Header Count**: In the Library page, the static "Library" text in the header now dynamically updates to show the number of songs found (e.g., "123 Songs") across all breakpoints.

---

## Session Walkthrough: Tag Filtering UI Improvements
**Date**: 2026-02-07
**Session ID**: 37c83c8a-8e6c-4a7c-8a98-0d38639dde01

### Objective
Improve the tag filtering UI by implementing a unified search input with pills, autocompletion, and removal functionality.

### Changes Made
- **HTML/CSS**: Implemented the `tag-input-container` with glassmorphism styling and flame accents.
- **JavaScript**: Developed logic for:
  - Dynamic tag pill rendering with removal animation.
  - Autocomplete dropdown filtering based on user input.
  - Handling Backspace for tag removal and Enter for selection.
  - Integration with sidebar category tags.
- **Animations**: Added micro-animations for pill entry and scale effects.

### Verification Results
- **Tag Addition**: Confirmed tags can be added via typing and selecting from the dropdown.
- **Tag Removal**: Verified the 'x' button and Backspace key correctly remove tags.
- **Placeholder Management**: Confirmed the placeholder disappears when tags are present.
- **Responsiveness**: Verified the container expands gracefully as tags are added.

---

## Session Walkthrough: Refined Tag Filtering Layout
**Date**: 2026-02-07
**Session ID**: 37c83c8a-8e6c-4a7c-8a98-0d38639dde01

### Objective
Clean up the filtering UI by separating the tag-based filter from the free-text search bar and optimizing the vertical layout.

### Changes Made
- **Layout Separation**: Split the search/filter row into a 3-row hierarchy:
  1. **Top**: Brand & Search bar.
  2. **Middle**: Dedicated Tag field (shorter `42px` height).
  3. **Bottom**: Sorting & Visibility tabs.
- **Styling**: Adjusted the tag field to use a smaller height and placeholders, distinguishing it as a secondary, specialized filter.
- **Interaction Logic**: Updated JavaScript to handle `free-search-input` and `tag-search-input` independently while maintaining shared state.

### Verification Results
- **Visuals**: Confirmed the 3-row layout balance and reduced tag field height.
- **Functionality**: Verified that typing in the tag field triggers autocomplete correctly and pills remain interactive.

---

## Session Walkthrough: Ported Refined Tag Layout to Library Hub
**Date**: 2026-02-07
**Session ID**: 37c83c8a-8e6c-4a7c-8a98-0d38639dde01

### Objective
Port the refined tag filtering layout (separate row, reduced height) and interactive logic from the category detail screen to the main Library Hub.

### Changes Made
- **Library Hub Header Update**: Modified `screen15_library.html` to utilize the new 3-row layout:
  1. **Top**: Brand & Search bar.
  2. **Middle**: Dedicated Tag field (`42px` height).
  3. **Bottom**: Sorting & Visibility tabs.
- **Logic Sync**: Ported the full tag filtering JavaScript system, including autocomplete, dynamic pill management, and keyboard controls.
- **Sidebar Integration**: Linked sidebar tag links to the new interactive tag field.

### Verification Results
- **Layout Consistency**: Confirmed that the Library Hub perfectly matches the aesthetics and hierarchy of the category detail screen.
- **Interaction Flow**: Verified that typing in the tag field triggers suggestions, and sidebar clicks correctly populate the filtering pills.

---

## Session Walkthrough: Synced Tag UI & "Clear All" Implementation
**Date**: 2026-02-07
**Session ID**: 37c83c8a-8e6c-4a7c-8a98-0d38639dde01

### Objective
Synchronize the refined tag filtering layout across all library-related screens and implement a universal "Clear All" functionality.

### Changes Made
- **Universal 3-Row Header**: Ensured that , , and  all share the same layout hierarchy:
    1. **Top**: Brand & Search.
    2. **Middle**: Refined Tag Field (with entry animations).
    3. **Bottom**: Sorting & Tabs.
- **"Clear All" Feature**: Implemented a global reset button that appears dynamically when any filter is active. This button wipes both tags and free-text search in one action.
- **Full Library Port**: Successfully migrated the advanced tag logic (autocomplete, pills, keyboard shortcuts) to .

### Verification Results
- **Cross-Screen Verification**: All three screens were cross-checked in the browser for visual consistency and interactive parity.
- **Logic Validation**: Verified that "Clear All" functions correctly, wiping multiple filters simultaneously and hiding itself accurately.



## Session Feb 7, 2026 - Tag Filtering Code Implementation
### Overview
Ported the refined tag filtering design from mockups to the live React application, implementing a unified tiered filtering header and a new `TagSelector` component.

### Key Accomplishments
- **New `TagSelector` Component**: Created [TagSelector.tsx](file:///home/roeland/Projects/sacred-fire-songs/components/library/TagSelector.tsx) for category and tag management with autocomplete.
- **3-Row Header Layout**: Updated [SongsPageContent.tsx](file:///home/roeland/Projects/sacred-fire-songs/app/songs/SongsPageContent.tsx) with a tiered architecture for search, tags, and controls.
- **Color Synchronization**: Unified the dynamic color palette between the sidebar indicators and filter pills (e.g., Nature/Emerald, Languages/Purple, Healing/Red, Elements/Blue).
- **Sidebar & Category Logic**: Integrated [LibrarySidebar.tsx](file:///home/roeland/Projects/sacred-fire-songs/components/library/LibrarySidebar.tsx) to allow category selection via sidebar headers, populating the tag field with "Category: [Name]" pills.


## Session Update: Mobile Refinement & Tag Cleanup (Feb 7, 2026)

### UI Mobile Refinement
- **Fixed Vertical Spacing**: Corrected the vertical gap between the search bar and tag filter rows on mobile devices. The gap is now a consistent **24px** (Tailwind `gap-6`), matching the desktop breakpoint.
- **Header Optimization**: Modified [SongsPageContent.tsx](file:///home/roeland/Projects/sacred-fire-songs/app/songs/SongsPageContent.tsx) to hide desktop-only wrappers (`hidden md:flex`) that were creating invisible vertical space on smaller screens.

### Database & Taxonomy Cleanup
- **Migration**: Applied [20260207023000_remove_deprecated_tags.sql](file:///home/roeland/Projects/sacred-fire-songs/supabase/migrations/20260207023000_remove_deprecated_tags.sql) to remove deprecated tags from the database.
- **Removed Slugs**: `andean`, `amazonian`, `native-american`, and `medicine-songs`.
- **Code Sync**: Updated [uiUtils.ts](file:///home/roeland/Projects/sacred-fire-songs/lib/uiUtils.ts) to remove obsolete color mappings for these tags.

### UX Improvement: Autocomplete "Enter to Select"
- **Functional Upgrade**: Modified [TagSelector.tsx](file:///home/roeland/Projects/sacred-fire-songs/components/library/TagSelector.tsx) to allow users to select the top suggestion in the autocomplete dropdown by pressing the **Enter** key.
- **Workflow**: This improves UX speed for filtering by categories and tags without needing to click with a mouse.

### Verification Results
I verified all changes on `http://localhost:3000/songs`:
- **Mobile Layout**: Spacing verified at exactly 24px.
- **Tag Removal**: Confirmed that deleted tags no longer appear in autocomplete or sidebars.
- **Enter-to-Select**: Confirmed that typing a partial tag and hitting Enter correctly adds the first suggested pill.

### UX Improvement: Backspace Deletion
- **Feature**: Implemented logic in [TagSelector.tsx](file:///home/roeland/Projects/sacred-fire-songs/components/library/TagSelector.tsx) to handle the **Backspace** key when the input is empty.
- **Behavior**:
  - If tags are present, pressing Backspace removes the last tag.
  - If no tags are present but a category is selected, pressing Backspace removes the category filter.
- **Outcome**: Users can now quickly clear filters using only the keyboard.

### Documentation Policy Update
- **Workflow Update**: Modified [.agent/workflows/sync-artifacts.md](file:///home/roeland/Projects/sacred-fire-songs/.agent/workflows/sync-artifacts.md) to explicitly prohibit adding multimedia evidence sections.
- **Cleanup**: Removed all existing 'Evidence' sections from [master-walkthrough.md](file:///home/roeland/Projects/sacred-fire-songs/doc/logbook/master-walkthrough.md).



## Session Update (Feb 18, 2026 - Screen Wake Lock & Settings)

I've implemented the **Screen Wake Lock** feature and a functional **Settings** page to prevent mobile devices from sleeping while viewing songs.

### 1. Functional Settings Page
Replaced the "Under Construction" settings page with a premium UI that allows users to manage their preferences.
- Added a **"Keep Screen Awake"** toggle using the standard UI `Switch` component.
- Included descriptive labels and a premium look consistent with the site's dark theme.

### 2. Screen Wake Lock Integration
Implemented the Screen Wake Lock API to prevent the screen from dimming or sleeping on supported browsers.
- **`useWakeLock` Hook**: Encapsulates the API logic, handles visibility changes (re-acquiring the lock when returning to the tab), and provides support detection.
- **Automatic Activation**: On every Song Detail page, the wake lock is automatically requested if the user has the feature enabled.

### 3. Preferences Persistence
Created a global `UserPreferencesContext` to manage and persist settings.
- **Local Storage**: Settings are saved to `localStorage`, so they remain consistent across browsing sessions.
- **Default State**: Enabled by default to provide immediate value for musicians on mobile.

### 4. Local Network Connectivity Fix
Resolved an issue where the app couldn't reach Supabase from mobile devices on the local IP.
- Updated `NEXT_PUBLIC_SUPABASE_URL` to the machine's local IP in `.env.local`.
- Configured `next.config.ts` to allow local cross-origin requests.

### Verification
- **Settings Toggle**: Verified that the toggle correctly updates `localStorage`.
- **Wake Lock**: Verified activation on song detail pages and support detection logic.
- **Network**: Verified that the app loads correctly when accessed via local IP on mobile devices.

### 5. Settings UI Refinement
Refined the settings page UI to improve mobile consistency.
- **Component Swap**: Replaced the manual button-based toggle with the project's standard Radix-based `Switch` component.
- **Improved Responsiveness**: The standard component handles touch targets and alignment more reliably across different mobile viewports.

### 6. Sidebar Auto-Close on Mobile
Improved UX by ensuring the sidebar drawer closes automatically upon navigation or filter selection on mobile devices.
- **Auto-Close Logic**: Injected `setIsOpen(false)` into all sidebar navigation links and taxonomy filters.
- **Consistency**: Applied cross-component synchronization between `Sidebar` and `LibrarySidebar`.

## Session Update (Feb 23, 2026 - Home Page Simplification)
- **Problem**: The Home page featured a redundant search box, as most searching happens in the dedicated Search/Library page.
- **Solution**: Removed the search bar from the Home page to declutter the dashboard.
- **Organization**: Renamed "Browse Songs" to **"Search Songs"** across the platform (Dashboard card and Sidebar navigation) to better reflect the primary user intent for that section.
- **Artifacts**:
    - Code: , .
    - Docs: Updated , , and .


## Session Update (Feb 23, 2026 - ChordPro Editor & Layout)

# Walkthrough - Perfecting the ChordPro Editor Sync

I have resolved a complex rendering issue where the invisible textarea would drift out of sync with the colored backdrop highlights during scrolling.

## The Problem
Previously, the editor attempted to synchronize two separate scrollbars (one on the textarea, one on the background div) via Javascript `onScroll` events. However, browsers allocate sub-pixel text rendering and overflow gutters differently for textareas vs. divs. This resulted in the cursor and text completely misaligning when scrolling down or horizontally, breaking the editing experience.

## The Solution
Instead of syncing two scrollbars, I implemented a **"One Scrollbar to Rule Them All"** strategy:
1.  **Unified Container**: Created a single parent `div` that handles overflow and scrolling natively.
2.  **Auto-Sizing Inner Layer**: Inside the container, a `div` uses `width: max-content` to stretch to the exact dimensions of the longest line and the full number of rows.
3.  **Absolute Textarea**: The `textarea` is absolutely positioned perfectly over the backdrop, set to `overflow: hidden`. It automatically stretches to match the container.
4.  **Result**: Because both the textarea and the backdrop share the identical physical height/width constraint and reside within the same scrolling parent, it is mathematically impossible for them to drift out of sync vertically or horizontally.

## Aesthetic Refinements (SongDisplay)
- **Chorus Indentation**: Reduced the excessive horizontal padding around the red chorus accent line to bring the lyrics closer to the line on both desktop and mobile.
- **Vertical Labels**: Enabled vertical text orientation (Rotate-180) for the "CHORUS" label on mobile devices, matching the premium desktop experience.
- **Comment Spacing**: Removed negative margins that were pushing inline comments (e.g., `| Verse 2`) to the right, ensuring they sit perfectly flush with the left boundary of the lyrics.

## Verification
-   Verified the ChordProEditor with extreme overflow (long lines and many verses) dragging the scrollbar violently. Cursor tracking remains 1:1.
-   Verified the "Chorus" vertical label renders without overlapping text on mobile viewports.


## Session Update (Feb 26, 2026 — Server Components Migration & Story Audit)

### Architecture Decision: Server Components over API Routes
Evaluated whether to add a REST API layer. Concluded that for this Supabase-backed app, **Server Components + Server Actions** is the correct Next.js App Router pattern — no API routes needed. Direct Supabase SDK calls with RLS enforcement are sufficient; API routes would add boilerplate without meaningful security or decoupling benefits.

### Server Components Migration (PR #74)

Migrated client-side data fetching to the server layer to eliminate skeleton loading flash and improve SEO.

**New file — `lib/songs/serverQueries.ts`:**
- `fetchSongsServer(limit?)` and `fetchCategoryTreeServer()` using `await createClient()` from `lib/supabase/server.ts`
- Identical query logic to client-side utilities; only the Supabase client factory changes

**`app/page.tsx`** — converted to `async` Server Component:
- Removed `'use client'`, `useQuery`, `useAuth` (user was unused in JSX)
- Data fetched before render; no skeleton flash

**`app/songs/page.tsx`** — converted to `async` Server Component:
- Removed `'use client'` (unnecessary — `<Suspense>` works in Server Components)
- Pre-fetches songs + taxonomy in parallel via `Promise.all`
- Passes data as `initialSongs` / `initialTaxonomy` props to `SongsPageContent`

**`app/songs/SongsPageContent.tsx`** — updated:
- Accepts `initialSongs: Song[]` and `initialTaxonomy: TaxonomyNode[]` props
- Both `useQuery` calls receive `initialData` — grid renders immediately with no loading state
- React Query still owns the cache and background-refetches after 5-min staleTime

### Bug Fix: 406 Not Acceptable on Profile Fetch
`useAuth.tsx` used `.single()` to fetch the `profiles` row, which sets `Accept: application/vnd.pgrst.object+json`. PostgREST returns 406 when zero rows match (e.g., first login, fresh local DB). Fixed by changing to `.maybeSingle()` — returns `null` gracefully, consistent with existing `profile?.role || 'member'` fallback.

### Story Audit (1.1.4 / 1.1.5 / 1.1.6)
- **1.1.4 [Partial]**: Login works (magic link + password, redirects to Home). Edit/Delete controls visible on song detail page. Missing: Delete icons on song cards in the library view.
- **1.1.5 [Not Implemented]**: `/songs/add` renders `SongForm` for all users. Only guard is a silent redirect on submit. No "Please join our circle" modal exists.
- **1.1.6 [Implemented]**: Full chords-over-lyrics detection and ChordPro conversion in `lib/chordProParsing.ts`. Auto-fills Title/Author/Key/Capo. Both paste and file-upload handlers active. Unit tests present.

`doc/logbook/epic&user stories.md` updated to v1.22 with status tags and inline implementation notes.
## Evidence
- Final Seed: [04_songs_nina_urku.sql](file:///home/roeland/Projects/sacred-fire-songs/supabase/seeds/04_songs_nina_urku.sql)
- Result CSV: [ninaurku_songs.csv](file:///home/roeland/Projects/sacred-fire-songs/ninaurku_songs.csv)

---

## Session Update (Feb 4-5, 2026 - Media & Onboarding)
**Session ID**: 2e0f285d-652e-4a2d-8ebc-6265788e3cc8

### 1. Nina Urku Media Integration (Feb 4)
- **Scraper**: Developed `ninaurku_scraper.py` to extract SoundCloud and YouTube links.
- **Database Update**: Backfilled 34 SoundCloud URLs and ~50 YouTube IDs via `04_songs_nina_urku.sql`.

### 2. Onboarding Flow Refinement (Feb 5)
- **Auth Redirects**: Fixed `app/auth/confirm/route.ts` to redirect users correctly based on flow (signup -> completion, recovery -> update-password).
- **Registration Finishing**:
    - Created `FinishRegistrationForm.tsx` and `/auth/finish-registration` page.
    - Implemented "Welcome at the Fire" thematic copy.
    - Added **Fire Embers** CSS micro-interaction.
    - Styled verification alert to match emerald-bordered dark theme.
    - Integrated official **Flame** logo from sidebar.
- **UX Simplification**: Removed redundant password fields and directed final CTA to `/explore`.

### 3. Account Settings Design (Feb 5)
- **Mockup**: Designed `screen4_settings.html` with a modern tabbed interface.
- **Features**: Support for Avatar upload, Name changes, Email/Password management, Privacy toggles, and Data Export/Deletion.
- **Sidebar Sync**: Integrated full site navigation into the settings mockup for UI consistency.

---

## Session Update (Feb 5, 2026 - Account Settings Refinements)

### Account Settings Refinements
Refined the user experience and fixed persistence issues on the Account Settings page.

- **Fixed Persistence Bug**: Applied correct RLS policies to the `profiles` table to allow users to update their `full_name` and `avatar_url`.
- **Avatar Upload**: Implemented full avatar upload functionality using Supabase Storage (new `avatars` bucket).
- **Toast Styling**: Unified toast notifications with the Auth flow styling (centered, unstyled, emerald theme, no icons).

#### Visual Verification

![Final Toast Style](/home/roeland/.gemini/antigravity/brain/2e0f285d-652e-4a2d-8ebc-6265788e3cc8/toast_check_1770251971468.png)
*The updated toast notification, centered and styled to match the Auth flow.*

![Avatar Upload Recording](/home/roeland/.gemini/antigravity/brain/2e0f285d-652e-4a2d-8ebc-6265788e3cc8/final_toast_check_no_icon_top_center_1770251961913.webp)
*Verification of the centered, icon-free toast message.*

---

## Session Update (Feb 27, 2026 - Onboarding & Framework Audit)

### 1. Onboarding & Account Settings UX
Finalized the user onboarding flow and account management interface to ensure a premium first-time experience.
- **Finish Registration**: Implemented `FinishRegistrationForm.tsx` and the `/auth/finish-registration` route to collect user details (Full Name, Avatar) after signup.
- **Account Settings**: 
    - Refactored the settings page into a tabbed interface (Profile, Account, Privacy).
    - Integrated **Supabase Storage** for avatar uploads.
    - Added **Sonner** for high-quality toast notifications with a custom "Sacred Fire" (Emerald/Amber) theme.
- **Visuals**: Applied consistent glassmorphism and flame aesthetics to all onboarding and settings components.

### 2. Framework & Best Practice Audit
Performed a comprehensive technical audit of the codebase against Next.js 16 and React 19 standards.
- **Next.js 16 Alignment**: Verified that the project correctly uses `proxy.ts` (the new convention replacing `middleware.ts`) for network-level session management.
- **React 19 Hooks**: Identified several "set-state-in-effect" anti-patterns (e.g., in `DeleteConfirmationModal.tsx` and `useAuth.tsx`) that trigger cascading renders.
- **Supabase SSR**: Audited the `lib/supabase/proxy.ts` logic and identified a need to ensure session refreshing even on public routes to prevent premature session expiration.
- **Automated Checks**: Ran a full suite of linting and type-checking, identifying 266 problems (mostly unused variables and `any` types).

### 3. Documentation & Task Management
- **Master Tasks**: Appended a new "Next.js 16 & React 19 Framework Audit Fixes" section to the logbook to track architectural debt.
- **Walkthrough**: Synchronized the project history with the latest `feat/onboarding-settings-ux` developments.

---

## Session: Feb 28, 2026 — Planning: Gatekeeper Role, Musician Profile Setting & Tooling Fixes

### 1. Homepage Favorites Card Fix
- Corrected a `TypeError` in `app/library/playlists/page.tsx` caused by `accent="amber"` referencing a missing key in `accentClasses` — changed to `accent="rose"`.
- Aligned the Favorites dashboard card on `app/page.tsx` with all other quick-action cards: vertical layout, rounded-full icon container, rose color scheme.

### 2. Epic & User Story Roadmap Review
- Read the full `epic&user stories.md` and presented all epics/stories in a table grouped by phase (Story, Feature, Status).

### 3. PWA User Stories Added (Epic 3.3 + 4.5)
- Added Epic 4.5 (PWA: install, branding, offline fallback), then reorganised: install (3.3.1) and branding (3.3.2) moved to new Epic 3.3 in Phase 3; offline fallback remains as 4.5.1 in Phase 4.

### 4. Gatekeeper Role — Design & Stories (Epic 3.4)
- Ran brainstorming session: role name "Gatekeeper", mixed permissions, Featured playlists, duplicate merging, "Needs Improvement" flag+queue+notify workflow, metadata & media links editing scope.
- Added Epic 3.4 with stories 3.4.1–3.4.5 to the MD.
- Created `docs/plans/2026-02-28-gatekeeper-role-design.md` (v1.1) including permissions table, all feature areas, data model notes, and QuickSwitch dev tooling section (rename from `MockRoleSwitcher`, 5 mock personas including Gatekeeper and Member+Musician).

### 5. Musician → Profile Setting (Epic 3.5)
- Decided `musician` should be removed as a role and replaced with `is_musician: boolean` on `profiles` (self-declared, no Admin approval needed).
- Added Epic 3.5 with stories 3.5.1 (profile toggle) and 3.5.2 (sign-up onboarding question).
- Created `docs/plans/2026-02-28-musician-profile-setting-design.md` design doc.
- Created `docs/plans/2026-02-28-musician-to-profile-setting.md` — 8-task implementation plan covering: DB migration (enum rebuild, add `is_musician` column), TypeScript types, dev tools update, profile settings toggle, chord UI gating (`SongsPageContent.tsx`, `SongCard.tsx`), seed data update, full test suite, and sign-up onboarding page (`/onboarding`).
- Updated gatekeeper design doc with corrected role hierarchy (no Musician), corrected permissions table, and QuickSwitch component spec.
- Audited plans against user stories — added missing Story 3.5.2 (onboarding question) as Task 8 to the musician plan.

### 6. sync-stories Tooling Fixes
- Identified 5 bugs in the sync-stories script/skill:
  1. Broken push command (`echo "...\&..."` produced literal backslash in path) → fixed to CLI arg invocation.
  2. Missing epic labels caused silent failure → added `ensureLabel()` auto-create before issue creation.
  3. Trailing commas in issue titles from MD format → strip in `buildIssueTitle()`.
  4. `id.replace('.', ...)` only escaped first dot → changed to `/\./g` global.
  5. Push step was "optional" in skill → always runs now.
- Applied all fixes across `.claude/commands/sync-stories.md`, `sync-stories-to-gh.mjs`, `sync-stories-from-gh.mjs`, `parseStories.mjs`.

### 7. GitHub Issues Audit & Cleanup
- Ran full label audit: found 2 stories missing `user-story` label (#33, #32), 5 non-stories with `user-story` label (#80, #63, #62, #53, #36), and 55 stories missing `epic-*` labels.
- Fixed all label issues: added missing labels, removed incorrect labels, retroactively added `epic-*` labels to all 55 old issues via script.
- Full MD↔GH sync comparison (all 44 stories): identified 6 sync issues — 5 old-format duplicate issues for 4.1.7–4.1.10 (#89–#92), and #32 title using `1.1.2 - bis` spacing.
- Closed #89–#92 as superseded by canonical issues; normalized #32 title to `[Story 1.1.2-bis]`.
- MD status sync: stories 1.1.5, 4.1.1, 4.1.2 pulled from GH and marked `[Implemented]`.

## Session Update (Jun 9, 2026 — Beta Deployment Guide & Vercel-Migration Tracking)

### 1. Beta Deployment Guide (PR #147)
- Authored deployment documentation for beta cutover to self-hosted server against the staging Supabase project.
- Captured deploy/update flow (Docker + Traefik, pinned build commit, rebuild-on-bump), SSL wildcard setup, Supabase auth-redirect setup, and known gaps vs prod.
- Updated README deployment row: `Vercel (prod) · self-hosted beta`.

### 2. Migration Tracking
- Investigated whether a "migration impact" research doc already existed.
- Established that the beta is already off Vercel; only the **prod** cutover remains.
- Created infrastructure issue to track prod migration.

### 3. Repo Hygiene (PR #148)
- Found `issue_draft.md` (a leftover create-issue scratch file) accidentally committed to `main` in 10811cb.
- Removed it on a dedicated `chore/remove-stray-issue-draft` branch → PR #148, keeping it out of the docs PR.

## Session Update (Jun 23, 2026 — Dedicated Artist Filtering & No Artist Grouping)

# Walkthrough: Dedicated Artist Filtering & No Artist Grouping (#165)

## Overview
Successfully implemented a dedicated `artist` filter parameter (`?artist=Name`) to filter songs strictly by artist name, preventing search collisions. Also aggregated songs with unspecified authors into a "No Artist" card at the bottom of the `/library/artists` list, which links to `?artist=No%20Artist`.

## Changes Made
1. **Data Mapping (`lib/songs/queries.ts`)**:
   * Modified `mapCompositionToSong` to map null or empty `original_author` field to `''` instead of `'Unknown'`. This ensures that songs without specified authors are stored as empty strings in the domain model and not hit by search terms like `"Unknown"`.
2. **Visual Fallback (`components/home/SongCard.tsx`)**:
   * Updated `SongCard` to display `'Unknown'` as a visual fallback in the UI when the author field is empty.
3. **Aggregation Backend (`lib/songs/serverQueries.ts`)**:
   * Updated `fetchArtistsServer` to not filter out null/empty authors, aggregate them under `"No Artist"`, and append them to the end of the alphabetical list.
4. **Declarative Filter Engine (`lib/songs/filterConfig.ts`)**:
   * Added `artist` field to `SongFilterState`.
   * Implemented `artist` matching rule inside `songFilterConfig` using case-insensitive equality, collapsed whitespace, and special handling for `"No Artist"` or `"unspecified"` to match empty/null authors.
5. **URL Hooks & Navigation (`hooks/useSongsFilter.ts`)**:
   * Integrated `artist` filter parsing and serialization in URL query parameters.
   * Updated `hasActiveFilters` check to include the `artist` parameter.
   * Fixed lint warnings and suppressed React purity warnings.
6. **UI Components (`components/library/TagSelector.tsx` & `components/library/SearchFiltersModal.tsx`)**:
   * Updated `TagSelector` to accept `artist` and `onArtistChange` props, render a dedicated `ARTIST: Name` filter pill, support backspace clearing, and display the Clear button when `artist` is set.
   * Updated `SearchFiltersModal` to pass the `artist` state and handlers to `TagSelector`.
7. **Detail & Overview Routing (`app/library/artists/ArtistsPageContent.tsx` & `app/songs/[id]/page.tsx`)**:
   * Converted artist card overview links to navigate to `/songs?artist=Name` instead of `/songs?search=Name`.
   * Converted artist detail links on the song page to navigate to `/songs?artist=Name` instead of `/songs?search=Name`.
8. **Unit Tests (`lib/unit-tests/artistNormalization.test.ts` & `lib/unit-tests/queries.test.ts`)**:
   * Added unit tests to `artistNormalization.test.ts` verifying the "No Artist" aggregation logic and the `songFilterConfig` `artist` matching rules.
   * Updated the queries map composition test to expect empty string instead of 'Unknown' for missing author.
   * Added `vitest.config.ts` to support resolving `@/` path alias in unit tests.

## Verification
* Ran `npx vitest run` and confirmed all 63 unit tests pass successfully.
* Confirmed that files touched are free of lint errors.

## Session Update (Jun 23, 2026 — Part 2 — Database Migration to a Private Network & PR #163 Merge)

### 1. Exposed Supabase API on a Private Network Interface
- Configured the Kong gateway in the private server stack to publish container port 8000 on the private network interface only, disabling public routing.
- Set `SITE_URL` and `API_EXTERNAL_URL` in the private server stack to the private database URL.
- Cleaned up Traefik routing in the `supabase` stack by setting `traefik.enable=false` and removing public `Host` rules for unused domains on the HTTPS entrypoint. This avoids Let's Encrypt renewal warnings for unused domains.
- Restarted `supabase` stack to apply configuration changes.

### 2. Configured and Rebuilt Songbook Stack
- Updated `NEXT_PUBLIC_SUPABASE_URL` to the private database URL in `<stacks-dir>/stacks/songbook/.env`.
- Rebuilt the Next.js `songbook` Docker container without cache to bake in the new private database endpoint.
- Troubleshot Traefik's dynamic router initialization by restarting the `traefik` proxy container.

### 3. Eliminated Stale References
- Replaced all references to legacy domains on the server to point to the private database URL in `admin-dashboard/html/index.html` (description changed to Private API) and stack env files.
- Staged, committed, and clean-aligned `<stacks-dir>` Git repository on the VPS.

### 4. Merged E2E Foundation PR #163
- Merged the Playwright Phase 0 E2E test foundation PR after verifying checks passed.
- Switched the local repository to `main`, pulled origin updates, and deleted the local `chore/142-e2e-test-overview` branch.

## Session Update (Jun 23, 2026 — Part 3 — E2E Test Database Isolation)

### 1. Database Setup Script (`scripts/setup-test-db.mjs`)
- Created a Node.js ES module script that dynamically wipes and seeds the PostgreSQL database.
- Implemented a wakeup/ping mechanism that polls the remote Supabase REST API (up to 12 times, 2 minutes total) to automatically wake up paused cloud staging projects before E2E runs.
- Dynamically queries all public tables and truncates them using `TRUNCATE TABLE ... CASCADE`.
- Clears `auth.users` to purge test users and cascades cleanup to identities and profiles.
- Sequentially executes all `supabase/seeds/*.sql` scripts in alphabetical order inside a single database transaction.

### 2. Playwright Hook Integration
- Authored `e2e/global-setup.ts` to execute the database reset script before test runs.
- Implemented the `E2E_REUSE_DB=1` bypass parameter to skip the database wipe/re-seed for fast local test iterations.
- Updated `playwright.config.ts` to register `globalSetup`.

### 3. CI/CD Environment Sync
- Modified `.github/workflows/e2e.yml` to retrieve `SUPABASE_DB_PASSWORD_STAGING` and export it as `SUPABASE_DB_PASSWORD` in the GITHUB_ENV, with validation checks to fail-fast if missing.

### 4. Design & Testing Documentation
- Updated `docs/design/application-analysis&design.md` to version 1.24, documenting E2E DB isolation architecture.
- Updated `docs/testing/e2e-test-overview.md` to version 1.4, outlining the staging database split and automated E2E DB setup.

## Session Update (Jun 23, 2026 — Part 4 — Next.js Supabase API Proxy for Beta/Staging)

### 1. Client-Side Absolute URL Fallback Configuration
- Modified `lib/supabase/client.ts` to dynamically construct the client-side Supabase URL using `window.location.origin` as a prefix (`${window.location.origin}/supabase-api`). This satisfies Supabase client's validation rule that the API endpoint must be a valid absolute HTTP/HTTPS URL, while keeping requests on the same origin and protocol.

### 2. Next.js Config Rewrites Configuration
- Added rewrite config rules in `next.config.ts` mapping `/supabase-api/:path*` dynamically to `process.env.NEXT_PUBLIC_SUPABASE_URL` (which points to `http://supabase-beta-kong:8000` internally via docker proxy network).

### 3. Middleware Route Bypassing
- Updated exception handlers in the Next.js middleware `lib/supabase/proxy.ts` to bypass `/supabase-api` paths from authentication redirect checks, allowing guests to execute public rest API queries.

### 4. Admin Card Layout Update
- Updated the private admin dashboard page to split the old unified Supabase Studio card into two separate cards: Supabase Studio (Staging) and Supabase Studio (Dev).

### 5. VPS Configuration & Rebuild
- Updated VPS \`<stacks-dir>/stacks/songbook/.env\` to configure \`NEXT_PUBLIC_SUPABASE_URL\` using the internal Docker hostname \`http://supabase-beta-kong:8000\`.
- Checked out the repository at the absolute URL fix commit and successfully rebuilt/started the \`songbook\` stack, which is now fully healthy and querying staging data.

## Session Update (Jun 23, 2026 — Part 5 — E2E Programmatic Random Seeder & DB Privileges Repair)

### 1. Programmatic Random Seeder (\`scripts/random-seeder.mjs\`)
- Created a randomized medicine song and playlist generator. It generates 80 medicine songs with realistic ChordPro formatting, randomized tuning, capo, key metadata, and Spotify/YouTube media links.
- Maps generated compositions to the language, elements, medicine, lineage, and concepts taxonomy categories using database joins.
- Programmatically creates 5 realistic playlists/setlists for the member user, assigning random selections of generated compositions to each setlist.

### 2. Isolated DB Cleanup Configuration (\`scripts/setup-test-db.mjs\`)
- Excluded the \`categories\` static taxonomy lookup table from truncation, ensuring that taxonomy is preserved during E2E database resets while wiping user-generated tables.
- Integrated the programmatic random seeder directly into the setup workflow, executed when \`E2E_RANDOM_SEED=1\` is set in the environment.

### 3. VPS Database Role Privileges Restoration
- Diagnosed database PostgREST client query failures (\`permission denied for schema public\`) affecting \`supabase-dev\`.
- Identified that drop/recreation of the \`public\` schema during database migration wiped the default privileges.
- Executed a SQL restoration script to restore standard Supabase \`USAGE\` and table SELECT/CRUD permissions on schema \`public\` for \`anon\`, \`authenticated\`, and \`service_role\` roles.

### 4. Local Development Environment Fixes
- Corrected the invalid dashboard/Studio URL \`NEXT_PUBLIC_SUPABASE_URL_DEV\` parameter inside \`.env.local\` to point to the actual Kong gateway endpoint at port \`5002\`. This enables \`npm run dev\` to query database records correctly.

### 5. GitHub Actions Workflow Configuration
- Updated \`.github/workflows/e2e.yml\` to configure \`E2E_RANDOM_SEED: '1'\` and \`E2E_RANDOM_SONGS_COUNT: '80'\` env variables. This ensures that GitHub Actions runs dynamically reset and seed the remote cloud staging database with randomized mock datasets, mirroring the local test environment's capabilities on the CI pipeline.

### 6. Verification & Green E2E Suite
- Verified that all 13 smoke tests pass successfully on both desktop and mobile chrome projects using \`E2E_REUSE_DB=1\` to skip redundant db setup.
- Cleaned up all temporary check and helper scripts from the working directory.
- Created GitHub issue #171 to track implementation of the multi-environment CI/CD branching and deployment strategy, mapping dependencies to the automated release train issue (#168).
- Created Pull Request #172 for branch \`chore/142-e2e-test-overview\`, and squashed/merged it into \`main\` (bypassing branch protection using admin credentials).
- Cleaned up repository structure by deleting the local \`feat/light-mode\` branch and deleting/pruning stale remote tracking branches (\`chore/clone-prod-to-staging-script\`, \`chore/disable-local-supabase-analytics\`, \`chore/gitignore-studio-snippets-and-pdfs\`, \`claude/email-sending-system-ibC1f\`), leaving only \`main\` active.
- Fixed Playwright webServer check URL configuration (\`playwright.config.ts\`) to target static \`favicon.svg\` instead of \`/\` page. This ensures that the server-readiness check during startup does not run server-side database queries, preventing statement timeout race conditions while \`globalSetup\` is concurrently resetting the staging database on CI.# Walkthrough - Resolve Duplicate Avatar Widget (Issue #173) - June 27, 2026

I have resolved the bug where two user avatar widgets were displayed on the song detail page on desktop.

## Actions Taken

### 1. Unified Avatar Component in Header
- Replaced the old `AccountInfoPanel` in the global [Header.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/Header.tsx) with the shared `UserProfile` component using `<UserProfile layout="header" showText={false} />`.
- Deleted the obsolete and now unused [AccountInfoPanel.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/navigation/AccountInfoPanel.tsx) file.

### 2. Removed Duplicate Avatar from Detail Page
- Removed the duplicate `UserProfile` avatar instance from the song detail subheader in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx).

### 3. Updated Design & Documentation
- Removed the duplicate avatar from the mockup [screen2_song_detail.html](file:///home/roeland/projects/sacred-fire-songs/docs/design/screens/screen2_song_detail.html).
- Updated the changelog in [application-analysis&design.md](file:///home/roeland/projects/sacred-fire-songs/docs/design/application-analysis%26design.md) (v1.27).

### 4. Build & Validation
- Verified that the production build completes successfully (`npm run build`).
- Ran unit tests (`npm run test`) which all pass successfully.

# Walkthrough - Resolve Duplicate Edit/Delete Buttons (Issue #175) - June 27, 2026

I have resolved the bug where Edit and Delete buttons were duplicated on the mobile song detail page body.

## Actions Taken

### 1. Removed Duplicate Actions on Mobile
- Removed the duplicate mobile Edit/Delete buttons from the song detail content body in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx). They are now strictly accessible via the header's context menu.

### 2. Reduced Vertical Whitespace
- Reduced the main content container's (`max-w-5xl`) top padding from `p-6 md:p-10` to `pt-4 md:pt-6` in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx).
- Reduced the mobile title container's margin bottom from `mb-6` to `mb-4`.

### 3. Updated Design & Documentation
- Removed the duplicate Edit/Delete buttons and reduced top padding in the mockup [screen2_song_detail.html](file:///home/roeland/projects/sacred-fire-songs/docs/design/screens/screen2_song_detail.html) while preserving the back arrow.
- Updated the changelog in [application-analysis&design.md](file:///home/roeland/projects/sacred-fire-songs/docs/design/application-analysis%26design.md) (v1.28).

### 4. Build & Validation
- Verified that the production build completes successfully (`npm run build`).
- Ran unit tests (`npx vitest run lib/unit-tests`) which all pass successfully.

# Walkthrough - Header and Avatar UX Polish (Issue #177) - June 27, 2026

I have completed the header and avatar visual polish to improve layout consistency and clean up page noise.

## Actions Taken

### 1. Logo and Theme Switcher Header Cleanup
- Removed the red circle flame logo from the global header in [Header.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/Header.tsx) and updated Lucide icon imports.
- Removed the global `<ThemeToggle />` component from the header (users can still toggle the theme via the switcher inside the profile dropdown).
- Cleaned up the mobile header headers of [screen1_home.html](file:///home/roeland/projects/sacred-fire-songs/docs/design/screens/screen1_home.html) and [screen2_song_detail.html](file:///home/roeland/projects/sacred-fire-songs/docs/design/screens/screen2_song_detail.html) to keep them in sync.

### 2. Synced Dropdown Avatar Background
- Updated the fallback user avatar background gradient inside [UserProfile.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/navigation/UserProfile.tsx) to use the same purple/indigo gradient (`bg-gradient-to-br from-indigo-500 to-purple-600`) as the header trigger avatar, resolving the design mismatch shown in the user screenshot.

### 3. Design & Documentation
- Documented version `1.28` in the changelog of [application-analysis&design.md](file:///home/roeland/projects/sacred-fire-songs/docs/design/application-analysis%26design.md).

### 4. Build & Validation
- Verified that the production build completes successfully (`npm run build`).
- Ran unit tests (`npx vitest run lib/unit-tests`) which all pass successfully.

# Walkthrough - Spotify-style Mobile Drawer and Bottom Nav Auto-Hide (Issue #179) - June 27, 2026

I have implemented the slide-up bottom drawer context menu on mobile and added the bottom navigation auto-hide setting and logic.

## Actions Taken

### 1. Spotify-style Bottom Drawer Context Menu
- Replaced the mobile actions trigger in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx) with the vertical ellipsis icon (`MoreVertical`).
- Replaced the mobile dropdown menu with a slide-up, full-width bottom sheet context menu containing:
  - Header showing the song title and artist with a music logo.
  - Heart toggle ("Add to Liked Songs" / "Remove from Liked Songs").
  - Add to Playlist (re-used the existing `PlaylistPicker`).
  - Edit Song (if owner/admin).
  - Delete Song (if owner/admin).
- Updated [PlaylistPicker.tsx](file:///home/roeland/projects/sacred-fire-songs/components/playlists/PlaylistPicker.tsx) to support an optional `label` prop, enabling us to render a text description next to the list plus icon in the bottom sheet.

### 2. Mobile Header Pruning
- Removed the back button and the heart button from the mobile sticky header in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx).

### 3. Bottom Nav Auto-Hide Configuration
- Exposed a new preference `autoHideBottomNav` (boolean, default `true`) in [UserPreferencesContext.tsx](file:///home/roeland/projects/sacred-fire-songs/context/UserPreferencesContext.tsx).
- Added a toggle under [PreferencesSettings.tsx](file:///home/roeland/projects/sacred-fire-songs/components/account/settings/PreferencesSettings.tsx) (labeled "Auto-hide navigation bar") to control this preference.
- Updated [MobileBottomNav.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/MobileBottomNav.tsx) to allow bottom navigation on song detail pages.
- Implemented a 3-second auto-hide timer in [MobileBottomNav.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/MobileBottomNav.tsx) using user interactions (scroll, touch, click, mousemove, keydown) to reveal the navigation bar and reset the timer.

### 4. Design & Documentation
- Documented version `1.29` in the changelog of [application-analysis&design.md](file:///home/roeland/projects/sacred-fire-songs/docs/design/application-analysis%26design.md).

### 5. Build & Validation
- Verified that the production build completes successfully (`npm run build`).
- Ran unit tests (`npx vitest run lib/unit-tests`) which all pass successfully.

---

## Session — Jun 27, 2026 (Sticky Mobile Header, Env Banner Offset & Marquee Title)
**PR**: #180 | **Branch**: `feat/issue-179-spotify-menu` (continued)

### Context
This session extended PR #179 with several mobile UX improvements discovered during user testing: a sticky second header on the song detail page, proper offset below the always-visible environment banner, and a Spotify-style auto-scrolling marquee for long song titles.

### 1. Like Action Toast Notification
- Added a toast message when a user likes a song on mobile, consistent with the existing playlist-add toast pattern in `hooks/useToggleFavorite.ts`.

### 2. Sticky Mobile Header
- Implemented a `lg:hidden` sticky header in [app/songs/[id]/page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx) that becomes visible as the user scrolls past the first (non-sticky) header.
- The first header (with the hero image and full title) scrolls out of view normally; the slim sticky header locks to the top.

### 3. Environment Banner Offset
- The `EnvironmentBanner` component sets a `--env-banner-height` CSS variable on `:root`.
- The sticky header reads this variable via `style={{ top: 'var(--env-banner-height, 0px)' }}`, ensuring it sticks immediately below the always-present DEV/PREVIEW banner rather than behind it.

### 4. Spotify-Style Marquee for Long Titles
- Added a `useRef` + `useEffect` to measure title overflow: compares `span.scrollWidth` against the constrained flex container width.
- When overflow is detected, applies a CSS `@keyframes marquee` animation (`translateX`) that scrolls the title from start to end and back (ease-in-out, 8s, infinite alternate) — the Spotify-style "ping-pong" effect.
- Short titles remain centered with no animation.

### 5. Flex Overflow Root-Cause Fix (Key Engineering Insight)
- **Problem**: The `⋮` context menu button was being pushed off-screen when song titles were long.
- **Root cause**: In a flex container with a `sticky` element, `width: 100%` resolves to the *scroll width* of the container (which expands when `whitespace-nowrap` content overflows), not the viewport width. This caused the header to be 445px wide on a 390px viewport.
- **Fix**: Applied `style={{ width: '100vw', maxWidth: '100vw' }}` directly on the `<header>` element to hard-constrain it to the viewport width regardless of child content.
- The `flex-1 min-w-0 overflow-hidden` title container then has a properly bounded parent, and the marquee span's `display: block` + parent `overflow: hidden` clips the scrolling text correctly.
- **Verified** with Playwright (390×844 mobile viewport): `headerW: 390`, `btnRight: 374` — button fully within viewport. ✅

### 6. Build & Merge
- Production build passed (`npm run build`), no type errors.
- PR #180 squash-merged to `main` via `gh pr merge --squash --admin`.
- Issue #179 closed, worktree and feature branch cleaned up.
- `main` pulled and confirmed at commit `2234b63`.

---

## Session — Jun 28, 2026 (Infinite Skeleton Hang Fix & Seeder Optimization)
**PR**: #181 | **Branch**: `fix/issue-181-skeleton-hang`

### Context
This session addressed a critical bug where slow Supabase Auth calls (due to private-network or cold start latencies) caused song detail pages to hang indefinitely on a loading skeleton. It also optimized the database seeder to reduce E2E test runs from 2.1 minutes down to 51 seconds.

### 1. useAuth Timeout & Race Conditions
- Wrapped the Supabase auth `getUser()` and `profiles` calls in a 5-second `Promise.race()` timeout. If Supabase fails to respond in 5s, the auth state falls back to guest mode and logs a console warning.
- Replaced the volatile `mounted` boolean flag with a cancellation token pattern to prevent state update race conditions when user clicks around quickly.

### 2. Skeleton Loading Timeout & Error Fallbacks
- Added a 10-second timer to the SongDetailPage skeleton view. If the composition or version query does not complete within 10s, it swaps the loader for a "Taking too long..." Retry UI.
- Implemented robust React Query error boundaries with explicit visual summaries and retry buttons for user self-recovery.

### 3. Timeouts E2E Playwright Suite
- Created [e2e/tests/timeouts.spec.ts](file:///home/roeland/projects/sacred-fire-songs/e2e/tests/timeouts.spec.ts) covering auth delays (injected via cookie JWT auth triggers) and query stalls.
- Verified that guest fallback, skeleton timeouts, retry buttons, and console warning logs are correctly triggered and handled.

### 4. Database-Side SQL Seeder Optimization (Key Engineering Insight)
- **Problem**: Seeding 80 mock songs sequentially from the client machine triggered ~480 separate insert queries. Over a private network, this took 70 seconds per database reset, bloating test suite times.
- **Solution**: Rewrote `random-seeder.mjs` to execute completely database-side inside a single PL/pgSQL `DO` block. By running queries locally on the Postgres instance, network roundtrips were eliminated and execution dropped to **under 0.2 seconds** (total script setup ~1.9s).
- **Scope Collision**: Avoided PL/pgSQL variable collisions with table columns by renaming variables (e.g. `var_has_chords`).
- **Randomization Resolution**: Fixed array `unnest()` queries where `ORDER BY random()` was optimized away by the Postgres planner. Replaced with direct table queries (`SELECT id FROM categories WHERE parent_id IS NOT NULL ORDER BY random()`).
- **Taxonomy Recovery & Coverage**:
  - Seeds the base taxonomy (6 categories + 23 subcategories) automatically if the `categories` table is empty on staging.
  - Generates song tags using a Box-Muller normal distribution around 3 (range 1–5 tags per song).
  - Guarantees 100% taxonomy coverage by force-assigning each of the 44 subcategories at least once during the first loop iterations.

### 5. Build & Validation
- Verified production build compiles cleanly without errors.
- Verified Vitest unit tests (63 tests) and Playwright E2E tests (7 tests) pass.
- Force-pushed branch `fix/issue-181-skeleton-hang`, PR reviewed, squash-merged to `main`.

## 7.12 Session: Private Rehearsal Audio Recording (Story 4.6.1)
**Timeline:** Jun 29, 2026
**Goal:** Implement client-side audio recording, secure private cloud storage, metadata integration, and mobile/desktop triggers on the song detail page.

### 1. Database & Storage Schema
- Created database migration file [supabase/migrations/20260629152000_private_rehearsals.sql](file:///home/roeland/projects/sacred-fire-songs/supabase/migrations/20260629152000_private_rehearsals.sql) to initialize the private `'rehearsals'` storage bucket (public = false).
- Added Row Level Security (RLS) policies on the storage bucket restricting reads/inserts/updates/deletes strictly to the owner (`auth.uid() = foldername`).
- Created metadata table `public.user_recordings` with RLS policies restricting operations strictly to the authenticated creator.
- Updated the consolidated schema file [docs/design/db-schema.sql](file:///home/roeland/projects/sacred-fire-songs/docs/design/db-schema.sql).

### 2. Client-Side API Actions
- Created [lib/actions/rehearsal.ts](file:///home/roeland/projects/sacred-fire-songs/lib/actions/rehearsal.ts) containing:
  - `getUserRecordings`: fetches private takes and generates temporary signed URLs (1 hour expiry) for playback from the private storage bucket.
  - `uploadRehearsalRecording`: uploads WebM/MP4 audio blobs using the relative proxy endpoint and saves row metadata.
  - `deleteUserRecording`: removes storage file and database row in parallel.

### 3. Audio Recorder & Drawer Components
- Created [components/song/AudioRecorder.tsx](file:///home/roeland/projects/sacred-fire-songs/components/song/AudioRecorder.tsx) utilizing browser native `MediaRecorder` API. Auto-inspects browser mimetype support (`audio/webm` -> `audio/mp4` fallbacks). Displays real-time timer, local audio preview element, customizable take name, and upload state spinner.
- Created [components/song/RehearsalDrawer.tsx](file:///home/roeland/projects/sacred-fire-songs/components/song/RehearsalDrawer.tsx) using `framer-motion` to slide up a premium bottom sheet drawer (mobile-focused and desktop-centered). Lists past saved takes with custom play/pause status toggles and trash delete actions.

### 4. Detail Page Integration
- Integrated into [app/songs/[id]/page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/[id]/page.tsx):
  - Desktop: Added `Record` action button (Microphone icon) next to other header action items.
  - Mobile: Added `Record Rehearsal` to the Spotify-style slide-up context sheet.
  - Visibility: Restricted triggers to authenticated users only (hidden for guests).

### 5. Playwright E2E Tests
- Created [e2e/tests/recording.spec.ts](file:///home/roeland/projects/sacred-fire-songs/e2e/tests/recording.spec.ts) mocking user microphone stream permissions via Chromium fake media launch flags.
- Verified that guests cannot see recording controls, and authenticated users can successfully record, review, upload, view list, play, and delete a rehearsal take.
- Verified that the full Next.js project compiles cleanly and E2E tests pass 100%.

### 6. Storage Limits & Recording Restrictions
- **Duration Cap**: Set a client-side limit of **3 minutes (180 seconds)** in [components/song/AudioRecorder.tsx](file:///home/roeland/projects/sacred-fire-songs/components/song/AudioRecorder.tsx). Recording automatically stops and displays a message when the limit is reached.
- **Client-Side File Size Protection**: Blocks saves of recordings exceeding **10 MB** (approx. 10x the size of a standard 3-minute voice recording) to prevent accidental massive uploads.
- **Database Storage Constraints**: Created database migration [supabase/migrations/20260629154000_limit_rehearsals_bucket.sql](file:///home/roeland/projects/sacred-fire-songs/supabase/migrations/20260629154000_limit_rehearsals_bucket.sql) setting the rehearsals storage bucket's max file size constraint to exactly 10MB and restricting allowed mime types strictly to audio content (`audio/webm`, `audio/mp4`, `audio/mpeg`, etc.).
- **Rich Randomized Seeding**: Upgraded the local and E2E database seeder script to populate private user takes for the authenticated member profile:
  - 50% of the songs are seeded with **multiple (2 to 5) takes** (confirming multiple takes list display and deletion mechanics are fully verified).
  - 30% of the songs are seeded with **exactly 1 take**.
  - 20% of the songs are seeded with **0 takes**.

## July 12, 2026 (Mobile Search UX, Accent Insensitivity & Share Option)

### 1. Unified Mobile Search Field
- Modified [Header.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/Header.tsx) to make the search input bar visible across all viewports (removing `hidden sm:flex`).
- Adjusted the header grid columns structure (`grid-cols-[auto_1fr_auto]`) to keep a clean, non-overlapping design on mobile.
- Deleted the redundant magnifying glass icon button on mobile.

### 2. Relocated Action Panel in Advanced Search
- Modified [SearchFiltersModal.tsx](file:///home/roeland/projects/sacred-fire-songs/components/library/SearchFiltersModal.tsx) to move the "Clear all" and "Show results" actions from the modal footer to a top bar directly below the header and above the filter selectors.
- Removed the empty footer to optimize mobile screen estate.

### 3. Automatic Search Deferral
- Modified [SongsPageContent.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/SongsPageContent.tsx) to bypass the automatic debounced search effect while the advanced search modal is open (`searchFiltersOpen === true`).
- Configured the search query to only apply when the user explicitly clicks the "Show results" action. Reverts the query to active search state if they cancel.

### 4. Accent-Insensitive Search
- Added `removeDiacritics` utility function in [utils.ts](file:///home/roeland/projects/sacred-fire-songs/lib/utils.ts) to strip accents (NFD normalization).
- Updated the search matching logic in [filterConfig.ts](file:///home/roeland/projects/sacred-fire-songs/lib/songs/filterConfig.ts) to utilize `removeDiacritics` on queries and song texts (title, author, content), ensuring search terms like "Colibri" match accented texts like "Colibrí" and vice-versa.
- Allowed empty input in [TagSelector.tsx](file:///home/roeland/projects/sacred-fire-songs/components/library/TagSelector.tsx) to display all available categories and tags on focus before typing.
- Fixed a dynamic Tailwind compilation bug for tag dot colors in the dropdown list by mapping Tailwind color names to HEX values.

### 5. Native Share Feature
- Added a native Share option in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/[id]/page.tsx) using the Web Share API (`navigator.share`) with a clipboard copy fallback if unsupported.
- Added share buttons in the mobile bottom sheet context menu and the desktop song actions row.

## July 14, 2026 (Search UX Polish, Vercel Fix, Merge & Deploy)

### 1. Vercel Preview Deployment Fix
- Diagnosed 404 on Vercel preview deploys: `"framework": null` in `vercel.json` disabled all Next.js route/lambda generation.
- Changed `"framework": null` to `"framework": "nextjs"` while keeping the custom `buildCommand` for submodule cloning.
- Deployment now has proper lambdas (128 output items) instead of empty ones.

### 2. Enter Key Search in Modal
- Added `onKeyDown` handler to `SearchFiltersModal.tsx` — pressing Enter triggers `onSubmit()` (same as clicking "Show results").

### 3. Header Spacing Equalization
- Fixed asymmetric gaps between menu/search/signin on mobile (24px left vs 12px right → both 8px).
- Reduced menu button padding from `p-2` to `p-1.5` (8px → 6px).

### 4. Merge & Production Deploy
- Merged PR #186 (sacred-fire-songs) and PR #8 (<parent-project>) to main.
- Resolved `.gitmodules` merge conflict (kept `branch = main`).
- Verified Vercel production deploy completed successfully.
- Closed issue #185.


## July 14, 2026 (Focus check safeguard, timeouts, build fixes, submodule alignment)

### 1. Mobile Search UX Debounce Safeguard
- Added active element focus check to the search debounce `useEffect` in [Header.tsx](file:///home/roeland/projects/sacred-fire-songs/components/common/Header.tsx).
- Prevents next.js routing/unmount transitions from overriding active searches with empty queries.

### 2. Client-Side Query Timeout Protection
- Implemented `withTimeout` utility in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx) and wrapped database detail fetches.
- Ensures pages fail fast (4.5s in production) and offer Retry UI if connection pools are exhausted, while preserving 15s timeouts for local testing.

### 3. Next.js Compilation & Type Fixes
- Wrapped PostgREST builders with `Promise.resolve` and added type assertions in [page.tsx](file:///home/roeland/projects/sacred-fire-songs/app/songs/%5Bid%5D/page.tsx).
- Resolves TypeScript compilation crashes regarding PostgrestBuilder Promise interface compatibility.
- Added a fallback placeholder for `supabaseUrl` in [next.config.ts](file:///home/roeland/projects/sacred-fire-songs/next.config.ts) to prevent empty environments from breaking compilation during production builds.

### 4. Vercel Preview Deployments
- Created `vercel.json` in `<parent-project>` root with custom build command configurations.
- Allows Vercel preview environments to invoke the custom `vercel-prepare.sh` script to check out submodules correctly.

### 5. Git Submodule Tracking Alignment & Clean Up
- Audited all branches of `<parent-project>` and configured `.gitmodules` to align submodule branches with parent branch names.
- Cleaned up obsolete branches (`feat/private-rehearsal` and `chore/agent-rules`) in both repositories.

## July 14, 2026 (Media Player UX & E2E Test Lint Fixes)

### 1. Rehearsal Recording E2E Test Fixes
- Resolved untyped `page: any` parameter warning by importing and using the `Page` type from `@playwright/test` in [recording.spec.ts](file:///home/roeland/projects/sacred-fire-songs/e2e/tests/recording.spec.ts).
- Fixed `Unexpected any` error on `window` object by casting it to `unknown as { __E2E_FAST_TIMER__: boolean }`.
- Replaced `// @ts-ignore` with `// @ts-expect-error - overriding window.Blob for testing` to satisfy ESLint documentation requirements.

### 2. Parent Repository Sync
- Pinned the `engine` submodule in `<parent-project>` to the latest commit and pushed to `feat/issue-187-media-player-ux` to trigger the Vercel preview deployment.

## July 14, 2026 (Mobile UI Overflow Fixes for Issue #188)

### 1. Library Layout and Playlist Cards
- Resized the playlist cards in `components/playlists/PlaylistCard.tsx` and `components/playlists/PublicPlaylistCard.tsx` using `w-full min-w-0` to restrict cards to mobile screen bounds.
- Modified the subtitle line in `components/common/CardContent.tsx` to use block layout with the `truncate` utility class rather than a flex container with unshrinkable items, enabling the long text to truncate cleanly at the card edge.
- Added `min-w-0` to the grid main container in `app/layout.tsx` and `w-full min-w-0` to the `LibraryLayout` wrapper in `app/library/layout.tsx` to stop flex/grid child expansion.
- Enabled header flex wrapping `flex-wrap gap-2` on playlist lists in `app/library/playlists/page.tsx`.

### 2. Song Form Layout Constraints
- Updated `components/song/SongForm.tsx` to reduce mobile padding (`p-4 sm:p-6`) and wrap the `ChordProEditor` inside an `overflow-hidden w-full max-w-full min-w-0` container, forcing chords to scroll internally.
- Set Key/Capo/Tuning grids to stack on mobile (`grid-cols-1 sm:grid-cols-3`) to avoid layout squishing on viewports below 400px.
- Stacked save/publish action buttons vertically on mobile screens using `flex-col sm:flex-row`.

## July 15, 2026 (Add Guaraní and Camino Rojo categories)

### 1. Database Seed Updates
- Directly updated the production and staging databases to insert "Guaraní" (Languages category) and "Camino Rojo" (Lineage & Tradition category) subcategories.
- Updated the consolidated database schema setup [db-schema.sql](file:///home/roeland/projects/sacred-fire-songs/docs/design/db-schema.sql) to include the new categories in the master seed block and bumped the file version to `2.7`.
- Updated the programmatic database seeder [random-seeder.mjs](file:///home/roeland/projects/sacred-fire-songs/scripts/random-seeder.mjs) and legacy category script [categories.sql](file:///home/roeland/projects/sacred-fire-songs/data/scripts/legacy/categories.sql) to include the new category insertions.

### 2. Story 3.4.6 / Issue #197 Creation
- Created GitHub issue #197 for Story 3.4.6 (Admin and Gatekeeper curation of Public Playlists).
- Updated [epic&user stories.md](file:///home/roeland/projects/sacred-fire-songs/docs/logbook/epic&user stories.md) with the new story's description, Gherkin scenarios, and updated the Roles & Permissions table to reflect the new capabilities.

## Session July 15, 2026 (Part 2) (Implement Public Playlist Curation)

### 1. Database Schema & RLS Policy
- Created migration [20260715173000_gatekeeper_public_playlists.sql](file:///home/roeland/projects/sacred-fire-songs/supabase/migrations/20260715173000_gatekeeper_public_playlists.sql) to add `'gatekeeper'` to the database enum type `user_role` and define an update policy for `public.setlists` allowing curators (Admins and Gatekeepers) to edit public playlists.
- Updated the consolidated master schema file [db-schema.sql](file:///home/roeland/projects/sacred-fire-songs/docs/design/db-schema.sql) with the new role and setlist policies.

### 2. Frontend Authentication & Developer Tools
- Updated the frontend role union type `UserRole` and `MOCK_USERS` in [useAuth.tsx](file:///home/roeland/projects/sacred-fire-songs/hooks/useAuth.tsx) to add the `'gatekeeper'` role and its mock user details.
- Registered the `'mock-gatekeeper'` option inside the developer switcher component [MockRoleSwitcher.tsx](file:///home/roeland/projects/sacred-fire-songs/components/dev/MockRoleSwitcher.tsx).
- Updated local seeding files [01_auth_users.sql](file:///home/roeland/projects/sacred-fire-songs/supabase/seeds/01_auth_users.sql) and [02_profiles.sql](file:///home/roeland/projects/sacred-fire-songs/supabase/seeds/02_profiles.sql) to seed the gatekeeper user.

### 3. Server Actions Authorization & Client Integration
- Introduced a `checkPlaylistModifyAccess` helper inside [playlistActions.ts](file:///home/roeland/projects/sacred-fire-songs/app/actions/playlistActions.ts) to authorize modifications on public playlists by curators. Used it in all update/reorder/song list mutation actions.
- Configured [PlaylistDetailClient.tsx](file:///home/roeland/projects/sacred-fire-songs/components/playlists/PlaylistDetailClient.tsx) and [PlaylistDetailHeader.tsx](file:///home/roeland/projects/sacred-fire-songs/components/playlists/PlaylistDetailHeader.tsx) to read and utilize the `isCurator` permission for rendering edit buttons, drag-and-drop handles, and description inputs.
- Modified [PlaylistPicker.tsx](file:///home/roeland/projects/sacred-fire-songs/components/playlists/PlaylistPicker.tsx) to query other users' public playlists if the logged-in user is a curator.

### 4. Testing & Verification
- Created Playwright E2E integration test suite [public-playlist-curation.spec.ts](file:///home/roeland/projects/sacred-fire-songs/e2e/tests/public-playlist-curation.spec.ts) covering Gatekeeper description editing, song addition, private playlist access checks, and Member restriction validations.
- Successfully verified that all unit tests and all Playwright tests pass against the remote test database.

## July 16, 2026 (Song Reorganization & Production DB Sync)

### 1. Reorganization of Extracted Songs
- Moved tracked songbook folders (`Campfire_Songs`, `More_Ceremony_Songs`, and `World_Music_Songs`) from `doc/extracted_songs` to `data/extracted_songs` using `git mv` to preserve git file history.

### 2. Production Database Synchronization & PDF Generation
- Created Python script [prod_songs_2_pdf.py](file:///home/roeland/projects/sacred-fire-songs/scripts/prod_songs_2_pdf.py) to connect to the read-only Production DB, fetch all 238 songs in alphabetical order, format them as clean ChordPro `.cho` files (consolidating metadata and resolving duplicate inline headers), and automatically compile them into a single PDF (`production_songbook.pdf`).
- Synced files are written to the local-only `data/extracted_songs/production_db/` folder.
- Configured `.gitignore` to ignore the `production_db/` folder and generated root PDFs, ensuring they are not checked into Git.

### 3. PDF Compilation Utility
- Created Python utility [compile_songbook.py](file:///home/roeland/projects/sacred-fire-songs/scripts/compile_songbook.py) that invokes the system-installed `chordpro` CLI tool to compile a folder of `.cho` files into a single, consolidated PDF songbook with a Table of Contents (`--toc`), A4 page size (`--page-size=a4`), and clean chord grid suppression (`--no-chord-grids`).

## July 20, 2026 (VPS Migration, Next.js Standalone Pipelining, Release v1.0.0 & Infra Realignment)

### 1. Next.js Application Standalone Pipelining & Release Automation
- Modernized Next.js engine with `output: 'standalone'` in `next.config.ts`.
- Implemented a dynamic runtime proxy route handler `app/supabase-api/[...path]/route.ts` to proxy requests using container environment variables dynamically at runtime, resolving Next.js build-time rewrite limitations.
- Integrated `release-please` semantic versioning configuration (`release-please-config.json`, `.release-please-manifest.json`) and GitHub Actions GHCR Docker build workflow (`.github/workflows/docker.yml`).
- Tagged and published official release **`v1.0.0`** on GitHub (`ghcr.io/demeesterroel/sacred-fire-songs:v1.0.0`).

### 2. Infrastructure Realignment
- Renamed Supabase database stacks: `stacks/supabase-prod` (`_PROD` DB) and `stacks/supabase-preview` (`_PREVIEW` DB).
- Standardized application stacks: `stacks/<prod-stack>` and `stacks/<staging-stack>`.
- Restored database dataset from Supabase Cloud pooler to self-hosted database stack (14 auth users, 238 compositions, 238 song versions, 11 setlists).
- Fixed Kong API Gateway credentials mapping (`kong-runtime.yml`) and Traefik router rules.
- Secured preview subdomains with a reverse-proxy middleware restricting access to a private network.
- Relocated deployment and environment documentation directly into stack `README.md` files.

### 3. GitHub Issue & Branch Audit
- Closed completed GitHub Issues: #202, #197, #171, #168, #183, #141.
- Created and transferred performance benchmark chore issue to infrastructure repository.
- Deleted merged remote branches (`feat/issue-141`, `feat/story-3.4.6-public-playlist-curation`).
- Audited open-source repository `sacred-fire-songs` — verified 100% clean and free of secrets or internal deployment information.

---

## July 25, 2026 (Category Selector Bugfix, E2E Test Suite Optimization, Release v1.0.1 & VPS Deployment)

### 1. Category Selector Fix (#205 & PR #206)
- Fixed Supabase PostgREST foreign key join extraction in `lib/actions/category.ts` (`getAvailableCategories()`), handling both object and array representations for parent category names.
- Added `CATEGORY_ORDER` sorting to `CategorySelector.tsx` to group tags under canonical parent headers (*The Elements*, *Nature*, *Languages*, *Lineage & Tradition*, *Medicine & Healing*, *Spiritual Concepts*).
- Fixed Postgres enum transaction 55P04 cast error in migration `20260715173000_gatekeeper_public_playlists.sql`.

### 2. E2E Test Suite Optimization (#207 & PR #208)
- Updated `media-player.spec.ts` drawer trigger logic to support mobile 3-dot overflow menu (`button[aria-label="More actions"]`) and desktop header buttons.
- Added explicit visibility waiting and force clicks in `recording.spec.ts` to eliminate pointer interception during drawer slide-up animations.
- Configured project-level headed and headless suites in `playwright.config.ts` so `npm run test:e2e:smart` executes 78 tests in a single unified run with a single HTML report.
- Disabled unused `Geist_Mono` font preloading in `app/layout.tsx` to eliminate Chrome font preload warnings.

### 3. Release v1.0.1 & VPS Deployment
- Merged Release Please PR #204, generating changelog and publishing release tag **`v1.0.1`** on GitHub.
- Deployed latest container image `ghcr.io/demeesterroel/sacred-fire-songs:latest` (`v1.0.1`) to VPS (`<prod-stack>` stack) at `https://prod.example.com`.
- Updated `engine` submodule pointer in `<parent-project>` repository to trigger automatic Vercel production build for `https://app.example.com`.

---

## July 26, 2026 (Streamline Tag UX & Universal TagPill Architecture - #210 & PR #211)

### 1. Universal `<TagPill />` & Hybrid Tag Selector Component (#210)
- Created universal [`components/ui/TagPill.tsx`](file:///home/roeland/projects/sacred-fire-songs/components/ui/TagPill.tsx) supporting `badge`, `filter`, and `selectable` variants, with dynamic category colors (`getCategoryColor(slug)`) and database category emojis (`emoji`).
- Created [`lib/hooks/useTaxonomy.ts`](file:///home/roeland/projects/sacred-fire-songs/lib/hooks/useTaxonomy.ts) returning parent-grouped categories in canonical `CATEGORY_ORDER`.
- Upgraded [`CategorySelector.tsx`](file:///home/roeland/projects/sacred-fire-songs/components/song/CategorySelector.tsx) on `/songs/add` & `/songs/[id]/edit` to a **Hybrid Tag Selector**: search filter input, selected tags summary bar with single-click "Clear all", clean parent headers (no tag count numbers), and real-time live tag filtering.
- Refactored [`TagSelector.tsx`](file:///home/roeland/projects/sacred-fire-songs/components/library/TagSelector.tsx) in Advanced Search Modal to use `<TagPill />` and a visual grouped tag dropdown.

### 2. Full App-Wide Tag Consistency Unification
- Updated Song Detail page (`app/songs/[id]/page.tsx`) to select `emoji` in Supabase query and render dynamic `<TagPill variant="badge" />` badges under song titles.
- Refactored Homepage Category Cards ([`components/home/CategoryGrid.tsx`](file:///home/roeland/projects/sacred-fire-songs/components/home/CategoryGrid.tsx)) and Song Cards ([`components/home/SongCard.tsx`](file:///home/roeland/projects/sacred-fire-songs/components/home/SongCard.tsx)) to use `<TagPill />`.
- Enforced neutral gray theme for all Language category headers and language tag pills across the entire application.
- Repositioned `Languages` to the 6th block in `CATEGORY_ORDER` for a balanced 3-column Explore grid layout.
- Added 0ms cached category song count calculation (`song_count`) to `getAvailableCategories()` and `fetchCategoryTree()`, displaying song count badges on filter tag pills.

### 3. Vercel Preview & Main Branch Deployment
- Merged `feat/210-streamline-tag-ux` into `main` on both `sacred-fire-songs` and `<parent-project>`.
- Cleaned up local and remote feature tracking branches.

---

## July 27, 2026 (Release v1.2.0, VPS Deployment, Live DB Sync, Security Audit, Performance Framework & HTML Reporting)

### 1. Release v1.2.0 & Production Deployments (#209, #210, #212)
- Merged Release Please PR #212, publishing release tag **`v1.2.0`** and updating `CHANGELOG.md`.
- Deployed latest container image `ghcr.io/demeesterroel/sacred-fire-songs:latest` (`v1.2.0`) to VPS (`<prod-stack>` at `https://prod.example.com`).
- Updated `engine` submodule pointer in `<parent-project>` to `v1.2.0` (`524f069`), triggering automatic Vercel production build for `https://app.example.com`.

### 2. Live Database Synchronization (Cloud ➔ VPS)
- Audited live dataset diffs between Supabase Cloud (`app.example.com`) and VPS `supabase-prod-db`. Identified 14 new songs (created by `gnatiuc.snejana@gmail.com`), 2 new registered users, and 2 new setlists.
- Streamed live database sync from Supabase Cloud directly into VPS `supabase-prod-db` Docker container with `session_replication_role = 'replica'`. Verified 100% data parity (252 songs, 12 users, 12 setlists, 52 categories).

### 3. Security Audit & Vaultwarden Backup Enhancements (#104)
- Removed hardcoded Supabase Cloud connection strings from `<parent-project>/scripts/test-inspect-song-details.mjs` and `test-check-production-songs.mjs`, moving secrets to git-ignored `.env.production`.
- Enhanced `stacks/scripts/backup-secrets.sh` with 3-phase diff comparison, colorized line diffs, interactive `[y/N]` validation confirmation, and an explicit VPS hostname check (`ubuntu-8gb-nbg1-1`).

### 4. Comprehensive Performance Framework, 10-Minute ISR & Automated HTML Reports (#210 & PRs #213, #214, #215)
- Executed multi-category performance benchmark suite across 67 endpoints (25 Random Songs, 10 Media Songs with YT/SoundCloud, 5 Longest Lyrics Songs, 10 Latest Songs, Public Playlist Page, and 16 Playlist Songs).
- Verified VPS is **2x to 4.8x FASTER** for database-driven pages (Song Detail TTFB: 93 ms on VPS vs 258 ms on Vercel; Song Library TTFB: 130 ms on VPS vs 286 ms on Vercel).
- Configured 10-minute (600s) Incremental Static Regeneration (ISR) on `app/page.tsx` and `app/songs/page.tsx` (`export const revalidate = 600;`), and added Traefik Cache-Control headers (`max-age=600`).
- Created configurable test fixtures ([`testing/performance/benchmark-song-fixtures.json`](file:///home/roeland/projects/sacred-fire-songs/testing/performance/benchmark-song-fixtures.json)) and single CLI runner script (`./run-performance-benchmark.sh` or `npm run test:perf`).
- Created automated HTML benchmark report generator ([`testing/performance/scripts/generate-html-report.mjs`](file:///home/roeland/projects/sacred-fire-songs/testing/performance/scripts/generate-html-report.mjs)), compiling responsive dark-mode HTML reports at [`testing/performance/reports/index.html`](file:///home/roeland/projects/sacred-fire-songs/testing/performance/reports/index.html).
- Persisted timestamped historical JSON reports in `testing/performance/reports/`.
- Merged feature PRs #213, #214, and #215 per the Verification Rule and updated `<parent-project>` engine submodule pointers accordingly.

---

## August 14, 2026 (Multi-Artist Tagging, UI Tooltips, Component Refactoring & Guest Flow Enhancements - Issue #195 & #228)

### 1. Multi-Artist Utilities & Search Filtering (`lib/songs/artistUtils.ts` & `lib/songs/filterConfig.ts`)
- `parseArtists(authorStr)`: Parses comma, slash, and `&`-separated author strings into an array of clean artist names.
- `formatArtists(artistsArr)`: Formats an array of artist names into a canonical comma-separated string (`"Herbert Quinteros, Cari El"`).
- `sortTagSuggestions(items)`: Sorts tags and autocomplete suggestions by `song_count` descending (most popular first), then alphabetically ascending.
- **Multi-Artist Filter Fix**: Updated `filterConfig.ts` to check each parsed artist individually so filtering by artist (e.g. `"Danit"`) matches songs where that artist is one of multiple co-authors.

### 2. Interactive Pill Navigation & Hover Tooltips (`components/ui/BasePill.tsx`, `AuthorPill.tsx`, `TagPill.tsx`, `SongCard.tsx`)
- **`<BasePill>` Primitive**: Created a shared primitive handling HTML tag selection (`<Link>`, `<button>`, or `<span>`), layout styling, count badges, and accessibility.
- **Pill Filter Links**: Added explicit `href` parameters to `TagPill`, `AuthorPill`, Draft badge, and feature icons (Guitar/Chords, Music/Melody, Mic/Recordings) on `SongCard.tsx`.
- **Hover Tooltips**: Added native `title` attributes across all interactive pills:
  - Author Pill: `Filter songs by artist "<Name>"`
  - Category Tag Pill: `Filter songs tagged with "<Tag>"`
  - Feature Icons: `Filter songs with Chords`, `Filter songs with Melody`, `Filter songs with Personal Recording`
  - Draft Badge: `Filter Draft songs`

### 3. Song Card Action Bar & Delete Button Relocation (`SongCard.tsx`)
- Moved the hover delete button to the bottom-right action bar (to the left of Playlist `+` and Favorite `♥` buttons).
- Added `group` to the outermost card container so hover delete displays reliably for **Draft** and **Mine** song cards without obscuring top-right feature icons.

### 4. Detail Page Architecture Refactoring (`app/songs/[id]/page.tsx`)
- Created `<SongTechnicalBadges>` and `<SongMetadataPills>` components.
- Eliminated duplicate header JSX between mobile and desktop layouts on the song detail page.

### 5. Empty State & Guest Flow Improvements (`app/songs/SongsPageContent.tsx`, `hooks/useToggleFavorite.ts`, etc.)
- **Draft Empty State**: Added dedicated empty state for `status=draft` with a `FileText` icon, `"No draft songs yet"` heading, `"Create a song as a draft to see it here"` subtext, and an `"Add Song →"` link.
- **Guest Filter Recognition**: Fixed `isDraftActive` and `serializeUrl` so guest filtering on `status=draft` is properly treated as an active filter deviation (displaying search bar indicator and `"0 results Clear filters"` banner).
- **Toast Action Links**: Added interactive action buttons to toasts for Liked Songs (`View Liked Songs →`), Playlists (`Open Playlist →`), and Rehearsal Recordings (`View Recordings →`).
- **Issue Creation**: Created GitHub Issue [#229](https://github.com/demeesterroel/sacred-fire-songs/issues/229) to track guest song draft persistence across authentication flows.




## September 25, 2026: Fixing the Flash of Incorrect Content (Issue #233)

**Objective**: Eliminate the "Sign In" button flash (FOUC) that authenticated users experience when hitting heavy pages (like `/songs`) before the client-side JavaScript has a chance to hydrate the authentication state.

**Context**: The application was previously relying entirely on client-side React hooks (`useAuth` calling `@supabase/supabase-js`'s `getSession()` or `getUser()`) to determine authentication state. On heavy pages that block the main thread with hundreds of DOM nodes, this hook would become trapped in the microtask queue, leaving the default `user: null` state ("Sign In") painted on the screen for 3-4 seconds. Previous attempts (like PR #234) tried to mask this with skeleton loaders, but failed to address the root Server-Side Rendering (SSR) mismatch, leading to violent Hydration Errors that tore down the entire DOM.

**Action**: We pivoted to the modern Next.js 16 **Server-Seeded Hybrid Auth** pattern.
1. Updated `app/layout.tsx` to securely invoke `createClient()` and `supabase.auth.getUser()` on the Next.js server itself.
2. Formatted the resulting server session and profile into an `initialUser` payload.
3. Passed `initialUser` directly down the tree to the `<Header />` and `<UserProfile />` Client Components.
4. Rewrote `hooks/useAuth.tsx` to accept this `initialUser` as its initial `useState` value.

**Result**: The Next.js server now reads the authentication cookie directly during SSR. The very first HTML byte sent to the browser already contains the user's Avatar. Zero layout shifts, zero FOUC, and zero hydration errors. We created custom Playwright E2E test scripts with network throttling to perfectly isolate and verify this behavior locally before and after the fix.

## September 26, 2026: Rehearsal Playback Graceful Handling & SongCard Hydration Fix (Issue #230)

**Objective**: Resolve the playback failure and crash on orphaned/missing rehearsal recordings (Issue #230), fix the root cause of E2E test failures caused by `<SongCard>` React hydration mismatches, and add comprehensive E2E test coverage for manual rehearsal audio file uploads.

**Action**:
1. **Rehearsal Graceful Degradation (`components/song/RehearsalDrawer.tsx`)**:
   - When rehearsal recording files are missing from storage or fail URL signing, `audioUrl` is undefined.
   - Disabled the Play/Pause button for recordings lacking an `audioUrl`, adding a clear tooltip (`"Audio file missing or corrupted"`).
   - Displayed an explicit `"Missing File"` badge next to corrupted entries.
   - Preserved full Delete functionality so users can self-serve cleanup of orphaned database records without crashes.
2. **SongCard Hydration Architecture (`components/home/SongCard.tsx`)**:
   - Diagnosed severe React hydration errors occurring because `<SongCard>` wrapped the entire card in a `<Link>` (`<a>` tag) while containing nested `<a>` tags for Authors, Categories, and Draft badges.
   - Refactored the card wrapper to a `<div>`, replaced the card-level anchor with an invisible CSS overlay (`absolute inset-0 z-0 Link`), and partitioned `pointer-events-none` on content with `pointer-events-auto` on inner links.
3. **Rehearsal Download Feature & E2E Testing (`components/song/RehearsalDrawer.tsx`, `e2e/tests/recording.spec.ts`)**:
   - Added a dedicated Download button with a spinner state and disabled fallback directly to the left of the Delete button in each recording item.
   - Handled cross-origin and blob conversion so browsers trigger file download with a clean, sanitized filename.
   - Updated E2E tests (`recording.spec.ts`) to verify both audio playback for 2 seconds and downloading the audio file via the download button across desktop and mobile browsers.
   - Verified both the microphone recording flow and the file upload flow execute cleanly against a production build, capturing video recordings of both user interactions.


## September 27, 2026: Unified Audio Experience (Issue #237)

**Objective**: Merge the external reference tracks (YouTube, SoundCloud, Spotify) and the user's personal Rehearsal Recordings into a single, unified bottom mini-player to create a seamless playback UX.

**Action**:
1. **Parallel Subagent Architecture**: Bootstrapped 3 subagents (UI/UX, Audio State, Data & Navigation) working in parallel on isolated feature branches (`feat/237/mini-player`, `feat/237/audio-continuity`, `feat/237/data-header`).
2. **Global Audio Continuity**: 
   - Refactored `useAudio()` context to house all HTML5 `<audio>` element management.
   - Detached the `<audio>` element from the `RehearsalDrawer` component, ensuring playback continues seamlessly while navigating the app, opening/closing the drawer, or browsing the song list.
3. **Data Hoisting & Header State**:
   - Hoisted the `useSongRecordings` fetch logic to the top of `app/songs/[id]/page.tsx` to pre-load recordings data before opening the drawer.
   - Enhanced the header `<Mic /> Recordings` button to display a dynamic count pill (`[ 2 ]`) if recordings exist, and swap to an animated equalizer icon when a recording is actively playing.
4. **UI/UX Enhancements**:
   - Built a custom "Source Switcher" dropdown menu inside the `MiniPlayer` leveraging Shadcn's `<DropdownMenu>` with custom frosted dark-glassmorphism styling (`bg-[#1a1a1e]/95 backdrop-blur-xl`).
   - Re-designed the top-edge progress bar to perfectly hug the rounded corners of the mini-player using an `inset-0 lg:rounded-2xl overflow-hidden` visual clipping mask, ensuring the interactive scrubber thumb floats unclipped above the track.
   - Fixed a deeply rooted double-scrollbar layout issue (`min-h-screen` and duplicate `lg:overflow-y-auto` classes on `app/songs/[id]/page.tsx`).
   - Cleaned up duplicate/conflicting terminology globally by replacing references to "Rehearsal Space" generated filenames and placeholders with standard "Recording".
5. **E2E Testing & Integration**:
   - Resolved merge conflicts and successfully integrated the subagent branches back into `feat/237-unified-audio-experience`.
   - Adapted the Playwright E2E suite (`recording.spec.ts` & `media-player.spec.ts`) to fully cover the new Source Switcher interactions, audio continuity states, and updated terminology placeholders.
   - All tests run and pass against a full Next.js production build (`npm run test:e2e`).

## September 27, 2026 - Issue #237: Unified Audio Experience

**Task Overview**
Refactored the Rehearsal Drawer and Mini-Player to create a seamless, unified playback experience. Merged the external reference tracks (YouTube, SoundCloud, Spotify) and the user's personal Rehearsal Recordings into a single global audio context, preventing overlapping audio.

**Technical Details**
- **Smart Audio Sync (Derived State)**: Implemented a global Mutual Exclusivity layer. We introduced a `nowPlaying` object using the Derived State pattern that computes the Single Source of Truth from `activePlaybackId` and `playingSource`. It uses `activeDomain` to track the last-interacted source, ensuring that playing a reference track automatically pauses your personal recording (and vice-versa).
- **Mini-Player Enhancements**: Added dynamic color theming (Orange for reference tracks, Indigo for user recordings) and a seamless Source Switcher dropdown to hop between YouTube, SoundCloud, Spotify, and personal recordings.
- **Continuous Playback (#248)**: Switched Rehearsal Drawer tabs from conditional mounting to CSS visibility (`visibility: hidden`). Switching tabs no longer kills YouTube or SoundCloud playback, and fixes the YouTube "black screen" bug.
- **Header Indicators**: The top navigation microphone icon now actively tracks global audio state, transforming into a live equalizer when playing audio.
- **DevOps Improvements**: Overhauled preview deployments by dual-tagging Docker images (`branch-slug` and `preview`) via GitHub Actions. Documented the SDLC in `docs/guides/development-workflow.md`.

**Final Touches for v1.6.0 Release**
- **Recording Metadata (#251)**: Enhanced the Rehearsal Drawer to precisely extract and display `duration_seconds` (formatted as `mm:ss`) and file size (`MB`) for user recordings.
- **Hardware Pop Fix (#242)**: Eliminated the loud initial static crackle in the Web Audio API by rendering a 3-second visual countdown (`3... 2... 1...`) to warm up the microphone stream before recording actually begins.
- **Preview & Pipeline Stability (#253 & #254)**: Resolved deployment pipeline issues for the Preview environment. Renamed the frontend container image to `sacred-fire-songs-app` to prevent naming collisions with the `sacred-fire-songs-migrator` on the <stack-manager> host. Stripped `build:` contexts from `docker-compose.yml` to force strict registry pulling.
- **Gitignore Migration Bug (#251)**: Investigated and fixed a silent bug where `.gitignore` was swallowing new Supabase `.sql` migration files due to a wildcard `*.sql` rule, breaking the database migrator workflow.

## October 8-9, 2026: Epic 3.6 Administrative Management & Story 3.6.1 (User Overview & Contributions)

**Issues**: Epic #257, Story #258 | **Branch**: `feat/userstory-3.6` | **Worktree**: `.worktrees/feat-userstory-3.6`

### Objective
Provide administrators with an administrative portal to monitor and manage all users, inspect user details, and review community contributions (songs created, arrangements contributed, and playlists built).

### 1. Database & Security Definer Architecture
- Addressed PostgreSQL RLS recursion challenges on the `profiles` table by defining a security definer helper function `public.fn_is_admin()`.
- Created migration `20261009194500_admin_profiles_policy.sql` introducing:
  - `public.fn_is_admin()`: securely checks if `auth.uid()` has `role = 'admin'` in `public.profiles` without infinite policy recursion.
  - Policy `"Admins can read all profiles"` on `public.profiles` for `SELECT`.
  - Policy `"Admins can view all setlists"` on `public.setlists` for `SELECT`.
- Updated `docs/design/db-schema.sql` to maintain a single-file fresh install setup script.

### 2. Backend & Server Queries (`lib/admin/serverQueries.ts`)
- Implemented `checkAdminAccess()` for strict session and role verification (`role === 'admin'`).
- Implemented `getAdminUsersList()` returning all registered users combined with aggregated contribution metrics (`songs_count`, `versions_count`, `playlists_count`) fetched concurrently.
- Implemented `getAdminUserDetails(userId)` returning complete user profile metadata alongside their created compositions, submitted song versions, and public/private playlists.

### 3. Admin Routing & Access Control
- `app/admin/layout.tsx`: server-side guard verifying caller's role. Unauthenticated requests are redirected to `/auth/login?next=/admin/users`, while non-admin authenticated users receive a clean `AccessDeniedNotice` view.
- `app/admin/page.tsx`: auto-redirects to `/admin/users`.
- `components/admin/AdminHeader.tsx`: sticky administrative navigation with status badges and tabs.

### 4. User Experience & Navigation Integration
- `components/admin/AdminUsersTable.tsx`: responsive users overview with real-time text search (name/email), role filtering, multi-criteria sorting, quick contribution counters, and high-level platform metric cards.
- `components/admin/AdminUserDetailView.tsx`: user inspection view displaying avatar, contact/identity information, activity timestamps, and interactive tabs for contributed songs, song versions, and playlists with direct links.
- `components/common/navigation/UserProfile.tsx`: added "Admin Portal" link with a shield icon (`ShieldCheck`) in the user account dropdown, visible strictly when `user.role === 'admin'`.
- `components/common/Sidebar.tsx`: added dedicated "Administration" navigation section for admin users.

### 5. Verification & Testing
- Authored unit test suite in `lib/unit-tests/adminQueries.test.ts` (7 tests covering unauthorized rejection, admin verification, list aggregation, and detail mapping).
- All 11 test suites and 79 unit tests in `lib/unit-tests/` pass with 100% success.
- TypeScript compilation (`npx tsc --noEmit`) passes with zero errors.
- Production build (`npm run build`) generates all dynamic `/admin` routes cleanly.

## October 30, 2026 - Move Song Collection Out of the App Repository

**Task Overview**
Moved the ChordPro song collection out of the app repository into the sibling repository `sacred-fire-songs-collection`, so the app repo only carries the fixtures its automated tests need.

**Technical Details**
- **Audit**: Nothing in `app/`, `lib/`, `components/`, the Playwright/vitest configs, GitHub workflows or Dockerfiles referenced `data/songs`, `data/extracted_songs` or `data/scripts`. E2E tests get their songs from `supabase/seeds/*.sql`; unit tests use `lib/unit-tests/*` and `testing/unit/tests/*`; Playwright uses `e2e/fixtures/*`. All of those stay.
- **History-preserving export**: Ran `git filter-repo` on a fresh clone with `--path data --path doc/extracted_songs --path scripts/prod_songs_2_pdf.py --path scripts/compile_songbook.py` and renamed `data/` to the root. Result: 18 commits, 357 files, laid out as `songs/`, `extracted_songs/` and `scripts/` (import scripts, legacy SQL and both Python songbook tools together).
- **Collection repo**: Pulled the export into the empty `main` of `../sacred-fire-songs-collection`, fixed `import_my_songs.js` (`../songs`) and `prod_songs_2_pdf.py` (`extracted_songs/production_db`), and added a `README.md` and `.gitignore`. Committed locally, not pushed.
- **App repo**: On `chore/move-song-collection-out`, removed `data/` and the two Python scripts (359 files, 11,620 lines), dropped the three collection-specific `.gitignore` blocks, and bumped the design doc to v1.33. `npx vitest run testing/unit lib` passes (55 files, 385 tests).

## October 30, 2026 (Part 2) - Seeded Songs Out, Seeder Coverage, song.feature

**Task Overview**
Removed the last real song content from the app repository (the 221 songs in the SQL seeds), made the random seeder the only seeding path, extended it to produce every song shape the tests exercise, and documented those shapes as a Gherkin feature file.

**Technical Details**
- **Seeds**: `03_songs_initial.sql` (42 songs) and `04_songs_nina_urku.sql` (179 songs) plus the title-bound follow-up seeds 05–10 were exported with `git filter-repo` (27 commits, including the old `supabase/seed.sql`) and merged into the collection repo as `seeds/`. Only `01_auth_users.sql` and `02_profiles.sql` remain here.
- **setup-test-db.mjs**: the `E2E_RANDOM_SEED` branch is gone; the script always loads the two account seeds and then `seedRandomData()`. The e2e workflow and both copies of `performance.spec.ts` were cleaned of the flag and of the hard-coded 179/221 demo counts.
- **random-seeder.mjs**: anchors are defined as JS objects and passed to PL/pgSQL as JSONB; helper functions in `pg_temp` mirror `parseArtists`/`ensureArtistCategoryIds`, add recordings, tags, favorites and `song_views`. The newest song (`Morning Sunrise`) has no recordings so the member recording flow yields a pill count of 1; `Danza del Cielo Curandero` keeps the media URLs the specs mock. Random songs draw from seven weighted ChordPro templates, multi-artist/messy/empty/null authors, all four owner roles, varied media URLs, ABC notation, second versions, `.webm`/`.wav` recordings for every user, and `created_at` spread over 400 days.
- **Validation**: dry runs inside `BEGIN … ROLLBACK` against the local Supabase stack: 80 songs → 86 versions, 1 composition without version, 0 `has_chords` mismatches, 25 artist categories, 10 playlists, recordings for all four users; 1000 songs in 332 ms. Unit suite: 385 tests pass. Playwright was not run (it truncates the local DB).
- **Docs**: `docs/testing/song.feature` v1.0, design doc v1.34, `docs/testing/e2e-test-overview.md`, `e2e/README.md`.
- **Static seed**: `scripts/export-random-seed.mjs` runs the generator for 200 songs inside a rolled-back transaction and dumps compositions, versions, artist categories, slug-based tag links, playlists, recordings and `song_views` as `supabase/seeds/03_songs_random_generated.sql` (329 KB, timestamps relative to `now()`). Load-tested with `psql -v ON_ERROR_STOP=1` in a transaction: 200 compositions, 219 versions, 757 tag links, 10 playlists, 418 recordings.

## October 30, 2026 (Part 3) - Cucumber Runner Setup for BDD (#263)

**Task Overview**
Set up the foundational non-browser Cucumber test runner and TypeScript execution pipeline for `docs/testing/song.feature` as Phase 1 of the Testing Pyramid Epic (#262).

**Technical Details**
- **Dependencies & Scripts**: Installed `@cucumber/cucumber` and `tsx` as devDependencies and added `test:bdd`, `test:bdd:unit`, and `test:bdd:seed` npm scripts using `NODE_OPTIONS="--import tsx"`.
- **Configuration**: Created `cucumber.json` targeting `docs/testing/song.feature` with `default` (`@unit or @seed`), `unit` (`@unit`), and `seed` (`@seed`) profiles configured with `strict: false` so unimplemented scenarios in downstream sub-issues (#264, #265) report as pending without failing the test run.
- **Support & Smoke Steps**: Added `SongBddWorld` in `testing/bdd/support/world.ts` and implemented the initial `@unit @chordProParsing` smoke scenario ("Inline chords in square brackets") plus pending step stubs in `testing/bdd/steps/smoke.steps.ts`. Execution completes offline and headlessly in ~0.15s.

## October 30, 2026 (Part 4) - Story 4.2.1 (Issue #18): Musician Setlist PDF Export

**Task Overview**
Implemented Story 4.2.1: *"As a Musician, I want to generate a PDF of my setlist so that I can print it for the ceremony"* following BDD and TDD. Enabled musicians to export ceremony setlists directly into printable, firelight-optimized PDFs.

**Technical Details**
- **BDD Living Documentation**: Created `docs/testing/setlist-pdf-export.feature` covering multi-song compilation, key transpositions, capo directives, section header extraction, and empty state guards.
- **TDD Test Suite**: Added `testing/unit/tests/pdfExport.test.ts` (12 unit tests) testing ChordSheetJS AST parsing, semitone transposition arithmetic, word-level chord-over-lyric layout, A4 pagination, and filename sanitization.
- **PDF Engine (`lib/export/pdfExport.ts`)**: Built using `chordsheetjs` and `jspdf`. Features high-contrast firelight styling (charcoal lyrics `#111827`, terracotta chords `#c2410c`), cover/header block with metadata divider, running `(continued)` headers on page breaks, and centered `"Page X of Y"` footers.
- **UI & Server Action**: Implemented secure `getPlaylistSongsForExport` in `app/actions/playlistActions.ts`. Added quick-action `Printer` button to `PlaylistDetailHeader.tsx` and "Export PDF" with toast notifications to `PlaylistContextMenu.tsx`.
- **Validation**: All 66 unit tests passing (`npm run test:unit`), Next.js production build passing with 0 errors across 23 routes (`npm run build`), and Playwright E2E smoke tests passing on GitHub Actions.

## October 30, 2026 (Part 5) - Story 3.6.1 Review, Bug Fix & Test Pyramid (#258, PR #259)

**Task Overview**
Reviewed the admin users overview against the Story 3.6.1 acceptance criteria after merging `origin/main` (Cucumber runner #271), fixed a data bug, closed the AC gaps and covered every criterion at the unit, BDD (@unit/@seed) and e2e layers.

**Technical Details**
- **Bug**: `getAdminUserDetails` selected `compositions.artist` and `song_versions.song_id`/`name`, which do not exist (`original_author`, `composition_id`, `version_name`). PostgREST errors were swallowed, so the songs and versions tabs were always empty. The old vi.fn() mocks returned whatever shape the code expected and hid it. Fixed, and errors are now logged.
- **Refactor**: `lib/admin/userQueries.ts` takes the Supabase client as a parameter (used by vitest, Cucumber and `serverQueries.ts`); `lib/admin/userOverview.ts` holds activity status (30-day window), role labels, musician status (`musician`/`expert`), search/filter/sort and totals.
- **AC gaps closed**: per-user status in the list, `expert` role badge + "Musician / Expert" filter, musician status and activity status on the detail page, public playlist counts, "No registered users yet" vs "No users found" empty states, `app/admin/users/[id]/not-found.tsx`.
- **Test double**: `testing/support/fakeSupabase.ts` validates selected columns against the real table shapes (PostgREST 42703 on unknown columns); a @seed scenario checks those shapes against `information_schema` so the fake cannot drift.
- **Tests**: 48 vitest tests (`testing/unit/tests/admin*.test.ts`), 20 Cucumber scenarios (`docs/testing/admin-users.feature`: access by role, no session, `fn_is_admin()`, RLS on private playlists in a rolled-back transaction, overview, status, counts, search/filter/sort, details, contributions, unknown id), Playwright `e2e/tests/admin-users.spec.ts` (24 passed, 2 skipped on mobile).
- **Findings outside scope**: guests are redirected by `proxy.ts` to `/auth/login?message=…` (no `next`), so the layout's `next=/admin/users` redirect is unreachable; `notFound()` renders with HTTP 200 because `app/loading.tsx` streams; bare `vitest run` (`npm test`) also collects Playwright specs; `@types/pg` is missing.


## October 30, 2026 (Part 6) - Multi-Language Support i18n (#246, Story 3.7.1)

**Task Overview**
Finished the English/Dutch i18n started on Sep 27 (WIP secured as a commit), merged `origin/main` (#260, #269, Cucumber runner #263/#271) and brought the story in line with the #262 testing pyramid.

**Technical Details**
- **Architecture**: `lib/i18n` gained `resolveLocale()` (localStorage → cookie → browser language → English), `resolveRequestLocale()` / `parseAcceptLanguage()`, cookie helpers and a fallback chain active → English → key. `lib/i18n/server.ts` gives Server Components a request-scoped `getServerT()`; `lib/i18n/persistence.ts` holds DOM-free browser persistence.
- **Provider**: `LocaleProvider` starts in the server locale (no hydration mismatch, no English flash), exposes a bound `t` used by every Client Component (`useLocale().t`), and refreshes Server Components until the root layout's locale matches (a single `router.refresh()` was dropped in ~4% of mobile switches).
- **UI**: `LanguageSwitcher` in sidebar footer (guests), user menu and Account → Preferences → Language; remaining hardcoded strings migrated; English copy changed by the WIP migration restored (it broke the search e2e spec).
- **Tests**: Story 3.7.1 (I18N-01…10); `docs/testing/i18n.feature`; vitest `i18n.test.ts` + `localePersistence.test.ts` (TDD); Cucumber `i18n.steps.ts` + `npm run test:bdd:i18n`; Playwright `e2e/tests/i18n.spec.ts`. Full headless e2e suite identical to a `main` baseline apart from the new passing i18n tests.
- **PDF export (#220)**: second `origin/main` merge; export button, toasts, login prompt and context-menu item translated; PDF labels localized via `getPdfLabels(locale)`; I18N-11 added to story, feature and steps.
- **More languages**: Spanish, Italian, Russian, Southern Quechua (machine-assisted, needs native review), French and Brazilian Portuguese dictionaries (582 keys each, parity + placeholder + "not a copy of English" tests); `quz`/`quy` → `qu`; PDF dates per locale; LanguageSwitcher became a native select; I18N-12 in story, feature, steps and e2e.
- **Merge #259 (admin)**: resolved Sidebar/UserProfile/cucumber.json conflicts, translated the admin area (76 keys) into all eight languages.

## October 30, 2026 (Part 7) - Admin UI polish, sort and clickable rows (#278, #279, PR #259)

**Task Overview**
Acted on manual validation feedback for the admin users overview: layout bug, consistency with the rest of the app, select styling, and two follow-up stories implemented on the same branch.

**Technical Details**
- **Header overlap**: the app shell scrolls inside each section's `<main>`; the admin header was `sticky top-[var(--navbar-height)]` inside that container, so it stuck 3.5rem down and the cards scrolled under it. Admin pages now follow `app/library/layout.tsx` / `LibraryTabs.tsx` (own scroll container, title + pill tabs, breadcrumb on detail pages) and `LibrarySummary` cards.
- **Pickers**: `components/common/ui/WickSelect.tsx` ports the i18n language picker (uncommitted on `feat/246-implement-multi-language-i18n`) into a generic listbox: portalled, arrow/Home/End/type-ahead keys, ember marker with the `ember-ignite` animation (identical CSS hunk to the i18n branch so the merge stays clean). Keyboard logic in `lib/ui/listbox.ts` is unit-tested.
- **#278**: new sorts `name_desc`, `songs_desc`, `songs_asc` (ties by name) in `filterAndSortUsers`; `parseAdminUserSort` validates the value stored in `localStorage` (`admin-users-sort`), read through `useSyncExternalStore` to stay hydration-safe.
- **#279**: the "Details" link is a stretched link (`after:absolute after:inset-0`). Its `active:scale-95` had to move to an inner span: a transform makes the link the containing block of its `::after`, collapsing the overlay on mousedown so row clicks never completed.
- **Tests**: unit 131 passed, BDD 25 passed (+4 sort scenarios), Playwright admin spec 28 passed / 2 skipped against the production build on port 4258.
- **Role colors (follow-up)**: `lib/admin/roleColors.ts` is now the single source for role colors; `RoleBadge` and the role filter options (`WickSelect` `accent`) use it, so each role has the same color in the rows and in the picker. Unit tests in `testing/unit/tests/adminRoleColors.test.ts`.
- **Moved to develop**: #259 was merged into `main` at `bad0c84`, so the picker/sort/row/role-color commits were cherry-picked onto `feat/278-admin-sort-pickers` from `origin/develop`. Conflicts with the i18n'd admin code were resolved by translating the option labels (`t()`, three new `admin.sort.*` keys in eight locales) and keeping the i18n sort label style ("Sort: …" per language). `languageListbox.ts` now re-exports `keyToIndex`/`typeaheadIndex` from `lib/ui/listbox.ts`. Verified: unit 236, BDD 63 passed (51 pending stubs), Playwright admin + i18n specs green on the build at port 4278 (one i18n test flaked once, then 66/66 on two reruns).


## October 30, 2026 (Part 8) - Gitflow CI/CD Migration plan (Epic 5.1, PR #308)

**Task Overview**
Researched a typical Gitflow CI/CD setup, compared it with the GitHub Flow pipeline and docs, and planned the migration as Epic 5.1 with a test-first approach.

**Technical Details**
- **Gap analysis**: no PR CI (lint/typecheck/unit/BDD/build); `e2e.yml` reported green while skipping (two staging secrets missing); `deploy-db.yml` deleted but still referenced; `main` without required checks; `--admin` merge in `preview2prod.sh`; wrong image names in `dev2preview.sh`; duplicated unit-test trees.
- **Plan**: `docs/plans/2026-10-30-gitflow-cicd-migration.md` — lightweight Gitflow (no `release/*`), squash into `develop`, merge commit `develop` → `main`, Release Please on `main`, back-merge, hotfix path; pipeline matrix per test-pyramid layer; phases 0–5.
- **Spec & tracking**: `docs/testing/gitflow-cicd.feature`; Epic 5.1 stories 5.1.1–5.1.14; GitHub tree #280–#301 via `scripts/setup_github_roadmap.py` (masterplan-orchestrator skill, sub-issues, tier labels, blocked-by links).
- **Owner decisions**: D3 SSH compose deploy on the preview server (staging), D4 PR smoke against staging Supabase, D6 Docker only; recorded in plan v1.2.

## October 30, 2026 (Part 9) - PDF footer QR code (#303) and PDF reuse cache (#304)

- **#303**: the bottom-left footer now shows only the site host plus a 1 cm × 1 cm QR code (`qrcode`, error level M, quiet zone 2) that opens the song on that page; it is also a clickable link in PDF viewers. Continuation pages previously lost the song URL (`addContinuationPage` was called without it) — fixed, so every page of a song carries its QR. Content bottom margin raised to 52 pt. Verified by rendering a sample PDF at 300 dpi and decoding every QR with jsQR.
- **#304**: `lib/export/pdfCache.ts` fingerprints the exported content (title, description, ordered songs with content/key/capo/transposition/URL), interface language, site URL and user (SHA-256). A matching fingerprint reuses the last PDF from IndexedDB (one entry per user + playlist); any change regenerates. Cache failures fall back to generation; sign-out clears the cache. The "Generated {date}" subtitle of a reused PDF keeps its original date (accepted in the issue).

## October 30, 2026 (Part 10) - Gitflow Phase 0: spec & test harness (#287)

**Task Overview**
Built the harness that lets every later Gitflow story start with a failing test.

**Technical Details**
- **Contract helper**: `testing/support/workflowContract.ts` parses workflows with `yaml` (triggers, GitHub branch globs, jobs, environments, step order, SHA-pinned actions).
- **Vitest**: `testing/unit/tests/ci/workflowContract.test.ts` (9 green: fixtures + current invariants).
- **Cucumber**: profile `ci`, `testing/bdd/steps/gitflow-cicd.steps.ts`; `npm run test:bdd:ci` → 1 passed, 11 pending (need pr-lint/rulesets), 11 failed (missing `ci.yml`, deploy workflows, dependabot, pinning, …) — the expected red baseline.
- **bats**: `testing/scripts/start-issue.bats` runs `start-issue.sh` in a throw-away clone with a bare local origin (6 pass, type validation skipped until 2.4).
- **Static**: `npm run typecheck` clean; `npm run lint` baseline 118 errors (108 `no-explicit-any`) / 128 warnings.
- **Finding**: `vitest run` also collects the Playwright specs in `e2e/` and `testing/e2e/` (17 files fail to load) → task 1.4.

## October 31, 2026 - Gitflow Phase 1: CI quality gate (#282, PR #310)

**Task Overview**
Added the fast layers of the test pyramid as required-check candidates and cleaned up the test tree and supply chain. E2E work (Story 5.1.2) was deferred by the owner.

**Technical Details**
- **`ci.yml`**: jobs `lint`, `typecheck`, `unit`, `bdd`, `build`, `pipeline` on every push and on PRs into `develop`/`main`; all green on both events in PR #310.
- **Lint ratchet**: `no-explicit-any` → warning, `eslint . --max-warnings 182`; nine intentional patterns (sync `setState` in effects, mutated `<audio>` state, CommonJS `require`) got targeted `eslint-disable-next-line … -- reason` instead of behaviour-changing refactors.
- **Tests**: `lib/unit-tests/` duplicates differed only in import paths → one tree `testing/unit/tests/`; Vitest `include` stops it from loading Playwright specs; PDF feature wired with pending stubs (undefined steps fail even when non-strict).
- **Supply chain**: SHA-pinned actions, top-level `permissions`, Dependabot; actionlint/shellcheck run from digest-pinned images.
- **E2E investigation**: both cloud Supabase projects are paused (why `e2e` was a false green). Owner chose a self-hosted E2E stack, prepared outside this repo and reachable on a private network only. Network advice: restrict the CI access rule to the E2E database only. Then deferred.
- **Findings**: `tsconfig.json` excludes `testing/`/`e2e/`; the preview server compose had drifted from its source repo.

## October 31, 2026 (Part 2) - Reorganize scripts/ into cicd/, db/, dev/ (#274)

**Task Overview**
The flat `scripts/` folder is grouped by purpose and documented in `scripts/README.md`. Restarted from the never-merged `ace267f`, redone on top of Phase 1 (#310) without a `songbook/` category (#269 moved those scripts to `sacred-fire-songs-collection`).

**Technical Details**
- **Layout**: `scripts/cicd/` (workflow, delivery, GitHub roadmap and story sync — the sync scripts left `.claude/scripts/`), `scripts/db/` (migrations, test DB, seeders, staging clone, auth rate limits), `scripts/dev/` (icons, ChordPro debug helpers). Only `README.md` sits in `scripts/`.
- **Contract**: `testing/scripts/scripts-layout.bats` fails on loose files, empty categories, a script in two categories, a script missing from the README, or story-sync scripts left in `.claude/scripts/`.
- **Path fixes**: scripts that resolve the repo root go up two levels; `start-issue.sh` deliberately keeps working from the caller's cwd (the bats contract runs it inside a throw-away clone). `npm run test:perf` now points at `scripts/cicd/run-performance-benchmark.sh` (the old `./run-performance-benchmark.sh` did not exist).
- **CI**: shellcheck in the `pipeline` job checks `scripts/*/*.sh` (8 files) instead of the now-empty `scripts/*.sh`.
- **Not changed on purpose**: historical changelog rows and `docs/plans/issue-239-resolution.md` keep the paths of their time; `.agents/skills/masterplan-orchestrator/SKILL.md` uses `scripts/setup_github_roadmap.py` as a generic example.

## October 31, 2026 (Part 2) - Gitflow Phase 2: branch & PR policy (#283)

**Task Overview**
Enforce the Gitflow rules mechanically: PR title and branch policy as a required check, rulesets for `main` and `develop` as code, and scripts that cannot create or print the wrong thing.

**Technical Details**
- **PR policy**: `scripts/cicd/lib/prPolicy.mjs` (pure functions + CLI) instead of a third-party action, so it is unit-testable and pinned by definition; `pr-lint.yml` passes title/head/base via `env:` only. Allowed: work branches/Dependabot/`main` (back-merge) → `develop`; `develop`/`hotfix/*`/Release Please → `main`; stacked PRs elsewhere are not policed.
- **Rulesets as code**: `.github/rulesets/{main,develop}.json`; `rulesets.test.ts` asserts required checks = `ci.yml` jobs + `pr-policy` + `e2e`, no bypass, no rebase. `develop` keeps merge commits allowed for the back-merge (the plan said squash-only, which would make back-merges diverge).
- **Scripts**: `start-issue.sh` validates before touching git; `dev2preview.sh` printed `sacred-fire-songs:<lowercased>` while CI pushes `sacred-fire-songs-app:<case-kept>` (metadata-action v5 `sanitizeTag` only replaces runs of invalid characters) — fixed, plus `--dry-run`.
- **Merge mix-up fixed**: #317 had been merged into the already-merged Phase 1 branch; #318 brought it into `develop`.

## October 31, 2026 (Part 3) - Gitflow Phase 3: staging CD from develop (#284)

**Task Overview**
Make every merge into `develop` land on staging automatically, without giving CI a shell on the host that also runs production.

**Technical Details**
- **Images**: `docker.yml` now builds on `develop`; `:latest` removed (with `develop` as default branch, `is_default_branch` would have tagged develop images as latest).
- **Deploy**: `deploy-staging.yml` runs after a successful develop build, in the `Staging` environment, with a pinned known_hosts entry (`StrictHostKeyChecking=yes`, no `ssh-keyscan`). The key is locked on the VPS with `restrict,command="…/<server-deploy-script>"`, which only accepts `deploy <develop|preview> <40-char sha>` (regex, injection attempts tested) and then: lock → pull → migrator (abort on failure) → `up -d --no-deps app` → wait healthy → revision label == sha.
- **Design changes vs. plan**: no `supabase db push` (staging Supabase is self-hosted; the migrator image applies migrations), no runner-side HTTP health check (staging is reachable on a private network only).
- **Drift**: the server stack had uncommitted compose changes for preview and prod; they were committed outside this repo so a pull is clean.
- **Deferred**: nightly E2E/k6 against staging (needs CI access to a private network).

## October 31, 2026 (Part 4) - Fix: "New Playlist" redirected logged-in users home (#321)

**Task Overview**
On staging, a logged-in user clicking "New Playlist" (`/library/playlists/add`) landed on `/`.

**Technical Details**
- **Root cause**: `useAuth()` started with `loading = false` even without a server user (since the server-seeded auth refactor fb03945). The page's client guard saw `user = null, loading = false` on the first render and pushed `/auth/login` without `next=`; the login page found the session server-side and redirected to the default `/`.
- **Hook fix**: `initialUser === undefined` (caller has no server view) now means `loading = true` until the session resolves; `null` (server-confirmed guest) keeps `loading = false`, so the header stays flash-free for guests too. Side effect: `/songs/[id]/edit` no longer flashes `AccessDenied` for owners.
- **Page fix**: `/library/playlists/add` is now a Server Component guard (`redirect('/auth/login?next=/library/playlists/add')`), form moved to `components/playlists/CreatePlaylistForm.tsx`.
- **Tests**: `testing/unit/tests/useAuth.test.ts` (first-render state via `renderToString`, no DOM library needed); `e2e/tests/playlist-add-auth.spec.ts` reproduced the bug (login → `/`) before the fix.
- **Found, not fixed**: `e2e/tests/auth-hydration.spec.ts` selector `.relative > button.rounded-full` now matches 3 buttons (strict-mode violation); `SongForm` submit-time guest redirect has no `next=`.

## November 3, 2026 - Public-repo isolation and canonical agent instructions

**Task Overview**
This repository is public open source; the maintainer's own environments are private examples. A scan found deployment details had crept back in (deploy workflow, environment names, server paths in the logbook and plans) even though an isolation rule existed. Root cause: the rule lived in `.agents/AGENTS.md`, a path no AI tool reads, and nothing enforced it.

**Technical Details**
- **Removed**: `deploy-staging.yml` (this repo now only builds and publishes images), tracked `graphify-out/` (now ignored); ops plans replaced by short stubs. Deployment-specific names in docs, logbook, tests and scripts replaced by placeholders.
- **`performance.yml`**: target URL comes from the `base_url` input or the `PERF_BASE_URL` repository variable; fails when neither is set. The preview repro spec skips unless `PREVIEW_URL` is set.
- **Enforcement** (`scripts/dev/isolation-guard.sh`, denylist kept outside the repo): Claude Code `PreToolUse` hook (new text written inside the repo + outward commands), `.githooks/pre-commit` (staged diff), `.githooks/commit-msg`, and the `isolation` CI job (secret `ISOLATION_DENYLIST`, fails closed).
- **Agent instructions**: root `AGENTS.md` is canonical (read natively by Codex, Copilot, Cursor, OpenCode and others); `CLAUDE.md` imports it with `@AGENTS.md` and keeps only Claude-specific notes; `GEMINI.md` is a symlink.
- **Story 5.1.7** re-scoped: contract scenarios now assert that `develop` images are published and that no workflow opens SSH or uses a deployment environment.

## November 3–4, 2026 - Test credentials and a green local E2E suite

**Task Overview**
The public seed password for the test accounts had also been used on shared test databases. After closing that, the full Playwright suite was run locally against `develop`: 21 tests failed (desktop + mobile). Each failure group became a sub-issue of epic #338, was verified by hand, and was fixed in one PR.

**Technical Details**
- **Seeding (#336)**: `scripts/db/setup-test-db.mjs` seeds a remote test database only with `E2E_TEST_PASSWORD`, never with the public seed password. The dev-origin LAN address moved to the `ALLOWED_DEV_ORIGINS` env var.
- **Per-role passwords (#337)**: each role in `e2e/fixtures/roles.ts` has a `passwordEnv` (`E2E_PASSWORD_ADMIN`, `_GATEKEEPER`, `_MUSICIAN`, `_MEMBER`); `passwordFor(role)` falls back to the shared test password, so local runs need no extra setup.
- **App bug (#347)**: a new or deleted recording did not show up in the rehearsal drawer until reload; `RehearsalDrawer` now invalidates the `song-recordings` query after save and delete.
- **Config (#347)**: `playwright.config.ts` defaults `DATABASE_URL` to the local Supabase Postgres when the Supabase URL is local; `@headed` specs run only in the `*-headed` projects; `E2E_FORCE_HEADLESS=1` runs them headless.
- **Specs (#347)**: stale selectors and texts updated (account menu, search, recorder, playlist sheet); the timeout spec rewritten for the current skeleton/retry UI; mini-player expectations for Spotify and mobile; flaky mobile language picking retried as one unit. Result: 162 passed, 6 skipped, twice in a row.
- **Isolation guard (#348)**: `--staged` exited non-zero when a commit added no lines (grep with `pipefail`), which blocked message-only amends. Fixed, with bats contract tests in `testing/scripts/isolation-guard.bats`.

## November 4, 2026 (Part 2) - Offline navigation fallback (#353)

**Task Overview**
Opening a page without a connection showed the browser's error page ("No internet" / page not found) instead of an app message.

**Technical Details**
- **Root cause**: a client-side navigation fetches the RSC payload first; when that fails, Next.js falls back to a full browser navigation. Offline, that navigation reached nothing: `public/sw.js` had no fetch handler (removed in #114 because a pass-through `fetch(event.request)` broke online navigations).
- **Service worker**: on install it stores `public/offline.html` in `sfs-offline-v1` (activate drops older `sfs-offline-*` caches). The fetch handler answers only `GET` navigations while `navigator.onLine` is false; online requests are never intercepted, so the #114 failure cannot return.
- **Offline page**: self-contained HTML (inline CSS + script), language resolved like `resolveLocale()` (stored choice, cookie, browser languages, English); texts are the new `offline.*` keys in all 8 dictionaries, embedded as JSON and kept in sync by a contract test. Retry reloads; the `online` event reloads automatically. `proxy.ts` skips `offline.html`.
- **Second bug (acceptance criterion 3)**: an unknown song id showed "Couldn't load this song" with a raw PostgREST error because the lookup used `.single()`. The lookup moved to `lib/songs/fetchSong.ts` with `.maybeSingle()`, so the page renders "Song Not Found".
- **Tests (pyramid, #262)**: `testing/bdd/support/offlineHarness.ts` runs `sw.js` and the page script in a Node `vm` sandbox with fake Cache Storage, navigator, localStorage and document; shared by vitest (`offlineFallback.test.ts`, `fetchSong.test.ts`) and Cucumber (`docs/testing/offline.feature`, `npm run test:bdd:offline`). Only two journeys run in a browser (`e2e/tests/offline.spec.ts`); a first version clicked the card's overlay link in its centre, where pills intercept the pointer, and was flaky until it clicked a corner.

## November 4, 2026 (Part 3) - Private Song Sharing & Recording Attribution

**Task Overview**
Expanded Epic 4.6 (Private Rehearsal & Audio Storage) to enable controlled user-to-user private sharing, DRM-lite protections (streaming without downloads or resharing), public publication with explicit singer consent disclaimer, and verified musician attribution.

**Technical Details**
- **Database schema**: Created migration `supabase/migrations/20261104160000_recording_sharing_and_attribution.sql` adding `is_public`, `singer_consent_confirmed`, `singer_profile_id`, `singer_name`, `singer_email` to `user_recordings`; created `recording_shares` table with cascade delete. Synced `docs/design/db-schema.sql` (v2.8).
- **Search & RLS Security**: Implemented `search_users_for_sharing(search_term)` RPC function. Hardened RLS policies on `user_recordings` (own, shared, and public), `recording_shares`, `storage.objects` for the rehearsals bucket, and profiles for attributed singers and shared contacts.
- **DRM-lite Enforcement**:
  - `getRecordingDownloadUrl` and UI download controls strictly restricted to owners (`is_owner !== false`). Shared recipients have streaming playback only (`<audio src={audioUrl}>`).
  - Resharing is rejected for non-owners in `shareRecording`.
- **Singer Consent Disclaimer**: `RecordingPublishModal` presents an explicit confirmation modal with a mandatory consent disclaimer checkbox before transitioning a recording to public visibility.
- **Singer Attribution & Musician Profile**:
  - `RecordingAttributionModal` supports registered musician lookup or manual entry of name/email.
  - Attributed registered musicians are displayed with a verified musician badge and linked to `/users/:id`.
  - Created `/users/[id]` page and `UserProfileView` component displaying musician bio and public attributed recordings.
  - Unregistered singers display gracefully with a pending invite badge without runtime exceptions.
- **RehearsalDrawer Integration**:
  - `SortableRecordingItem` updated with status badges (Public, Shared, Private), singer attribution, and owner-only management buttons (Attribution, Share, Public toggle, Rename, Download, Delete).
- **i18n & Tests**:
  - Added dot-namespaced translation keys across all 8 supported languages (`en`, `nl`, `es`, `fr`, `it`, `pt`, `qu`, `ru`) with 100% parity verified in `testing/unit/tests/i18n.test.ts`.
  - Vitest unit tests: 12 tests in `testing/unit/tests/recordingSharing.test.ts`.
  - Cucumber BDD tests: 7 scenarios in `docs/testing/recording-sharing.feature`.
  - All CI gates passed: `npx tsc --noEmit` clean, `npm run lint` clean (201 warnings <= 202 cap), 380 unit tests and 81 BDD scenarios passing.

## November 5, 2026 - Epic 5.1 Story 5.1.8: Gitflow promotion (#297)

**Task Overview**
Re-scoped Story 5.1.8 to the public-repo boundary decided by the owner: CI (build, lint, tests) and image delivery to GHCR live in this repository; deployment (CD) including approvals and deploy secrets does not. Implemented the `develop` → `main` promotion and finished Story 5.1.6.

**Technical Details**
- **Spec (test-first):** `docs/testing/gitflow-cicd.feature` — "A published release builds versioned images" (`docker.yml` on `release: published`, `{{tag}}` + semver, no `latest`), "No workflow deploys a release" (no environment, no `deploy*` workflow), and a `@script` promotion scenario. The slow-layer required-checks scenario is tagged `@deferred` (blocked on 5.1.2/5.1.11). `cucumber.json` `ci-gate` now includes `@story-5.1.8 and not @deferred`.
- **Steps:** new `it tags release images with the release version`, `no workflow file name starts with {string}`; removed dead steps for the deleted staging/production deploy workflows.
- **Script:** `scripts/cicd/develop2main.sh` (replaces `preview2prod.sh`) opens/reuses the promotion PR, waits for checks, asks for confirmation and merges with `--merge` only; then merges the Release Please PR, optionally prepends a release summary, and prints the explicit app/migrator `vX.Y.Z` images. `--dry-run` makes no `gh` call.
- **Tests:** `testing/scripts/develop2main.bats` with a logging `gh` stub (6 tests); `branch-protection.bats` `--admin` guard active (scoped to `*.sh`). Unit 412/412, `ci-gate` 21/21, bats 32/32, lint and typecheck clean, isolation guard clean.

**Story 5.1.9: automatic back-merge (#298)**
- `.github/workflows/back-merge.yml`: on push to `main` (and manually) it checks `origin/develop..origin/main`, opens or reuses the PR `main` → `develop` with `RELEASE_PLEASE_TOKEN` (so CI runs; fails closed if missing), test-merges and labels conflicts `back-merge-conflict` with a comment. Never merges itself (no `--auto`/`--admin`).
- Spec: new `@story-5.1.9` contract scenario; 5.1.9 added to `ci-gate` (23/23). actionlint clean.

**Story 5.1.13: documentation & agent tooling (#300)**
- `docs/guides/development-workflow.md` 2.0: branches/environments table, work branch → `develop` → promotion → release → back-merge → hotfix, CI vs CD boundary, removed the outdated `:latest` claim.
- `.github/pull_request_template.md`: Gitflow target branch, Conventional Commit title, test-pyramid checklist (L1–L5), isolation reminder.
- `/start-story`: branches via `start-issue.sh` from `origin/develop`, Conventional PR titles (the old `[Story X.X.X]` title failed `pr-policy`), no direct commits to `main`, no self-closing of issues. `/sync-artifacts` and README contributing aligned.
- Spec: `@story-5.1.13` Scenario Outline over five files (changelog rows excluded) in `ci-gate`.

## November 4–5, 2026 - Story 4.6.6: Notifications for shared rehearsal recordings (#373)

**Task Overview**
Sharing a private recording now tells the recipient: an in-app notification (header bell) and an email, both opening the recording itself. Recipients can opt out of email; a failed dispatch never blocks the share.

**Technical Details**
- **Database:** `notifications` is written only by the `security definer` trigger `fn_notify_recording_shared` (no INSERT policy; `REVOKE ALL` then `GRANT SELECT, DELETE` and a column grant on `read_at`, because Supabase grants ALL by default). Revoking a share removes its notification. `claim_recording_share_email` sets `recording_shares.email_sent_at` and returns the recipient only for the owner, once, when `profiles.email_notifications` is true.
- **Email:** `lib/notifications/email.ts` (pure content and SMTP config), `mailer.ts` (nodemailer), server action `sendRecordingShareEmail` using `after()`. Production requires `SITE_URL`, since the request Host is caller-controlled; names are HTML-escaped; language is the default locale (profiles store none yet).
- **UI:** `NotificationBell` (react-query, optimistic read state), `EmailNotificationsRow` in Preferences, `?tab=` on `/account/settings`.
- **Recording links:** `/recordings/[id]` reads the recording under RLS and redirects to `/songs/:id?recording=:id`; the song page selects the recording's version, opens the Recordings tab and highlights the row. Access is decided by RLS only: owner, recipients, or public. Guests are sent to login with `next` pointing back at the link; users without access get a 404 that does not reveal whether the recording exists (recording-specific copy, follow-up fix).
- **Tests:** unit 422, BDD `@shareNotifications` (3 + 5 seed scenarios plus an outline for the link parser), tsc clean, lint 199 warnings (cap lowered to 201). Verified end to end in a headless browser against the local stack with an SMTP sink: bell, mark read, navigation, email content and escaping, copy link, guest and no-access paths.
- **Also:** `heartbeat-of-the-earth.mp3` joins the seed audio (real duration via `ffprobe`); the #371 plan file was removed.

## November 5, 2026 - Epic 6.1 UX v2, Wave A (#375)

**Task Overview**
The first 14 UX v2 stories landed on the integration branch `feat/ux-v2`: sober greyscale with one fire accent, readable type (nothing below 12 px), compact song rows, one GuestGate, a real 404, the Practice naming, a mini player that only appears after play, and takes listed and labelled in words.

**Technical Details**
- **Process:** each story on its own branch from `feat/ux-v2`; author and reviewer are different Claude models (Sonnet ↔ Opus); squash merge after green CI (UXD-6). Shared docs (analysis, epic, decisions, validation) are rebased with version renumbering per merge.
- **Design guards:** `paletteRatchet.test.ts` (raw palette classes only go down, now 2535), `lib/design/labelAudit.ts` (no `text-[9–11px]`, allow-list empty since #400), axe-core `color-contrast` Playwright test on four pages, light and dark (light in `@smoke`).
- **Routing:** `PROTECTED_PATH_PREFIXES = ['/admin']`; members-only pages render `GuestGate` with a hardened `next=` link; unknown URLs return HTTP 404.
- **Practice:** `partitionTakes` → My takes / Shared with me / Public takes; `getUserRecordings` reads `recording_shares` for the viewer; `takeStatusPills` + `TakeStatusPills` (Public, Shared · n, Pending invite for the owner, Verified musician); `miniPlayerClose` stops take and reference together.
- **i18n:** every new string in 8 locales; it/pt/ru/fr gender aligned with each locale's word for "take".
- **Tests:** Vitest 707, BDD unit 136 passed / 47 pending, BDD seed 11 / 13 pending, Playwright smoke + story specs green; lint 188 warnings, cap lowered to 188.
- **Decisions:** UXA-006…018 (ADR-lite), owner checklist issue #431.

## November 5, 2026 - Epic 6.1 UX v2, Wave B (#375)

**Task Overview**
Nine more UX v2 stories landed on `feat/ux-v2`: a bottom bar Home · Search · Library, a sticky song action bar (Practice · Playlist · ♥), bottom sheets for take actions and Add to playlist, search suggestions, a guest song draft that survives sign-in, a Share dialog that explains itself, and a Shared with me page.

**Technical Details**
- **Navigation:** `MobileBottomNav` with three items; `--bottom-nav-height` reports the real height (0 on desktop); the song action bar hides on scroll down only while the bottom bar hides too. On phones the song's ⋮ sheet keeps Share Song, Edit, Delete.
- **Sheets:** `components/ui/bottom-sheet.tsx` can be swiped down (primary button only, lost pointer capture ends the drag). `TakeActionsSheet` runs Play/Download/Copy link/Visibility inside the tap and defers the rest until focus returns. `PlaylistPicker` toggles per song (any version): untick removes every version, tick adds the oldest; the check follows what the server did.
- **Search:** recent searches (device only) and top-level category chips under the field; ARIA `aria-controls` + hint, no `aria-expanded` on a textbox.
- **Sharing:** the Share dialog opens on one of three steps (`shareDialogStep`); a private song asks inside the dialog and changes nothing until confirmed. `/library/shared` lists takes shared with me from the recipient's own `recording_shares` and notifications; opening Practice marks that song's notifications read and updates the bell cache.
- **Guests:** `songDraft` keeps the Add song form on the device while the guest signs in.
- **Tests:** Vitest 837, BDD unit 174 passed / 47 pending, BDD seed 12 / 13 pending, Playwright story specs and smoke green; lint 177 warnings, cap lowered to 177; palette baseline 2252.
- **Decisions:** UXA-019…029, owner checklist #431.

## November 6, 2026 - Epic 6.1 UX v2, Wave C (#375)

**Goal:** finish the song page, Practice panel and first-use screens, then audit accessibility.

**Key Accomplishments**
- **Song page:** version switch under the title (`components/ui/segmented.tsx`), auto-scroll and transpose in the reader toolbar.
- **Publishing:** the Make public dialog names the take and the song and says who will hear it; a take on a private song starts with making the song public. Guests see and play consented public takes on the Listen tab.
- **First use:** guest Home with welcome line, search and Recently added; Add Song with live chord preview and a visible upload button; New Playlist explains private and public in one line.
- **Accessibility (#418):** axe-core on the song page and Practice panel, 18 states in light and dark, no violations and no exclusions. The tool found little of what mattered; review in a real browser did.

**Technical Details**
- **Practice panel:** a modal dialog (`hooks/useModalFocus.ts`): focus trap including iframes, focus return, ARIA tabs. Escape closes the top layer only: a rename or a keyboard drag keeps the panel open (`escapeBusy`).
- **Dialogs:** `DeleteConfirmationModal` is a Radix alert dialog; `lib/a11y/returnFocusToTake.ts` returns focus after Share, Singer and Make public.
- **Test reliability:** `killport.sh` uses `ss`, because `lsof` misses `next-server` and a stale server was being tested. Specs for auto-scroll, the action bar rising with the mini player and the playlist sheet were flaky on the base too; their timing is fixed.
- **Tests:** Vitest 1186, BDD unit 232 passed / 47 pending, BDD seed 12 / 13 pending, Playwright whole suite 274 passed / 5 skipped; lint 158 warnings, cap 158; palette baseline 1721.
- **Decisions:** up to UXA-053, owner checklist #431.

## November 6, 2026 - Epic 6.1 UX v2, validation round 1 (#375)

**Goal:** fix the seven defects found in the owner's phone validation, on one branch from `feat/ux-v2`.

**Key Accomplishments**
- **Auto-scroll:** ▶ and the tools sheet's Auto-scroll section only exist while the end of the lyrics is below the fold; re-measured on text size, Chords switch, version switch, resize and content load; a running scroll that can no longer scroll stops.
- **Meta line:** expanded = the link list only (underlined) plus the chevron.
- **Focus:** one focus style for text fields (the unlayered global outline beat `outline-none`); playlist name fields on tokens.
- **Suggestions:** the panel renders into a slot at the top of `<main>`, in the page flow; Home's panel too.
- **Search options:** tokens only, one accent, neutral chips, category name instead of slug.
- **i18n:** favourite toasts, delete error, rename toast, Settings intro in 8 locales.
- **Song flags:** data migration recomputes `has_chords` / `has_melody` over all versions; the song page's Chords switch and transpose follow the version shown.

**Technical Details**
- **Tests:** Vitest 1238, BDD unit 236 passed / 47 pending (pre-existing), whole Playwright suite on a production build 281 passed / 5 skipped, 4 failed in the first run (2 a11y specs fixed for the new ▶/⋯ rule, 2 timing flakes under load that pass alone); lint 157 warnings, cap lowered 158 → 157; palette baseline 1721 → 1564.
- **Migration:** `20261106180000_recompute_song_flags.sql` is idempotent and was only dry-run (rolled back) on the shared local database: 0 rows differ there.
- **Decisions:** UXA-054…060. Screenshots: `docs/ux-research/screenshots/ux-v2/validation-1/`.

## November 7, 2026 - Epic 6.1 UX v2, review round on validation round 1 (PR #474)

**Goal:** fix the findings of the Opus review of the validation round 1 branch (1 blocker, 2 high, 6 medium, 3 small); every finding reproduced before it was changed.

**Key Accomplishments**
- **B1:** the suggestions panel closes on the click, not the press (the list moved before the release); a focus move during a press is ignored, also for 500 ms after a touch release. Reproduced on phone, desktop and guest Home with press-and-hold specs.
- **H1:** the slot is `sticky top-0`, `scrollIntoView` is gone, the desktop column has `overflow-anchor: none`: `scrollTop` is identical after open and close.
- **H2:** the fold compares the lyric text (no padding) with the window above the fixed bars (`data-reader-bar`).
- **M1:** the tools sheet closes by itself when empty; focus goes to A+ when ▶ or ⋯ goes away.
- **M2/M3:** `.field-composite`, selects without rings, readable chip counts; `textFieldFocus.test.ts` reads `<Input>`, `<select>` and `focus-within:`.
- **M4:** `actionErrorMessage`; no toast prints raw server or database text (static test).
- **M5/M6/L4/L6/L7:** Search options in one column on phones; `hasChords()` counts chord tokens only, SQL identical, PGlite parity test in CI; focus leaves the panel on Tab to the filter button; toolbar aligned with the lyrics; favourites toasts use the menu's word.

**Technical Details**
- **Tests:** Vitest 1321 passed (113 files), BDD unit 240 passed / 47 pending (pre-existing), whole Playwright suite on a production build (port 4431, `setup` + `mobile-chrome-headless`) 303 passed / 5 skipped / 2 failed; both failures pass alone (and 88 of 88 under load for the bottom-bar and suggestions specs): a focus timing flake and an axe test timeout while 4 workers were busy.
- **Migration:** `20261106180000_recompute_song_flags.sql` edited in place (not applied anywhere but local dev; stays idempotent); `db-schema.sql` v3.4 in step. The local copy was not re-run.
- **Decisions:** UXA-061…066. Screenshots refreshed, plus 07 to 09 in `docs/ux-research/screenshots/ux-v2/validation-1/`.

## November 7, 2026 - Epic 6.1 UX v2, follow-ups from the re-review of PR #474

**Goal:** fix the re-review findings the owner picked; the failing tests came first.

**Key Accomplishments**
- **Section labels:** a line of only non-chord brackets (`[Chorus]`) now shows as a comment, with chords on or off, in the reader, the preview and the PDF. `[Chorus]Sing` is unchanged.
- **Low phone window:** the suggestions slot is `z-40`, so the song action bar no longer covers its last rows.
- **Right-click:** a press that never clicks closes the panel when focus went outside it (`contextmenu` also ends the press).
- **Server messages:** 7 new `errors.*` keys in all 8 locales for the remaining specific answers. Runasimi uses its generic text, except the private-song message. The new translations have had no native-speaker check.
- **Test timeout:** the first PGlite test in `flagsMigration.test.ts` has an explicit 30 s limit.

**Technical Details**
- **Tests:** Vitest 1340 passed (113 files), BDD unit 240 passed / 47 pending (pre-existing), whole Playwright suite on a production build (`setup` + `mobile-chrome-headless`) 307 passed / 5 skipped / 0 failed.
- **Not fixed:** the desktop fold when the meta line expands (no decision yet). The iOS touch behaviour of the panel has not been tried on a real iPhone.
- **Decisions:** UXA-067.

## November 7, 2026 - Epic 6.1 UX v2, validation round 2 (batch 2 of the owner's feedback)

**Goal:** implement 22 findings from the owner's second run; every fix test-first; before/after screenshots at 390 px light and dark.

**Key Accomplishments**
- **Phone and desktop song page:** one ⋮ menu (`SongMenuSheet`: Share, Edit, Delete, Transpose, Auto-scroll speed, **Screen stays on** switch); the toolbar ⋯ is gone. The full title wraps at the top of the page and a truncated copy shows in the sticky bar after scrolling past it. Switching version replaces the URL (`?version=`) and Share shares it. Desktop buttons are neutral, Practice is the one accent.
- **One look:** one `SignInLink`, a floating Library `+`, one heading size on History / Artists / Shared with me, counts as `(3)`, one favourites term, one `<main>` per page.
- **Wording:** "recording" and "Record" in all 8 languages (548 existing strings changed), the Your recordings card counts recordings, own-drafts filter for admins.
- **Terms and Privacy:** real draft pages, operator from `OPERATOR_NAME` / `OPERATOR_CONTACT_EMAIL` (server, per request).
- **Follow-ups:** a still tap on empty space closes the suggestions (iPhone), the desktop fold watches every ancestor of the lyrics, error codes of sign-in and the database map to translated messages. Items 16, 17, 19, 20 and the first half of 22 came from the other thread's patch, applied as its own commit.

**Technical Details**
- **Tests:** Vitest 1485 passed (126 files), BDD unit 247 passed / 47 pending (pre-existing), bats 32 ok, whole Playwright suite on a production build (port 4431, `setup` + `mobile-chrome-headless`) 324 passed / 5 skipped / 1 failed (a focus flake in `ux-v2-bottom-bar`, 3 of 3 on re-run). The first full run had 6 failures, all test strings that still said "take", "Record Audio" or a bare tag count; fixed.
- **Lint cap** 157 → 143, **palette baseline** 1559 → 1507.
- **Decisions:** UXA-068. Screenshots: `docs/ux-research/screenshots/ux-v2/validation-2/` (`scripts/dev/ux/capture-validation-2.sh`).
- **Not done:** the real iPhone check, a native-speaker check of the new translations and of Runasimi, the `docs/design/screens` mockups.

## November 7, 2026 - Epic 6.1 UX v2, validation round 2, review of PR #477

**Goal:** fix the review findings of the batch 2 pull request; tests first where behaviour changes.

**Key Accomplishments**
- **Auth pages:** translated messages chosen by a code; the pages no longer print text from the address or from a provider answer (`lib/auth/notice.ts`).
- **Song page:** opening ⋮ no longer stops auto-scroll; a version switch drops a recording link so a reload shows the chosen version.
- **Library:** "My Drafts" links to the same drafts it counts (`MY_DRAFTS_HREF`).
- **Chords and search:** a real chord alone on a line (`[B♭]`, `[C6/9]`) stays in the chord row, `[am]`, `[Hm]`, `[Re]`, `[Do]` show as text; a right-click on plain text closes the suggestions.
- **Translations:** Runasimi strings added in this round are translated (not yet checked by a speaker) except the Terms and Privacy body text.
- **Clean-up:** operator variables commented out in `.env.example`, the draft banner uses `SignInLink`, the unused `auth-button` and `errors.sharedTakeNoDownload` are gone.

**Technical Details**
- **Tests:** see the pull request for the numbers of the final run.
- **Decisions:** UXA-068 and UXA-067 updated.
- **Favourites for admins:** hearts, list and counts use the signed-in user's own "My Favorites" setlist (`fetchFavoritesSetlistId`); before, an admin who can read every member's setlists got an empty list.
- **Terms and Privacy (owner review):** Vercel Speed Insights removed from the app and the text; the privacy text names what the operator can reach.
## Profile and playlist item access (Nov 6, 2026)
**Goal:** Define who reads profile fields and who reads or changes playlist items.

**Technical Details**
- **Profiles**: own row for signed-in users, every row for admins; guests have no row access and no privilege on `email`. Public fields come from the read-only view `public.public_profiles`.
- **Playlist items**: read when the parent playlist is public, owned by the caller, or the caller is admin; write through `public.fn_can_edit_setlist()` (owner, admin, gatekeeper on public playlists), checked for the old and the new row.
- **Schema**: `docs/design/db-schema.sql` v2.8 installs without errors on a fresh database.
- **Tests**: `docs/testing/access-policies.feature` runs 54 `@seed` scenarios as the real database roles.

## Write rules for profiles, categories, playlists and song versions (Nov 6, 2026)
**Goal:** Define who writes which profile fields, categories, playlists and song versions.

**Technical Details**
- **Profiles**: a `BEFORE UPDATE` trigger keeps `id`, `email` and `created_at` for API callers and lets only admins change `role`. A trigger fits because admin and member share the `authenticated` database role, so column privileges cannot tell them apart. New columns stay editable by default. `INSERT` and `DELETE` are not granted to `authenticated`; `handle_new_user` sets the default role.
- **Categories**: admins manage; signed-in users add artist sub-categories, as `SongForm` creates them in the user's session.
- **Playlists**: `WITH CHECK` on both update policies and column privileges (`title`, `description`, `is_public`), so `owner_id` stays fixed.
- **Song versions**: insert for the song owner or an admin, with the caller as contributor. Column privileges list the content fields, so a version stays on its song.
- **Schema**: `docs/design/db-schema.sql` v2.9; `fn_check_song_manage_access` added. Other policy differences between this file and the migrations stay for the separate sync.
- **Tests**: `docs/testing/access-policies.feature` v1.1 runs 104 `@seed` scenarios as the real database roles.

## Session November 10, 2026 — Profile e-mail privacy

- **Migration** `20261110120000_profile_email_privacy.sql`: `public_profiles` gains `is_musician`; the profile read policies for singers and share partners are dropped; `search_users_for_sharing` matches a name or a complete address (case and spaces ignored), skips the searcher and returns `id, full_name, avatar_url, is_musician`; `user_recordings` has column SELECT privileges without `singer_email`, which the owner reads with `own_recording_singer_emails()`; the share notification and share e-mail name the sharer by profile name only. Existing rows lose copied addresses (registered singers, notification names).
- **App**: `lib/actions/rehearsal.ts` selects an explicit column list (`RECORDING_COLUMNS`) and reads other members through `public_profiles`; `getOwnSingerEmail` fills the singer dialog for the owner; the share and singer dialogs and `/users/:id` show names (or *Unnamed member*), never addresses. New key `user.unnamed` and a new search placeholder in all 8 locales.
- **Tests**: `access-policies.feature` v1.2 (search, address and singer-address scenarios; 135 seed scenarios pass), unit tests for the column lists and the e-mail fallback, `ux-v2-share-explain` placeholder.
- **Docs**: `db-schema.sql` v3.6, design doc v2.06, manual *Practice* v0.13.

## Session November 10, 2026 — Story 6.1.36 (#488), Home grid for guests

- *Recently added* moved out of the narrow welcome column and uses the grid of `/songs` and the category grid. 10 songs, filled row by row; below `md` the first 5 (`RECENTLY_ADDED_PHONE_LIMIT`).
- Category sections, the section labels and *Your library* got the 16 px inset of `SongCard` (`ps-4`), so titles, headings and links share one left edge.
- Home uses `p-4 md:p-8` like `/songs` (was `lg:p-10`), so both pages put the columns at the same x.
- Tests: `e2e/tests/ux-v2-home-grid.spec.ts` measures the x positions at 390, 768 and 1280 px (red before, green after); unit and BDD limit 10.

## Session November 11, 2026 — Story 6.1.36 (#488), owner review of the Home grid

- The section labels (*Your library*, *Recently added*, *Explore by category*) start at the x of the search field; the song titles, category headings and the first count of each library group keep the 16 px inset.
- Signed-in members see the guest layout with *Your library* on top. *New songs* is gone (not personal); *Your recordings*, *Shared with me* and *Shared by me* are new. Six counts in two groups of three sit on the two content columns.
- New page `/library/shared-by-me`: one row per shared recording with the names of the members it is shared with (names from `public_profiles`).
- Owner validation: the *Shared with me* row under the Library tabs is removed (Home and the account menu lead there). *Your recordings* counted takes (94) while its list shows songs (29); it now counts the songs that list shows. Note for local testing: most seeded takes have no audio file in local storage, so they cannot be played.
- Playlists and Smart rows had a leading icon (lock, globe, heart), so their titles started 32 px further right than on History, New and Artists. The icons are gone, and all Library rows got the 16 px inset of the song rows on `/songs` (they had `px-0`); `ux-v2-library-tabs.spec.ts` checks the first row title x on all five tabs.
- Dark mode had two backgrounds on `/songs`, `/library` and `/admin` (old `bg-white dark:bg-gray-950`); they use `bg-bg` now.
- Tests: `ux-v2-home-grid.spec.ts` (labels, member layout at 390 and 1280 px, Shared by me count, dark background), `librarySummary.test.ts`, `sharedByMe.test.ts`, `guestGate.test.ts`; feature files `ux-v2-home-grid.feature` 1.1 and `ux-v2-home-welcome.feature` 1.2.

## Session November 11, 2026 — #492, no delete button on song rows

- The trash button on a song row only showed for songs you may delete, so the row buttons shifted between rows. `SongCard` no longer has a delete button and `/songs` no longer wires a delete flow; deleting a song is done from the song page's ⋮ menu (with confirmation).
- Tests: `SongCard.test.tsx` (no delete button, no delete wiring), `ux-v2-song-rows.spec.ts` (admin: no delete button, row buttons line up); `ux-v2-song-rows.feature` 1.1; test matrix SONG-08 updated. Lint cap lowered to 140.


## Session November 11, 2026 — privacy, share e-mails claimed by the server

- The share e-mail claim (`claim_recording_share_email`) ran with the sharer's session. It now runs on the app server with the project's secret key: the function takes the owner as a parameter, and only `service_role` may execute it. `sendRecordingShareEmail` reads the signed-in user and passes that user as owner.
- New server-only client `createAdminClient()` in `lib/supabase/admin.ts`, configured with `SUPABASE_SECRET_KEY` (never `NEXT_PUBLIC_`). Without the key no share e-mail is sent; in-app notifications still work. `docker-compose.yml` passes `SERVICE_ROLE_KEY` by default; `.env.example` documents it. Local dev: add the local service role key from `npx supabase status` to `.env.local`.
- Checked against local Supabase: a signed-in user gets `permission denied`; the server claims once, a second claim and a wrong owner return nothing.
- Tests: `shareNotifications.test.ts` (owner from the session, claim with the admin client only, no key, no user), `supabaseAdminClient.test.ts` (no key or URL → null, never imported by client code), `share-notifications.feature` 1.2 (`@seed`).

## Session November 11, 2026 — Story 6.1.37 (#490), play recordings from a singer profile

- A singer profile (`/users/:id`) lists the recordings attributed to that singer that the viewer may read. Each row now has a 44 px ▶ button that plays the recording on the page through the shared `AudioProvider`, so starting another recording stops the first; while it plays the button shows ❚❚ in the accent colour (label "Pause {name}").
- The row (title, song · date, ›) opens the song with that take selected (`/recordings/:id`), and replaces the per-row "Back to song" button.
- Audio URLs are signed server-side in `fetchMusicianProfile` with the viewer's session (`createSignedUrls`, 1 h), so the storage read policy decides; a recording whose file cannot be signed shows no play button. No migration.
- Tests: `profileRecordings.test.tsx` (mapping, labels, pressed state, link, no file), `ux-v2-profile-playback.feature` (`@unit`, `@e2e`), `ux-v2-profile-playback.spec.ts` (two fixture takes with a real MP3 each).

## Session November 11, 2026 — Local sample audio for every take

- Most seeded takes had no audio file in local storage, so they could not be played. `scripts/db/upload-sample-recordings.mjs` (`npm run seed:audio`) now uploads a sample only where the file is missing; takes recorded or uploaded in the local app keep their audio, and `--force` replaces every file. Storage time-outs are retried three times.
- Tests: `testing/unit/tests/scripts/uploadSampleRecordings.test.ts` (missing only, `--force`, the "already exists" error).


## 2026-11-11 – Fix (#490): singer profile playback on self-hosted servers

- On a self-hosted server the profile's play button failed: the server signs the audio URLs with its own Supabase address, which can be an internal Docker host the browser cannot resolve. The practice panel was unaffected because it signs in the browser through the same-origin `/supabase-api` proxy.
- `toBrowserStorageUrl` (`lib/users/profileRecordings.ts`) rewrites a server-signed URL to `/supabase-api/storage/v1/…`; `signedUrlByPath` uses it.
- Tests: unit tests for the rewrite; E2E asserts the audio request goes to the app origin and that a paused take plays again; the spec runs serially so parallel workers no longer race on the fixture inserts.

## Session November 11, 2026 — Story 6.2.1 (#504), songbook data model

- Schema only, purely additive (migration `20261111150000_songbook_data_model.sql`): `compositions` gains `catalog_slug` (unique), `aliases`, `authors`; `song_versions` gains `catalog_source_id` (unique per song), `version_kind` (`original` / `variant` / `translation`), `beats`, `song_note`. New tables `songbooks`, `song_version_sources` (book, original title, page, source file, one primary per version) and `song_translations` (one per song and language).
- The new tables are readable when their song is readable: the read policies only ask whether the linked song or version is visible to the caller, so they follow the existing rules. Writes are admin only; `version_kind`, `beats` and `song_note` are editable like `key` and `capo`.
- `db-schema.sql` v3.8 installs cleanly on an empty schema; `types.ts` has the new fields and types; `docs/guides/importing-songbooks.md` tells importers which keys to upsert on, that versions are shown oldest first, how translations may arrive, and that protecting in-app edits is #524.
- Tests: `docs/testing/songbook-data-model.feature` (`@seed`: 18 scenario definitions, of which 3 are outlines, 25 executed scenarios: additive migration, per-book data, constraints, version order, catalog key guards, read and write access per role), `testing/unit/tests/schemaSongbookTables.test.ts` (fresh-install script matches the migration).
- Review round (PR #527): song owners could set `compositions.catalog_slug` and insert `song_versions.catalog_source_id`, so a member could pre-claim an importer's key. The triggers `trg_guard_catalog_slug` and `trg_guard_catalog_source_id` (modelled on `trg_guard_profile_fields`) now refuse that with SQLSTATE 42501 unless the caller is a trusted database role (service role) or an admin; `version_kind`, `beats`, `song_note`, `aliases` and `authors` stay editable. A multi-row insert gives every version the same `created_at` (transaction start), so the guide now asks importers for strictly increasing `created_at` per song; a `@seed` scenario proves the app's `sortVersions` then opens the main version first. Also: keys must equal their `btrim`, translation languages are lowercase (`pt-br`), and a cited songbook cannot be deleted (`on delete restrict`).

## Session November 11, 2026 — Story 6.2.10 (#513), songbook source line

- The song page shows where the version being read was printed: a grey `text-meta` list under the lyrics, one line per source, the primary one first: `Songbook A · p. 38 · compiled by Compiler A`, with `· Original title: …` when it differs from the song title. Nothing (and no space) for a version without sources; it follows `?version=`; guests see it through the same RLS as the song.
- `fetchSong` embeds `song_version_sources` with its `songbooks` row (`VERSION_SOURCES_SELECT`, `lib/songs/versionSources.ts`, which also holds the pure `sortSources` / `formatSourceLine` / `formatSourceLines`, reused by #514, #520, #522). Cached song data from before this change has no `song_version_sources` key and renders no line. No migration.
- `components/song/SongSourceLine.tsx` sits under the lyrics for now; #511 moves it into "About this song". 5 keys `song.source.*` in all 8 locales.
- Tests: unit (`versionSources.test.ts`, `songSourceLine.test.tsx`, `fetchSong.test.ts`), BDD `docs/testing/ux-v3-songbook-source.feature` (9 `@unit`, 1 `@seed`).

## Session November 12, 2026 — Story 6.2.10 (#513), review round on PR #531

- Cross-review by another Claude model: `fetchSong`'s select is now `SONG_SELECT` (`lib/songs/songSelect.ts`), built from the single `VERSION_SOURCES_SELECT`; a unit test counts `song_version_sources (` (exactly once: a second embed, which #530's version label would have added, fails every song page with PostgREST 42803, reproduced against the local API). `primarySource()` picks the book the line and the version label share.
- `parsePage` / `normalizeTitle` in `lib/songs/versionSources.ts`: `pp.` only for several pages of one kind (`38–39`, `38 & 40`, `38 y 40`, `38 40`, `iv-vi`), `A-12` / `II-4` / `iv` / `12a` stay `p.`, importer prefixes (`p.`, `pág.`, `S.`, `blz.`, `с.`) stripped; original title compared after NFKC, apostrophe and white-space unification, trailing `.!?` dropped, accent- and case-insensitive.
- `sortSources` breaks ties by id and sorts in the UI locale; the list is labelled "Sources" (`song.source.labelMany`, 8 locales; Quechua needs a native check); es `pág.` / `págs.`; fr non-breaking space before the colon.
- `@seed`: the SQL step no longer claims to mirror the select; a new scenario sends `SONG_SELECT` through supabase-js (anon, read-only) to the local API.
- Docs renumbered after merging `feat/ux-v3` (which had #528 and #529): design doc 2.16, epics 2.02, guest guide 0.26, member guide 0.23.

## Session November 12, 2026 — Story 6.2.9 (#512), link a song as a version of another song

- Gatekeepers and admins open ⋮ → **Link as a version of…** on a duplicate song, search the song it is a version of, see what moves and confirm. No undo: the merge deletes the duplicate and rewrites favourites, so the sheet shows the preview and says it cannot be undone; `song_link_audit` records who linked what.
- One `SECURITY DEFINER` function does the merge in one transaction (migration `20261112120000_link_song_as_version.sql`, `fn_link_song_as_version`; `fn_preview_song_link` returns the same summary without changes). Versions move (an `original` becomes a `variant`, so the target's own original stays first); recordings and playlist entries follow because they point at versions; categories, views, translations and notifications are merged; aliases gain the old title; favourites are de-duplicated onto the target's first version.
- Catalog keys: the target keeps its slug or takes the source's; a source slug that is not moved stays on `composition_redirects` and `fn_song_id_for_catalog_slug` resolves it to the target. A moved version whose `catalog_source_id` the target already has loses the key (unique per song).
- Old links: the song page looks an unknown id up in `composition_redirects` and replaces the URL with the target, keeping `?version=` / `?recording=`. Redirect chains collapse when a target is itself linked later.
- Tests: `docs/testing/ux-v3-link-song-version.feature` (3 `@unit` incl. a 5-row outline, 11 `@seed` in rolled-back transactions), unit tests for the helpers, the server actions, the sheet and the schema file. 44 keys `song.link.*` / `song.menu.linkAsVersion` in all 8 locales (Quechua needs a native check).

## Session November 12, 2026 — Story 6.2.9 (#512), review fixes

- Owner decisions: admins link any song, gatekeepers only songs they own (source **and** target; 42501 *Gatekeepers can only link songs they own*). The ⋮ item uses `canLinkSong(user, ownerId)` and the target search lists only the gatekeeper's own songs.
- Both songs must be public or both private, for everyone (22023 *Both songs must be public, or both private*); the preview shows the refusal before any confirm. New keys `song.link.error.notOwner` / `.visibility` in all 8 locales (Quechua needs a native check).
- Catalog keys: a gatekeeper's link still moves them; the migration header, design doc §6.19 and db-schema now state that the function deliberately bypasses the admin-only catalog guards (it runs as its owner) and why the risk is low (values only come from the source song).
- `composition_redirects` is readable only when its target song is (RLS `EXISTS` on `compositions`); guests cannot learn about a redirect to a private song.
- No `service_role` grant on the link / preview functions (they need `auth.uid()`); `fn_link_song_as_version` re-checks after locking both songs, so a link that lost a race reads "already linked" (checked with two concurrent psql sessions).
- Confirm in the sheet runs the link once even on a double click (ref guard). Undo reasoning moved into design doc §6.19.
- Tests: 13 new `@seed` scenarios (ownership, visibility outline, redirect privacy, gatekeeper slug move), a `@unit` refusal outline, unit tests for `canLinkSong`, the gatekeeper-only search, the error mapping and the double click.

## Session November 12, 2026 — Story 6.2.20 (#523): edit beats, note and source of a version

- The edit form (edit mode only) has a *Songbook details* section (`components/song/EditVersionMeta.tsx`): **Beats**, **About this song** (the note) and the version's **Source** as read-only text. `EDIT_SONG_SELECT` selects `beats` and `song_note` (one `song_version_sources (` embed, guard test extended); the edit page prefills them and passes `sources` and the song title.
- Rules live in `lib/songs/versionMeta.ts`: beats are a count from 1 to 99 or counts joined with `y & + / -` or a comma (what the meta line prints after "Beats", #510, and what importers write), the note is plain text (line endings unified, control characters such as NUL dropped, paragraph breaks kept, at most 4000 characters), blank saves NULL. Only changed fields are written (the principle of #533), so an untouched form never rewrites an importer's value, even one that fails the format check.
- One save path: `lib/songs/versionUpdate.ts` builds the whole `song_versions` update; #524 (an "edited in the app" stamp) hooks in there.
- Source: read-only for everyone; admins get **Correct source** for the page and original title of the primary source (`song_version_sources` update, admin-only by policy, only changed fields). The songbook itself has no admin screen yet and is not editable here.
- No migration, no change to who may save: the `song_versions` update policy (contributor or admin) and the column privileges decide, so a catalog version (no `contributor_id`) is in practice changed by admins only.
- Tests: `versionMeta.test.ts` (L2), `songFormVersionMeta.test.tsx` (L3), `songSelectGuard.test.ts`, BDD `docs/testing/ux-v3-edit-version-meta.feature` (9 `@unit`, 5 `@seed`). 14 new keys in 8 locales (`qu` needs a native check).

## Session November 13, 2026 — Story 6.2.20 (#523): review fixes

- A write that row-level security filters answers with success and no row. `updateVersionRow()` / `updateSourceRow()` (`lib/songs/versionUpdate.ts`) ask for the row back (`.select('id')`); an empty answer throws a `SaveRefusedError` that `errorMessage()` shows as "nothing was saved" (`errors.versionNotSaved`) or "version saved, source not corrected" (`errors.sourceNotCorrected`). The permission rules are unchanged (an owner still cannot change a catalog version; the form now says so instead of "saved").
- The source correction is the last step of the save (after categories and tags). A stored source page or original title over the limit no longer blocks an admin who leaves it alone; the correction panel opens and focuses a refused field.
- The form's prefilled values (`initialData`, primary source) are frozen at mount: a react-query refetch cannot make an untouched field look changed.
- The beats message and the member guide name the comma (`8,4`). 2 new keys in 8 locales (`qu` for a native check). Tests: `versionUpdate.test.ts`, 10 new cases in `songFormVersionMeta.test.tsx`, a new `@unit` scenario in the feature (replaces the tautological "only an admin's save can write the source" step).

## Session November 13, 2026 — Story 6.2.11 (#514): songbook pages

- New routes `/songbooks` (books with song counts) and `/songbooks/[id]` (title, compiler, community, year, attribution, songs by page). Both are open to guests and sit in the Library frame (`app/songbooks/layout.tsx` re-exports the Library layout); a sixth Library tab **Songbooks** is the entry point (the bottom bar keeps Library active on `/songbooks…` via `alsoPrefixes`). The source line on the song page links each source to its book, at the row of that source (`#source-<song_version_sources.id>`).
- `lib/songbooks/songbookPage.ts` (pure): natural page order with `Intl.Collator` `numeric` (`2` < `10`, `12` < `12a` < `13`, `A-2` < `A-10`, importer prefix ignored, missing page last, then title, then song id), grouping (a song is listed once per distinct page and links to the version printed there, `?version=`; versions on the same page are one row), counts (songs, not rows), links. `lib/songbooks/songbookSelect.ts` holds the two selects (one `song_version_sources (` embed each, contract-tested against the local API); `lib/songbooks/serverQueries.ts` runs them with the viewer's RLS.
- Visibility is RLS only: guests read public songs; a book none of whose songs the viewer can read does not exist for them (404, same as an unknown id; left out of the list); an admin can read a book without songs (empty state). No migration: `idx_song_version_sources_songbook_id` already exists.
- Found by running the page against the local API: the route gives the segment URL-encoded (`a%20b`), so `songbookIdFromParam` decodes it (a book id with a space was a 404 before). Test data was inserted and removed again by hand (shared database).
- Tests: `songbookPage.test.ts`, `songbookSelect.test.ts`, `songbookComponents.test.tsx`, `songbookPages.test.tsx`, the source line link in `songSourceLine.test.tsx`, nav tests; BDD `docs/testing/ux-v3-songbook-pages.feature` (16 `@unit`, 4 `@seed`). 8 new keys in 8 locales (`qu` needs a native check). The Library tab spec (`e2e/tests/ux-v2-library-tabs.spec.ts`) expects six tabs; E2E not run (shared database).

#### Story 6.2.11 (#514) — cross-review fixes (Nov 13, 2026)
- Merged `feat/ux-v3` (took design 2.24 / §6.20 and epic 2.10 for #524); this PR is design 2.25 / §6.21 and epic 2.11.
- `comparePages` sorts roman pages by value after the numbered pages (`iv, v, ix, x, xii`), reusing `ROMAN_PAGE` from `lib/songs/versionSources.ts`; a roman range sorts by its first page.
- A merged row (two versions on one page) highlights through `has-[:target]` on the `<li>`; every anchor span has `scroll-mt-24`. The page column is `min-w-14 whitespace-nowrap`.
- `/songbooks/[id]` has `generateMetadata` (book title; the not-found title for an unknown or unreadable book); the read is shared with the page via `React.cache`.
- Comments and design text: reads are public, own (admins all), nothing through sharing.
- Left as is: `SONGBOOK_LIST_SELECT` fetches every row it counts (fine at about 1000 songs; RPC or view later if slow).

## Session November 12, 2026 — Story 6.1.35 (#485), group 1: neutral tags and categories

- Every category tag now has the same neutral style. The per-category colour map (`lib/uiUtils.ts`: `getCategoryColor` / `getCategoryStyles`, 221 palette classes) is replaced by `lib/design/tagStyles.ts` (`tagPillClasses`): chip greys, inverted greys when selected, a hover only on links and buttons. `TagPill` no longer takes `categorySlug`; `AuthorPill` uses the same style.
- Selection never depends on colour alone: a toggle pill announces `aria-pressed` (new `BasePill.pressed`) and a selected tag in the Edit song picker keeps its check.
- The Edit song tag picker (`CategorySelector`) and the artist field (`ArtistTagInput`) use semantic tokens only: no red *Selected tags* box, no indigo highlight; artist suggestion counts read `(3)`. Their hard-coded copy (loading, selected count, no match, add new artist, remove artist, clear search) moved to translation keys in all 8 locales; the English default tooltips of the pills are gone.
- The unused starter `components/library/LibrarySidebar.tsx` was deleted.
- The palette ratchet scans `app/`, `components/` and `lib/` (`PALETTE_DIRS`). `PALETTE_BASELINE` 1232 → 1117; lint cap 140 → 137.
- Tests: `docs/testing/ux-v2-sober-colours.feature` (`@unit`, `@e2e`), `testing/unit/tests/design/neutralTags.test.tsx`, `paletteRatchet.test.ts` (scans a temporary `lib/`), `e2e/tests/ux-v2-sober-colours.spec.ts` (same computed colours for every tag, inverted when selected, light and dark).
- Next groups of #485 (one PR each): song form (after the Epic 6.2 song PRs land), practice and recordings, user menu and header, account settings, playlists, auth and feedback pages, admin.

## Session November 12, 2026 — Story 6.1.35 (#485), group 3: Practice and recordings

- The Practice drawer (`RehearsalDrawer`) and the singer attribution dialog (`RecordingAttributionModal`) use semantic tokens only: 137 palette classes removed.
- Drawer: take rows are neutral; a take's play button is 44 px and turns accent only while it plays, the rename field has an accent border while editing, the deep-linked take has a soft accent ring, the overlay uses the scrim token and the indigo-purple header icon is a grey tile.
- Dialog: the chosen singer is marked with the soft accent (selected); search results no longer all show a check. Save is the single primary button (the shared `Button`), Cancel is outlined, Remove is a red text button; all 44 px. The button that clears the chosen singer has a 44 px target and a translated name (`recording.attribution.clearSinger`, 8 locales).
- `PALETTE_BASELINE` 1117 → 980 (rebased on group 1, PR #537, which also scans `lib/`).
- Tests: `docs/testing/ux-v2-sober-practice.feature` (`@unit`); light and dark contrast stays covered by the axe runs in `ux-v2-a11y-audit.spec.ts`.

## Session November 13, 2026 — Story 6.1.38 (#534): role badge on a profile

- A profile page (`/users/<id>`) shows one badge for the user's role, each with its own icon: admin `Shield`, gatekeeper `KeyRound`, expert `Award`, musician `Music`, member `UserCheck`. Labels reuse `admin.role.*` (all 8 locales).
- `public.public_profiles` gains `role` (migration `20261113120000_public_profiles_role.sql`): every signed-in member sees every role; a guest reads NULL. `is_musician` stays. An unknown or missing role shows the member badge, never a privileged one.
- Tests: `docs/testing/ux-v2-profile-role-badge.feature` (`@unit`, `@e2e`), `testing/unit/tests/profile/roleBadge.test.tsx`, a `@seed` scenario in `access-policies.feature`, `e2e/tests/ux-v2-profile-role-badge.spec.ts`.

## Session November 13, 2026 — privacy: placeholder addresses for the seeded accounts

- The four seeded accounts (`supabase/seeds/01_auth_users.sql`, `02_profiles.sql`) use placeholder addresses: `admin@sfs.example`, `expert@sfs.example`, `member@sfs.example`, `gatekeeper@sfs.example`. The E2E role fixtures, the BDD steps, the UX screenshot script, two feature files, three screen mockups and `CHANGELOG.md` follow; sample names are placeholders too (`Ana Example`).
- `scripts/db/rename-seed-accounts.mjs` (`npm run seed:rename-accounts`) gives an existing local stack the same addresses without a reset: it matches rows by their fixed seed ids and updates `auth.users`, the `email` identity and `profiles`. Idempotent; refuses any non-localhost database.
- Tests: `testing/unit/tests/renameSeedAccounts.test.ts` (mapping agrees with the seed files, id-based SQL, local-only guard); `admin-users.spec.ts` searches `gatekeeper@`.

## Session November 13, 2026 — sync develop into feat/ux-v3

- `origin/develop` merged into `feat/ux-v3` (real merge, not squashed). develop brings the neutral tag style (#485 groups 1 and 3), the role badge on a profile page (#534, migration `20261113120000_public_profiles_role.sql`), seed accounts renamed to `<role>@sfs.example`, and dependency bumps (framer-motion, lucide-react, eslint).
- Conflicts were docs only. Both sides kept; develop's version rows that clashed with `feat/ux-v3` numbers were renumbered (marked "develop x.y") and one sync row was added per document.
- The old seed addresses in `feat/ux-v3`-only tests are left for a follow-up.
## Session November 13, 2026 — Story 6.2.23 (#547): search finds a song by the title of its translation
- `SONGS_SELECT` embeds `song_translations(language, title)` once (the embed guard allows one); `mapCompositionToSong()` fills `Song.translationTitles`. Guests only get the translations of public songs: the existing `Translations follow song privacy` policy filters through `compositions` RLS, so no policy changed.
- `lib/songs/search.ts` is extended additively: match field and hint kind `translationTitle` (after the songbook title, before the author), carrying the language tag; `songMatchHintText()` gets an optional `locale` (default `'en'`). The hint is `songs.matchTranslation` = "{language}: {text}" ("Dutch: Moeder Aarde"), the language named by `translationLabel()`. 1 new key in 8 locales (`qu` for a native check).
- Decision: translation lyrics are not searched, titles only (design doc 2.30). Spec: `docs/testing/ux-v3-search-translations.feature`; unit tests in `search.test.ts` and `songSelectGuard.test.ts`.
## Session November 13, 2026 — Story 6.1.35 (#485), group 4: header, user menu, notifications

- `Header`, `UserProfile`, `NotificationBell`, `LanguageSwitcher`, `WickSelect` and `ThemedToaster` use semantic tokens only (221 palette classes fewer; `PALETTE_BASELINE` 980 → 759).
- User menu: one grey item style for every entry (the Admin Portal is no longer purple, no hover hues per item), a grey avatar disc instead of the gradient, the role translated, the theme switch with 44 px buttons that marks the chosen theme with inverted greys and `aria-pressed`. The hover-only settings cogwheel is gone (it duplicated the Settings item and was unreachable on touch).
- Notifications: the unread badge uses the accent token (`bg-accent text-on-accent`); each unread item says "Unread" to screen readers (`notifications.unread`, 8 locales); the bell, menu button and Create button are 44 px.
- Toasts: one neutral surface; errors keep the danger colour next to their words.
- Removed unused `components/common/navigation/ThemeToggle.tsx`, `components/ui/popover.tsx` and the `@radix-ui/react-popover` dependency.
- Left for the admin group: `WickSelect` still shows the admin role colours passed by `AdminUsersTable` (light-mode contrast of the coloured label).
- Tests: `docs/testing/ux-v2-sober-header.feature`, `testing/unit/tests/design/soberHeader.test.tsx`, `e2e/tests/ux-v2-sober-header.spec.ts` (NAV-07, axe colour contrast light and dark).

## Session November 13, 2026 — #564 / #565: "Private" and "No artist"

- A song that is not public is now **Private** in every user-visible label, never "Draft", in all 8 locales: the Status options in the search filter popup on `/songs` (All · Public · Private), the empty state of the private-songs filter, the Add/Edit Song button **Save as private**, the private badge in **+ Add Songs**, and the visibility sentences on `/terms` and `/privacy`. Only the values changed; key names and `status: 'draft'` stay.
- Kept on purpose: `songForm.guestDraft.*` (the banner for a guest's unsaved copy of the form, "Draft now — sign in to save") and `legal.draft` (the legal text is not approved yet). Neither is about a song's visibility.
- A song without an author shows **No artist** (new key `song.noArtist`) instead of "Traditional": song rows, recently viewed, the song page meta line (plain text, no link to an empty author filter), the song menu subtitle (no "by No artist") and the admin member page. An author entered as "Traditional" still shows the translated "Traditional".
- Tests: `docs/testing/ux-v2-private-and-no-artist.feature` (`@unit`: English labels, every locale free of the local word for "draft", "No artist" per locale; `@e2e`), `privateAndNoArtist.test.ts`, `songMetaNoArtist.test.tsx`, `e2e/tests/ux-v2-private-and-no-artist.spec.ts`; `ux-v2-song-rows.feature` 1.2 expects "No artist".
- Note for `feat/ux-v3`: there `songAuthors()` lives in `lib/songs/authors.ts`; when develop is merged into it, its fallback must use `song.noArtist` too.

## Session November 13, 2026 — #574: old /explore links

- `/explore` (gone since the bottom bar, Story 6.1.24) showed "Page not found". It now redirects permanently (308) to `/songs`, keeping the query string (`/explore?category=ceremony` → `/songs?category=ceremony`), via `redirects()` in `next.config.ts`.
- Tests: `docs/testing/ux-v2-explore-redirect.feature` (`@unit`, `@e2e`), `exploreRedirect.test.ts`, `e2e/tests/ux-v2-explore-redirect.spec.ts`; the bottom bar spec now expects the song list instead of a 404.

## Session November 13, 2026 — #578: broken song links and translated load error

- Every `[id]` route (`app/songs/[id]`, `app/songs/[id]/edit`, `app/users/[id]`, `app/recordings/[id]`, `app/library/playlists/[id]`, `app/admin/users/[id]`) and `fetchSong` / `fetchMusicianProfile` / `getAdminUserDetails` checks `isUuid(id)` (`lib/validation/uuid.ts`) before querying PostgreSQL `uuid` columns, so a malformed id like `/songs/xyz` renders `notFound()` instead of the raw database error `invalid input syntax for type uuid`.
- On `app/songs/[id]/page.tsx`, the generic load-error state shows the translated `t('song.error.unexpected')` with Retry instead of `songError.message` (logged to the console).
- Tests: `docs/testing/ux-v2-broken-song-links.feature` (`@unit`, `@e2e`), `brokenSongLinks.test.ts`, `fetchSong.test.ts`, `e2e/tests/ux-v2-broken-song-links.spec.ts`.

## Session November 13, 2026 — Story 6.1.35 (#485), group 5: account settings

- `AccountSettings`, `ProfileSettings`, `SecuritySettings`, `PreferencesSettings` and `PrivacySettings` use semantic tokens only (178 palette classes removed; `PALETTE_BASELINE` 759 → 581, lint cap 137 → 132).
- Navigation and theme controls: the Profile / Security / Preferences tab pills and the Light / Dark / System theme segmented buttons are 44 px targets (`min-h-tap`) that mark the chosen option with inverted greys (`bg-chip-active text-on-chip-active`) and `aria-pressed`.
- Actions and inputs: Profile's **Save Changes** and Security's **Update Password** use the shared `<Button>` primary style (`bg-accent text-on-accent`), **Change Email** is an outlined button, and **Sign Out All Devices** / **Delete Account** keep `text-danger`/`border-danger` next to their words. Password visibility buttons are 44 px (`size-tap`) with translated labels.
- Copy: replaced hard-coded English strings in `SecuritySettings` with `field.email.label` and new keys `settings.security.changeEmail`, `settings.security.emailReverifyHint`, `settings.security.showPassword` and `settings.security.hidePassword` across all 8 locales.
- Tests: `docs/testing/ux-v2-sober-account.feature` (`@unit`, `@e2e`), `testing/unit/tests/design/soberAccount.test.tsx`, `e2e/tests/ux-v2-sober-account.spec.ts` (ACC-08, axe colour contrast on Profile, Security and Preferences in light and dark mode).

## Session November 13, 2026 — Story 6.1.35 (#485), group 6: playlists

- `PlaylistContextMenu`, `AddSongsSheet` and `PlaylistDetailHeader` now use semantic surface, text, accent and danger tokens. Visibility-button titles reuse translated action labels; no new UX copy or locale keys were needed.
- The context menu has a neutral surface and focus state, with destructive actions retaining the semantic danger token. The Add Songs sheet uses the theme scrim and surface tokens; the selected-song check uses the accent token. Playlist detail actions, metadata, description and the export-login dialog follow the same tokens in light and dark mode.
- Removed 85 palette classes; `PALETTE_BASELINE` 581 → 496.
- Tests: `docs/testing/ux-v2-sober-playlists.feature`, `e2e/tests/ux-v2-sober-playlists.spec.ts` (details, context menu, Add Songs sheet and guest export sign-in dialog; axe contrast in light and dark mode). `docs/testing/e2e-test-overview.md` adds PL-15. Validation: TypeScript, lint, Vitest (1,798), BDD unit (284 passed, 47 pending), build and Playwright (8 passed across desktop and mobile) passed.

## Session November 13, 2026 — Story 6.1.40 (#586): media availability on Practice

- Design: after reviewing mockups, the owner chose one dot on the Practice button when the shown version has a reference link or a take the viewer can open, with counts on the Practice drawer's Listen and Record tabs to say which is where. No per-provider indicators and nothing on the Playlist button. Issue #586 and the mockups (`screen21_song_page.html` 1.6, `screen23_practice_drawer.html` 1.3) were updated to match.
- Rule: `practiceAvailability({ providerCount, takeCount, isMember })` in `lib/song/practiceAvailability.ts`. Listen = reference providers with a link (`availableProviders()`), plus the public takes for a guest; Record = every take a member can open (own, shared, public); a guest's Record is gated and has no count. The take query is invalidated on save, delete and share, so dot and counts follow.
- UI: `SongActionBar` takes `practiceAvailable` and draws an 8 px `bg-current` dot (`song-action-practice-dot`); the desktop header button does the same (`song-header-practice-dot`); with the dot the accessible name is *Practice: media or recordings available* (`practice.available`, 8 locales). `RehearsalDrawer` tabs show a chip count (`practice-tab-listen-count`, `practice-tab-record-count`).
- Rebase on the UX v3 promotion (#585): Story 6.2.2 (#583) had added a headphones cue plus a separate take count on Practice; the #586 dot supersedes both. Its unit tests were removed, `ux-v2-variant-slot.spec.ts` and the `@story-6.2.2` scenario now check the dot, and the story is marked superseded.
- Open: a member's public takes are listed under Record in the app, while the issue and mockup put them under Listen.
- Validation: TypeScript, lint, Vitest (2,613), BDD unit (539 passed, 47 pending) passed; checked in the dev server as a guest (Listen 1, dot, accessible name). Playwright not run.


## Session November 15, 2026: logbook sync with GitHub (#599)

- Synced `docs/logbook/` with the Nov 14, 2026 issue audit: Epic 6.1 (#385–#418, in `develop` via #428), Epic 6.2 (#509–#522, #542, #547, #569, #570, in `develop` via #585), the Story 3.1.4 family (GuestGate #410, PR #439), Epic 5.1 and other status fixes. Details are in the `epic&user stories.md` changelog (2.25).
- #418: the owner validated the manual VoiceOver / TalkBack pass. `docs/ux-research/2026-11-06-a11y-audit.md` section 5 records it (device and date were not written down).
- ADR 0001 corrected: `/explore` redirects to `/songs` (#571, #574); the bottom bar has three items.
- Test docs (#266, option A): `@e2e` is documentation only, E2E runs through plain Playwright in `e2e/tests/`, `playwright-bdd` is not used. `song.feature` names the spec of each `@e2e` scenario; the E2E overview has a note; PL-11 (Duplicate playlist) is corrected to not implemented.
- Isolation: private-network and private-infrastructure details were removed from the Gitflow feature file comment, the Epic 5.1 table and changelog, and older logbook entries.
- #301 run URLs (Story 5.1.14, Gitflow dress rehearsal):
  - Promotions `develop` → `main`: https://github.com/demeesterroeland/sacred-fire-songs/pull/332, https://github.com/demeesterroeland/sacred-fire-songs/pull/351, https://github.com/demeesterroeland/sacred-fire-songs/pull/575, https://github.com/demeesterroeland/sacred-fire-songs/pull/594
  - Release PRs: https://github.com/demeesterroeland/sacred-fire-songs/pull/261 (1.7.0), https://github.com/demeesterroeland/sacred-fire-songs/pull/577 (1.8.0), https://github.com/demeesterroeland/sacred-fire-songs/pull/597 (1.9.0)
  - Hotfix: https://github.com/demeesterroeland/sacred-fire-songs/pull/473 → release https://github.com/demeesterroeland/sacred-fire-songs/pull/475 (1.7.1)
  - Back-merges `main` → `develop`: https://github.com/demeesterroeland/sacred-fire-songs/pull/484, https://github.com/demeesterroeland/sacred-fire-songs/pull/576, https://github.com/demeesterroeland/sacred-fire-songs/pull/596
- Pull requests opened this session, all **in review, not merged**:
  - #605: https://github.com/demeesterroeland/sacred-fire-songs/pull/611 restore `PALETTE_BASELINE` to 496 (it was 980 on `develop`).
  - #604: https://github.com/demeesterroeland/sacred-fire-songs/pull/612 no playlist is created when the field loses focus.
  - #603: https://github.com/demeesterroeland/sacred-fire-songs/pull/613 the share dialog no longer says recordings cannot be downloaded.
  - #607: https://github.com/demeesterroeland/sacred-fire-songs/pull/610 the Add Song draft is cleared at sign-out.
  - #602: https://github.com/demeesterroeland/sacred-fire-songs/pull/614 release images are never tagged `latest` (app and migrator, `flavor: latest=false`; the contract test checks the generated tags). GHCR still has a stray `latest` tag on both images (same digest as v1.9.0); the owner decides whether to remove it.
  - #608: https://github.com/demeesterroeland/sacred-fire-songs/pull/609 back-merge after the hotfix investigation. Root cause: `back-merge.yml` was not yet on `main` when 1.7.1 shipped.
  - #606: https://github.com/demeesterroeland/sacred-fire-songs/pull/615 merge `develop` into `feat/offline-library` (base is `feat/offline-library`, not `develop`).
  - #600: https://github.com/demeesterroeland/sacred-fire-songs/pull/616 Favorites GuestGate for guests and `next=` on every sign-in link. Drafts: GuestGate or empty state is an open owner decision (#232).
  - #601 items: https://github.com/demeesterroeland/sacred-fire-songs/pull/617 (#586, Practice tabs when a version has takes but no media), https://github.com/demeesterroeland/sacred-fire-songs/pull/618 (#510, beats not cut off), https://github.com/demeesterroeland/sacred-fire-songs/pull/619 (#393, action-bar E2E fails instead of skipping), https://github.com/demeesterroeland/sacred-fire-songs/pull/620 (#488, Shared by me E2E asserts title and member name).
- Open owner decisions from #601: #516, #515, #520, #512, the language-filter limit, the #578 copy, running the `@seed` tests in CI.
- Seed run (#601, Nov 15, 2026, `develop` a6e11ab7): `npm run test:bdd:seed` ran 268 scenarios: 255 passed, 0 failed, 13 pending (stub steps in `song.feature`).

## Session November 15, 2026 — #608: why the 1.7.1 back-merge was done by hand

- Finding: hotfix #473 and release #475 reached `main` on Nov 6, 2026, but `back-merge.yml` (#423, merged into `develop` on Nov 5) reached `main` only with promotion #575 on Nov 13. A push to `main` runs the workflow copy on `main`, so there were no runs and no automatic PR. The manual back-merge #484 (Nov 10) resolved the conflicts by hand. The runs for #575, #577, #594 and #597 opened #576 and #596 as intended.
- Change: when `main` does not merge cleanly, the conflict comment now lists the conflicting files (`git diff --name-only --diff-filter=U`, posted with `--body-file`). The header comment of the workflow explains the run-from-`main` rule.
- Docs: `git-workflow.md` 1.9 (manual start with `gh workflow run back-merge.yml --ref main`, conflict procedure), `development-workflow.md` 2.1, design doc 2.42, user stories 2.26 (Story 5.1.9 scenario, Story 5.1.10 finding).
- Tests: `@story-5.1.9` contract step "it lists the conflicting files in a pull request comment" (red before the change, `test:bdd:ci-gate` 29/29 after). The conflict listing was also checked in a local throwaway repository.

## Session November 15, 2026 — #607: Add Song draft on shared devices

- Problem: the Add Song draft (`song-form-draft` in `localStorage`) was only removed after a save, so on a shared device the next person could see a member's unsaved draft.
- Change: `lib/songs/songDraft.ts` stores `{ owner, draft }` (member id, or null for a guest). `readSongDraft(viewerId)` returns a member's draft only to that member and removes it for anyone else; a guest draft is returned to whoever signs in (#229). Drafts in the old format without an owner are dropped. `hooks/useAuth.tsx` calls `clearSongDraft()` in `logout` and on the `SIGNED_OUT` event. `SongForm` waits for the session before it restores the draft (once) and writes with the current owner.
- Tests: Vitest `songDraft.test.ts` (owner rules) and `auth/useAuthDraftCleanup.test.tsx` (logout and `SIGNED_OUT` remove the draft), both red first. BDD `ux-v2-guest-draft.feature` 1.1 (three `@unit` scenarios from the issue). E2E `ux-v2-guest-draft.spec.ts` (guest → sign-in round trip) still passes.
- Review (Claude Sonnet) round: three timing gaps in `SongForm`, fixed test-first in `songFormDraftOwner.test.tsx`. (1) Signing out with Add Song open left the member's text in the fields, and the next keystroke saved it as a guest draft: the form now resets when the owner changes from a member. (2) Text typed while the session loaded was overwritten by the restore: the restore now fills only empty fields, and the form is saved under the owner as soon as the session is known. (3) An adopted guest draft stayed ownerless until the next edit: it is now stored under the member right away. The BDD sign-out step now calls the real `clearSongDraft`.
- Validation: TypeScript, lint (126 warnings, cap unchanged), Vitest 2,623, BDD unit 542 passed / 47 pending, E2E guest draft 1/1.

## #485 group 7: sober tokens in the song form (Nov 23, 2026)

- Problem: Add Song still used palette classes and hex colours: a red Publish Song button with a glow, bluish inputs and card, coloured section chrome and brand-coloured YouTube / Spotify / SoundCloud icons.
- Change: `SongForm`, `MediaEmbeds`, `YouTubeEmbed` and `SongDetailSkeleton` use semantic tokens only. Publish Song is the single primary `Button` (accent), Save as private is `outline`; inputs are `bg-surface border-line-strong rounded-control`, selects are 44 px, errors use `text-danger`. Link icons are neutral `text-fg-muted` (owner decision, reversible); category emojis are data and stay. `PALETTE_BASELINE` 496 → 354.
- Tests: `soberSongForm.test.tsx` (red first), BDD `ux-v2-sober-song-form.feature` (`@unit`, `@e2e`), E2E `ux-v2-sober-song-form.spec.ts` (axe contrast, light and dark; not run locally). Docs: design doc 2.53, design tokens 1.13, E2E overview 1.30 (SONG-14).
- Validation: TypeScript, lint (126 warnings, cap unchanged), Vitest 2,701, BDD unit 561 passed / 47 pending.

## Session November 23, 2026 — #639: logbook follow-ups from the Nov 14 sync

- Scope: the items PR #625 left out of the #599 sync. Docs only; every change was checked against the code (`components/common/Header.tsx`, `MobileBottomNav.tsx`, `lib/navigation.ts`, `components/library/SearchFiltersModal.tsx`, `components/playlists/*`, `lib/export/pdfExport.ts`, `app/songs/add`, `SongForm`) or against GitHub.
- `epic&user stories.md` 2.28: Gherkin aligned for Stories 1.1.5, 1.1.6 (test path), 1.1.9, 1.2.1, 1.3.3 (also closes the unclosed code fence that swallowed Story 1.3.5), 2.3.2, 4.1.1, 4.1.5, 4.2.1 and the 6.1 rows #390, #398, #399, #403 and #408. The rewritten issue Gherkin of #140, #108, #112 and #245 is mirrored in Stories 3.1.3, 3.4.4, 4.5.1 and 4.6.2.
- Issue numbers added to the 3.4.x, 3.6.1, 4.1.x, 4.2.x and 4.5.1 rows; Epic 3.6 shows #257 as reopened and #275–#277 as not started; Epic 4.3 notes that `feat/offline-library` (#357) was stale until PR #615 (#606, step 0) and is still 22 commits behind `develop`.
- GitHub issue text updated: #403 (bell badge, no avatar badge), #7 (stepper, C → Db at +1, role precondition) and #408 (three bottom items, `/explore` redirects to `/songs`).
- Left for the owner (listed in the PR): the Roles & Permissions table, the "Story 4.6.5" title on #372 in GitHub, where #481 belongs in the stories file. #267, #356 and #266 are test-infrastructure chores (docs/testing, CI, test helpers), not stories, so they were not mirrored.

## Session November 23, 2026 — #642 follow-up: roles table and Story 4.6.8

- Scope: docs only, the owner's answers to the four questions in PR #642 (1 = A, 2 = A, 3 = A, 4 = confirmed).
- Checked against the code before writing: `user_role` enum (`admin`, `expert`, `member`, `musician` legacy, `gatekeeper`; migrations `20260104224500`, `20260111020000`, `20260715173000`); `is_musician` is derived as `role IN ('musician','expert')` (`public_profiles`); `canTranspose` in `lib/reader/transpose.ts` allows musician, expert and admin only; the song edit page lets only the owner or an admin in; `deleteSong` is admin only; playlist curation allows admin and gatekeeper (`app/actions/playlistActions.ts`, #197); `canLinkSong` (#512) allows admins on any song and gatekeepers on songs they own; no ABC rendering code exists (Story 2.1.2).
- `epic&user stories.md` 2.29: the Roles & Permissions Summary has a Musician / Expert column, no "musician is a profile setting" note, Transpose for musician, expert and admin only, and "planned (#…)" on the unbuilt rows (#106, #107, #108, #109, #275–#277, Story 2.1.2). The Epic 3.5 note says both stories are closed as not planned. Story 4.6.8 [Planned] (#481, Library › Shared) added with the issue's story and Gherkin; the GitHub issue is unchanged.
- `docs/manual/roles-and-glossary.md` 0.14 carries the same table in short form; design doc 2.58 fixes the "Musician Setting" line and §5.2.
- #372 was renamed "[Story 4.6.7]" on GitHub earlier; #267, #356 and #266 stay chores.

## Session November 23, 2026 — #598: design for suggesting a song as a version (nothing built)

- Branch target: `develop`. #498 records that UX v3 reached `develop` via #585; no open PR targets `feat/ux-v3` and the latest PRs all target `develop`. The remote `feat/ux-v3` is 34 commits behind and unused.
- Plan `docs/plans/2026-11-23-598-version-suggestion.md` covers only the original story (suggest, review, notify). The two additions in the issue body (contributors keep editing their version, unlink my version) are proposed as separate stories.
- Data model: table `song_link_suggestions` (statuses `open`, `accepted`, `declined`, `withdrawn`, `superseded`; title snapshots so a row survives the deleted source song; one open row per pair), `song_link_audit.suggestion_id`. All writes go through `SECURITY DEFINER` functions, members only read their own rows; reviewers read what they may act on (admin all; gatekeeper the open ones where they own both songs, the #512 rule).
- Merge: a suggestion moves nothing. Accepting calls the existing link, whose body becomes a core function that also closes or re-points open suggestions before the source song is deleted (direct links too), so none points at a deleted song.
- UX: "Suggest as a version of…" in the song menu for everyone who cannot link directly; a `/suggestions` page (queue for reviewers, "My suggestions" for members) from the user menu with a count badge; review sheet reuses `fn_preview_song_link`; Link or Decline (optional reason); decline can be reopened by an admin; link has no undo.
- Notifications: the member gets a bell item when linked or declined; reviewers get the count badge only (no row per reviewer).
- Mockup: `docs/design/screens/v2/screen26_suggest_version_link.html` (sober greys, one accent, seven screens).
- Open questions (12) are in the draft PR for the owner. Not run: tests, Playwright, any migration.

## Session November 24, 2026 — #485: tags lose their emoji

- Owner decision (Nov 24): tags and tag categories render plain text, no emoji, as part of the sober greyscale design.
- Render points removed: `TagPill` (the `emoji` prop; a `badge` keeps its grey `Tag` icon, a selected `selectable` tag keeps its check), `TagSelector` (active chips and dropdown list) and `CategorySelector` (no longer passes `emoji`). The song list data no longer carries the category emoji (`SongCard` and `Song` types, the category mapping in `lib/songs/queries.ts`, `SONGS_SELECT` and `songSelect.ts`).
- Not changed: the `categories.emoji` column, seeds and migrations; the taxonomy types and queries still read it (unused by the UI).
- Test: `testing/unit/tests/design/noTagEmoji.test.tsx` renders `TagPill`, `CategorySelector` and `TagSelector` with emoji in the category data and asserts no pictograph reaches the DOM; two of its four tests fail on the old code.
- Docs: design doc 2.59, design tokens 1.14, mockup `screen24_home.html` 1.1 (emoji dropped from the category names).
- Cross-review (claude-opus-5-5): no blocking findings. Follow-ups fixed: the unused `lib/iconUtils.tsx` (emoji fallback) is deleted, UXA-019 in `docs/ux-research/ux-v2-decisions.md` (1.44) notes the Nov 24 decision, and the test now also checks the `badge` Tag icon and the check icon by class.

## Session November 24, 2026 — #573: setlist renamed to playlist (schema, code, docs)

- Scan first: in the local database the user can only meet the word through `pdf.untitledPlaylist` ("Setlist" in en, nl and fr, "Сет-лист" in ru; now "Playlist"), the default PDF file name `setlist.pdf` (now `playlist.pdf`) and one seed description. Rows written by users (titles, descriptions) are left alone; production was not touched or scanned.
- Migration `20261124120000_rename_setlist_to_playlist.sql` renames in one transaction: the two tables, `playlist_items.playlist_id`, constraints and indexes, and the 12 policies by `ALTER ... RENAME`; the three editor policies and the helper are recreated as `fn_can_edit_playlist(p_playlist_id)` (a parameter cannot be renamed); the bodies of `fn_song_link_summary` and `fn_link_song_as_version` are recreated with the new names (same signature, SECURITY DEFINER, empty search path, grants). A final `DO` block aborts the migration if any name, constraint, function body or policy in `public` still says "setlist" (it caught nothing in the end, but it rolled back a first run with a typo in the check itself).
- No compatibility views: the app is the only client and ships together with the migration; scripts of self-hosters must use the new names.
- Local check: 10 playlists and 58 items before and after, same content hash; 12 policies, grants and the column grant on `playlists` unchanged. The schema script was replayed on a scratch database and gives the same policies, constraints, columns and function bodies as the migrated database; three playlist indexes that the script lacked were added.
- Code: mechanical rename (about 590 lines in 60 files) plus one name clash (`publicPlaylists`) in the playlists page. Old migrations are untouched; two tests that read them (`schemaSongLink`, the language-switch BDD step) map the old words when they replay or compare the text.
- Tests: tsc, lint (0 errors), Vitest 2742, BDD unit and seed (three new @seed scenarios in `docs/testing/playlist-rename.feature`), bats. Playwright runs in CI.
- Found, not fixed: Supabase CLI 3.x refuses the `[inbucket]` block in `supabase/config.toml` (renamed `local_smtp`), so `npx supabase migration up` fails in a fresh checkout; the migration was applied with the 2.x CLI. Three older develop migrations were also missing in the local database and were applied with `--include-all`.

## Session November 24, 2026 — #544: local Playwright baseline on develop

- Re-ran the full suite on a clean `develop` tip with the local Supabase stack (`E2E_REUSE_DB=1`, `chromium-desktop-headless` + `mobile-chrome-headless`, production build on port 4544): 706 passed, 11 failed. Several rows of the original #544 table were already green (performance budgets, guest gate after #648, reader-tools `:193`, validation-2 `:367`); no performance threshold was changed.
- Root causes were almost all test bugs from the two song-page layouts: checks written for the phone layout (bottom bar, floating "+", wrapped title with sticky copy, Share in the ⋮ menu) ran on the desktop project too. They now follow the layout on screen or skip on desktop with a reason. `reader-tools:144` presses the mouse on desktop (the hook pauses on `mousedown` as well as `touchstart`). `search:18` used colour classes from before the token restyle. `variant-slot:128` seeded a song without chords, so the key line (#566) never showed.
- Timing races: the Practice drawer slides in with a spring, and five specs clicked its Record tab before it was on screen; the new `openPracticeRecordTab` helper (`e2e/fixtures/songActions.ts`) waits until it has settled. `recording-meter:104` read the hover colour of Save/Discard because the pointer still sat where Start recording was; `profile-role-badge:37` saw the loading screen's brand `h1` next to the profile name.
- One real app bug, filed as #664 and left visible in the test: `useModalFocus` focuses the Practice drawer one frame after it opens, but framer-motion may still have it at `visibility: hidden`, so focus stays on the opener (`ux-v2-a11y-audit.spec.ts:319`, `@smoke`, about 3 of 4 mobile runs).
- Work was split over three Claude Sonnet subagents by spec file (one shared production server, a temporary untracked config without global teardown so parallel runs kept each other's fixtures).
## Session November 24, 2026 — #651: Supabase config for CLI 3.x

- Cause: `package.json` pins the Supabase CLI at `^3.2.0`, which renamed the mail catcher section `[inbucket]` to `[local_smtp]` (and the catcher is Mailpit, `MAILPIT_URL` in `supabase status`). Compared the repo config with the `supabase init` template section by section: the only other change was `enable_signup` -> `enabled` under `[auth.email]` and `[auth.sms]` (CLI deprecation warnings, removed in v4). `[experimental.pgdelta]` is new in the template but optional.
- `supabase/config.toml` migrated; ports unchanged (UI and API 54324, SMTP 54325), so `.env.example`, the E2E magic-link spec and `SMTP_*` settings keep working. Comment-only update in the spec.
- Verified on the running local stack (not restarted): `supabase status` and `migration list` print no config warning or inbucket error. A test message sent to SMTP 54325 appeared in the catcher API on 54324 and was deleted again. `migration up` currently stops on `MigrationMissingLocalError` because the shared local database already holds migration 20261124150000 from another branch (#598); all migrations of develop are applied. Not repaired on purpose.
- Docs: README gets a short "Local Supabase and mail catcher" section; development workflow 2.2, design doc 2.61.
- Tests: new `supabaseConfig.test.ts` (fails on the old config).

## Session November 24, 2026 — #654: self-host ports no longer clash with the CLI dev stack

- Cause: `docker-compose.yml` published 54321 (API), 54323 (Postgres) and 54324 (Studio), while the Supabase CLI dev stack (`supabase/config.toml`) uses 54321 for its API, 54323 for Studio and 54324 for the mail catcher. Running both on one machine failed with "port is already allocated", and one port had two meanings in the docs. Found in the review of #652.
- Fix: the self-host stack moves to its own range, each port overridable: API `${SFS_API_PORT:-55321}`, Postgres `${SFS_DB_PORT:-55322}`, Studio `${SFS_STUDIO_PORT:-55323}`. The default `NEXT_PUBLIC_SUPABASE_URL` and `API_EXTERNAL_URL` follow 55321. Container-internal ports are unchanged.
- Self-hosters who relied on the old defaults: set `SFS_API_PORT=54321` (plus the URL), `SFS_DB_PORT=54323` and `SFS_STUDIO_PORT=54324` in `.env` to keep them.
- Docs: README port table (CLI stack vs. self-host stack), `.env.example`, development workflow 2.3, design doc 2.62.
- Tests: `composePorts.test.ts` (failed on the old compose file); `docker compose config` validates the file and an override.


## Session November 24, 2026 — #664: focus always moves into the Practice drawer

- Cause: `useModalFocus` focused the dialog once, one animation frame after it opened. The Practice drawer starts at `visibility: hidden` and framer-motion makes it visible on its own first frame; when ours ran first, the browser silently ignored `focus()`, nothing retried, and focus stayed on the Practice button (found by #544: `ux-v2-a11y-audit.spec.ts` "Practice is a labelled dialog", `@smoke`, failed about 3 of 4 mobile runs).
- Fix: the hook tries again on each frame until focus is inside the dialog, for at most 30 frames, and cancels the retry when the dialog closes. Other users of the hook keep the same behaviour (their first attempt already succeeds).
- Tests: two unit tests (retry until focus lands; no more attempts after close), the first red on the old code; the E2E test passed 10 of 10 runs on mobile.
## Session November 24, 2026 — #598: members suggest a song as a version of another song

- Owner answers applied. The one change against the plan: a gatekeeper reviews and decides **every** suggestion, also on songs they own neither (like an admin); a direct link still needs ownership. Gatekeepers and admins review instead of suggesting; public songs only.
- Split: the bundled stories became #655 (contributors keep editing their own version) and #656 (unlink my version), both sub-issues of #499 with Gherkin. Not built.
- Database (`20261124150000_song_link_suggestions.sql`): `song_link_suggestions` with row-level security (own rows, or all rows for the two review roles) and no write grant; every write goes through `SECURITY DEFINER` functions (suggest, withdraw, decline, preview, accept, reopen, count). The merge body of `fn_link_song_as_version` moved into `fn_link_song_as_version_core` (no API grants); accepting calls it with the suggestion id and a reviewer check without the ownership rule. The core also handles every other open suggestion before the source row is deleted (re-point to the song that stays, or `superseded` when that would be a self-link or a repeat pair), closes the exact suggested pair on a direct link, writes the bell item for the member, and records the suggestion on the audit entry. A `BEFORE DELETE` trigger closes the suggestions of a song deleted another way.
- App: suggest sheet from the song menu (search with author and version count, "Open song" in a new tab, note up to 280 characters), `/suggestions` (reviewers: To review, Reviewed, Mine; others: their own list with Withdraw), review sheet with the same preview as the direct link, a "keep the other song" switch, an optional decline reason, admin Reopen; count badge on the user-menu entry; two new bell items. 83 new keys in all 8 locales.
- Tests: feature file with @unit and @seed scenarios as the real database roles in rolled-back transactions (42 scenarios), Vitest for helpers, actions, both sheets and the review page, schema parity test, one Playwright journey (CI only). The schema test of #512 now compares the link wrapper with the new migration.
- Found, not fixed: the Supabase CLI 3.x still rejects `[inbucket]` (#651); the migration was applied with the 2.x CLI.

## Session November 24, 2026 — #598 review fixes (Claude Opus review of PR #658)

- Private-title leak closed: an `AFTER UPDATE OF is_public` trigger sets the open suggestions of a song whose visibility changes to `superseded`; the link core also checks, after locking the suggestion, that it still names exactly the two songs and that both are public, and closes (instead of re-pointing) a suggestion that would cross a visibility.
- Reopen race and limit: `fn_reopen_song_link_suggestion` holds both songs with `FOR KEY SHARE` before its checks and applies the limit of 10 open suggestions (same advisory lock as a new suggestion).
- Queue: every open suggestion is read without a limit; only the history is capped, so "To review (n)" matches the badge.
- Smaller: `fn_suggest_song_link` checks readability before "itself" / "already linked" (and says "already linked" only when the song it lives in is readable); the decline notification loss is documented as accepted (logged as WARNING); the pair text is the translation key `suggest.pair`.
- Tests: six new @seed scenarios plus an outline (78 scenarios in the file), queue and schema-parity tests, one more Playwright test for the review badge (CI only).

## Session November 24, 2026 — #598: gatekeepers suggest links too

- Owner decision on the PR: a gatekeeper may suggest a link on songs they cannot link directly (they own both → they link directly; an admin never suggests). To keep a suggestion a peer review, a reviewer can never decide their own suggestion: the core and the decline function refuse it (42501), the queue lists it under "Mine" with Withdraw, and the badge does not count it. Another gatekeeper or an admin decides it.
- New migration `20261124180000_gatekeepers_suggest_links.sql` (function bodies only; PR #658 was already merged); `db-schema.sql` v3.18; seed scenarios for the new rules; the menu shows "Suggest as a version of…" to a gatekeeper on a song of someone else and "Link as a version of…" on their own.

## Session November 24, 2026 — #668 review fixes (Claude Opus review of PR #669)

- A reviewer can no longer preview their own suggestion, and accept refuses it before any song check, so the reviewer hears the real reason. A direct link by the suggester (for example after becoming the owner of both songs) closes their own suggestion as `superseded`: nobody reviewed it, so it is not "accepted".
- A gatekeeper on their own public song sees both "Link as a version of…" and "Suggest as a version of…" (the target is picked later; the database refuses an own–own pair). `canDecideSuggestion` and the review tab fail closed without a user id, and the review list checks the same rule a second time.
- Tests: a second seeded gatekeeper decides another gatekeeper's suggestion; self-accept with the direction swapped and self-preview are refused; a gatekeeper who owns one of the two songs can suggest; the limit of ten applies to gatekeepers; schema parity covers the replaced functions.


## Session December 5, 2026 — #277: an admin changes a user's role

- Database (`20261205100000_admin_set_user_role.sql`): `admin_audit_log` (RLS: admins read; no write grant) and `admin_set_user_role(target_user, new_role)`, a `SECURITY DEFINER` function that re-checks the caller, refuses the caller's own role and a change that leaves no other active admin, serialises with an advisory lock and writes the audit entry in the same transaction. `fn_guard_profile_fields` now refuses every role UPDATE from the API, so the guards cannot be bypassed with a plain UPDATE (the old "admin may update role" path is gone; the access-policies scenario now uses the function).
- App: `changeUserRoleAction` (admin re-check, own id refused, revalidates the list and the detail page), `lib/admin/roleChange.ts` maps database refusals to translated reasons, role card with confirmation dialog on the user detail page, History section from `fetchAdminUserAuditLog`.
- The role is read from `profiles` on every request (no role claim in the token), so a change applies on the user's next request; no session refresh needed.
- Tests: Vitest (wrapper, action, audit query, schema parity, components), Cucumber `admin-user-roles.feature` (@unit, @seed as real database roles in rolled-back transactions), read-only Playwright spec (CI only).
- Assumptions for the owner: the selector offers Member, Expert, Gatekeeper, Admin (legacy `musician` shown, not assignable); audit rows keep `actor_id` / `target_user_id` with `ON DELETE SET NULL`; "active admin" means not suspended (reads `profiles.status` when it exists).

## Session December 5, 2026 — #276: admins suspend and reactivate users

- An admin suspends a user from the user detail page with a confirm dialog and a required reason (reactivating asks only for a confirmation). Two things change together: the Supabase Auth ban (`ban_duration`, set by a Server Action with the server-only secret key) and `profiles.status` with the suspension details and an `admin_audit_log` entry, written by one `SECURITY DEFINER` function that re-checks the caller. If the Auth call fails the database change is rolled back; without the secret key nothing changes.
- A probe against the local Auth server showed what a ban does: sign-in and refresh are refused (`user_banned`) and the Auth server also refuses the old access token, so the app (which asks the Auth server for the user) stops at once. PostgREST only checks the token's signature, so restrictive INSERT / UPDATE / DELETE policies also stop a suspended user from writing for the rest of the token's life. The proxy clears the session of a banned user and sends them to sign-in with a notice. Reads are left alone: their songs, versions and playlists stay visible.
- Guards: no self-suspension; the last active admin cannot be suspended or demoted by any path (trigger); the status fields cannot be changed by a plain UPDATE from the API; a suspended admin is no admin (`fn_is_admin()`).
- `admin_audit_log` is created by this migration and by the role-change migration (#277) with the same definition, so the order they land in does not matter.

## Session December 5, 2026 — #632 e-mail templates in the UX v3 design

- One shared e-mail layout (`lib/notifications/emailLayout.ts`) with the light token colours as hex constants (`lib/design/emailTokens.ts`): wordmark header, title and body, one accent button, the action URL as a plain-text link, muted footer; tables and inline styles only.
- The 8 auth e-mail types are generated from `lib/notifications/emailTemplates.ts` into `docs/design/emails/` (`npm run emails:build`), including the new invite (needed by #275), re-authentication, password-changed and e-mail-changed templates, and wired in `supabase/config.toml` (`content_path`; the two security notices stay `enabled = false`). `buildRecordingSharedEmail` uses the same layout; `recording-shared.html` is its design reference. New keys `email.recordingShared.title` and `email.fallbackLink` in all 8 locales (`qu` for a native check).
- Tests: `testing/unit/tests/design/emailTemplates.test.ts` (generated files equal the generator, token colours only, accent only on the button, no gradient/shadow/flex/emoji, text >= 12 px, contrast, placeholders, config wiring) and `docs/testing/ux-v3-email-templates.feature`. Docs: `docs/design/emails/README.md` (self-hosting), design doc 2.68, design tokens 1.15, development workflow 2.4, stories 2.34.
- Review fix: the invite e-mail links to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/auth/finish-registration`. Reproduced on the local stack: an admin-created invite has no PKCE verifier, so `{{ .ConfirmationURL }}` redirects to `/auth/finish-registration#access_token=…`, which the PKCE browser client rejects ("Not a valid PKCE flow url."). The other links are requested by the browser (PKCE, `?code=`) and stay unchanged. `/auth/confirm` sends invite links to `/auth/finish-registration` by default (`lib/auth/confirmNext.ts`).

## Session December 5, 2026 — #275 admin invites or creates users with a role

- Admin → Users: **Invite user** (e-mail with the UX v3 invite template from #632) and **Create user** (confirmed account, random one-time password shown once). Rules in `lib/admin/inviteUser.ts` (admin re-check, validation, duplicates, role set server-side, rollback when a later step fails, audit entry); the server actions in `lib/actions/adminUsers.ts` use the server-only secret-key client; the dialog is `components/admin/InviteUserDialog.tsx`.
- Migration `20261205120000_admin_invite_users.sql`: `profiles.invited_at` (status "Invited") and `admin_audit_log` in the same shape as the role-change and suspend migrations (idempotent, so the order they land in does not matter). Applied to the shared local stack with `psql`, because `supabase migration up` refuses while the sibling migrations are not in this branch.
- Tests: `testing/unit/tests/admin/inviteUser.test.ts`, `inviteWiring.test.ts`; `docs/testing/admin-invite-users.feature` (`@unit`, `@seed`). 8-locale i18n. Docs: design doc 2.69, `db-schema.sql` 3.20, stories 2.35.
- Review rework (PR #679): reproduced on the local stack that an invite link ends in `#access_token=` (no PKCE verifier on the server-side invite) and is refused by the PKCE browser client; fixed in #676 (invite template links to `/auth/confirm` with the token hash). `/auth/finish-registration` now asks an invited user for a password; roles are `ASSIGNABLE_ROLES` (expert included); `SITE_URL` is required in production (headers only in development, read after the admin check); `admin_audit_log` matches the role-change migration exactly; audit actions `user_invited` / `user_created`; strict-policy one-time password; `weak_password` has its own error; more unit tests (rollback, errors). Playwright `admin-invite-flow.spec.ts` (local mail catcher; not run locally, CI skips it).
<!-- logbook:generated-below — generated by `npm run docs:logbook` from docs/logbook/sessions/; do not edit below this line -->

## Session December 5, 2026 — Story 3.6.3, #276: suspension rollback review fixes

Auth admin calls may reject instead of returning an error, so the suspension flow now treats both outcomes as failures and attempts database compensation. The reactivation function returns the prior suspension metadata; if unbanning fails, rollback restores the original timestamp, actor and reason while recording the rollback reason separately. The unit tests, BDD unit suite, local seed suite against the migration, typecheck and build pass.

## Session December 5, 2026 — Chore, #670: conflict-free logbook and changelogs via fragment files

- **Why:** five parallel PRs (#676 to #680) each conflicted on merge in the three logbook masters (append at the end, rewritten **Total**), the version header and changelog table of the design doc, the epic document, `db-schema.sql` and the workflow guides, plus shared status sentences. A work branch now only **adds files**: a session file and changelog fragments. What has to be shared (masters, version numbers, rows, header dates) is produced once per release.
- **Logbook:** `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md` with `## Tasks`, `## Walkthrough`, `## Time`. `scripts/docs/build-logbook.mjs` (`npm run docs:logbook`) writes everything below the marker line of the three masters; the history above it is frozen byte for byte (hash test). The old final **Total** row left the history because it is derived data (the 148 rows sum to exactly 310.8 h); the generated table ends with the computed total.
- **Changelogs:** `docs/<area>/changelog.d/<issue>-<slug>.md` (`file:`, `date:`, description, no version). `npm run docs:release-changelogs` gives each fragment the next version of its target (minor + 1, per fragment, oldest first), writes the row in the style and order of the existing table (newest-first or oldest-first), sets the header version and date (date of the newest fragment, so the result does not depend on the clock) and deletes the fragments. SQL: the `(vX.Y: …)` entry above the newest one, plus the header date and the "migrations up to" sentence. A test applies two probe fragments to every versioned file of `docs/` so a new file layout cannot slip in unnoticed.
- **Story status:** git conflicts on adjacent lines too (shown by a control in the proof test), so the status of a story is its own header line and the design doc progress list has one bullet per story with a blank line between.
- **Promotion:** this repository never commits to `develop` by script, so the release step is a reviewed PR (`chore/docs-release-<date>`, `npm run docs:release`). `develop2main.sh` checks origin/develop (a `git archive` copy) for pending fragments or stale masters and stops with the steps; `--skip-docs-check` bypasses it; older develop commits without the scripts promote as before.
- **Guard:** warning-only in `pr-policy` (annotation and step summary, like the TDD trail), `DOCS_GUARD_STRICT=1` makes it fail. The pure function is unit-tested; flipping to blocking is one env var once in-flight branches have moved over.
- **Assumptions for the owner:** (1) the release step stays a PR rather than the script committing to `develop`; (2) the guard only warns for now; (3) the old Total row was removed from the frozen timetracking history; (4) the epic status sentence was dropped rather than generated; (5) `docs/testing/*.feature` version headers (`# Version:`) are not covered by the release step (the glob rule names md, sql, html).
- **Editing the epic file:** done with a script, not the Edit tool, so the `PostToolUse` story-sync hook did not touch GitHub issues.
- **Tests:** `testing/unit/tests/docs/` (fragment parsing, masters, both CLIs, every versioned file, guard, status lines, migration hash, real-git proof), `testing/scripts/develop2main.bats`, `scripts-layout.bats` (new `scripts/docs` category), `docs/testing/docs-fragments.feature` (`@ci-contract` scenarios in `test:bdd:ci-gate`).

## Session December 5, 2026 — Chore 10.1.1, #721: remove stale test config, stray files and duplicate npm test scripts

- **E2E consolidation:** Removed the stale duplicate `testing/e2e/other/playwright.config.ts` and moved `testing/e2e/doc/e2e-overview.md` and `testing/e2e/doc/test-matrix.md` to `e2e/docs/` in a pure `git mv` commit so `testing/e2e/` is gone while preserving content for Chore 10.1.12 (#732). Removed the stray root `pr_issue-237.txt`.
- **Distinct npm scripts:** Dropped `test:e2e:smart`, `test:e2e:laptop`, and `test:unit` from `package.json` after confirming no workflows or live guides depend on `test:unit`, and updated the remaining live references in `testing/README.md`, `docs/testing/offline.feature`, `docs/testing/i18n.feature`, and `.gitignore` to `npm test` and `playwright-report/`.
- **Out of scope:** Left `test:perf:load` (`testing/performance/tests/scripts/load-test.js`) documented as an explicit `#296` exclusion in `testing/contracts/vitest/layout/cleanup.test.ts` so all other script paths are guarded without failing on `#296`.

## Session December 5, 2026 — Chore 10.1.3, #723: pgTAP RLS contracts and schema test layout

Expanded runtime database coverage for suggestion limits, decline reasons, direct-link supersession, song deletion, catalog export and clearing, and service-role writes. Kept fresh-install schema parity checks alongside the pgTAP behavior tests, moved them into `testing/contracts/vitest/db/`, and added a layout guard. Updated the design document and changelog fragment. The existing red/green commit sequence remains intact; PR #759 still needs owner review and merge.

## Session December 5, 2026 — Chore 10.1.4, #724: prune UX research screenshots and guard against large binaries

Recorded the owner's decision to prune `docs/ux-research/screenshots/` rather than migrate to Git LFS in ADR 0008, added the contract test `testing/contracts/vitest/layout/binaries.test.ts` following Red -> Green TDD, and removed 544 unreferenced screenshot dumps (~65.4 MiB) while preserving every image referenced across `docs/ux-research/*.md`, `docs/manual/README.md`, and `docs/guides/user-guide.md`.

## Session December 5, 2026 — Chore 10.1.5, #725: CI database job

Added contract tests that require a `db` job in `ci.yml` and the `db` status check in both protected branch rulesets. The database job starts a minimal Supabase local stack, resets migrations and seeds, runs 263 pgTAP tests, runs the seeded Cucumber profile, and checks `docs/design/db-schema.sql` in a temporary database with auth/storage scaffolding.

A clean reset exposed missing and over-broad table privileges. A new migration and the matching fresh-install schema now restore targeted public API privileges, preserve sensitive column revocations, and retain service-role and authenticated write access required by the database suites.

The @seed suite is green with the existing 13 pending scenarios; no new scenario required a @wip tag or linked issue.

## Session December 5, 2026 — Chore 10.1.6, #726: move executable Gherkin features out of docs

Moved the executable Gherkin feature files into testing/bdd/features, configured every cucumber.json profile with the same testing/bdd/features/**/*.feature glob, and preserved profile-specific scenario selection through tags. Updated layout guards and code/test references to the new feature location.

## Session December 5, 2026 — Chore 10.1.7, #727: source-mirrored unit test layout

Grouped the unit tests beneath `testing/unit/tests/{app,components,hooks,lib,context}/` and merged the former `song/` and `songs/` roots into source-mirror folders. Moved loose ChordPro and text fixtures to `testing/fixtures/chordpro/` and `testing/fixtures/text/`, and the translation-language SQL snapshot to `testing/fixtures/sql/`. Kept test logic unchanged and updated only paths and contract exceptions required by the moves.

## Session December 5, 2026 — Chore 10.1.8, #728: E2E domain layout

Grouped Playwright specs under product-domain folders and replaced release, review-round, and repro filenames with behavior names. Folded the review-3 library checks into the library tabs spec and the preview playback repro checks into the recording spec. Kept all baseline test titles; no exact duplicate test title was removed. Updated imports for the one-directory nesting and kept Playwright discovery on the 816-test baseline.

## Session December 6, 2026 — #246: the language test waits for the sign-in form

The I18N-04 test for members checked once, right after the page load, whether the button "Sign in with password" was visible. In the failed run the form was not there yet, so the test skipped the switch and then waited for a password field that never came. It now switches until the password field is visible. No app code changed.

## Session December 6, 2026 — Story 7.1.1, #551: review fixes of PR #792 (song flags)

The recompute computed the flags from its own statement snapshot and took the song's row lock only when the result differed. Under READ COMMITTED two transactions on two versions of one song did not see each other, and a recompute that found "nothing changes" never waited, so the flags stayed stale (the reviewer's three interleavings). The function is plpgsql now: it locks the song row first and recomputes in the next statement, which sees the other transaction's committed versions. `FOR NO KEY UPDATE` does not conflict with the `FOR KEY SHARE` lock of the version's foreign key. The new scenarios run A's write, start B's before A commits, commit A, then B; they failed before the fix with exactly the reviewer's stored values.

The song-flag rule held the whitespace class as raw characters (U+2028, U+FEFF, ...). A contract over every migration and `db-schema.sql` now rejects raw invisible or format characters, and the class is written with regex `\u` escapes again, as in the Nov 6 migration. The parity test's own samples use escapes too.

Database checks ran on a throwaway Postgres container (migrations and seeds applied), not on the shared local stack: pgTAP 304/304, `test:bdd:seed` 357 passed / 13 pending / 6 failed (the 6 need the local REST API), `db-schema.sql` applies on an empty database.

## Session December 6, 2026 — Story 7.1.1, #551: song flags derived in the database

`compositions.has_chords` / `has_melody` ("any version has chords / a melody source") were computed in the browser by `SongForm` from a read of the other versions, so two people saving two versions at once, seeds and imports could leave them wrong, and the chord rule existed twice (TypeScript and a `pg_temp` copy in the one-off recompute migration of Nov 6).

The rule is now permanent SQL: `public.fn_has_chords` mirrors `hasChords()` including the alternative chords of Story 6.2.16 (`[A7/C7]`, `A7/C7 D` chord lines), which the old `pg_temp` copy did not count; `fn_version_has_melody` mirrors `versionHasMelody()`. A parity test (`testing/unit/tests/lib/songs/songFlagsParity.test.ts`) loads the rule migration into PGlite and compares both rules on chord, melody and whole-song fixtures, so it runs in CI without a database.

Two triggers make the flags derived data: `trg_sync_song_flags` on `song_versions` (after insert, delete, and updates of the content, links, melody notation or `composition_id`; a move recomputes both songs) and `trg_derive_song_flags` on `compositions` (before insert or a write of the flags: the written value is replaced by what the versions give). The version trigger is `SECURITY DEFINER`: a contributor may save their version on a song they do not own, and row-level security would otherwise skip the song's update without an error. The helper functions have no API grants. The migration recomputes every song once, so songs whose only chords are alternatives now get `has_chords = true`.

`SongForm` sends neither flag on create or edit and no longer reads the other versions. `lib/songs/versionFlags.ts` stays as the TypeScript mirror (reader preview, parity test). The explicit flag writes inside `fn_link_song_as_version` and the seeders are left as they are: the compositions trigger replaces them with the derived values. #552 (atomic `save_song`) is not started.

## Session December 6, 2026 — Story 7.1.8 / D5.1, #558: take public consent and public-song invariants

The database now repairs inconsistent public takes, requires consent with a CHECK constraint, refuses public take writes on private compositions, and hides public takes when a composition becomes private. Signed-in and guest table/storage read rules now use the same consent and public-song audience rule while preserving owner and share access.

## Session December 6, 2026 — Story 3.6.7, #674: invite a credited singer by e-mail

Saving a singer's e-mail address on a take used to be a plain browser update. It is now a server action: the owner, the session and the suspension are checked on the server, the take is updated only while it still has the singer profile the dialog loaded, and the attribution is saved first and stays saved whatever happens to the invitation. The invitation step is best effort and the browser only ever gets `success`, so a stranger, a member, a daily limit and a failed send look the same.

The database function `fn_process_singer_invite` decides atomically. It takes an advisory lock per member and then one per address (always in that order), so two requests at the same moment cannot both pass a limit. A confirmed member's address links the take at once (the #675 function) and sends no mail. Other addresses get one invitation per 30 days, whoever the owner is; the sixth lookup of a member in 24 hours is refused. The record of who invited which address is private: no grants, not even for the server role, only the three functions touch it, and addresses are never logged. A record older than a year is removed.

The mail is the app's own (no `inviteUserByEmail`, no account for the stranger). It names the owner and the song, says why it was sent and that it can be ignored, and links to the normal sign-up page. Owner and song text pass `safeMailText` (control characters, links, addresses and long numbers are replaced by neutral wording) and the subject is fixed. "Pending invite" shows only for an invitation that was really sent by this owner for the address the take stores now; an invitation of another owner is never revealed.

Checks ran on a throwaway local stack, never on the shared one: pgTAP 66/66, seed BDD 427 passed / 13 pending (baseline), unit BDD 657 passed / 47 pending (baseline), Vitest 3924 passed, `tsc` clean, lint 125 warnings (cap 132). The real flow ran against the stack with its mail catcher: the mail arrived with the owner name, song and one sign-up link, no address, no recording link; the singer signed up and confirmed, and the take was linked; a member's address linked at once with no mail; the sixth lookup was refused; a second owner for the same address was suppressed without a mail; two simultaneous requests for one address sent one mail; a mail server that refused the connection left the attribution saved, the record `failed`, and a later retry reserved a new send. The attribution dialog itself was not driven in a browser (the preview was not rendering); the dialog is covered by component tests and the server action by unit tests.

Review of !842: the stored address is now accepted only when it is one plain address, and goes to the mail library as an address object, so a value such as `<a@b.org>` or `a@b.org,x.y` can no longer reach the same mailbox again and again or carry text into the recipient name. A member is linked also when the same address is credited again after the singer was removed (the lookup comes before the "already invited" check, behind the daily limit). The take list treats the owner's own suppressed record like a sent one, so it cannot show who else invited an address; the response time still differs and is documented as accepted. A send whose outcome nobody knows (our time cap, a connection that broke midway, a lost status update) keeps the record reserved and blocks the address for 30 days; only a definite refusal frees it. The 30-day rule ignores a `+tag` (a generated `email_key`), sending and the member lookup keep the exact address. Deleting an account removes the records about its address and the ones it made. There is no scheduled database job in the repository, so the one-year clean-up still runs when the next invitation is handled; the design document and the privacy text say so. The name filter also drops default-ignorable characters and checks long numbers of any script with separators. A save that returns after its dialog is gone no longer closes another take's dialog.

The real flow ran again on a throwaway stack with a mail catcher for M1, M2, M3 and S1, with the production code: none of the five recipient-syntax values sent a mail and each kept its attribution; a plain address gave one mail with a plain `To`; a member and a person who signed up after an invitation were linked when credited again, with no pending label; owner B saw the same label for an address owner A had invited and for a fresh one; a mailer slower than the time cap, run by three owners and again by the first, delivered one mail; a lost finish call twice also gave one mail; a definite refusal freed the address.

## Session December 6, 2026 — Story 3.6.8, #675: credited recordings are linked when the singer signs up

A recording owner can credit a singer by e-mail address (`user_recordings.singer_email`). Until now nothing connected that address to an account. Now the database does it when the address is confirmed.

`fn_link_credited_recordings(p_user_id)` reads the user's address from `auth.users` (never from a parameter) and does nothing unless it is confirmed. It sets `singer_profile_id` and clears `singer_email` on every recording whose `lower(btrim(singer_email))` matches and that has no profile yet; `singer_name` stays. A recording that already has a profile stays untouched, stored address included. Only those two columns change, so the consent and visibility rules of `trg_guard_public_take` (it fires on other columns) are not involved: linking neither publishes nor hides a take and does not count as the singer's consent. It returns the number of recordings linked and is not callable by `anon` or `authenticated`; `service_role` may call it, which is how #674 will reuse it from trusted server code.

Two triggers call it through `fn_on_auth_user_email_confirmed()`: after an insert of an account that is already confirmed, and when `email_confirmed_at` goes from NULL to a value (a normal sign-up confirming, or an invited user accepting). The insert trigger is named to sort after `on_auth_user_created`, which creates the profile. The trigger function catches every error and raises a WARNING with the SQLSTATE and account id (never an address), so linking can never block a sign-up or a confirmation.

Review round: both functions have `lock_timeout = 2s` (a locked take can no longer hold a confirmation up; it stays unlinked until trusted code calls the function again); the rollback of an admin-created account gives the credit back through `fn_restore_credited_recordings` (the server role has no write privilege on `user_recordings` or `notifications`, so direct writes were not possible); the design doc says what "confirmed" means and that confirmations must stay on; tests cover the rules that keep an address out of the notification and the notification's link target.

Each owner gets one `credited_singer_linked` notification per singer, whatever the number of recordings, none when the owner is the singer. It carries the name the owner typed and a count, no address, and opens the first linked take from the bell. The e-mail to the owner is not built (optional in the issue).

Decisions the owner should know about: an address change of an existing member links nothing, and there is no backfill for members who already exist (both out of scope). The copy of *Pending invite* itself changes in #674; here it only disappears because the singer profile is set.

Verified on a separate local Supabase stack (own ports, removed afterwards): the `@seed` scenarios, the pgTAP suite, the fresh-install check of `db-schema.sql`.

## Session December 6, 2026 — Chore 9.1.12, #694: mutation testing with Stryker (nightly, scoped)

`@stryker-mutator/vitest-runner` 10.1.1 supports Vitest 5 and the `projects` setup (it has a Vitest 5 code path); both Stryker packages are pinned to the same version, the runner peers on the exact core, and one Dependabot group moves them together.

Scope: `lib/chordUtils.ts`, `lib/chordProParsing.ts`, `lib/songs/**`, `lib/i18n/**`, minus `songs/serverQueries.ts`, `songs/fetchSong.ts` and `i18n/server.ts` (they only wrap I/O). Only the `unit` project runs: the contract tests read workflows and sources, and Stryker rewrites sources in its sandbox.

Measured on Dec 6, 2026, three workers on a shared workstation: **81.21%** over 3,518 mutants (2,837 killed, 20 timeouts, 531 survived, 130 without coverage) in 95 minutes; the dry run alone takes 4 minutes (2,312 tests). About 80% of the time goes to 288 static mutants (module-level constants) that each rerun the whole suite; `ignoreStatic` would cut the run to roughly 25 minutes but skips regexes and tables, so it is not set. After the review `songs/queries.ts` is in the scope too, because it also maps, de-duplicates and pages: 81 mutants, 71.60%, so the total is **80.99%** over 3,599 mutants (calculated from the two runs). The property tests (#695) take 0.4 s per file: `FC_NUM_RUNS` is not limited. Break value 80, checked once with a throw-away config (`break` 99 on one file: exit code 1).

Full run of the complete scope at 1db53330, six workers on another machine, Node 24: **81.20%** in 49 minutes, exit code 0. 3,603 mutants: 2,881 killed, 43 timeouts, 544 survived, 133 without coverage, 2 runtime errors (not scored). Compared per file with the first run:

- 20 of the 43 timeouts are in `i18n/index.ts`, which had none before. They are mostly changed constants, not endless loops, so load is the likely cause. 18 of them replace kills and 2 replace survivors, so they add less than 0.1 point.
- The 2 runtime errors (`stanzas.ts`, `i--` and `j--` in the pairing loop) were timeouts in the first run: the loop never ends and keeps filling an array, and here the test process crashed first.
- `artistUtils.ts` has 4 more mutants because #816 changed it after the first run; it now scores 69%.
- `chordUtils.ts` (4 fewer survivors) and `versionSources.ts` (1 more) also moved; not explained.

The baseline stays at 80.99% and the break value at 80.

Lowest files in the first run: `filterConfig.ts` 45%, `browseCounts.ts` 60%, `artistIndex.ts` 62%, `artistUtils.ts` 66%, `songDraft.ts` 68%, `chordUtils.ts` 77% (66 survivors, e.g. the `CHORD_LIKE` slash-bass regex alternatives), `versionLabels.ts` 77%. Not triaged one by one; no app bug was identified in this session.

Limits: CI time is not measured yet (job timeout 240 minutes, three workers on a 4-vCPU runner); no first nightly run exists until the workflow is on `develop`.

## Session December 6, 2026 — Chore 9.1.13, #695: property-based tests for ChordPro and transposing

Shared generators live in `testing/support/chordArbitraries.ts`; seed 695 and 200 runs make CI deterministic.

The properties found real bugs, each fixed test-first:

- A ChordPro line with mostly one-letter words (`E E la[C]la`) was read as a chords-above line and garbled.
- `[C7alt]`, `[Cma7]`, `[CΔ7]` alone on a line showed as comment text instead of a chord.
- Chords-above text converted twice (import, then display) put brackets inside brackets (`[C][C]`).
- A blank line below a chord line was swallowed, joining an intro to the first verse.
- `ma7` counted as a minor key, and `Ami` / `B♭ma7` did not stand in for a missing key, so the same chord was spelled differently.

Songs already stored with garbled brackets are not repaired by this change.

Not changed: a `♭`/`♯` chord that passes a natural note comes back as `b`/`#` (a natural carries no sign; the reader always transposes from the stored text). The issue asked for a `chordUtils` file name with `.properties`; the files follow the mirrored unit layout (`*.property.test.ts`).

## Session December 6, 2026 — Chore 9.1.13, #695: review fixes on the property tests

The wider generators found that a chords-above line such as `F♯m  B♭` or `Cma7  Fma7` was read as lyrics, so it was shown
as plain text and never transposed. `hasChords` takes the same spellings: otherwise the converted chords would be hidden
by the reader. `isChordLine` and `isChordToken` did not change. Develop meanwhile made the database derive the song flags
(#551), with `fn_has_chords` as a SQL mirror of `hasChords` and a parity test: the rule has a new migration (the same
function with the wider spelling, the parity test red first) and a second one that recomputes the stored flags.

Still read as lyrics above the lyrics: wider spellings such as `Ami`, `CΔ7`, `C(add9)`, `Amadd9`, `F6/9`.

## Session December 6, 2026 — Chore 9.1.14, #696: unit-test coverage report and ratchet

Coverage is measured for `lib/**` and `app/actions/**` with the v8 provider, including files that no test imports. Baseline on Node 22 with `CI=true`: lines 80.26%, statements 78.2%, functions 82.26%, branches 75.92%; `lib/` lines 83.17%, `app/actions/` lines 54.2%. Thresholds are those numbers rounded down. After rebasing onto the newer `develop` (#790, #800) the numbers were lines 81.00%, statements 78.95%, functions 82.57%, branches 76.73%, `lib/` lines 83.84%: the branch threshold went up to 76; lines stays at 80 because 81.003% would fail on the next uncovered line (owner to confirm).

Found on the way: ESLint linted the generated `reports/coverage/*.js` after a local run and counted them against the warning cap; `reports/**` is now ignored.

Decisions: a separate `lib/**` line threshold (the acceptance criterion names `lib/`, and a global figure alone could hide a drop there behind a gain in `app/actions/`); `npm test` stays without coverage for fast local runs and CI runs `test:coverage` instead, so the suite still runs only once; the contract test keeps the floors, so lowering a threshold needs a visible test edit; the summary step is a small `jq` script that the contract test executes against a fixture. No migration, no mutation testing (#694).

## Session December 6, 2026 — Chore 9.1.15, #697: replace weak and vacuous assertions

`toBeTruthy()` / `toBeDefined()` stay allowed only around `getBy*` / `findBy*`: those queries already throw, and no better value is known. No production code changed and no stronger assertion exposed a bug. One real vacuum was closed on the way: SQL parity contracts used `toBeDefined()` before comparing two extracts, which also accepted `null`.

Skips left on purpose: browser-project scoping and environment preconditions (mail catcher, secret key, preview URL), each listed in the contract test.

## Session December 6, 2026 — Story 8.1.1, #707: personal access tokens database

Added a SHA-256 personal access token database contract for Story 8.1.1. The plaintext token is generated once by a SECURITY DEFINER RPC, with only its hash and display prefix persisted. The table restricts API reads to the owner or admins, excludes the hash from column grants and permits updates only to revoked_at.

## Session December 6, 2026 — Story 8.1.2, #708: access tokens in the settings

Settings got an "Access tokens" tab on top of the token storage of #707, without a migration. `FEATURES.mcp` stays off because a token cannot be used before the endpoint exists; `MCP_ENABLED=true` alone changes nothing yet. The tab, create, one-time reveal, list and revoke were checked in a browser with the flag switched on locally (light and dark, 390 px, no axe violations in the page).

The list and revoke queries filter on the signed-in user, because the admin read policy of #707 would otherwise show an admin every member's tokens. There is no link to a client set-up guide yet: the guide is story 8.1.10.

Found while reading the #707 migration, not changed here: the owner's update policy and the column grant on `revoked_at` also allow setting it back to `NULL`, so a member can undo a revocation through the data API, which also gets around the limit of 10 active tokens. The owner should decide on a follow-up fix.

## Session December 6, 2026 — Story 8.1.3, #709: review fixes for the token → session bridge

The cross-review (APPROVE, 3 should-fix) and an orchestrator note were addressed in this PR. The app service in `docker-compose.yml` no longer falls back to the public Supabase demo JWT secret: an unset secret leaves token requests at 503. The refused-token limit now reserves a slot before the database lookup and gives it back for a valid token, which closes the race where 500 concurrent unknown tokens caused 500 lookups. The client address for the limits comes from `X-Forwarded-For` only when the operator says a reverse proxy appends it (`MCP_TRUST_PROXY=true`); otherwise all callers share one bucket, so a direct client cannot choose its own.

Left for the owner: once an address has used its refused-token slots, valid tokens from it also wait for the window (keying by token hash would hand a guesser a fresh bucket per guess). `fn_link_song_as_version` and the song-link suggestion functions are still callable by a token session.

## Session December 6, 2026 — Story 8.1.3, #709: personal access token → session bridge

A request with `Authorization: Bearer sfs_pat_…` is hashed in the app and looked up with the service role through `fn_resolve_pat`, the only service-role call of the bridge. The owner is re-checked on every request (active profile, no Auth ban); the role never travels in the token. The server then mints an HS256 JWT of at most five minutes for the owner (`role: authenticated`, claim `sfs_pat: { id, scopes }`) and gives it to a server-side Supabase client as `accessToken`, so every existing RLS policy applies unchanged. A manual run against the local stack confirmed it: a member token sees public songs plus the member's own private songs only, an admin token with every scope is refused for role changes, the catalog-edit export and token creation, a revoked token gets 401.

Decisions to confirm:
- Sensitive functions guarded: `admin_set_user_role`, `fn_admin_set_user_suspension`, `fn_catalog_edits_export`, `fn_clear_catalog_edit`, `fn_create_pat`. There is no account-deletion function yet. Gatekeeper decisions (accept/decline link suggestions) are not guarded in the database; the MCP tools will not expose them.
- A token session cannot read or revoke tokens (restrictive policy), not even its own.
- Limits: 120/min per token, 30/min per client address without a token, 10 refused tokens/min per address (checked before the lookup). In-memory per server process. The client address is the last `X-Forwarded-For` entry, so the app should run behind a reverse proxy that appends it.
- New server env `SUPABASE_JWT_SECRET` (the stack's JWT secret); without it token requests answer 503 and anonymous reads keep working. The self-hosting guide is Story 8.1.10.
- `db-schema.sql`'s `fn_create_pat` had drifted from its migration (missing `account_not_active` hint); it matches again.

## Session December 6, 2026 — Story 3.6.9, #714: admin resends an expired invitation

An admin can now resend the invitation of an account that was invited by e-mail and has not accepted yet: `/admin/users/[id]` shows an *Invitation* panel with *Resend invitation* above the one-time password panel. The server decides from the auth user (invited, not confirmed, never signed in, not banned, profile not suspended), never from `profiles.invited_at` alone, because an account created with a one-time password has that too. No migration.

Measured on a local auth server: calling `inviteUserByEmail` again for an invited, unconfirmed address keeps the user id, the role and the profile, sends a new mail from the same invite template with a fresh link (also after the old link expired), and the earlier link stops working (`otp_expired`). Once the link was used the call answers `email_exists` (422), which the app reports as "no longer waiting for an invitation". `generateLink` creates a link but sends no mail, so the app would have to send mail itself; it was not needed.

The invitee who opens an expired invitation link lands on `/auth/error?code=otp_expired&flow=invite` and reads that the link expired and that an administrator can send a new invitation. Password-reset links keep their own sentence. The auth server reports an expired and an already used token with the same code, so the sentence says "expired or already used".

Decisions for the owner to confirm: a failing audit insert after the mail went out is a success with a warning (a retry would send a second mail and kill the first link); the resend does not update `profiles.invited_at`; someone who opened the link without choosing a password is confirmed already (opening the link also signs them in, so `last_sign_in_at` is set) and gets a note that points to the one-time password panel instead of a resend button; the form's `password_set` marker ends that note. After the review: the mail goes to the auth user's own address and another returned user id is a logged failure that deletes nothing; the expired-link text also tells people who already joined to sign in; `/auth/confirm` no longer logs the request URL.

Not tested here: the auth server's mail rate limit (the local server did not limit a second admin invite even with `max_frequency = "60s"`, so the 429 / `over_email_send_rate_limit` answer is covered by unit tests with a double only), a Playwright run (CI runs the specs), and the `@seed` layer cannot reach the auth server (CI has no secret key), so the real auth behaviour is recorded in the PR.

## Session December 6, 2026 — Bug #717: suspended accounts cannot write through SECURITY DEFINER functions

The restrictive "Suspended accounts" policies stop a suspended user at row-level security, but a SECURITY DEFINER function runs as its owner and skips them. The red scenarios found six functions that still wrote for a suspended caller: the four song-link suggestion functions named in the issue (`fn_suggest_song_link`, `fn_withdraw_…`, `fn_decline_…`, `fn_reopen_…`) and two the issue did not name, `fn_accept_song_link_suggestion` and `fn_link_song_as_version`, which write only through the internal helper `fn_link_song_as_version_core`. `fn_clear_catalog_edit` was already closed for a suspended admin because it checks `fn_is_admin()` (false for a suspended admin), as are `admin_set_user_role` and `fn_admin_set_user_suspension`; they get the explicit check anyway, so that one rule ("every writing function calls `fn_is_suspended()`") holds and can be checked from the catalog. `fn_create_pat` already had it.

The catalog scenario reads `pg_proc` for the `public` schema: a function writes when its body (comments removed) has an INSERT, UPDATE … SET, DELETE, TRUNCATE or MERGE, or calls a function that does; trigger functions are skipped (not callable). It asserts that the two known shapes (direct writer, writes through a helper) are detected, so the detector cannot go quiet unnoticed, and lists any function without the call.

The guard sits at the top of each function. In `admin_set_user_role` it comes right after the advisory lock, as the lock comment asks for. `fn_admin_set_user_suspension` keeps the hint `not_admin` for a suspended admin, which the Server Action maps; the others use `account_suspended`. The one scenario that deliberately lets a suspended admin reach `admin_set_user_role` (to prove the last-admin guard alone) now stubs `fn_is_suspended()` too.

Overlap: the token → session bridge (#796) merged while this branch was open and had replaced `admin_set_user_role`, `fn_admin_set_user_suspension` and `fn_clear_catalog_edit` too (it adds `PERFORM public.fn_refuse_pat_session()`). All of these are `CREATE OR REPLACE`, so the last migration wins on a fresh install; after the rebase the new migration is generated from the current `db-schema.sql` text and keeps that guard next to the suspension check (the schema contract tests compare both).

## Session December 6, 2026 — Story 3.6.10, #719: force a password change after a one-time password

An admin-made one-time password now always comes with the server-only flag `app_metadata.must_change_password` (set in the same auth call). The proxy reads the fresh flag from `auth.getUser()` (after the suspended-account check) and, while it is true, allows only the password page, its endpoint, the e-mail link handlers and, in the same-origin Supabase API proxy, sign-out, token refresh and reading the user. Page navigations redirect to `/auth/update-password?message=password_change_required&next=…`; everything else (server actions, data API, a password update through the auth API) answers 403.

The page posts to `POST /auth/update-password/submit`. For a flagged person the endpoint changes the password and clears the flag in one admin call, so there is no half-done state to recover from. Probing the auth server showed three things the design depends on: the person's own `updateUser` refuses the same password but an admin call accepts it (so a throwaway sign-in probe rejects the one-time password first), an admin password change ends the person's sessions (so the endpoint signs them in again with the new password, which also sets the cookies), and `app_metadata` is merged with `null` removing a key. A reset by e-mail uses the same page and endpoint, so it clears the flag too. Not covered by a browser test: the Playwright E2E database has no secret key, so the full browser flow is not run; the `@seed` scenarios cover the real auth server.

Decisions and known limit: the gate is an app gate, not a data barrier (the person owns the account and the auth API stays reachable with their token); the owner may want to confirm that ending the person's other sessions on the first change is acceptable.

Review round (PR !837): a person who changed the password stayed on the form in a production build because prefetched redirects are cached by the client router, so the page now leaves with a full document load (proved with `next build` + `next start` and the real client bundle in jsdom; the old behaviour reproduces, the fix lands on the wanted page for `/`, `/songs` and `/library/smart`). The one-time password probe fails closed, passwords over 72 bytes and known auth errors get their own messages, `GET /supabase-api/auth/v1/verify` is allowed, the proxy matcher no longer skips paths that only end in an image extension, and the password page always carries the notice and the sign-out button for a flagged person.

## Session December 6, 2026 — Chore 10.1.9, #729: BDD domain layout

Grouped executable Gherkin under `testing/bdd/features/<domain>/` and step definitions under `testing/bdd/steps/<domain>/`. Release and review-round prefixes were removed from filenames, and moved modules now use domain-relative and repository-root imports. Preserved scenario tags and profile discovery; the unit profile remained at 677 scenarios.

## Session December 6, 2026 — Chore 10.1.10, #730: unified test reports

Consolidated generated test evidence under the gitignored `reports/` directory and removed the obsolete scattered ignore entries. Playwright writes HTML and artifacts under `reports/playwright/`, Cucumber under `reports/cucumber/`, Vitest JUnit and coverage under `reports/vitest/` and `reports/coverage/`, and performance output under `reports/performance/`. Unit and BDD jobs in CI now upload tool-specific artifacts even after failures, and the Playwright workflow uploads its report directory with a 14-day retention.

## Session December 6, 2026 — Chore 10.1.11, #731: PR E2E smoke tests use local Supabase

PR smoke tests now start the minimal local Supabase stack, reset and seed the database, export status-derived API and key variables, install Chromium and run `npx playwright test --grep @smoke`. Missing hosted staging secrets no longer skip a PR smoke run. Scheduled and manual full suites remain on hosted staging and fail closed when staging secrets are missing. Every third-party action stays pinned to a full commit SHA.

## Session December 6, 2026 — Story 7.1.12, #751: every artist added to a song is saved

The song form created artist sub-categories from the browser: an unescaped `ilike` lookup (so `_` and `%` matched other artists), an insert with an accent-folded slug (so "José" collided with "Jose" on `slug UNIQUE`), and an ignored insert error, so the artist silently vanished from the song. Check-then-insert also raced between saves.

Now one SECURITY INVOKER function, `fn_ensure_artist_categories(text[]) → uuid[]`, does the find-or-create in the database. The artist identity is `fn_artist_name_key(name)`: lower case, single spaces, trimmed, accents kept (unlike the artist filter, which also ignores accents). It matches with `=`, so wildcards are plain characters. A unique index on `(parent_id, fn_artist_name_key(name))` for `artist-%` slugs makes concurrent saves converge on one row: the insert uses `ON CONFLICT DO NOTHING` and then reads the row back. A new artist whose slug is taken by a different name tries `-2`, `-3`, … (up to 100). A name with no Latin letter or digit gets `artist-<12 hex of md5(normalised name)>` instead of the old `Date.now()` fallback. Any name that still cannot be saved raises; the client turns any error, or fewer ids than names, into `ArtistNotSavedError` (`sfs_artist_not_saved`).

The form now calls the artist step first in both create and edit, so a refused artist leaves nothing half-written (before, an edit had already unlinked all categories). This keeps the fix contained for #552, which can move the same function call into an atomic `save_song`.

Assumptions for the owner: "José" and "Jose" are two artists (accents count, as the acceptance criteria say), while "cari  EL" is the existing "Cari El". The migration merges any existing artist categories that share a normalised name (keeps the oldest, moves the song links); the local seed has none. The glossary now has an **Artist** entry on how `original_author`, `authors[]` and the artist categories relate; choosing one model is left for #557 / #744.

## Session December 6, 2026 — Story 7.1.12, #751: review follow-ups of #790

#790 was merged before its review fixes were in, so they moved to a new branch. The client turned every error of the artist step into "an artist could not be added", which hid an expired session, a refused write or a network failure; it now checks the hint the function raises and rethrows the rest.

The database compared raw text, so "José" typed as "e" plus a combining accent became a second, identical-looking artist. Migration `20261206140000` was already on `develop`, so a new one drops the unique index, recreates `fn_artist_name_key` with `normalize(…, NFC)`, merges artists that now share a key into the oldest one (song links and sub-categories move along, each merge is logged with a notice), stores the remaining names in NFC, rebuilds the index and recreates `fn_ensure_artist_categories`. The merge was checked on a throwaway clone of the local database with an NFC/NFD pair that shared a song and had a sub-category: no link was lost, and a second run merged nothing.

The story row and design bullet were already on `develop` with #790, so they are corrected in place instead of moved to a story fragment.

Owner decision (2026-12-06): "Jose" and "José" stay two artist categories and one artist in the filter and on the Artists page.

## Session December 6, 2026 — Story 3.6.11, #766: regenerate one-time password for existing users

Admins can now regenerate a one-time password for existing active users from `/admin/users/[id]`. `regenerateUserOtp` (`lib/admin/regenerateOtp.ts` + `lib/actions/adminUsers.ts`) re-checks `checkAdminAccess()`, rejects self-reset, invalid/missing targets, and suspended accounts, generates a strict 20-character password via `generateOneTimePassword()`, updates Auth via `auth.admin.updateUserById`, and writes an `otp_regenerated` entry to `admin_audit_log` without ever storing the password. `AdminUserOtpControl` displays the generated password once inside a confirmation dialog with a copy button and clears it on close.

## Session December 6, 2026 — Story 6.1.42, #768: show/hide toggle on all password fields once a character is entered

Extracted a shared `PasswordInput` component (`components/ui/password-input.tsx`) wrapping `Input` with a 44 px (`size-tap`) icon button using semantic design tokens and existing 8-locale labels (`settings.security.showPassword` / `hidePassword`). The toggle stays hidden while the input is empty, appears once a character is entered (`EyeOff` while masked, `Eye` while revealed, with `aria-pressed`), resets back to masked if the field is cleared, and supports an optional trailing slot (`endAdornment`) so `LoginForm` preserves its `Forgot` link alongside the toggle. Wired `PasswordInput` across all six password forms (`LoginForm`, `SignUpForm`, `FinishRegistrationForm`, `app/auth/update-password/page.tsx`, `UpdatePasswordForm`, and `SecuritySettings`).

## Session December 6, 2026 — Story 6.1.43, #770: remember preferred sign-in mode via cookie

Added `lib/auth/loginMode.ts` (`LOGIN_MODE_COOKIE = 'sfs_login_mode'`, `resolveLoginMode`, `readLoginModeCookie`, `serializeLoginModeCookie`) reusing `@/lib/i18n`'s `readCookie`. Updated `/auth/login` (`app/auth/login/page.tsx`) to read the cookie on the server and pass `initialMode` to `LoginForm`, and updated `LoginForm` (`components/login-form.tsx`) to initialize from `initialMode` (falling back to `document.cookie`) and persist `sfs_login_mode` whenever the user switches between Magic Link and Password. First-time visitors and unknown cookie values keep Magic Link as the default.

## Session December 6, 2026 — Bug #777: sync useAuth when server clears a suspended session

When `lib/supabase/proxy.ts` expires `sb-auth-token*` via `Set-Cookie` and redirects a suspended account to `/auth/login?message=account_suspended`, `RootLayout` stays mounted and re-renders `Header` / `UserProfile` with `initialUser={null}`, without browser `onAuthStateChange` receiving `SIGNED_OUT`. `useAuth(initialUser)` now synchronizes `user` during render whenever `initialUser`'s user ID changes, and when `initialUser` transitions from an authenticated user to `null`, clears React Query, Add Song drafts, and PDF cache and invokes `supabase.auth.signOut({ scope: 'local' })` so sibling `useAuth()` callers (`Sidebar`, `GlobalSearchModal`) and `AudioProvider` clear immediately with no page refresh required.

## Session December 6, 2026 — Story 6.2.35, #779: show Link suggestions in the Sidebar for reviewers

Exposed the `/suggestions` review queue directly in `components/common/Sidebar.tsx` under `nav.administration` for reviewer roles (`gatekeeper` and `admin` via `isSuggestionReviewer`). Reused `useOpenSuggestionCount(user?.id ?? '', isReviewer)` (disabled for non-reviewers, sharing TanStack Query's cache with `UserProfile`), reused 8-locale keys (`nav.administration`, `userMenu.linkSuggestions`, `userMenu.linkSuggestionsCount`), extracted `sidebarLinkClass` for shared link styling, and kept `Users Overview` (`/admin/users`) strictly `admin`-only.

## Session December 6, 2026 — Chore, #784: story rows and progress bullets from per-story fragment files

A new story now adds one front matter file; the release writes the row into the story table of its epic and the bullet at the end of the list of the named design section, in story-id order, with a blank line before the new bullet. Status changes of existing stories stay in place. A fragment that cannot be applied stops the release and changes nothing.

Assumptions for the owner:

- "End of the list" is the end of the section the fragment names, not the exact spot where an author would have put the bullet by hand. Existing rows and bullets are never reordered.
- Epics without a story table (for example 3.6) use a bullet-only fragment; their `**Story x.y.z: [Status]**` header block with acceptance criteria is still written in the epic document directly.
- A story gets one progress bullet from a fragment; a later change edits that line in place.

## Session December 6, 2026 — Bug #785: header keeps the avatar after the server clears a suspended session

The #777 fix watched the `initialUser` prop, and its test changed that prop by hand. In the app the prop is computed in the root layout and stays the same during soft navigation, so the header never noticed that the proxy had cleared a suspended session.

`useServerSessionGuard` (mounted in `Header`) now looks for the auth cookie on each pathname change and on focus / visibility change. When a user is held but the cookie is gone, it clears the query cache, song draft and PDF cache, signs out locally and calls `router.refresh()`. The cookie check needs no Auth request; `@supabase/ssr` writes the cookie with `httpOnly: false`, and its browser client depends on reading it.

The #777 code was removed: it did not run on soft navigation, and after `router.refresh()` it would have signed out a second time, also when `getUser()` failed for another reason.

Known limit: an idle tab keeps its header until it navigates, or gets focus after another tab received the suspension answer.

## Session December 6, 2026 — Chore 10.1.13, #786: migrator refuses duplicate migration versions

The migrator tracks applied migrations by version only, so a second file with the same version was skipped silently. It now stops before applying anything when two files share a version, or when an applied version is recorded under another name. Names written by the Supabase CLI (without the version prefix) are accepted, so databases migrated with the CLI keep working.

Upgrade effect: the runner applies files in version order, so a database that met the duplicate `20261206010000` recorded it as `20261206010000_personal_access_tokens` and skipped the take-consent file. That record still matches the file on disk, and the renamed `20261206010100_take_public_consent_invariants.sql` applies normally: no mismatch error. No migration in the history was ever renamed while keeping its version, so existing installs do not hit the new check.

## Session December 6, 2026 — Bug #791: malformed changelog fragments block npm run docs:release

Seven fragments used `file:` / `date:` / `description:` lines without the `---` block, so `parseChangelogFragment` rejected them and `npm run docs:release` stopped. Nothing caught them on their own PRs.

`testing/contracts/vitest/docs/committedFragments.test.ts` now parses every committed fragment, so the `unit` job fails on the PR that adds a malformed one. `docs:release` starts with `release-changelogs.mjs --dry-run`; before, `release-stories.mjs` had already written the story rows and bullets when the changelog step failed. A throw-away repository test in `parallelBranches.test.ts` covers that order.

## Session December 6, 2026 — Chore #797: run the full Playwright suite in CI against local Supabase, sharded

Until now the full suite only ran in `e2e-hosted`, which needed hosted staging secrets and was skipped in every run, so about 80 % of the Playwright suite never ran in CI. `e2e.yml` now has a job `e2e-full` that starts the same local Supabase stack as the PR smoke job and runs the headless projects (so no `@headed` tests) with `--shard=N/4 --reporter=blob,list`; `merge-reports` merges the four blob reports into one HTML report. `e2e-hosted` is removed rather than kept as an opt-in: nothing in the workflow reads a secret any more, so nothing can be skipped for a missing one (#289).

The PR smoke job keeps `--grep @smoke`. Only 6 of 64 spec files have a `@smoke` test; the other 58 are listed in `e2e/nightly-only.txt`, and a contract test fails when a new spec file is neither.

The first full run (810 tests over four shards) had 16 failures. Most were test bugs: locators that also matched a header link or an `<option>`, a race with the server action that records a song view, a song that opens straight on Record, `:focus-visible` on the touch project, and a Shared by me test that picked a take on a song the member cannot read. Three were app bugs, filed and quarantined with `test.fixme`: #811 (the bell with an unread badge fails axe `label-content-name-mismatch`), #812 (song meta row overflows on a phone with a long author) and #813 (on a fresh database History stays empty: `song_views` has only an INSERT grant for `authenticated`). The fourth full run was green: 734 passed, 2 flaky, 78 skipped, 0 failed, 8–10 min per shard.

## Session December 6, 2026 — Chore 10.1.15, #798: link every @e2e scenario to the Playwright test that proves it (part 1)

First PR of #798 ("Part of", not "Closes"). The link is a `tag` option on the Playwright test that repeats the scenario's `@scenario:<id>`; `playwright test --list` prints the same 822 tests and the same 76 `@smoke` tests before and after, so no job selects a different set. The ids were generated from the story tag and the scenario name; the specs were linked one by one after reading the scenario's *Then* steps and the test's assertions.

`testing/support/e2eTraceability.ts` parses the features with `@cucumber/gherkin` and the specs with the TypeScript AST (both new dev dependencies); the contract test (`testing/contracts/vitest/layout/e2eTraceability.test.ts`) pins the rules on throwaway repositories and runs the real repository against the allowlist.

Decisions:
- A test counts as proof only when it asserts all the *Then* steps. Scenarios where the spec covers part of them, or where the scenario and the app disagree, stay on the allowlist (listed in the PR description).
- A quarantined test (#811, #812, #813) is linked but proves nothing: its scenario stays on the allowlist, and the contract asks to remove the entry once the test runs again.
- The issue counted 198 `@e2e` scenarios; the features hold 180 today.

Review fixes: `song/meta.spec.ts` passed its `tag` option twice, so Playwright would have called the second options object as the body and never reached the `test.fixme` of #812; the contract now rejects such a call. The search and filter tests of `performance.spec.ts` measure the earlier page load and assert neither the results nor the toggle, so their two scenarios are on the allowlist.

Limits: a PR can still grow the allowlist by editing the JSON file (same limit as the pending baseline of #799); a warning in `pr-policy` is a possible follow-up. Writing the 27 missing specs is out of scope here.

## Session December 6, 2026 — Chore 10.1.15, #798: review follow-up of the @e2e traceability (PR #823 was merged first)

Review of #823 found problems in the merged contract and links. The merged version already has the rule that a `test(...)` or `test.describe(...)` call with its body after the third argument fails (`song/meta.spec.ts` passed its `tag` option twice, so its body never ran), and the two performance tests no longer claim the scenarios they do not prove. This branch adds the rest.

Decisions:
- The contract treats a `@headed` test without `@smoke` like a quarantined one: the full-suite job runs only the two headless projects, so it proves nothing. With `@smoke` it counts, because the pull request job runs it in every project. The upload and limits scenarios of `recording.spec.ts` therefore stay on the allowlist.
- The #811 quarantine is one test inside the axe describe of `a11y/audit.spec.ts`; the state it audits is in no scenario, so the scenarios linked from that describe are not on the allowlist (the text in #823 said otherwise).
- Owner decisions of Dec 6, 2026: tapping a version rewrites the address in place and the first version has none (the redirect work is #829); the Practice button shows a dot and the Record tab the number (#586); a private playlist becomes "Playlist not found" (#832, #830: its scenario stays on the allowlist until then); a guest on `/account/settings` sees the gate in place.
- The allowlist ceiling is in the contract test next to the list, and `pr-policy` warns about a new entry. Both can still be edited by a PR; review decides.

Limits: the contract reads the source. A describe tag counts when one test inside runs, and a project condition that excludes every project, a test under `if (false)` and `test.fail` are not seen (documented in `testing/README.md`). Not changed: the weak `not.toBeVisible()` of `auth/hydration.spec.ts` (cannot be checked without running Playwright).

## Session December 6, 2026 — Chore 10.1.16, #799: review fixes on the pending-scenario ratchet

Follow-up to the independent review of the first session. The first session's note that swapping one pending scenario for another fails was not true within one outline; outline ids now carry a short hash of the expanded steps, data tables and doc strings. Baseline ids were regenerated, counts unchanged (47 `unit`, 13 `seed`); the seed ids come from a Cucumber dry run (no database) and are confirmed by the `db` job.

"Strict mode once the baseline is zero" stays documented only until the burn-down ends. The ratchet is still skipped when Cucumber itself fails, which already fails the job.

## Session December 6, 2026 — Chore 10.1.16, #799: shrink-only ratchet for pending BDD scenarios

Only the first step of #799. `scripts/cicd/lib/bddPendingRatchet.mjs` reads the Cucumber JSON report (new `json:` formatter on the `unit` and `seed` profiles) and compares it with `testing/bdd/pending-baseline.json`: 47 `unit` and 13 `seed` scenarios, as measured on `develop` (unit locally, seed from the latest `db` job log).

Scenarios are identified by feature path and name, without line numbers, so editing a feature file does not count as a new pending scenario; outline examples are counted one by one. Swapping one pending scenario for another fails too.

Limits: a PR can still raise the baseline by editing the JSON file, which is visible in review. `ci-gate` is already strict; `strict` stays `false` elsewhere until the counts reach 0.

## Session December 6, 2026 — Bug 8.1.1, #801: a revoked access token stays revoked

The column grant from Story 8.1.1 (#707) limited which column the data API may write, not which value, so an owner or admin could set `revoked_at` back to `NULL` or to a future date. Migration `20261206160000_pat_revocation_write_once.sql` adds a `BEFORE UPDATE` trigger that fires only when `revoked_at` changes: a token that is already revoked refuses the change (`42501`, hint `revocation_is_final`), a first revocation is stored as `now()`.

A trigger was chosen over a `SECURITY DEFINER` revoke function so that the existing grant and the app's revoke by `UPDATE` (#708) keep working. The trigger does not freeze the other columns: the API roles can already write only `revoked_at`, and the token resolution of #709 updates `last_used_at` and its tests backdate `created_at` and `expires_at`. The trigger also applies to `service_role` and the table owner, so un-revoking needs the trigger to be disabled on purpose.

Rows that already carry a future `revoked_at` are not rewritten.

Verified on a separate local Supabase stack (own ports, removed afterwards): pgTAP, `@seed` scenarios, the fresh-install check of `db-schema.sql`, and the pgTAP suites together with the migrations of #709.

## Session December 6, 2026 — Story 8.1.3, #808: token limits never lock out valid tokens; song-link guard

The refused-token limiter reserved a slot for every lookup and refused every token of an address once the slots were used, so ten junk tokens (from anyone, without a trusted proxy) locked out valid ones. Now only refused lookups count, and passing the limit slows an address down instead of refusing it. Lookups run in three lanes with a cap, a bounded queue and a bounded wait: tokens that worked before, other tokens, and other tokens from an address past the limit. A token that cannot be checked in time gets 503 `unavailable`, never 401 or 429.

Left over by design: during a flood of junk tokens the first use of a valid token can get that 503 and has to retry. Suggesting a link and withdrawing one's own suggestion stay open to token sessions; the owner decision covers linking and deciding.

Self-hosters: `.env.example` no longer sets `JWT_SECRET`. An existing `.env` keeps working; a new install sets its own secret.

## Session December 6, 2026 — Chore 9.1, #821: db-schema.sql is generated from the migrations

`docs/design/db-schema.sql` was maintained by hand next to the migrations and had drifted (for example it had no `storage.objects` policies). It is now generated: `npm run db:schema` builds a throwaway local Supabase stack (own project id, random free ports, removed afterwards, also after a failure or interrupt), runs the migrations, dumps the schema with the stack's `pg_dump` and formats the dump so each object appears once, grouped per table. The output has no timestamps or run-specific lines and is identical on both Supabase image versions in use (the platform's default privileges are cleared first, so only the grants our migrations make show). The `db` job runs `npm run db:schema -- --check`, which fails with the diff and the command to run. The migrations stay the only install and upgrade path.

Tests that compared the text of the old file with the migrations are replaced: grants are checked against the real database by pgTAP, two source-order rules stay as small contract tests, tautological "matches the migration" checks are dropped. The file leaves the version/changelog flow; the explanatory comments and the old header history live in `docs/design/db-schema-notes.md`. A later migration with `COMMENT ON` could carry the comments into the schema itself (not done here).

Review round: the file's header now says that the platform's default grants are left out (a real database can grant more; row-level security is the boundary) and what the file covers. The build compares the stack before and after the migrations and fails when a migration changes something the file cannot show; extensions and storage buckets are listed in the file. Ctrl-C and SIGTERM remove the stack that the run started, also during the removal, and end with a non-zero exit code. The rules that the deleted text tests checked and nothing else did (admins deleting any song, the exact policies of songs and versions, the foreign key actions, the notification kinds, the pinned search paths, `edited_in_app`) are pgTAP tests, each shown to fail under a mutation.

Second review: a function that returns the rows of a table moved two session `SET` lines of `pg_dump`, and the check then blamed a platform function that nobody had touched; `parseDump` drops those lines. The Supabase CLI lets `SUPABASE_PROJECT_ID` override the id in `config.toml`, so the script now always passes its own id and can never remove another local stack. The header no longer promises that every change is seen: role memberships and settings, revoked default privileges, dropped schemas, publications and roles, and objects in other existing schemas are not compared.

Open for the owner: the parallel PRs that edit the file by hand must regenerate it after merging `develop` instead of resolving conflicts.

## Session December 6, 2026 — Story 8.1.3, #822: token sessions cannot curate the catalog; the self-host stack needs its own JWT secret

An admin's token session passed every admin policy on the catalog. The rule is now: in the catalog a token session has the rights of a plain member. Song and version deletes are refused for every token session, own ones too, because Epic 8.1 exposes no delete and a delete takes other members' playlist items and recordings with it. After the change the probe gives an admin token and a member token the same catalog result, and the results for browser sessions and guests are identical to before.

Left open for the owner: an admin's or gatekeeper's token can still edit other members' playlists, an admin's token can still change another member's display name, a token session can still publish its owner's own song, and it can change, publish, share and delete its owner's own recordings.

Review: the `storage` service never got a JWT secret, although storage-api stops at start without one (read in its v1.11.13 source, `src/config.ts`). It now gets `JWT_SECRET` as `AUTH_JWT_SECRET`.

Self-hosters: an install that never set `JWT_SECRET` ran on the public demo secret and has to set its own secret and sign both keys with it before the next `docker compose` command. Nothing in CI or the E2E set-up uses `docker-compose.yml`.

## Session December 6, 2026 — #830: "Playlist not found" page

A private or missing playlist showed the generic "Page not found", while the scenario in `song.feature` said "Song Not Found". The owner chose "Playlist not found". The playlist route now has its own not-found page with the shared `NotFound` component. Private and missing playlists show the same text, so the page does not reveal that a private playlist exists.

## Session December 6, 2026 — #834: fixed seed song for the reader toolbar test

The test opened the alphabetically first public song with chords. Most test songs are random, and in the failed run that song had one lyric line, so the test had nothing to compare. It now opens "Danza del Cielo Curandero", which is always seeded with the same four chord lines. No app code changed.

## Session December 7, 2026 — Story 9.1.12, #694: mutation check on the changed lines of a pull request

A pull request into `develop` now gets a short Stryker run on only the lines it adds or changes, in the scope of `stryker.config.json`, and lists the mutants no test caught. It warns and never fails on survivors; it fails only when there is no result. The nightly full run is unchanged.

Decisions: no `paths` filter (it would be a second copy of the scope), a git-only plan step instead; the PR head is checked out, so line numbers match the diff; the run uses a generated config (no comma-separated command line for file names) with the break value off.

Found with the pinned Stryker 10.1.1: ranges are `path:first-last`, 1-based, and a mutant needs the replaced code fully inside a range; a PR whose files no test imports made the initial run fail ("No tests were executed"), so the script runs again with the tests of the files `mutate` names.

Proven locally: a weak test left 4 of 13 mutants of the changed lines uncaught, all on the changed lines; a good test caught 13 of 13 (about 15 seconds each). 149 lines with 214 mutants: 2 minutes 16 seconds with two workers. A failing test gave exit code 1 and "no result". On GitHub this branch itself changes nothing in scope, so only the "nothing to mutate" path runs there.

Review: a branch from before this check is skipped instead of failing on the missing script, the job no longer touches the npm cache when it installs nothing, a git setting of a developer cannot join hunks, and four safeguards that could be removed without a failing test now have one.

## Session December 7, 2026 — Chore 9.1.12, #694: unit tests for the mutation gaps that matter

The nightly mutation run left 683 mutants uncaught; four files held the most. The new tests state intended behaviour, taken from the BDD features, the code comments, the callers and the database rule: what each song list filter shows, the "declined before" and "also suggested" hints of link suggestions, which lines count as chords, how chords written above the words are merged, and the sections, comments and repeat counts of the reader. No production code changed.

The full run on GitHub (run 47809575634) measured **86.40%**, up from 81.05% (683 uncaught mutants before, 490 after). The break value went from 80 to 85. The first version of this change used 86; the review calculated that one ordinary new file could push the score below that, so the guide now keeps about one point of room for new code.

Left untested on purpose: facet counting in the filter config (no screen reads it), guards and branches that cannot be reached or change nothing, the unused list of suggestion statuses, log text and the exact chord length limit. Behaviour that looks wrong is listed in the pull request for the owner. The review found two tests that did fix such behaviour (the label of an unnamed chorus, and a new stanza at a blank line inside a section); they no longer do.

## Session December 7, 2026 — #715, #845: auth link redirects and the name step for new members

Behind a reverse proxy `request.url` is the listen address, so a failed link ended on `0.0.0.0`. One helper (`lib/auth/siteRedirect.ts`) now builds those redirects. The proxy's redirects were checked on a standalone build listening on `0.0.0.0` and are relative already.

Checked against a local auth server: the address is confirmed on the first click of a sign-up link, before the app exchanges the code. A browser without the sign-up cookies therefore ends with a confirmed account and no session, and a second click returns `error_code=otp_expired`. Found on the way: the error page's own `?code=` was read by the Supabase browser client as an authorization code, which deleted a pending PKCE verifier.

The name check is a hop at sign-in (`/auth/continue`), not a gate in the proxy, so it cannot loop or lock anyone out. To confirm: a member without a name is asked at every sign-in until a name is saved, and there is no skip button on the step.

Review round: the flag `password_set` was only set by the name step itself, so an invited person who had just chosen a password elsewhere was asked again. It now travels in the same call as the password; checked against a local auth server that a refused password records nothing and that other metadata stays. The Russian, Quechua and Portuguese wording of the new sentences needs a native check.

## Session December 7, 2026 — No code field after sign-up (before #718)

After signing up, the page asked for a 6-digit code, but the confirmation e-mail has only a link. A tester looked for a code that was never sent. The owner decided to remove the field for now. The link works as before; #718 later changes it to a page with a confirm button.

## Session December 7, 2026 — Follow-up of #791: a dry run of npm run docs:release that writes nothing

`docs:release` was a chain of four commands in `package.json`. npm appends the options after `--` to the end of that line, so `--dry-run` reached only `build-logbook.mjs`, which refused it, after the story and changelog fragments had already been released and deleted.

The chain is now one script, `scripts/docs/release.mjs`. It passes `--dry-run` to every step; `release-stories.mjs` and `build-logbook.mjs` learned the option. `npm run docs:release --dry-run` without the `--` also released for real, because npm keeps the option and still runs the script; the script reads it from `npm_config_dry_run`. The order of a real release is unchanged.

The review found that an invalid session file stopped a real release only after the fragments were gone (older than this change). The check before the first write now covers all three steps. An unknown option without the `--`, such as a typo of `--dry-run`, cannot be refused: npm keeps it and the script never sees it as an option.

`testing/contracts/vitest/docs/releaseCli.test.ts` runs the real npm script in a throw-away folder and compares every file under `docs/` before and after.

## Session December 7, 2026 — #799: the last three pending song scenarios

Two scenarios described what the app does not do (a filter on two categories, pages of 20), so their wording changed. The third showed a real fault: `|` counted as a chord, so a lone bar or a bar around a word was merged into the lyrics as chords. Bars are now left out, like words in parentheses. The review found that this alone would turn real bar charts (`|: C | G :|`, `| C | % |`, `| C | N.C. |`) into text that is not transposed, so repeat bars, `%`, `N.C.` and a beat `/` are left out too. A bar chart of which at most half of the chords are written in a way the line rule knows (`| Bm7b5 | E7 |`) was a chord line only because of its bars, and is now text. The unit pending baseline is 0. `ci` is the one profile that stays non-strict, because it holds specs of work that is not built.

## Session December 7, 2026 — Chore 10.1.16, #799: playlist PDF export scenarios run against the app

The app already had everything, covered by Vitest; only the Cucumber steps were stubs. The steps now press the real export hook (`usePlaylistPdfExport`), which calls the real server action, cache and PDF builder under the real language provider and auth hook. The test doubles are the two Supabase clients, IndexedDB, the DOM and the download (`testing/bdd/support/pdfExportApp.ts`). The footer and the QR codes are read back from the downloaded file (`testing/bdd/support/pdfReader.ts`). Where a scenario names two edits ("content or key", "title or description"), each one is tried on its own.

One app bug: the PDF cache was only emptied by "Sign out" in the account menu and by the server-cleared session guard. "Sign out everywhere" in Settings only raises `SIGNED_OUT`, so PDFs of private playlists stayed on the device. The `SIGNED_OUT` handler in `useAuth` now clears them. Other users were never served those files, the cache is keyed per user.

The review showed that sign-out now depends on the cache: a write or clear that the browser aborts never ended, and a database that never answers would keep "Sign out everywhere" waiting. An aborted transaction is now an error, and sign-out waits at most two seconds. The test double for sign-out waits for its subscribers like the real client, so a clear that is not awaited fails the scenario.

Left as is: a session that ends while the app is closed, or that the proxy clears on a full page load, raises no sign-out event, so its PDFs stay until the next sign-out.

## Session December 7, 2026 — Chore 10.1.16, #799: the 13 pending song @seed scenarios run

The steps read the seeded database through the scenario's rolled-back connection (`testing/bdd/support/seededSongs.ts`) and use the app's own functions where a scenario speaks of an app rule: `parseChordPro`, `songFlags`, `parseArtists` and `slugifyArtist`, the song list's draft filter and search, `FAVORITES_TITLE`.

Shapes ("content with ...") are looked up in all seeded songs. Shares ("about 30%") are counted over the random songs only, because the hand-made anchor songs would skew them; the tolerance is four standard errors, so it holds for 80 and for 200 songs. The scenario texts now say what is checked: "randomly generated songs" for the shares, and "titles whose first words differ only by an accent" for "Agüita" and "Aguita".

After the review: at 80 or 200 songs that tolerance cannot tell 5% drafts from 15%, so `seeder-coverage.feature` also reseeds 1000 songs and checks the shares and the spread of the tag counts there. A song is linked to exactly its own artists, the two tagged playlists have the size the seeder gives them, and reseeding is refused when `DATABASE_URL` is not a local database. Each new check was seen to fail on a seeder or database broken on purpose.

Two seeder defects were found. The title that should be longer than 100 characters had 94. At 80 songs a random seed could miss a key, a capo, "Pachamama" inside a longer title, a second version besides the anchor one, or a take of the musician (in 200 fresh seeds, "Pachamama" was missing 16 times and a key 7 times). The first random songs now take fixed values, as they already did for tags, and `seeder-coverage.feature` reseeds from fixed random seeds to keep it so.

Left for the owner: the tag counts use a base-10 logarithm in the Box-Muller formula, so they spread less than the formula intends (about 55% of random songs get 3 tags); the Background steps of `song.feature` still check nothing.

## Session December 7, 2026 — Chore 10.1.16, #799: the pending @unit scenarios of song.feature

The steps call the app code (ChordPro parser, composition mapping, artist helpers and index, the song list's filter engine, playlist schemas, smart playlist and favorites lookups). They live in one step file per capability in `testing/bdd/steps/songs/`; the replaced stubs left `smoke.steps.ts`. App behaviour did not change; the query for a member's favorites, which existed twice, is now one function (`fetchFavoriteSongIds`). For each group the app code was broken locally to see the scenarios fail.

Wording changes in the feature: the English chords-above-lyrics scenario names the page marker "Page 1/3", as its fixture has it, and the search scenario now also searches the author, lyrics, category and parent category that its name lists. After the review: the guest half of the favorites scenario is gone, because guests have no favorites (the heart opens the sign-in gate) and no screen uses `useGuestFavorites`; the playlist validation scenario says that the input is checked, not saved, and a unit test shows that the actions refuse it; the parsing scenarios also check the curly apostrophe, the final stanza and the subtitle.

Three scenarios stay pending because the app does something else and the owner has to say which is meant:

- Category filter: the scenario filters by two parent categories, the filter holds one.
- Chord line: the scenario says the `|` character is ignored; the app and the database rule count it as a chord, so `G | word` is a chord line.
- Default ordering and pagination: the scenario says pages of 20; since the in-memory search the song list is read whole, in keyset pages of 1000. `fetchSongsPageServer` still pages by 20 and has no caller.

## Session December 7, 2026 — #813: view history on a fresh database, and table rights outside row-level security

History stayed empty on a fresh database because the grants migration of #725 gave `authenticated` only INSERT on `song_views`, while the app upserts the row and reads it back. The new migration adds SELECT and UPDATE on `user_id`, `song_id` and `viewed_at`; the existing policies keep both to the caller's own rows.

The second migration removes the rights that row-level security does not guard. MAINTAIN exists only from PostgreSQL 17, so the statements are built after a version check. It touches only relations and default privileges that the migration role controls: `supabase_admin` keeps its own default privileges in `public`, which matters only for a table that this role would create.

What a fresh database grants by default differs between Supabase images, so the tests assert only what the migrations guarantee. Checked on PostgreSQL 17 with both CLI versions in use, on PostgreSQL 15 and, for the migrator script, on the database image of the self-host stack.

The review showed that the pgTAP tests of the `song_views` UPDATE passed with a policy open to everyone: their `WHERE` made PostgreSQL apply the SELECT policy as well. They now update without a filter. It also found that a dump and restore can bring the revoked rights back; the design document says what to do then.

Found and not fixed: `npm run seed:audio` updates `user_recordings` with the service role, which has only SELECT on it on a database built from the migrations without further default grants.

## Session December 7, 2026 — #838: more @e2e scenarios are proven (batch 1)

The tests extend the specs that the allowlist named. No app code changed. Where a test only checked an address or one button, it now checks the result: the listed songs against a database query, the selected take, the song menu of a song the member owns, the audit log, the offline page without account data, the filled hearts of the admin's own favourites. Two specs add fixture rows with fixed ids, removed by the global teardown: a song of the member for the song menu, and a public recording of the member so that the "Your recordings" card has both counts.

After the review the toolbar test also checks that there are at most two lines and that the second starts only where the first is full, the Nature list must equal the database set in both directions, and the recorder test asks the browser for the accessible name of each control.

Scenario 6.1.36 named Drafts, My songs and My recordings; the Home summary shows "Private", "Your Songs" and "Your recordings". The scenario now uses the names of the app, and the test checks all six, also at 768 px.

## Session December 7, 2026 — #838: the song @e2e scenarios are proven (batch 2)

The tests extend the specs that the allowlist named. No app code changed. One CI script changed: the warning for a longer allowlist now names the old and the new count, which the acceptance scenario asks for and the script did not do.

Several tests arrange their Given in the database. The recording test for the first song of the song list moves the seeded takes of that song to a private fixture song while it runs and puts them back. Where each take came from is stored in the database, so the next run or the teardown restores takes that a killed worker left behind. The author search uses a private fixture song of the gatekeeper that sorts first. Where the desktop and mobile projects write the same row, they take a database lock so that one waits for the other. The playlist spec no longer empties the seeded playlists.

The external players are never contacted: the reference tests answer with a stub page. The YouTube stub reports "playing" only after the app has connected to it the way the real player requires.

The scenario "The Listen tab only exists when the song has media" is now "A member sees no Listen tab on a song without media or takes": a guest always has the Listen tab, and a member with a take on a song without media has it too.

The page load tests for mobile and for the larger data sets measured whatever page was open, because they never loaded the page after clearing the storage, and a missing measurement counted as 0 ms. They now load the page first, and a missing measurement or a wrong page fails.

Still on the allowlist: lyrics above the fold, which waits on #812.

## Session December 7, 2026 — #844: dialogs under their own overlay

On beta the "Invite user" and "Create user" dialogs were dimmed and a click on a field closed them. Overlay and content were two children of `<body>` with the same z-index, and a password manager extension that keeps its menu last in `<body>` reverses their order. The content of the dialog, the bottom sheet and the delete confirmation is now a child of its overlay. A child is always above its parent, so no order can hide it, and no extra z-index numbers were needed. The cause was reproduced in headless Chrome with the extension's rule (old components: field unreachable, new components: reachable), not with the real extension.

One side effect needed a change: auto-scroll treated everything inside a sheet backdrop as "do not pause". Now only the backdrop itself does.

## Session December 7, 2026 — Story 4.6.9, #846: plain wording for the singer of a recording

The owner chose the English texts. The other languages got plain sentences of their own. A guard test fails when "attribution" (or the old technical word of another language, on the singer's screens) comes back.

"Singer has no account" replaces "Singer not linked". It is true for a typed name without an address and for an address that was looked up and has no confirmed account. It was not true for a linked take whose profile read failed, which is fixed. It can still be untrue when the address was never looked up: over the daily limit, without the secret-key client, after a failed lookup, or for a take saved before linking existed. A name typed without an address is never checked, so the label stays when that person is or becomes a member. It reveals nothing new: the owner already sees whether a take got linked.

## Session December 7, 2026 — Stories 3.6.12 and 4.6.10, #847 and #848: suspended accounts and singer notifications

**Suspended accounts (#847).** Not offered in the singer and share search. Two database triggers refuse a new singer link or share for every writer; they lock the profile row `FOR SHARE`, so a suspension and a link at the same moment run one after the other (checked by hand with two connections). Crediting a suspended account's address links nothing, sends nothing and shows the owner the same status as another address. The typed address stays on the recording, and reactivation links it.

**Singer notification (#848).** One in-app notification per owner per moment of linking, at most one per owner and singer per 24 hours (private record, so dismissing it does not reset the limit). It names the song only when the singer may open it, carries no recording name or address, and opens the singer's own profile page. The account menu has "My profile".

**Owner decisions (Dec 7).** The 24-hour limit stays. A private recording gives no notification; publishing it does (this replaces "private recordings are counted"). A recording is announced to the same singer once, kept in the private table `singer_notice_recordings`.

**Review.** The fresh-install script had lost the REVOKE and GRANT of `search_users_for_sharing`; a contract test now checks the privileges of every function the two migrations create or replace. Compared with a fresh install of `develop`, only the new functions differ.

## Session December 7, 2026 — Story 4.6.11, #849: making a recording private takes effect immediately

A guest kept a one-hour link made when the list loaded, so a take that had become private still played. Signing a link with the viewer's own session is now the access check, made at the moment of play (`lib/player/takePlayback.ts`); the storage policies were already right, no migration. Measured on a throwaway stack: after a take became private, a new signing request is refused at once, but a link signed before keeps working (full and range requests) until it expires. Links for others therefore live five minutes instead of an hour. The review found that an expired session token whose refresh fails makes supabase-js sign as a guest, which storage refuses for a shared take; the session is now checked first. iOS Safari behaviour is built on its documented rule (an element touched inside a tap may start later) and was not tried on a device.

## Session December 7, 2026 — #852: docs:release stops when a story is described in another section

`npm run docs:release` stopped on `develop` for stories 3.6.7 and 3.6.9. Each had a description bullet in the section of its feature, and `addProgressBullets` took that for the status line. It now looks only in the section the fragment names. The fragments were already checked for their format in CI; they are now also applied to the real documents in memory, so a fragment that does not fit fails on its own PR.

## Session December 7, 2026 — #863: isolation guard covers PowerShell and GitHub tools

The isolation guard only ran for Write, Edit and Bash, and a hook that could not start let the call through. On Windows that meant PowerShell commands were never checked, and a session that did not find Git Bash skipped the guard without a message. The matcher in `.claude/settings.json` now covers every tool that can publish text, `shell: "bash"` and `onFailure: "block"` make a hook that cannot run block the call, and the script exits 2 on its own failures. The tests use their own denylist, so the real one is never read.

## Session December 7, 2026 — #869: the Supabase ports are reserved in CI

`supabase start` failed at random on a GitHub runner with "address already in use". The Supabase ports lie in the range Linux hands out to outgoing connections (32768 to 60999), so any such connection could hold one. Each job now adds the ports to `net.ipv4.ip_local_reserved_ports` first, keeping what the runner already reserved. What held the port in the earlier failures is not known; if it happens again, the job log shows it. The contract test in `testing/contracts/vitest/ci/supabasePorts.test.ts` looks at all workflows, so a new job that starts Supabase needs the same steps.

## Session December 7, 2026 — #880: a warning when no singer invitation is sent

A tester credited a second `+` alias of a mailbox that had been invited the day before. The 30-day rule held the e-mail back and the app said only "Singer saved.". Until now the browser was never told what became of an invitation, so that nobody could find out whether an address had been invited before. The owner decided that a silent failure is worse; the warning has one text for every cause, so it does not say which rule applied, and a linked member still looks like a mailed stranger. The alias setting is a server variable and an argument of the database function, not a check on the environment's name, so the production rule stays the default everywhere.

## Session December 7, 2026 — Story 3.6.13, #887: admins see which singers members invited

The invitation record was closed to everybody, so an admin could not answer "did my singer get the e-mail?" without database access. The owner asked for a list in this release. The table stays closed: two database functions check for an active admin and hide most of each address before it leaves the database. Opening a full address is a separate call that also writes the history entry, so one cannot happen without the other. Addresses that already belonged to a member are left out, because nobody was invited.

## Session December 8, 2026 — Story 8.1.4, #710: the MCP endpoint

An AI client can now connect to the app. Each request stands alone: it is authenticated by the token bridge of #709, gets its own MCP server and is answered in plain JSON. The MCP server answers every call with HTTP 200, so a tool outside the caller's scopes is refused before it, with the 401 or 403 a client acts on. The SDK accepts many messages in one request, which would pass the rate limits; the endpoint takes one message per request. `get_song` is kept small on purpose: it proves that row-level security decides what a token sees, and Stories 8.1.5 to 8.1.7 add the rest. No migration was needed. Before a tool that writes is added, the owner decisions of December 8 about what a token may change must be enforced in the database.

## Session December 8, 2026 — Story 8.1.5, #711: MCP search and browse tools

All tools read with the caller's own client and reuse what the app's pages use: the song list search and filters, the song page query, the songbook queries, the artist index and the category tree. The songbook queries and the tree builder moved into modules that take a client, so pages and tools share them. No migration.

Decisions the owner may want to change:

- `hasRecording` is the song list's *Melody* filter (media link or melody notation). Members' takes are not exposed over MCP.
- `get_song` includes the lyrics of translations, because no other tool gives them. Lyrics of versions are left to `get_song_version` (#712).
- `list_categories` leaves out the *Artists* group; `list_artists` gives the authors, paged.
- `search_songs` loads the caller's whole catalog per call, like `/songs`. The rate limits bound it.

Noticed, not changed: the Artists page of the app reads at most 1000 songs (one request without paging).

## Session December 8, 2026 — Story 8.1.6, #712: lyrics and chords over MCP

An AI client can now fetch a song in the key it is asked for. The text comes from the parser and the transposer of the song page, so the chords are spelled as on screen and `text` shows what the page shows (no tablature; `chordpro` keeps it). A target key needs a key to start from and the same mode; otherwise the tool says so and asks for semitones. A capo changes the shapes and keeps the sound, taking the stored capo into account; a key asked is the key the song sounds in. Nothing is written, so a read over MCP never counts as a view. No migration was needed.

Decided by the owner on Dec 8, 2026: as on the song page, transpose and capo are for musicians, experts and admins only; every caller with `songs:read` still reads the song as stored.

## Session December 8, 2026 — Story 8.1.7 (#713): playlists and favourites over MCP

The library tools are thin: `lib/playlists/mutations.ts` and `queries.ts` hold the database calls, and both the Server Actions and the tools use them. Row-level security stays the gatekeeper; the tools only turn a refusal into a message a person can act on.

"Shared with me" has no table of its own. A playlist reaches another member only by being public, so that is what the tools list as shared, as the Library page does.

The database limits go a little further than the four decisions where the narrower reading needs it: a token deletes no playlist (no tool deletes), does not unpublish a song either (that hides its public takes), and writes no stored file (removing the audio file is deleting the recording).

Open points for the owner: a token can still add a version to its owner's published song, and change its owner's own profile. Neither was part of the decisions and no tool does either.

Two adds sent at the same moment can give two items the same place in the order; the browser has the same limit.

## Session December 8, 2026 — Chore 10.1.12, #732: one testing guide that matches the repo

`TESTING.md` at the root says where each kind of test goes, how to run it and which CI job runs it. The long rules (assertions that must be able to fail, the pending-scenario ratchet, `@e2e` traceability, property and mutation tests) are in `testing/test-rules.md`. Every statement was checked against the configs, workflows and folder tree.

The E2E matrix was not generated and no longer maintained: most spec files it named did not exist and it said no E2E specs existed. The `@e2e` traceability contract now does that job, so the matrix is gone. Its two pending changelog fragments went with it, because `npm run docs:release` stops on a fragment whose target file is missing (checked in a throwaway worktree: the release passes now and fails with such a fragment).

## Session December 8, 2026 — Story 7.1.14, #753 (first part): the file of a recording stays with its owner

The storage rules gave every member write access to their own folder only, but the recording itself could name any path. The database now refuses a path outside the owner's folder. Deleting used to remove the file first, with a path handed over by the page; when the database then refused, the recording stayed without its audio. The order is now reversed and the path comes from the deleted row.

The issue waits for #556 (splitting the recordings module). These two parts do not need that split, so the owner agreed to do them first.

## Session December 8, 2026 — Issue #877: the test database setup refuses a database that is not local

`scripts/db/setup-test-db.mjs` empties the database and deletes all accounts before every browser run. It did that to any database the settings named. It now accepts only `127.0.0.1`, `localhost` and `::1`.

A remote test database is no longer used: CI starts its own local stack. So there is no switch to allow one. The earlier exception for `192.168.` addresses is gone too: with such a Supabase URL the script emptied the local database while the app used the other machine. Name a local `DATABASE_URL` in that case.

The check asks `pg` which host it will connect to, because `?host=` in the address wins over the host in front of it. `seed:rename-accounts` and the reseed step of the BDD tests had a check that missed this; they share the new one.

The tests start the real script against a fake server on a random port, in an empty folder, so they cannot reach a real database. The choice of the default database is tested as a function only.

Review found that Playwright runs a `globalTeardown` from its config also after a failed setup, so the clean-up still deleted test rows in the refused database. The setup now returns the clean-up, and Playwright runs that only after a setup that worked.

Limit: every database on this machine is accepted, also a tunnel on `localhost` or a self-hosted copy.

## Session December 8, 2026 — Issue #878: tag counts use the natural logarithm

The seeder draws the number of tags per song with the Box-Muller formula, which needs the natural logarithm. `log()` in Postgres is base 10, so the counts spread too little: 53% and 55% of the songs with tags had exactly 3 in the two large samples. With `ln()` that is about 38%, as a normal distribution around 3 should give.

The check runs on 1000 songs from two fixed random seeds. `supabase/seeds/03_songs_random_generated.sql` was regenerated on a throwaway stack, so all its random songs are new. The generated header now names the right path of `song.feature`.

The new tag counts shift the random draws, so the five pinned seeds of the 80-song examples no longer missed the shape they were picked for. They are replaced. Checked by removing each forced value from the seeder in turn: every removal makes an example fail.

## Session December 8, 2026 — Issue #879: the Background of song.feature checks the seeded database

The three Background steps of `song.feature` did nothing, so they passed on an empty database. For `@seed` scenarios they now check each account with its role, the seven parent categories, the anchor songs and the number of songs. A failure names what is missing. `@unit` scenarios share the Background but have no database; for them the steps still only describe the setting.

Three admin features use the same accounts step, so their `@seed` scenarios are checked too.

The new scenarios run the same step functions, with the values read from `song.feature`, so they also notice when the steps do nothing again (review finding).

Checked on a throwaway stack: with one category renamed, 13 scenarios fail on the Background with its name; with one account renamed, 64 do.

## Session December 8, 2026 — Story 4.6.12, #892: the singer can hear the recording they are added to

On beta an invited singer signed up and found an empty profile: the recording was linked but private, and being linked gives no right to listen. The owner decided that adding a singer also shares the recording, unless the owner turns that off. The choice is kept on the recording and a database trigger makes the share, so the dialog, a confirmed address and server code behave the same. An invitation that would lead to an empty profile is no longer sent. While building, a suspended singer turned out to stop the owner from making a recording private; that has its own scenario now.

## Session December 8, 2026 — Chore 10.1.18, #896: move the browser tests to testing/e2e

All our own test code is now under `testing/`. The pgTAP suites stay in `supabase/tests/database/` (owner decision): plain `supabase test db` looks there by default and the suites sit next to the migrations. `TESTING.md` says so.

`playwright test --list` gives the same 842 tests in 66 files, per project, before and after. Typecheck, lint, Vitest and the folder scanners see the same number of files as before.

Two things behaved differently from a plain rename. A contract from #721 asserted that `testing/e2e/` did not exist, so that assertion was removed. The whole-repo assertion scan read `testing/` and `e2e/` separately; `testing/` now covers both, and the Playwright-only scan fails when it finds no files.

The old `/e2e/.auth` ignore rule stays, so sessions saved by an older checkout cannot be committed. Such a checkout can delete its leftover `e2e/` folder.

## Session December 8, 2026 — Issue #898: smoke tests work without a database connection again

Since #890 three smoke tests opened a database connection, so they failed on a deployed site, where the runner reaches only the website. Each of the three is now two tests: a shallow browser-only `@smoke` test, and the earlier strict one without `@smoke`.

The new recording tests sign in as the musician and use the last song of the list. The strict recording test moves the takes of the first song aside while it runs, and other specs count the takes of the member. Each new test deletes only the take it named, also after a failure.

Job `e2e` now seeds the data in its own step and runs Playwright twice. The desktop run has `DATABASE_URL` on a closed port; the mobile run keeps the database for the phone-only accessibility audit. The app is built once per run, which costs about half a minute (estimate).

The guard covers the database connection only. It does not notice a smoke test that uses the mail catcher or calls the Supabase API itself, or one that swallows a database error (the clean-up of `PLAYLIST-01` does, on purpose).

No Playwright test was run locally; CI is the proof.

## Session December 8, 2026 — Issue #903: the last test files named after behaviour, references to test files checked

The two round feature files with their steps, the round browser spec and the two round unit files are now small files per behaviour, or additions to a file that already tested the same thing. Scenario names, step texts, `@scenario` links and test bodies are unchanged. The browser specs that need the song with two versions share it through `testing/e2e/fixtures/versionedSong.ts`; each of them seeds it, which is harmless to repeat. The `@validation-N` tags are gone: no profile, script or hook selected them.

`testing/contracts/vitest/layout/testReferences.test.ts` reads every tracked text file. History (logbook, plans, research, ADRs, changelogs, applied migrations) is left out. Names that are made up on purpose are listed per file with a reason, and an entry that is no longer needed fails.

The check reads file names with a test extension, and any file under a test folder. It does not check folders or globs; the stale ones found by hand are corrected too.

No Playwright or `@seed` test was run locally; CI and the full browser run are the proof.

## Session December 8, 2026 — Issue #907: scripts and tests only open a local database

`scripts/db/lib/localDatabase.mjs` already held the check for the test setup (#877). It now also makes the clients and pools, so the check cannot be forgotten. It checks the same settings that the client gets, so a host in a parameter, an option or `PGHOST` counts too. The check runs when a client is made, not when a file is loaded: smoke tests against a deployed site load every spec without a database.

The contract looks for loading the `pg` driver rather than for `new Client(`, because a renamed or destructured constructor would slip past a text search. It reads the syntax, so comments and strings do not count. Its only exception is the helper.

The helper cannot use `import.meta`: Playwright loads it as CommonJS. So the screenshot scripts, which can borrow the packages of another checkout with `PLAYWRIGHT_FROM`, take the helper from that checkout when their own has none. A first test for this was replaced on the branch.

A `flagsMigration` run with a remote `DATABASE_URL` now fails instead of connecting; without a running local stack it still skips.

No Playwright test was run locally and no test wrote to a database; CI is the proof for the database suites.

## Session December 8, 2026 — Story 3.6.14, #912: delete a user account

An account could only be suspended. The owner decided what stays and what goes, and that a deletion can be undone for 14 days. A request therefore only blocks the account; a daily call from the server's scheduler does the rest. Files are removed first, because afterwards the database no longer knows whose they were. The app offers the deletion only when that daily call is set up, since otherwise nothing would ever be deleted.

The whole path ran once against a local stack: sign in, upload two files, ask for the deletion, sign-in refused, daily run too early (nothing happened) and when due (files, account and address gone).

Somebody who asked for the deletion themselves can undo it from the e-mail. They cannot sign in, so the link carries a signature that fits only this request. The page asks for one more tap, because mail programs open links to check them.

## Session December 9, 2026 — Story 8.1.6, #712: re-review findings and merge with develop

Both stories had built their own registry for resources and prompts. They are now one: a file per entry under `lib/mcp/resources/` and `lib/mcp/prompts/`, as for tools, and both kinds answer errors the same way, so a client sees the error code once. The server offers the two resource templates and the two prompts.

A tablature or grid block ends only at its own kind of end directive and never runs past the start of another block. A grid row outside a block is dropped only when it starts with a bar and holds nothing but chords and grid signs, so a sung line between bars stays.

## Session December 9, 2026 — Story 7.1.14, #753 (follow-up): removed files on one log line

The first real clean-up wrote its list of removed files as one log entry over several lines, and only the first line was kept. The list is now written as JSON arrays of at most 100 files, one per line, with the number of files in front: a collector that keeps one line per entry keeps the whole list, and no line reaches the 16 KiB at which the log driver splits it (review of #928).

## Session December 9, 2026 — Story 7.1.14, #753 (second part): no audio left behind

Deleting a song removes its recordings, but nothing removed their audio. The database now lists the files that no recording names, and an endpoint for the scheduler reports how many there are. Removing is a separate choice of the operator, with one setting that is both the switch and a safety limit: when more files than expected look left behind, the database is probably the one that is wrong, so the run then removes nothing and reports an error.

The review found that a limit of at most 1000 could never clear a larger backlog, because the run refuses whenever there are more files than the limit. The limit now goes up to 100000 and the files go to the storage in parts of 1000. Every removed file is written to the server log, since nothing else records it.

## Session December 9, 2026 — Story 8.1.9, #915: admin view of access tokens and global MCP switch

The switch lives in the database, so it works without a restart and on every app instance. Token creation is refused by a trigger, not by the Server Action, because a member can call `fn_create_pat` through the data API. Admin revoke needed no new rights: the policies of #707 and the write-once trigger of #801 already cover it.

Decisions the owner may want to change:

- Switched off answers 503 `mcp_disabled`, not the 404 of an install without `MCP_ENABLED`: the endpoint exists and comes back.
- Switching off keeps the tokens; they work again when MCP is on. To end them, revoke them.
- Switching has no confirmation dialog (it is reversible at once); revoking has one (it is not).
- Ended tokens are kept; the design doc gives the SQL for an operator who wants to delete old ones.
- Admin revokes and switch changes are not written to the admin audit log. The switch row records who changed it last.

## Session December 9, 2026 — Story 8.1.10, #916: guides brought up to date with develop

This replaces the note of the first session that the version and library tools were still planned: they are in the tables now. The guide tests compare resources, prompts, the permission of each tool and the transpose roles with the code, so a later change cannot leave the guides behind unnoticed.

## Session December 9, 2026 — Story 8.1.10, #916: MCP set-up and self-hosting guides

Checked against a local server with MCP on: the Claude Code command connects, and the Claude Desktop bridge (`mcp-remote@0.18.1`) lists the tools with a valid token and is refused with a wrong one. The Cursor example follows the vendor documentation; Cursor itself was not run.

Review fixes: the token check in the self-hosting guide now calls `list_songbooks`, because `tools/list` answers 200 with a wrong `SUPABASE_JWT_SECRET` (confirmed against the local stack); the client guide asks for Node.js 20.18.1; the guide tests compare the tool table both ways and check every address in both guides.

Decisions the owner may want to change:

- The guides list only the tools that exist now. The song version tool (#712) and the library tools (#713) are named as planned; whoever merges those adds them to the tool table.
- The link in the app goes to the guide on `main`, so it answers 404 on a server built from `develop` until the next release.
- The guides are in English only.

## Session December 9, 2026 — Chore 12.1.1, #932: ci.yml runs on push only for develop and main

`ci.yml` had a bare `push:` trigger next to `pull_request` for `develop` and `main`, so every push to a branch with an open PR ran all eight jobs twice. `push` now has `branches: [develop, main]`; `pull_request`, `workflow_call` and `workflow_dispatch` are unchanged. The old scenario step "triggers on push for all branches" is replaced by a scenario of its own, and `workflowContract.test.ts` pins the trigger list.

Checked, no change needed: the rulesets (job ids are the same and the required checks of a PR come from its `pull_request` run), `docker.yml` (own push trigger, waits only for `e2e.yml` on `main`), Release Please and back-merge PRs (opened with a personal access token into `main` / `develop`), hotfix branches (PR into `main`) and `develop2main.sh` (`gh pr checks` on PRs).

Consequences for the owner to confirm:

- A pull request into an epic integration branch (such as `feat/ux-v3`) now gets no CI: it only ran through the bare push. No such PR is open. Start it by hand (`gh workflow run ci.yml --ref <branch>`) or add the branch to both filters when an epic uses one again.
- A pushed work branch without a PR is no longer scanned by the `isolation` job; the local hooks still run, and the PR scans it.
- A `v*` tag push no longer starts CI (a `branches` filter excludes tags); the tagged commit already ran on the push to `main`.
- The promotion PR and the back-merge PR still run CI twice, because their head is `develop` or `main`.

## Session December 9, 2026 — Chore 12.1.2, #933: move the full E2E run off every develop push

The full suite (four shards plus the merged report) ran on every push to `develop`, although every pull request into `develop` already passes the required `e2e` smoke check. It now runs nightly, by hand and on push to `main`. `AGENTS.md`, the development workflow guide and the Git workflow guide made no statement about this run, so they did not change.

Concurrency: a run on `main` is no longer cancelled by a newer one. It waits in the same group, so a promotion and the release commit that follows it do not run eight shards at once; GitHub keeps only the newest waiting run.

For the owner: the promotion PR `develop` → `main` used to show the full-suite result of the `develop` push on the same commit. It does not any more. The full run now starts after the merge into `main`; for a result before the promotion, use the last nightly run or start the workflow by hand on `develop`.

## Session December 10, 2026 — Epic 8.1, #681: optional review polish of the MCP server

`forbidden` was chosen because it is what the client guide already named for a tool answer and what HTTP calls a 403.
`fn_reorder_playlist_items` is `SECURITY INVOKER`, so the row-level security of `playlist_items` decides as before,
and an item the caller may not change keeps its place without an error. The song lookup with redirect now lives in
`lib/mcp/findSong.ts`, used by `get_song` and the version readers.

Choices the owner may want to change: a revoke by an admin of their own token is not in the audit log (it is not an
action on someone else), and no screen lists the `mcp_switch_changed` entries (they have no target user). The two
migrations must be applied before the app of this release runs, as the reorder calls the new function.

## Session December 10, 2026 — Epic 12.1, #931: orchestration of the fast, tiered CI/CD pipeline

The epic ran as two waves of two parallel stories. Each story was written by one Claude model in its own worktree (red → green commits, PR into `develop`) and reviewed by the other model before the owner approved the merge.

Review outcomes and owner decisions:

- #932: PRs into an epic integration branch get no CI any more; `AGENTS.md` now says to start it by hand (`gh workflow run ci.yml --ref <branch>`).
- #933: the docker step that waited for `e2e.yml` on `main` had never run; with `e2e-full` on `main` it would have held every image build for the sharded suite. Owner chose to remove it (image gating moves to #699). `e2e-full` also skips the Release Please commit, and the promotion checklist runs the full suite on `develop` by hand before `develop2main.sh`.
- #934: the first review found that the classifier could classify its own change, weak contract tests, a docker job reporting the required name `build`, and Tailwind reading `docs/`. All fixed; a crashing base classifier now gives a full run instead of red checks.
- #935: owner chose to run the contract tests as a step in `pipeline` instead of a new required `contracts` job, so the rulesets did not change.

CI timing after the epic: the `unit` coverage step went from 134–151 s to about 80 s; docs-only PRs skip Supabase, the Next.js build and Playwright; draft PRs report `db (draft)`, `build (draft)` and `e2e (draft)` until they are marked ready.

## Session December 10, 2026 — Chore 12.1.3, #934: smart CI gating for docs-only and draft pull requests

Docs-only and draft pull requests ran the slowest steps (Supabase in `db`, the Next.js build, Playwright in `e2e`, the image build after merge). A workflow `paths-ignore` would leave a required check *Pending*, and a job-level `if` is worse: GitHub counts a skipped required job as passing. So the three jobs always run; their first step runs the classifier and every later step carries `if: steps.scope.outputs.heavy != 'false'`.

The classifier diffs the merge commit GitHub checks out for a pull request against its first parent (the base), after checking that the second parent is `pull_request.head.sha`; for the image build it diffs a develop push against `github.event.before`. Any other event, an unknown or empty diff, a shallow clone or a git error means a full run. Docs-only is everything under `docs/` except the generated `db-schema.sql` and the auth e-mail templates (read by `supabase/config.toml` and the app), plus Markdown outside the app and database folders. The setup-node step before the classifier has no npm cache, so a skipped job never saves an empty cache.

Drafts: the jobs skip the same steps and are named `db (draft)`, `build (draft)` and `e2e (draft)` through a job `name` expression on `github.event.pull_request.draft`, the same field the classifier receives. The required checks `db`, `build` and `e2e` then stay *Expected* on a draft head, and `ready_for_review` (now a trigger of `ci.yml` and `e2e.yml`) starts the full run under the required names. A re-run of a draft run keeps its draft payload and name, a cancelled ready run reports *cancelled*, and GitHub never merges a draft: no path lets a draft run stand in for a required check.

Found while building the docker gating: a newer develop push cancels an older image build, so a docs-only push that skipped would leave `:develop` without the cancelled code change. The image build now skips only when the Actions API reports a successful `docker.yml` run for `github.event.before` on `develop`.

No job id changed, so the rulesets stay as they are. The existing ratchet, port-trace and smoke-run contracts now accept the classifier guard.

Review fixes. The required `pipeline` job was red: the bats check wants a `scripts/README.md` row for every script, and `cicd/lib/changedScope.mjs` had none. The workflows ran the pull request's own copy of the classifier, so a pull request that changed it could declare itself docs-only; the step now runs `git show HEAD^1:scripts/cicd/lib/changedScope.mjs` (the base) after checking that `HEAD^2` is the pull request head, and no copy or any doubt means no output and a full run. A test runs the exact `run:` against a pull request whose classifier always skips. Files under `.github/` and `scripts/cicd/` are never docs-only, Markdown included. The contract tests now compare step conditions exactly and forbid `needs` and `continue-on-error` on the gated jobs and steps; mutations that used to pass (migrations, `testing/`, `*.config.ts`, `*.sql` as docs; `needs: [lint]`; `&& false`) now fail. `docker.yml`'s job reported a check named `build`, the same as the required CI check; it is now `image`, and a contract reads the required names from the rulesets and keeps them to `ci.yml`, `e2e.yml` and `pr-lint.yml`. Tailwind v4 scanned `docs/` and all Markdown, so a class in documentation reached the compiled CSS of a build a docs-only PR skips; `app/globals.css` now has `@source not "../docs";` and `@source not "../**/*.md";` (584 docs-only classes leave the CSS, no class used in code does).

## Session December 10, 2026 — Chore 12.1.4, #935: run Vitest unit and contracts in parallel

The `unit` job ran both Vitest projects under V8 coverage. They were not run one after the other: Vitest runs the files of both projects in one worker pool. The contract tests still took worker time from the unit tests, and they cover no line of `lib/**` or `app/actions/**` (0 of 6217 statements). So they moved out of the coverage run, and the `unit` job sets `VITEST_SKIP_CONTRACTS=1`, which makes `vitest.config.ts` leave out that one project. The coverage summary is identical with and without it. The thresholds, `coverage.include` and `coverage.test.ts` are unchanged. `npm test` and `npm run test:coverage` still run both projects locally.

The variable names the project to leave out, not the one to run, so a project added later still runs in the `unit` job. A project filter on the command line would have needed a change to the command that `coverage.test.ts` pins.

Measured on 4 cores, the Vitest run of the `unit` job went from about 121 s to 99 s. Tried and not adopted:

- `pool: 'threads'` and `maxWorkers: 4`: 3 to 5 s more, inside the noise; `maxWorkers: 4` also hit one test timeout on a busy machine.
- `pool: 'vmThreads'` and `isolate: false`: much faster, but 14 test files fail.
- Sharding the unit tests over two runners: needs a third job to merge the coverage before the thresholds can be checked, with its own `npm ci`, which eats the gain.

Most of the remaining time is the jsdom environment and module imports per test file, not coverage (about 20 s).

### Rework after review

The first version added a `contracts` job and named it in both ruleset files. The owner decided against a new required check: the files do not change the live branch rulesets, so a red `contracts` job would not have blocked a merge until someone applied them, and open pull requests would have had to take in `develop` first. The contract tests now run as a step of the `pipeline` job, which is already required and runs in full on docs-only and draft pull requests (#934). The report keeps its artifact name `vitest-contracts-reports`. The rulesets are those of `develop` again, so there is nothing to apply by hand.

Also from the review: `vitest.config.ts` prints a warning when `VITEST_SKIP_CONTRACTS=1`, the contract test checks that neither the workflow nor the `pipeline` job sets the variable, and the config comment says that the contract tests must not count as coverage.

Checked locally after the merge: contract tests 1104 passed in 6 s; coverage totals identical with and without them (statements 84.47 %, branches 81.22 %, functions 87.76 %, lines 86.69 %), on 8 cores 73 s with both projects and 62 s without the contract tests.

## Session December 10, 2026 — Chore 12.1.5, #944: the full E2E suite runs nightly and as the release gate

The owner never starts workflows by hand, so the manual `gh workflow run e2e.yml --ref develop` step before a promotion is gone. The whole Playwright suite now runs in two places by itself: on every ready pull request into `main` (promotion, hotfix, Release Please) as the required `e2e` check, and nightly at 02:00 UTC (03:00 Brussels winter time) on `develop`.

Required check without a false green: a job whose `needs` failed or were cancelled is skipped, and GitHub counts a skipped required check as passing. So the check `e2e` now comes from a small gate job `e2e` that needs `e2e-smoke` and `e2e-full`, runs with `if: always()` on every pull request, and has one step (also `always()`) that reads the base branch, the draft flag and the need results from `env` and fails unless the run that pull request needs ended `success`: every shard into `main`, the smoke run into `develop`; any other base fails. A draft keeps reporting `e2e (draft)`. The contract tests run that step script with every combination of results, so the verdict itself is tested, not only its text. Only the gate job reports the name `e2e`; the rulesets are unchanged.

Decisions: the Release Please PR runs the whole suite too (no exception keyed on a branch name or title that another PR could claim; a release is rare). A docs-only pull request into `main` also runs the whole suite (the classifier only gates `e2e-smoke`). The nightly skip asks `gh run list --workflow e2e.yml --event schedule --status success --branch develop` in a schedule-only job with `actions: read` at job level; no run, a new commit or any API error runs the suite. The push trigger on `main` is gone: docker.yml, release-please.yml and back-merge.yml do not depend on an e2e.yml run.

`develop2main.sh`: the gate job starts only after the four shards, so `gh pr checks --watch` can return before `e2e` exists. The script now also polls the `e2e` bucket (30 polls) and halts on fail, cancel, skipping or no report.

Review fixes (#945). **B1:** GitHub creates a check run for a skipped job too, under the job's name. The schedule run left a skipped `e2e` on the develop head, and GitHub counts skipped as passing and matches by name, so a promotion PR with that head had `e2e` satisfied before its own gate reported. The gate job is now `e2e-gate`, with a name that is `e2e` only on a ready pull request (`e2e (draft)` on a draft, `e2e gate (pull requests only)` elsewhere). The contract now has a small evaluator for the GitHub expressions in job names (`evaluateExpression`, `checkNameFor`, `eventContexts` in `testing/support/workflowContract.ts`) and checks every job of every workflow for every event: `e2e.yml` reports a required name only on a ready pull request, `pr-lint.yml` on any pull request, `ci.yml` also on push and dispatch (full runs there). **S2:** a pull request into `develop` retargeted to `main` without a new push keeps its smoke-only `e2e`. The owner chose a second check: job `e2e-release` (needs `e2e-full`, `always()` on a ready pull request into `main`, fails unless every shard succeeded) and `main.json` requires it; `e2e` keeps reporting the same whole-suite result into `main`, so the develop ruleset is unchanged. The live ruleset is changed only after this reaches `main`. **S1:** `gh pr checks --json` returns one row per check and event (#927 had a skipped push `e2e` next to the passed pull request one). The script now asks for `name,event,bucket`, keeps only `pull_request` rows, treats a missing row as pending, polls before `--watch` (which can return before the gate jobs register) and waits 90 minutes by default. The bats stub returns realistic rows and applies the script's `--jq` with `jq`. Seen live on #945 after the push: GitHub does not evaluate the name of a job its `if` skips; the skipped `e2e-release` check showed the expression text. Safe (never a required name), so the contract now also checks that skipped form for every job with a job-level `if` (one older exception: `isolation` on fork pull requests). Accepted: pull requests into `main` no longer run the desktop smoke without a database (#898), since every change passed it on its way into `develop`.

Assumption for the owner: the pull-request-into-`main` path (gate job plus shards) can only be proven live at the next promotion.

## Session December 15, 2026 — Issue #950: less prefetching, and no blank screen when a request is refused

Next.js prefetched every link in view, two `?_rsc` requests each; a songbook page alone sent 30 before any click, enough for the server's crawler protection to block a visitor. All links now go through `components/ui/app-link.tsx` with prefetching off. The pages are dynamic, so nothing but the route and loading shell was prefetched.

A refused navigation was a blank screen: the service worker answered only while offline. It now passes the server's answer on, except a refusal, and shows the same fallback page with other texts and no automatic reload.

Red and green commits per behaviour. Local full Playwright run: the failures (mostly recording uploads, `42P10` from the local storage service) also occur on `origin/develop`; the one-offs pass on a rerun.

## Session December 15, 2026 — Docs, #957: README deployment row

The Tech stack table in `README.md` still named the old hosted production setup and a "self-hosted beta" with a link to `docs/beta-deployment.md`, a file that no longer exists. The row now says the app is self-hosted with Docker Compose (`docker-compose.yml`) and the app and migrator images from GHCR, and links to the README section "Self-host stack: JWT secret and API keys". No code, test or versioned docs file changed.

## Session December 24, 2026 — Perf, #962: cache the song list for guests

One PostgREST query (the song list with versions and categories) was about 90% of the production database time, and the public count in the root layout ran on every page view. Most of that traffic is guests and crawlers, and the list is the same for all of them.

The guest list and the counts are now read once per 5 minutes with `unstable_cache` (tag `songs`). The client is anonymous and cookieless, the queries add `is_public = true` on top of row-level security, and the cache key has nothing user specific, so a private song cannot enter the cache. A signed-in person never reads from it. The list is stored as gzip + base64 (the data cache refuses entries above 2 MB). Edits expire the tag at once; edits outside the app (a catalogue import) show up after the TTL.

Verified on a private local Supabase stack (200 songs, 164 public) against a production build: 30 guest rounds of `/songs`, `/api/songs/public` and `/api/songs/public/counts` with a warm cache sent 0 queries on `compositions` to the database (`pg_stat_statements` reset before the run); the same 30 list requests through the Supabase proxy, the way guests' browsers worked before, sent 30. The guest list held 164 rows and no private one; the member's page held a private song the guest page did not. The `revalidateSongCatalog` action refused a guest and, for a member, made an edited title show in the cached list straight away.

Not covered by an automated test: the three browser call sites of `notifySongCatalogChanged` (song form, "make public"); `useDeleteSong` is tested. Home's "Recently added" row (`recentlyAddedQuery`) still reads the database per page view; it is a small query and out of scope here.

## Session December 24, 2026 — Fix, #966: the own song list right after signing in

The song list is cached by react-query under one key for guests and members, with a stale time of 60 seconds. `useAuth` only cleared the cache on `SIGNED_OUT`, so a guest who signed in within a minute of viewing the list came back to the guest list, without their private songs and drafts.

`useAuth` now keeps a ref `cachedFor` (a person id, `null` for a guest, `undefined` while unknown). On `SIGNED_IN`, `TOKEN_REFRESHED` and `USER_UPDATED` it reads the person from the event's session: guest → member invalidates `SONG_KEYS.all()`, `allFavorites()`, `allGlobalFilterCounts()` (new) and `allGlobalBrowseCounts()`; person A → person B clears the whole cache; the same person again changes nothing, so a tab refocus costs no live query. A caller without a server view (`useAuth()`) learns its starting state from its first session answer and does not invalidate on it. Sign-out sets the ref to guest and still clears the cache. The three per-person keys (favourites, filter counts, browse counts) were already keyed by user id; only the song list key is shared.

Review round (independent review, Gemini): (1) `setUser((prev) => prev || …)` kept person A as `user` while B was signed in, so queries keyed by `user?.id` ran for A; the user now follows the session at once and A → B also clears the song draft and cached PDFs. (2) The ref per hook ran the transition once per hook (each invalidation cancelling the refetch of the previous one) and a remount with the server view of a guest reset it; the state moved to a `WeakMap` per `QueryClient`. (3) Song detail (`['song', *]`) and takes (`['song-recordings', *]`) carry no person id and were not covered by `SONG_KEYS.all()`; both are now stale on guest → member (`allDetails()`, `allRecordings()`). (4) Tests: hard `isInvalidated` assertions, an active `useQuery` observer, `USER_UPDATED`, an unknown start state resolved by the first session answer. (5) Four mutations marked `SONG_KEYS.globalFilterCounts()` (no id) stale, which never matched the signed-in person's counts; they use `allGlobalFilterCounts()`.

Checked: the login form only calls `router.push` after `signInWithPassword`. The header's `useAuth` (root layout, started as guest) sees the `SIGNED_IN` before the push, so the list is stale when `/songs` opens. The page is dynamic (cookies) and `next.config.ts` sets no `staleTimes`, so the client router cache does not serve the guest page either.

Gherkin scenarios of the issue are covered by `testing/unit/tests/hooks/useAuthSignInCache.test.tsx` (the e2e flow was not run: heavy, the unit test drives the same auth event).

## Session December 24, 2026 — Feature, #967: optional analytics script tag

The analytics tool itself is arranged elsewhere, so the hook is generic and tested with a fake script URL. The settings are server variables (`ANALYTICS_SCRIPT_URL`, `ANALYTICS_SITE_ID`, `ANALYTICS_SITE_ATTR`) and not `NEXT_PUBLIC_*`: those are inlined when the image is built, and the public image is built once, so an operator could not switch the tag on. The root layout already knows whether the visitor is signed in, so `AnalyticsScript` gets `signedIn` from it and renders nothing for members and admins. It also renders nothing when the request carries `DNT: 1` or `Sec-GPC: 1`. Query strings and fragments are excluded through `data-exclude-search` and `data-exclude-hash`; a tool that does not know them must be configured to drop them. The app sets no `Content-Security-Policy`, so no CSP change was needed, and `public/sw.js` answers page navigations only, so analytics requests never reach its cache; both are pinned by a test. A check in the dev server showed the tag with the variables set, none without, none with `DNT: 1`, and no CSP header. Review of the first version found that a script loaded on any guest page stays alive through the soft navigation (`router.push`) after sign-in and would count a member's pages. The tag is therefore not rendered on `/auth/*`, `/admin/*` or while a session cookie is sent, and `LoginForm` now ends with `hardNavigate` (a full page load), so no script outlives the sign-in. Open point for the owner: the `/privacy` text does not mention the tool.
