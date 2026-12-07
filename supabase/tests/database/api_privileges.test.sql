BEGIN;

SELECT plan(25);

-- Who may call what, and who may write which table. docs/design/db-schema.sql is generated from the migrations
-- (#821), so the contract tests that compared its text with the migrations are gone; the grants they checked are
-- checked here, against the real database. Row-level rules live in the suites of each domain.

-- 1. Functions only signed-in users call: authenticated can execute, anon and service_role cannot
SELECT is(
  (SELECT coalesce(string_agg(sig, ', ' ORDER BY sig), '')
     FROM unnest(ARRAY[
       'public.admin_set_user_role(uuid, public.user_role)',
       'public.fn_catalog_edits_export()',
       'public.fn_clear_catalog_edit(text, uuid, timestamptz)',
       'public.fn_suggest_song_link(uuid, uuid, text)',
       'public.fn_withdraw_song_link_suggestion(uuid)',
       'public.fn_decline_song_link_suggestion(uuid, text)',
       'public.fn_preview_song_link_suggestion(uuid, boolean)',
       'public.fn_accept_song_link_suggestion(uuid, boolean)',
       'public.fn_reopen_song_link_suggestion(uuid)',
       'public.fn_open_song_link_suggestion_count()',
       'public.fn_link_song_as_version(uuid, uuid)',
       'public.fn_preview_song_link(uuid, uuid)'
     ]) AS sig
    WHERE NOT has_function_privilege('authenticated', sig, 'EXECUTE')
       OR has_function_privilege('anon', sig, 'EXECUTE')
       OR has_function_privilege('service_role', sig, 'EXECUTE')),
  '',
  'signed-in-only functions: authenticated can execute, anon and service_role cannot'
);

-- 2. Internal functions and trigger functions: neither an anonymous nor a signed-in caller can execute them.
-- Only the API roles a migration revokes are asserted. A new function is granted to service_role by default on
-- some Supabase images (CLI 3.x) and not on others (CLI 2.113), so a service_role revoke is asserted only for the
-- functions whose migration makes it.
SELECT is(
  (SELECT coalesce(string_agg(sig, ', ' ORDER BY sig), '')
     FROM unnest(ARRAY[
       'public.fn_track_catalog_edit()',
       'public.fn_assert_can_link_song(uuid, uuid)',
       'public.fn_assert_can_review_link(uuid, uuid)',
       'public.fn_link_song_as_version_core(uuid, uuid, uuid)',
       'public.fn_close_link_suggestions_on_song_delete()',
       'public.fn_close_link_suggestions_on_visibility_change()'
     ]) AS sig
    WHERE has_function_privilege('anon', sig, 'EXECUTE')
       OR has_function_privilege('authenticated', sig, 'EXECUTE')),
  '',
  'internal functions: anon and authenticated cannot execute them'
);

SELECT is(
  (SELECT coalesce(string_agg(sig, ', ' ORDER BY sig), '')
     FROM unnest(ARRAY[
       'public.fn_track_catalog_edit()',
       'public.fn_assert_can_review_link(uuid, uuid)',
       'public.fn_link_song_as_version_core(uuid, uuid, uuid)',
       'public.fn_close_link_suggestions_on_song_delete()',
       'public.fn_close_link_suggestions_on_visibility_change()'
     ]) AS sig
    WHERE has_function_privilege('service_role', sig, 'EXECUTE')),
  '',
  'internal functions whose migration revokes service_role as well: service_role cannot execute them'
);

-- 3. The filter counts are read-only and open to every API role
SELECT is(
  (SELECT coalesce(string_agg(role_name, ', ' ORDER BY role_name), '')
     FROM unnest(ARRAY['anon', 'authenticated', 'service_role']) AS role_name
    WHERE NOT has_function_privilege(role_name, 'public.fn_search_filter_counts()', 'EXECUTE')),
  '',
  'fn_search_filter_counts: anon, authenticated and service_role can execute'
);

SELECT is(
  (SELECT prosecdef FROM pg_proc WHERE oid = 'public.fn_search_filter_counts()'::regprocedure),
  false,
  'fn_search_filter_counts: runs as the caller (SECURITY INVOKER), so row-level security applies'
);

-- 4. Tables the API roles may read but never write
SELECT is(
  (SELECT coalesce(string_agg(format('%s %s on %s', role_name, priv, tbl), ', ' ORDER BY tbl, role_name, priv), '')
     FROM unnest(ARRAY['public.admin_audit_log', 'public.song_link_suggestions', 'public.composition_redirects', 'public.song_link_audit']) AS tbl
    CROSS JOIN unnest(ARRAY['anon', 'authenticated']) AS role_name
    CROSS JOIN unnest(ARRAY['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']) AS priv
    WHERE has_table_privilege(role_name, tbl, priv)),
  '',
  'admin_audit_log, song_link_suggestions, composition_redirects, song_link_audit: anon and authenticated cannot write'
);

SELECT ok(
  has_table_privilege('authenticated', 'public.admin_audit_log', 'SELECT')
  AND has_table_privilege('authenticated', 'public.song_link_suggestions', 'SELECT'),
  'admin_audit_log and song_link_suggestions: authenticated can read (row-level security decides which rows)'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.admin_audit_log', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.song_link_suggestions', 'SELECT'),
  'admin_audit_log and song_link_suggestions: anon cannot read'
);

-- Recently viewed (#813): the member upserts and reads the history, a guest has no part in it. Row-level security
-- limits both to the own rows (songs.test.sql).
SELECT ok(
  has_table_privilege('authenticated', 'public.song_views', 'SELECT')
  AND has_table_privilege('authenticated', 'public.song_views', 'INSERT')
  AND has_column_privilege('authenticated', 'public.song_views', 'user_id', 'UPDATE')
  AND has_column_privilege('authenticated', 'public.song_views', 'song_id', 'UPDATE')
  AND has_column_privilege('authenticated', 'public.song_views', 'viewed_at', 'UPDATE')
  AND NOT has_column_privilege('authenticated', 'public.song_views', 'id', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.song_views', 'DELETE'),
  'song_views: authenticated has what the app needs (select, insert, update of the upserted columns), no more'
);

SELECT ok(
  NOT has_any_column_privilege('anon', 'public.song_views', 'SELECT, INSERT, UPDATE')
  AND NOT has_table_privilege('anon', 'public.song_views', 'DELETE'),
  'song_views: anon cannot read or write'
);

-- Rights that row-level security does not guard (#813): TRUNCATE empties a table past every policy, REFERENCES and
-- TRIGGER hang constraints and triggers on it, MAINTAIN (PostgreSQL 17+) locks and rewrites it. The app uses none of
-- them, so anon and authenticated hold none, on any table or view of public. Checked from the catalog, so a new table
-- is covered without a new line here.
CREATE FUNCTION pg_temp.unguarded_privileges(relations oid[])
RETURNS text LANGUAGE sql AS $$
  SELECT coalesce(string_agg(format('%s %s on %s', role_name, priv, rel::regclass), ', '
                             ORDER BY rel::regclass::text, role_name, priv), '')
    FROM unnest(relations) AS rel
   CROSS JOIN unnest(ARRAY['anon', 'authenticated']) AS role_name
   CROSS JOIN unnest(ARRAY['TRUNCATE', 'REFERENCES', 'TRIGGER']
              || CASE WHEN current_setting('server_version_num')::int >= 170000
                      THEN ARRAY['MAINTAIN'] ELSE ARRAY[]::text[] END) AS priv
   -- REFERENCES can also be granted per column
   WHERE CASE WHEN priv = 'REFERENCES' THEN has_any_column_privilege(role_name, rel, priv)
              ELSE has_table_privilege(role_name, rel, priv) END
$$;

SELECT is(
  pg_temp.unguarded_privileges(ARRAY(
    SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p', 'v', 'm', 'f'))),
  '',
  'every table and view in public: anon and authenticated have no TRUNCATE, REFERENCES, TRIGGER or MAINTAIN'
);

-- The default privileges for what the migration role creates later (this test runs as that role)
CREATE TABLE public.pgtap_new_table (id int);
CREATE VIEW public.pgtap_new_view AS SELECT id FROM public.pgtap_new_table;

SELECT is(
  pg_temp.unguarded_privileges(ARRAY['public.pgtap_new_table'::regclass, 'public.pgtap_new_view'::regclass]::oid[]),
  '',
  'a new table or view in public does not give anon or authenticated those rights either'
);

-- 5. Rules of the data model that only a constraint or an index can hold
SELECT is(
  (SELECT count(*)::int FROM pg_indexes
    WHERE schemaname = 'public' AND tablename = 'song_versions'
      AND indexdef ~ 'UNIQUE INDEX .*\(composition_id, catalog_source_id\)'),
  1,
  'song_versions: a catalog source id is unique per song'
);

SELECT is(
  (SELECT count(*)::int FROM pg_indexes
    WHERE schemaname = 'public' AND tablename = 'song_link_suggestions'
      AND indexdef LIKE '%UNIQUE INDEX%' AND indexdef LIKE '%LEAST(source_id, target_id)%' AND indexdef LIKE '%GREATEST(source_id, target_id)%'
      AND indexdef LIKE '%(status = ''open''::text)%'),
  1,
  'song_link_suggestions: a pair of songs has at most one open suggestion'
);

SELECT is(
  (SELECT count(*)::int FROM pg_constraint con
     JOIN pg_class c ON c.oid = con.conrelid
     JOIN pg_class f ON f.oid = con.confrelid
    WHERE con.contype = 'f' AND c.relname = 'song_version_sources' AND f.relname = 'songbooks'
      AND con.confdeltype = 'r' AND con.confupdtype = 'c'),
  1,
  'song_version_sources: a cited songbook cannot be deleted (ON DELETE RESTRICT) and a new songbook id follows (ON UPDATE CASCADE)'
);

SELECT is(
  (SELECT count(*)::int FROM pg_constraint con
     JOIN pg_attribute a ON a.attrelid = con.conrelid AND a.attnum = con.conkey[1]
    WHERE con.contype = 'f' AND con.conrelid = 'public.song_link_audit'::regclass AND a.attname = 'suggestion_id'
      AND con.confrelid = 'public.song_link_suggestions'::regclass AND con.confdeltype = 'n'),
  1,
  'song_link_audit: suggestion_id references song_link_suggestions and the audit row stays when the suggestion goes (ON DELETE SET NULL)'
);

SELECT is(
  (SELECT array_agg(m[1] ORDER BY m[1])
     FROM pg_constraint con, LATERAL regexp_matches(pg_get_constraintdef(con.oid), '''([a-z_]+)''::text', 'g') AS m
    WHERE con.conrelid = 'public.notifications'::regclass AND con.contype = 'c'),
  ARRAY['credited_singer_linked', 'link_suggestion_accepted', 'link_suggestion_declined', 'recording_shared'],
  'notifications: the type is exactly one of the four known kinds (a new kind needs a new line here)'
);

SELECT is(
  (SELECT string_agg(format('%s.%s', c.relname, a.attname), ', ' ORDER BY c.relname)
     FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid
    WHERE c.relnamespace = 'public'::regnamespace AND c.relname IN ('compositions', 'song_versions') AND a.attname = 'edited_in_app'
      AND a.attnotnull
      AND pg_get_expr((SELECT d.adbin FROM pg_attrdef d WHERE d.adrelid = a.attrelid AND d.adnum = a.attnum), a.attrelid) = 'false'),
  'compositions.edited_in_app, song_versions.edited_in_app',
  'edited_in_app is NOT NULL DEFAULT false on compositions and song_versions'
);

-- A SECURITY DEFINER function runs with its owner's rights, so a caller must not be able to put their own schema
-- first on its search_path. Every such function of ours pins the path to nothing (''). The six older ones listed here
-- pin it to public; a new function does not join them.
SELECT is(
  (SELECT coalesce(string_agg(p.oid::regprocedure::text, ', ' ORDER BY p.oid::regprocedure::text), '')
     FROM pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace AND p.prosecdef
      AND NOT coalesce('search_path=""' = ANY (p.proconfig), false)
      AND NOT (p.proname IN ('fn_check_song_manage_access', 'fn_is_admin', 'fn_notify_recording_shared',
                             'fn_remove_recording_share_notification', 'has_recording_share', 'is_recording_owner')
               AND coalesce('search_path=public' = ANY (p.proconfig), false))),
  '',
  'every SECURITY DEFINER function in public pins an empty search_path (six older ones: public)'
);

-- 6. Songs and versions: no policy is open to everyone
SELECT is(
  (SELECT coalesce(string_agg(tablename || ': ' || policyname, ', ' ORDER BY tablename, policyname), '')
     FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('compositions', 'song_versions')
      AND (qual = 'true' OR with_check = 'true')),
  '',
  'compositions and song_versions: no policy lets everyone in (USING (true) or WITH CHECK (true))'
);

-- Functions that run as the caller but still must not read a schema the caller put first on the path.
SELECT is(
  (SELECT coalesce(string_agg(sig, ', ' ORDER BY sig), '')
     FROM unnest(ARRAY[
       'public.fn_guard_profile_fields()',
       'public.fn_track_catalog_edit()',
       'public.fn_merge_song_names(text[], text)'
     ]) AS sig
    WHERE NOT coalesce('search_path=""' = ANY ((SELECT proconfig FROM pg_proc WHERE oid = sig::regprocedure)::text[]), false)),
  '',
  'fn_guard_profile_fields, fn_track_catalog_edit and fn_merge_song_names pin an empty search_path'
);

-- The complete list of who may do what with songs and versions. A policy that disappears (for example the one that lets
-- admins delete any song) or one that is added shows up here, and the change has to be read and approved.
SELECT policies_are(
  'public', 'compositions',
  ARRAY[
    'Admins can manage all songs',
    'Admins can update all songs',
    'Authenticated users can view appropriate songs',
    'Owners can manage their songs',
    'Owners can update their songs',
    'Owners can view their own songs',
    'Public songs are viewable by everyone',
    'Suspended accounts cannot delete',
    'Suspended accounts cannot insert',
    'Suspended accounts cannot update',
    'Token sessions cannot delete songs',
    'Token sessions insert only own songs',
    'Token sessions update only own songs'
  ],
  'compositions: exactly these policies'
);

SELECT policies_are(
  'public', 'song_versions',
  ARRAY[
    'Admins can update all versions',
    'Allow contributors and admins to delete versions',
    'Allow contributors and admins to update versions',
    'Authenticated users can view appropriate versions',
    'Contributors can update their versions',
    'Owners can view their own song versions',
    'Respect composition privacy for versions',
    'Song managers can insert versions',
    'Suspended accounts cannot delete',
    'Suspended accounts cannot insert',
    'Suspended accounts cannot update',
    'Token sessions cannot delete versions',
    'Token sessions insert versions only on own songs',
    'Token sessions update only own versions'
  ],
  'song_versions: exactly these policies'
);

-- 7. Both storage buckets of the app have their access rules
SELECT is(
  (SELECT count(*)::int FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND (qual LIKE '%''avatars''%' OR with_check LIKE '%''avatars''%')),
  4,
  'storage.objects: the avatars bucket has a read, an upload, an update and a delete policy'
);

SELECT is(
  (SELECT count(*)::int FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND (qual LIKE '%''rehearsals''%' OR with_check LIKE '%''rehearsals''%')),
  5,
  'storage.objects: the rehearsals bucket has two read policies (own and public takes), an upload, an update and a delete policy'
);

SELECT * FROM finish();
ROLLBACK;
