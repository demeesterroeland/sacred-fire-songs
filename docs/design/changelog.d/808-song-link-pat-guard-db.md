---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Story 8.1.3 (#808), migration 20261206200000_song_link_pat_guard.sql: `fn_link_song_as_version`, `fn_accept_song_link_suggestion`, `fn_decline_song_link_suggestion` and `fn_reopen_song_link_suggestion` call `fn_refuse_pat_session()` first, before the suspension check; owners, grants and search_path are unchanged.
