---
file: docs/design/db-schema.sql
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 7.1.12 / D1.5 (#751), migration `20261206140000_artist_find_or_create.sql`: `fn_artist_name_key(text)` (normalised artist name: lower case, single spaces, trimmed, accents kept), `fn_artist_slug(text)` (accent-folded base slug, hash fallback for names without Latin letters), unique index `categories_artist_name_key` on `(parent_id, fn_artist_name_key(name)) WHERE slug LIKE 'artist-%'` (existing duplicates merged first) and `fn_ensure_artist_categories(text[]) → uuid[]` (SECURITY INVOKER; literal find-or-create with a `-2`, `-3` slug suffix on collision; raises instead of dropping a name; authenticated and service_role only). The song form saves the artists first and shows `errors.artistNotSaved` when one cannot be saved.
