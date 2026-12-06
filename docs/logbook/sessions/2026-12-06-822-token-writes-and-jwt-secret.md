# Story 8.1.3, #822: token sessions cannot curate the catalog; the self-host stack needs its own JWT secret

## Tasks

- [x] Probe every INSERT / UPDATE / DELETE on the catalog tables as admin, gatekeeper, member and guest, with and without a token session, before and after
- [x] pgTAP, `@seed` and schema contract red → green: restrictive policies for translations, songbooks and sources; songs; versions and category links; categories (migration 20261207000000)
- [x] pgTAP red → green: a token session cannot set `catalog_slug` or `catalog_source_id`
- [x] Contract + BDD red → green: `docker compose config` fails without `JWT_SECRET` and names it
- [x] Contract + BDD red → green: literal JWT secrets are found in every service and in `build.args`; pass-through entries are accepted
- [x] README (secret, keys, upgrade), `.env.example`, design §7.15, changelog fragments

## Walkthrough

An admin's token session passed every admin policy on the catalog. The rule is now: in the catalog a token session has the rights of a plain member. Song and version deletes are refused for every token session, own ones too, because Epic 8.1 exposes no delete and a delete takes other members' playlist items and recordings with it. After the change the probe gives an admin token and a member token the same catalog result, and the results for browser sessions and guests are identical to before.

Left open for the owner: an admin's or gatekeeper's token can still edit other members' playlists, an admin's token can still change another member's display name, a token session can still publish its owner's own song, and it can change, publish, share and delete its owner's own recordings.

Review: the `storage` service never got a JWT secret, although storage-api stops at start without one (read in its v1.11.13 source, `src/config.ts`). It now gets `JWT_SECRET` as `AUTH_JWT_SECRET`.

Self-hosters: an install that never set `JWT_SECRET` ran on the public demo secret and has to set its own secret and sign both keys with it before the next `docker compose` command. Nothing in CI or the E2E set-up uses `docker-compose.yml`.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Story 8.1.3 / G1.3 (#822)**: token write guard, required JWT secret, compose contract, tests and docs | 1.5 |
