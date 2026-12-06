---
file: docs/design/db-schema.sql
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 7.1.12 review follow-up (#751), migration `20261206190000_artist_name_nfc.sql`: `fn_artist_name_key` and `fn_ensure_artist_categories` normalise names to Unicode NFC (NFC and NFD spellings are one artist; existing twins merged, song links and sub-categories moved to the oldest). The client reports only the hint `sfs_artist_not_saved` as an unsaved artist and passes other errors through. Corrected: artist matching keeps accents, the artist filter does not.
