# Story 6.2.35, #779: show Link suggestions in the Sidebar for reviewers

## Tasks

- [x] File Story 6.2.35 (#779) under Epic 6.2 and branch `feat/779-sidebar-suggestions-link`
- [x] Add BDD spec (`testing/bdd/features/ux-v3-sidebar-suggestions.feature`) and red → green RTL tests (`testing/unit/tests/components/common/SidebarSuggestionsLink.test.tsx`)
- [x] Add role-gated `Link suggestions` (`/suggestions`) entry with shared `useOpenSuggestionCount` badge in `components/common/Sidebar.tsx`
- [x] Sync design doc (§6.22), epic & user stories, and changelog fragments
- [ ] Run CI verification suites and open PR into `develop`

## Walkthrough

Exposed the `/suggestions` review queue directly in `components/common/Sidebar.tsx` under `nav.administration` for reviewer roles (`gatekeeper` and `admin` via `isSuggestionReviewer`). Reused `useOpenSuggestionCount(user?.id ?? '', isReviewer)` (disabled for non-reviewers, sharing TanStack Query's cache with `UserProfile`), reused 8-locale keys (`nav.administration`, `userMenu.linkSuggestions`, `userMenu.linkSuggestionsCount`), extracted `sidebarLinkClass` for shared link styling, and kept `Users Overview` (`/admin/users`) strictly `admin`-only.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Navigation / Suggestions (Story 6.2.35, #779)**: Role-gated Sidebar entry, RTL + BDD tests, and documentation fragments. (estimate) | 0.5 |
