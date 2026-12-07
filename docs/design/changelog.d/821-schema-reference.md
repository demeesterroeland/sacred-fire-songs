---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Chore 9.1 (#821): `docs/design/db-schema.sql` is generated from the migrations (`npm run db:schema`) and checked by the `db` job instead of being maintained by hand; the database CI gate, the database contract tests and the docs fragment flow (generated files are skipped) are updated, and the old "known gap" about missing `storage.objects` policies is gone (the generated file contains them). The file's header says that platform default grants are left out (a real database can grant more, row-level security is the boundary) and what the file covers; a migration that changes another object of `auth` or `storage`, or adds a schema, publication or role, fails the build (the header names what is not compared); storage buckets and extensions that the migrations create are listed; an interrupt removes the throwaway stack and exits non-zero.
