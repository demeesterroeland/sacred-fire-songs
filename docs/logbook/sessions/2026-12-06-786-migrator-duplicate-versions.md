# Chore 10.1.13, #786: migrator refuses duplicate migration versions

## Tasks

- [x] Bats contract tests with a stubbed `psql`, red → green per behaviour
- [x] Pre-flight checks in `scripts/db/run-migrations.sh`, docs
- [ ] CI green, owner review and merge

## Walkthrough

The migrator tracks applied migrations by version only, so a second file with the same version was skipped silently. It now stops before applying anything when two files share a version, or when an applied version is recorded under another name. Names written by the Supabase CLI (without the version prefix) are accepted, so databases migrated with the CLI keep working.

Upgrade effect: the runner applies files in version order, so a database that met the duplicate `20261206010000` recorded it as `20261206010000_personal_access_tokens` and skipped the take-consent file. That record still matches the file on disk, and the renamed `20261206010100_take_public_consent_invariants.sql` applies normally: no mismatch error. No migration in the history was ever renamed while keeping its version, so existing installs do not hit the new check.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore 10.1.13 (#786)**: migrator guard, bats tests, docs. (estimate) | 0.75 |
