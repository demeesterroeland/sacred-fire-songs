-- Row-level security guards SELECT, INSERT, UPDATE and DELETE, not these table rights (#813): TRUNCATE empties a
-- table past every policy, REFERENCES and TRIGGER hang constraints and triggers on it, MAINTAIN (PostgreSQL 17+)
-- locks and rewrites it. The app uses none of them. anon and authenticated got them from the platform's default
-- privileges and from GRANT ALL (user_recordings, recording_shares). Column grants for SELECT and UPDATE stay.
--
-- MAINTAIN does not exist before PostgreSQL 17 and naming it there is an error, hence the dynamic SQL.
--
-- Only what the role that runs the migrations may change: relations it owns (or whose owner it is a member of) and
-- its own default privileges. Another role's defaults in public (supabase_admin has some) stay as they are; the
-- migrations create every table as the migration role, and supabase/tests/database/api_privileges.test.sql fails
-- on a table or view in public that gives anon or authenticated one of these rights.
DO $$
DECLARE
  v_rights text := 'TRUNCATE, REFERENCES, TRIGGER';
  v_relation regclass;
BEGIN
  IF current_setting('server_version_num')::int >= 170000 THEN
    v_rights := v_rights || ', MAINTAIN';
  END IF;

  FOR v_relation IN
    SELECT c.oid::regclass
      FROM pg_catalog.pg_class c
     WHERE c.relnamespace = 'public'::regnamespace
       AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
       AND pg_catalog.pg_has_role(c.relowner, 'USAGE')
  LOOP
    EXECUTE format('REVOKE %s ON TABLE %s FROM anon, authenticated', v_rights, v_relation);
  END LOOP;

  -- New tables and views of the migration role
  EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE %s ON TABLES FROM anon, authenticated', v_rights);
END $$;
