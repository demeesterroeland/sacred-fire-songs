# Chore 9.1, #821: db-schema.sql is generated from the migrations

## Tasks

- [x] Compare the old file with the migrations and list every real difference (in the PR)
- [x] Generator `npm run db:schema` with a throwaway stack, stable output, `--check` mode (red → green per behaviour)
- [x] `db` CI job checks the file instead of loading it; workflow contract and BDD feature updated
- [x] Text contract tests of `testing/contracts/vitest/db/` kept, moved to pgTAP (`api_privileges.test.sql`) or dropped with a coverage table in the PR
- [x] Docs fragment flow skips the generated file; pending fragments kept as notes in `docs/design/db-schema-notes.md`
- [x] AGENTS.md, `/update-schema`, `.agent/`, guides and `scripts/README.md` updated
- [ ] CI green, owner review and merge

## Walkthrough

`docs/design/db-schema.sql` was maintained by hand next to the migrations and had drifted (for example it had no `storage.objects` policies). It is now generated: `npm run db:schema` builds a throwaway local Supabase stack (own project id, random free ports, removed afterwards, also after a failure or interrupt), runs the migrations, dumps the schema with the stack's `pg_dump` and formats the dump so each object appears once, grouped per table. The output has no timestamps or run-specific lines and is identical on both Supabase image versions in use (the platform's default privileges are cleared first, so only the grants our migrations make show). The `db` job runs `npm run db:schema -- --check`, which fails with the diff and the command to run. The migrations stay the only install and upgrade path.

Tests that compared the text of the old file with the migrations are replaced: grants are checked against the real database by pgTAP, two source-order rules stay as small contract tests, tautological "matches the migration" checks are dropped. The file leaves the version/changelog flow; the explanatory comments and the old header history live in `docs/design/db-schema-notes.md`. A later migration with `COMMENT ON` could carry the comments into the schema itself (not done here).

Open for the owner: the parallel PRs that edit the file by hand must regenerate it after merging `develop` instead of resolving conflicts.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/Database (Chore 9.1, #821)**: generator, CI check, test migration, docs. (estimate) | 6.0 |
