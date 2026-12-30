#!/usr/bin/env bats
# Contract tests for scripts/db/run-migrations.sh (#786).
# psql is stubbed on PATH: it logs every call and keeps
# supabase_migrations.schema_migrations as "version|name" lines in a file.
# Run with: npm run test:scripts

setup() {
  SCRIPT="$BATS_TEST_DIRNAME/../../../scripts/db/run-migrations.sh"
  export MIGRATIONS_DIR="$BATS_TEST_TMPDIR/migrations"
  export DB="$BATS_TEST_TMPDIR/schema_migrations"
  export CALLS="$BATS_TEST_TMPDIR/psql-calls"
  export POSTGRES_PASSWORD="stub"
  mkdir -p "$MIGRATIONS_DIR" "$BATS_TEST_TMPDIR/bin"
  touch "$DB" "$CALLS"

  cat > "$BATS_TEST_TMPDIR/bin/psql" <<'STUB'
#!/bin/sh
sql=""
while [ $# -gt 0 ]; do
  case "$1" in
    -c) sql="$2"; shift ;;
    -f) if [ "$2" = "-" ]; then sql="$(cat)"; else sql="$(cat "$2")"; fi; shift ;;
  esac
  shift
done
printf '%s\n' "$sql" >> "$CALLS"
ver="$(printf '%s\n' "$sql" | sed -n "s/.*WHERE version='\([^']*\)'.*/\1/p")"
case "$sql" in
  *"SELECT COUNT(*)"*) grep -c "^$ver|" "$DB" || true ;;
  *"SELECT name"*) sed -n "s/^$ver|//p" "$DB" ;;
  *"INSERT INTO supabase_migrations"*)
    printf '%s\n' "$sql" | sed -n "s/^VALUES ('\([^']*\)', '\([^']*\)'.*/\1|\2/p" >> "$DB" ;;
esac
STUB
  chmod +x "$BATS_TEST_TMPDIR/bin/psql"
  PATH="$BATS_TEST_TMPDIR/bin:$PATH"
}

migration() {
  printf 'SELECT %s;\n' "'$1'" > "$MIGRATIONS_DIR/$1.sql"
}

@test "two files with the same version stop the migrator before anything is applied" {
  migration 20980101000000_earlier
  migration 20990101000000_a
  migration 20990101000000_b

  run sh "$SCRIPT"

  echo "$output"
  [ "$status" -ne 0 ]
  [[ "$output" == *"20990101000000_a.sql"* ]]
  [[ "$output" == *"20990101000000_b.sql"* ]]
  [[ "$output" != *"Applying migration"* ]]
  [ ! -s "$DB" ]
}

@test "an applied version recorded under another name stops the migrator before anything is applied" {
  echo "20990101000000|20990101000000_a" > "$DB"
  migration 20980101000000_earlier
  migration 20990101000000_b

  run sh "$SCRIPT"

  echo "$output"
  [ "$status" -ne 0 ]
  [[ "$output" == *"20990101000000_a"* ]]
  [[ "$output" == *"20990101000000_b.sql"* ]]
  [[ "$output" != *"Applying migration"* ]]
}

# The Supabase CLI (db push / db reset) records the name without the version.
@test "a version recorded by the Supabase CLI under its short name is skipped" {
  echo "20990101000000|a" > "$DB"
  migration 20990101000000_a

  run sh "$SCRIPT"

  echo "$output"
  [ "$status" -eq 0 ]
  [[ "$output" == *"Skipping 20990101000000_a.sql (already applied)"* ]]
}

@test "a second run skips every migration as already applied" {
  migration 20990101000000_a
  migration 20990101000100_b
  sh "$SCRIPT"

  run sh "$SCRIPT"

  echo "$output"
  [ "$status" -eq 0 ]
  [[ "$output" == *"Skipping 20990101000000_a.sql (already applied)"* ]]
  [[ "$output" == *"Skipping 20990101000100_b.sql (already applied)"* ]]
  [[ "$output" != *"Applying migration"* ]]
}
