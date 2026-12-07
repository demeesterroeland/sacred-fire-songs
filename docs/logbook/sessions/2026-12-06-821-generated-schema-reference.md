# Chore 9.1, #821: db-schema.sql is generated from the migrations

## Tasks

- [x] Compare the old file with the migrations and list every real difference (in the PR)
- [x] Generator `npm run db:schema` with a throwaway stack, stable output, `--check` mode (red → green per behaviour)
- [x] `db` CI job checks the file instead of loading it; workflow contract and BDD feature updated
- [x] Text contract tests of `testing/contracts/vitest/db/` kept, moved to pgTAP (`api_privileges.test.sql`) or dropped with a coverage table in the PR
- [x] Docs fragment flow skips the generated file; pending fragments kept as notes in `docs/design/db-schema-notes.md`
- [x] AGENTS.md, `/update-schema`, `.agent/`, guides and `scripts/README.md` updated
- [x] Review of PR #839: `develop` merged and the file regenerated; the two credited-singer schema tests moved to pgTAP and `schemaFunctionRules.test.ts`; the privilege test fixed for CLI 3.5.0; header names the left-out default grants and the scope; interrupts remove the stack and exit non-zero; the rules of the deleted tests restored (mutation-checked); a migration the file cannot show fails the build
- [x] Second review of PR #839: session `SET` lines that move in the dump are no false alarm; an exported `SUPABASE_PROJECT_ID` cannot point the script at another stack; the header names what is not checked; the `search_path` tests require the empty path
- [ ] CI green, owner review and merge

## Walkthrough

`docs/design/db-schema.sql` was maintained by hand next to the migrations and had drifted (for example it had no `storage.objects` policies). It is now generated: `npm run db:schema` builds a throwaway local Supabase stack (own project id, random free ports, removed afterwards, also after a failure or interrupt), runs the migrations, dumps the schema with the stack's `pg_dump` and formats the dump so each object appears once, grouped per table. The output has no timestamps or run-specific lines and is identical on both Supabase image versions in use (the platform's default privileges are cleared first, so only the grants our migrations make show). The `db` job runs `npm run db:schema -- --check`, which fails with the diff and the command to run. The migrations stay the only install and upgrade path.

Tests that compared the text of the old file with the migrations are replaced: grants are checked against the real database by pgTAP, two source-order rules stay as small contract tests, tautological "matches the migration" checks are dropped. The file leaves the version/changelog flow; the explanatory comments and the old header history live in `docs/design/db-schema-notes.md`. A later migration with `COMMENT ON` could carry the comments into the schema itself (not done here).

Review round: the file's header now says that the platform's default grants are left out (a real database can grant more; row-level security is the boundary) and what the file covers. The build compares the stack before and after the migrations and fails when a migration changes something the file cannot show; extensions and storage buckets are listed in the file. Ctrl-C and SIGTERM remove the stack that the run started, also during the removal, and end with a non-zero exit code. The rules that the deleted text tests checked and nothing else did (admins deleting any song, the exact policies of songs and versions, the foreign key actions, the notification kinds, the pinned search paths, `edited_in_app`) are pgTAP tests, each shown to fail under a mutation.

Second review: a function that returns the rows of a table moved two session `SET` lines of `pg_dump`, and the check then blamed a platform function that nobody had touched; `parseDump` drops those lines. The Supabase CLI lets `SUPABASE_PROJECT_ID` override the id in `config.toml`, so the script now always passes its own id and can never remove another local stack. The header no longer promises that every change is seen: role memberships and settings, revoked default privileges, dropped schemas, publications and roles, and objects in other existing schemas are not compared.

Open for the owner: the parallel PRs that edit the file by hand must regenerate it after merging `develop` instead of resolving conflicts.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/Database (Chore 9.1, #821)**: generator, CI check, test migration, docs. (estimate) | 6.0 |
| 2026-12-07 | **Chore/Database (Chore 9.1, #821)**: review fixes of PR #839. (estimate) | 4.0 |
