---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 6.2.35 (#779): expose `/suggestions` (`userMenu.linkSuggestions` + open review count pill) in `components/common/Sidebar.tsx` for reviewer roles (`gatekeeper` and `admin` via `isSuggestionReviewer` and `useOpenSuggestionCount`), keeping `Users Overview` admin-only and hiding both from non-reviewers, backed by `SidebarSuggestionsLink.test.tsx` and `testing/bdd/features/ux-v3-sidebar-suggestions.feature`.
