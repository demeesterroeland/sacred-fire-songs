# Chore 10.1.13, #786: migrator refuses duplicate migration versions

## Tasks

- [x] Bats contract tests with a stubbed `psql`, red → green per behaviour
- [x] Pre-flight checks in `scripts/db/run-migrations.sh`, docs
- [ ] CI green, owner review and merge

## Walkthrough

The migrator tracks applied migrations by version only, so a second file with the same version was skipped silently. It now stops before applying anything when two files share a version, or when an applied version is recorded under another name. Names written by the Supabase CLI (without the version prefix) are accepted, so databases migrated with the CLI keep working.

An existing database that recorded the take-consent migration under `20261206010000` (before it was renamed) now gets the mismatch error instead of silently missing the personal access tokens migration. The owner of that database has to check what ran and correct the recorded row.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore 10.1.13 (#786)**: migrator guard, bats tests, docs. (estimate) | 0.75 |
