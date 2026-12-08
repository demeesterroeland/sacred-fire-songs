# Story 8.1.9, #915: admin view of access tokens and global MCP switch

## Tasks

- [x] Migration: `mcp_settings`, `fn_mcp_switched_on`, `fn_admin_set_mcp_switch`, no new tokens while off
- [x] `/api/mcp` answers 503 while switched off
- [x] Admin tab *Access tokens*: switch, all tokens, revoke with confirmation; settings say when MCP is off
- [x] Vitest, pgTAP, Cucumber (`@unit`, `@seed`), 8 locales, design doc
- [ ] Cross-review, CI green, owner review and merge

## Walkthrough

The switch lives in the database, so it works without a restart and on every app instance. Token creation is refused by a trigger, not by the Server Action, because a member can call `fn_create_pat` through the data API. Admin revoke needed no new rights: the policies of #707 and the write-once trigger of #801 already cover it.

Decisions the owner may want to change:

- Switched off answers 503 `mcp_disabled`, not the 404 of an install without `MCP_ENABLED`: the endpoint exists and comes back.
- Switching off keeps the tokens; they work again when MCP is on. To end them, revoke them.
- Switching has no confirmation dialog (it is reversible at once); revoking has one (it is not).
- Ended tokens are kept; the design doc gives the SQL for an operator who wants to delete old ones.
- Admin revokes and switch changes are not written to the admin audit log. The switch row records who changed it last.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-09 | **MCP (Story 8.1.9, #915)**: global switch, admin token view, tests and docs. (estimate) | 2.5 |
