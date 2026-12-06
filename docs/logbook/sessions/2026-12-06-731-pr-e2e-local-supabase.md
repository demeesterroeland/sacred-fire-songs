# Chore 10.1.11, #731: PR E2E smoke tests use local Supabase

## Tasks

- [x] Added a failing CI workflow contract for PR local-Supabase smoke tests
- [x] Split PR smoke and hosted staging full E2E jobs
- [x] Updated E2E and architecture documentation
- [ ] CI green and owner review

## Walkthrough

PR smoke tests now start the minimal local Supabase stack, reset and seed the database, export status-derived API and key variables, install Chromium and run `npx playwright test --grep @smoke`. Missing hosted staging secrets no longer skip a PR smoke run. Scheduled and manual full suites remain on hosted staging and fail closed when staging secrets are missing. Every third-party action stays pinned to a full commit SHA.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/CI #731**: contract red-green cycle, workflow split, documentation and verification. | 2.0 |
