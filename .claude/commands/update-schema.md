Regenerate `docs/design/db-schema.sql` from the Supabase migrations.

`docs/design/db-schema.sql` is a **generated** reference of the final schema (each object once, grouped per table). Never edit it by hand and never write a changelog fragment, a version or a date for it; the `db` CI job regenerates it and fails on any difference.

## Steps

1. **Check the migrations**: list `supabase/migrations/` and make sure the new migration is in place and passes `npx supabase test db` (pgTAP) where relevant.

2. **Regenerate**: run `npm run db:schema` (needs Docker; takes about a minute). It builds a throwaway local Supabase stack with its own project id and random ports, runs the migrations, dumps the schema and writes `docs/design/db-schema.sql`. It never touches your own local database and removes the stack afterwards, also after a failure.

3. **Review the diff**: `git diff docs/design/db-schema.sql` must show exactly what the migration changes. Commit the regenerated file together with the migration.

4. **Check** (optional): `npm run db:schema -- --check` writes nothing and exits 1 with the difference when the committed file is out of date.

A merge conflict in the file: take either side, merge the migrations, then run `npm run db:schema` again. Never resolve it by hand.

Notes that used to live in the file's `--` comments are in `docs/design/db-schema-notes.md`.

$ARGUMENTS
