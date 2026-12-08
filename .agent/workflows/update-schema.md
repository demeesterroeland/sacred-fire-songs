---
description: Regenerate the database schema reference (`docs/design/db-schema.sql`) from the Supabase migrations.
---

`docs/design/db-schema.sql` is generated. Never edit it by hand; no changelog fragment, version or date for it.

1. **Check the migrations**: list `supabase/migrations/` and make sure the new migration is in place.
   ```bash
   ls supabase/migrations
   ```

2. **Regenerate** (needs Docker, about a minute; uses a throwaway stack, never your local database):
   ```bash
   npm run db:schema
   ```

3. **Review the diff**: `git diff docs/design/db-schema.sql` must show exactly what the migration changes. Commit it with the migration.

4. **Check** (optional, writes nothing): `npm run db:schema -- --check` exits 1 with the difference when the file is out of date.

A merge conflict in the file: take either side, merge the migrations, run `npm run db:schema` again.
