# Host the MCP server

**Version:** 1.0
**Status:** Living Document
**Date:** Dec 9, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.0** | Dec 9, 2026 | First version (Story 8.1.10, #916): switch MCP on, the settings it needs, the reverse proxy, the rate limits, a check, how to switch it off, and the admin page with the global MCP switch. |

## Purpose

For whoever runs a Sacred Fire Songs server. The app contains a server for the [Model Context Protocol](https://modelcontextprotocol.io) (MCP) at `/api/mcp`, with which members connect an AI assistant. How a member connects one: [Connect an AI assistant](mcp-client-setup.md).

**MCP is off by default.** Without `MCP_ENABLED=true` the address `/api/mcp` answers 404 and Settings has no *Access tokens* tab.

Think before you switch it on: **calls without a token read your public songs.** Anyone who can reach the server can then read them with an AI client, within the rate limits below. There is no separate switch for anonymous reading.

## Settings

All are read by the app server at run time. Never prefix them with `NEXT_PUBLIC_`.

| Variable | Needed | Meaning |
| ----- | ----- | ----- |
| `MCP_ENABLED` | Yes | Only the value `true` switches MCP on. |
| `SUPABASE_JWT_SECRET` | For tokens | The JWT secret of your Supabase stack, at least 32 characters. The app signs a session of a few minutes for the owner of a token with it (HS256), so your database API must accept tokens signed with this secret. |
| `SUPABASE_SECRET_KEY` | For tokens | The service role key, used to look up a token. |
| `SITE_URL` | Strongly recommended | The public address of your server, `https://<your-host>`. See below. |
| `MCP_TRUST_PROXY` | Behind a reverse proxy | `true` makes the rate limits count per client address. Default `false`. |

Without the two secrets, calls with a token answer 503 `not_configured`; calls without a token keep working. Keep both secrets private: whoever knows the JWT secret can sign in as any user.

## Switch it on with docker compose

1. Make sure the database is up to date (the `migrator` service applies the migrations) and that you use the current `docker-compose.yml`.
2. Add to `.env`:

   ```bash
   MCP_ENABLED=true
   SITE_URL=https://<your-host>
   # Only when a reverse proxy is the only way to reach the app (see below)
   MCP_TRUST_PROXY=true
   ```

   Leave `SUPABASE_JWT_SECRET` unset: the compose file passes your `JWT_SECRET` to the app. `SUPABASE_SECRET_KEY` falls back to `SERVICE_ROLE_KEY`. See [Self-host stack: JWT secret and API keys](../../README.md#self-host-stack-jwt-secret-and-api-keys).
3. Run `docker compose up -d`.

Without the compose file, set the variables of the table in the environment of the app.

## Public address (`SITE_URL`)

Set it to the address members open.

- The MCP server refuses requests from web pages on other addresses (the `Origin` check against DNS rebinding). With `SITE_URL` only that address passes. Without it the server compares with the `Host` header of the request, which protects less. AI clients that are not web pages send no `Origin` and are not affected.
- Links to songs in the answers use it.

`docker-compose.yml` uses `http://localhost:3000` when `SITE_URL` is empty. Set it, or the links point to the reader's own computer.

## Reverse proxy and HTTPS

A token travels in the `Authorization` header, so serve the app over **HTTPS only**. Your reverse proxy must:

- pass `POST /api/mcp` and its `Authorization` header unchanged;
- not write the `Authorization` header to its logs;
- append `X-Forwarded-For`, if you set `MCP_TRUST_PROXY=true`.

Set `MCP_TRUST_PROXY=true` only when clients cannot reach the app around the proxy. `docker-compose.yml` publishes port 3000 on all network interfaces: close it with a firewall or publish it on the loopback interface only. Otherwise a client sends its own `X-Forwarded-For` and escapes the limits.

The app takes the **last** entry of `X-Forwarded-For`, the one the nearest proxy adds. With a second proxy or a CDN in front of that one, the last entry is the address of the outer one, and everyone behind it shares a limit.

## Rate limits

| Calls | Limit | Counted |
| ----- | ----- | ----- |
| With a token | 120 per minute | per token |
| Without a token | 30 per minute | per client address |
| Refused tokens | 10 per minute | per client address |

Over a limit the answer is 429 with `Retry-After`. Every request counts, also the ones a client makes while connecting.

**With `MCP_TRUST_PROXY` off** (the default) the app does not know the client address, because a client could send any value. All callers then share one: the 30 calls without a token are for **everyone together**, so one busy client uses up the limit of all. Calls with a valid token keep their own limit of 120.

Refused tokens never lock out a valid token. Past that limit further junk gets 429 and its database lookups are slowed down. During a flood, the first use of a valid token can get 503 `unavailable`; the client tries again. With `MCP_TRUST_PROXY` on, only the flooding address is slowed.

The counters live in the memory of one server process: they start again after a restart, and several app instances each count for themselves.

## Check it

Without a token, this lists the public tools:

```bash
curl -i -X POST https://<your-host>/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

| Status | Meaning |
| ----- | ----- |
| 200 | MCP is on. |
| 404 | `MCP_ENABLED` is not `true` in the app's environment (or the address is wrong). |
| 503 `mcp_disabled` | An admin switched MCP off (see below). |
| 503 `unavailable` | The app could not read the MCP switch from the database; check that the migrations are applied. |
| 429 | The anonymous limit is used up; wait. |

This does not test tokens: `tools/list` never reads the database with a token, so it answers 200 also when `SUPABASE_JWT_SECRET` does not fit your database.

To test them, create a token with `songs:read` in **Settings → Access tokens** and call a tool that reads the database:

```bash
curl -i -X POST https://<your-host>/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Authorization: Bearer sfs_pat_...' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_songbooks","arguments":{}}}'
```

**Read the response body, not only the status:** a tool that fails also answers 200.

| Answer | Meaning |
| ----- | ----- |
| 200, a result without `isError` | Tokens work. |
| 200, `"isError": true` with `internal error` | The tool failed. This can mean that `SUPABASE_JWT_SECRET` is not the secret of your database; check the app log (`[mcp] tool failed`). |
| 401 | The token is not accepted. |
| 503 `not_configured` | A secret is missing, or the JWT secret is shorter than 32 characters. |

A token that you typed on a command line stays in your shell history: revoke this test token afterwards.

## Switch it off, revoke tokens

There are two switches.

**In the app, without a restart.** An admin opens **Administration → Access tokens** (`/admin/access-tokens`) and turns *MCP access* off. This is the quick answer to abuse:

- `/api/mcp` answers 503 `mcp_disabled` to every caller, with or without a token, from the next request on;
- no new token can be created, also not through the data API;
- existing tokens are kept and work again when the switch is turned on. Members can still list and revoke them.

The switch is on by default.

**On the server.** Remove `MCP_ENABLED` (or set another value) and restart the app. `/api/mcp` answers 404, and the settings tab and the admin page are gone. Tokens stay stored and work again when you switch MCP back on. Members may still create tokens directly through the data API while it is off this way; they open nothing until MCP is on.

**Revoking.** Members revoke their own tokens in Settings. The admin page lists the tokens of all members, with owner, permissions and last use, and revokes any active one. In an emergency, revoke all of them at once in the database:

```sql
UPDATE public.personal_access_tokens SET revoked_at = now() WHERE revoked_at IS NULL;
```

A revoked token cannot be brought back. Changing the JWT secret does **not** revoke tokens.

## What a token can do

Row-level security of the database stays the only gatekeeper: a call runs as the owner of the token, or as an anonymous visitor. The permissions of a token only narrow that. A token never changes roles, suspends accounts, links songs or creates tokens, also when its owner is an admin. It changes only its owner's playlists and profile, never deletes a playlist, never publishes or unpublishes a song, and never writes recordings or stored files. Details: section 7.15 of the [application design](../design/application-analysis&design.md).
