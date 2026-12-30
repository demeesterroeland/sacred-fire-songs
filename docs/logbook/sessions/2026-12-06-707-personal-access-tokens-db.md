# Story 8.1.1, #707: personal access tokens database

## Tasks

- [x] Added red pgTAP and Vitest database-contract tests
- [x] Added personal access token table, RLS and suspension guards
- [x] Added secure token creation RPC and admin/member revoke boundaries
- [x] Updated database and application design documentation
- [ ] CI green, owner review and merge

## Walkthrough

Added a SHA-256 personal access token database contract for Story 8.1.1. The plaintext token is generated once by a SECURITY DEFINER RPC, with only its hash and display prefix persisted. The table restricts API reads to the owner or admins, excludes the hash from column grants and permits updates only to revoked_at.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Story 8.1.1 / G1.1 (#707)**: red tests, migration, RLS/grants and design sync | 4.0 |
