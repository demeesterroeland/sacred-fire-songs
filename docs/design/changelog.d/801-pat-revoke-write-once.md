---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Issue #801: revoking a personal access token is write-once and timed by the server (trigger `fn_pat_revocation_write_once`, migration `20261206160000_pat_revocation_write_once.sql`).
