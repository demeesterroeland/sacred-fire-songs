---
file: docs/design/db-schema.sql
date: 2026-12-07
---
Migration 20261207020000_notify_linked_singer.sql (Story 4.6.10, #848): notifications.type also allows added_as_singer; table singer_notice_log; fn_notify_added_as_singer with its two statement triggers on user_recordings; fn_restore_credited_recordings also removes the singer's own notifications.
