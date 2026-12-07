---
file: docs/design/db-schema.sql
date: 2026-12-07
---
Migration 20261207010000_no_new_links_to_suspended_accounts.sql (Story 3.6.12, #847): fn_require_active_account, fn_guard_singer_link and fn_guard_recording_share with their triggers; search_users_for_sharing returns active accounts only (now defined after profiles.status); fn_link_credited_recordings and fn_process_singer_invite leave a suspended account alone; the member search keeps its REVOKE and GRANT.
