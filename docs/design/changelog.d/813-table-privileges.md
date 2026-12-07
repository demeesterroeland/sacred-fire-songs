---
file: docs/design/application-analysis&design.md
date: 2026-12-07
---
#813: §5.2 describes the privileges on the view history (`song_views`), so History works on a fresh database, and states that `anon` and `authenticated` hold no `TRUNCATE`, `REFERENCES`, `TRIGGER` or `MAINTAIN` on tables in `public`, also not by default on new ones.
