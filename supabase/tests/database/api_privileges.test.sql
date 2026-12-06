BEGIN;

SELECT plan(15);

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
    WHERE con.contype = 'f' AND c.relname = 'song_version_sources' AND f.relname = 'songbooks' AND con.confdeltype = 'r'),
  1,
  'song_version_sources: a cited songbook cannot be deleted (ON DELETE RESTRICT)'
);

SELECT is(
  (SELECT count(*)::int FROM pg_constraint
    WHERE conrelid = 'public.notifications'::regclass AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%link_suggestion_accepted%'
      AND pg_get_constraintdef(oid) LIKE '%link_suggestion_declined%'
      AND pg_get_constraintdef(oid) LIKE '%recording_shared%'),
  1,
  'notifications: the type is one of the three known kinds'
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
