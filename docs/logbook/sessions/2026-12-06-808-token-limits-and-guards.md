# Story 8.1.3, #808: token limits never lock out valid tokens; song-link guard

## Tasks

- [x] Vitest + BDD red → green: concurrent valid tokens wait for a lookup slot; junk tokens do not block a valid token, also without a trusted proxy
- [x] Vitest red → green: bounded queue and wait, own slots for tokens that worked before, a known token over its limit causes no lookup, 5-second lookup timeout
- [x] Vitest red → green: an error of the session client never leaks the JWT (the old test could not fail); IPv6 clients grouped by /64
- [x] Contract + BDD red → green: a literal app JWT secret in `docker-compose.yml` is rejected; `.env.example` sets no demo `JWT_SECRET`
- [x] pgTAP, `@seed` and schema contract red → green: the four song-link functions refuse a token session (owner decision), migration 20261206200000
- [x] Design §7.15, `.env.example`, changelog fragments
- [x] Review fixes, red → green: a port or a non-address makes no new limit bucket; a failed lookup answers 503 `unavailable`; a test pins that a revoked token leaves the known lane

## Walkthrough

The refused-token limiter reserved a slot for every lookup and refused every token of an address once the slots were used, so ten junk tokens (from anyone, without a trusted proxy) locked out valid ones. Now only refused lookups count, and passing the limit slows an address down instead of refusing it. Lookups run in three lanes with a cap, a bounded queue and a bounded wait: tokens that worked before, other tokens, and other tokens from an address past the limit. A token that cannot be checked in time gets 503 `unavailable`, never 401 or 429.

Left over by design: during a flood of junk tokens the first use of a valid token can get that 503 and has to retry. Suggesting a link and withdrawing one's own suggestion stay open to token sessions; the owner decision covers linking and deciding.

Self-hosters: `.env.example` no longer sets `JWT_SECRET`. An existing `.env` keeps working; a new install sets its own secret.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Story 8.1.3 / G1.3 (#808)**: lookup lanes, compose contract, song-link token guard, tests and docs | 2.0 |
