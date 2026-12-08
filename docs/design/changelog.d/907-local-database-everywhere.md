---
file: docs/design/application-analysis&design.md
date: 2026-12-08
---
Issue #907: every script and test that opens its own database connection refuses a database that is not on this machine, through one shared helper that a contract test enforces. The clean-up after a browser run skips such a database with a warning, and the Playwright config compares the host name of the Supabase URL exactly.
