---
file: docs/design/application-analysis&design.md
file: docs/design/db-schema.sql
date: 2026-12-05
---
Story 3.6.3 (#276) review fix: treat thrown Auth errors as failures, return the prior suspension metadata from reactivation, restore it if Auth unban fails, and record the rollback reason separately in the audit details.
