---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Story 8.1.3 (#822), migration 20261207000000_pat_catalog_write_guard.sql: restrictive INSERT / UPDATE / DELETE policies "Token sessions ..." on compositions, song_versions, song_category_map, categories, song_translations, songbooks and song_version_sources; `fn_guard_catalog_slug` and `fn_guard_catalog_source_id` call `fn_refuse_pat_session()` when a catalog key changes. Browser sessions and reading are unchanged.
