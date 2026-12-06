---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Issue #717 (Story 3.6.3): the SECURITY DEFINER functions that write (`fn_suggest_song_link`, `fn_withdraw_song_link_suggestion`, `fn_decline_song_link_suggestion`, `fn_accept_song_link_suggestion`, `fn_reopen_song_link_suggestion`, `fn_link_song_as_version`, `fn_clear_catalog_edit`, `admin_set_user_role`, `fn_admin_set_user_suspension`) refuse a suspended account with 42501 through `fn_is_suspended()`; the header comment no longer names this as a gap.
