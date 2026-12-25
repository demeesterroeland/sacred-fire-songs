---
file: docs/design/application-analysis&design.md
date: 2026-12-25
---
Fix (#962): the browser tests (Playwright) start the app with `GUEST_SONGS_CACHE=off`. With it set, the guest song list and the public song counts are read from the database on every call instead of from the cache. Several specs write fixture songs straight into the database, which no invalidation sees, so a guest list cached for up to 5 minutes did not show them (the full suite on the promotion to `main` failed on it). Any other value, or no value, keeps the cache; production and self-hosted setups do not set it. Tests: `guestSongs.test.ts`.
