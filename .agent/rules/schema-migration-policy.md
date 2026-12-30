---
trigger: glob
description: Ensure the generated database schema reference is regenerated with every migration.
globs: supabase/migrations/*.sql
---

# Regenerate the Schema Reference

Whenever you create, modify, or delete a migration file in `supabase/migrations/`:

1.  You MUST regenerate `docs/design/db-schema.sql` with `npm run db:schema` and commit the result.
2.  NEVER edit `docs/design/db-schema.sql` by hand and never add a changelog fragment, version or date for it. CI regenerates the file and fails on any difference.
3.  The migrations remain the only way to install or upgrade a database; the file is a reference to read. Use `.agent/workflows/update-schema.md` for the steps.
