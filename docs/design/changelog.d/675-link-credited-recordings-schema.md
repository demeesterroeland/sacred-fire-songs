---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Story 3.6.8 (#675): recordings that credit a singer by e-mail are linked to the profile once the address is confirmed (`fn_link_credited_recordings`, two triggers on `auth.users`, index on the normalised address); notifications gain the type `credited_singer_linked`.
