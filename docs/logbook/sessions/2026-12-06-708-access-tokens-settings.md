# Story 8.1.2, #708: access tokens in the settings

## Tasks

- [x] MCP switch (`FEATURES.mcp` and `MCP_ENABLED`), tab hidden when off
- [x] Create with one-time reveal and copy, list, revoke with confirmation, connect hint, 8 locales
- [x] BDD scenarios, Playwright spec for the hidden tab, manual browser check against the local database
- [ ] CI green, owner review and merge
- [ ] `FEATURES.mcp` switched on once the `/api/mcp` endpoint exists (#710)

## Walkthrough

Settings got an "Access tokens" tab on top of the token storage of #707, without a migration. `FEATURES.mcp` stays off because a token cannot be used before the endpoint exists; `MCP_ENABLED=true` alone changes nothing yet. The tab, create, one-time reveal, list and revoke were checked in a browser with the flag switched on locally (light and dark, 390 px, no axe violations in the page).

The list and revoke queries filter on the signed-in user, because the admin read policy of #707 would otherwise show an admin every member's tokens. There is no link to a client set-up guide yet: the guide is story 8.1.10.

Found while reading the #707 migration, not changed here: the owner's update policy and the column grant on `revoked_at` also allow setting it back to `NULL`, so a member can undo a revocation through the data API, which also gets around the limit of 10 active tokens. The owner should decide on a follow-up fix.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Feature/Settings (Story 8.1.2, #708)**: MCP switch, access tokens tab, tests, i18n, docs. (estimate) | 3.0 |
