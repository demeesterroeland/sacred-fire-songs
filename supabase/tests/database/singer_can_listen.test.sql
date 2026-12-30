BEGIN;

SELECT plan(11);

-- Story 4.6.12 (#892): the singer can hear the recording they are added to. The behaviour is in
-- testing/bdd/features/recording/singer-can-listen.feature; this file covers the privileges, the order of the
-- triggers, several recordings in one statement and the failure path.

SELECT ok(
  (SELECT bool_and(NOT has_function_privilege(r.role, f.fn, 'EXECUTE'))
     FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role),
          (VALUES ('public.fn_check_singer_can_listen()'), ('public.fn_share_with_singer()'),
                  ('public.fn_singer_share_ended()')) AS f(fn)),
  'the trigger functions are not callable through the API'
);

SELECT ok(
  (SELECT count(*) = 3 AND bool_and(p.prosecdef AND p.proconfig @> ARRAY['search_path=""'])
     FROM pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace
      AND p.proname IN ('fn_check_singer_can_listen', 'fn_share_with_singer', 'fn_singer_share_ended')),
  'the trigger functions are SECURITY DEFINER with an empty search_path'
);

SELECT ok(
  has_column_privilege('authenticated', 'public.user_recordings', 'singer_can_listen', 'SELECT')
  AND NOT has_column_privilege('authenticated', 'public.user_recordings', 'singer_email', 'SELECT')
  AND NOT has_column_privilege('anon', 'public.user_recordings', 'singer_email', 'SELECT'),
  'the choice is readable and the singer''s address still is not'
);

SELECT col_default_is('public', 'user_recordings', 'singer_can_listen', 'false', 'recordings are not shared unless the owner chose it');

-- Triggers of one kind fire in the order of their names: "added as singer" looks before the share exists.
SELECT ok('trg_share_with_singer' > 'trg_notify_added_as_singer' COLLATE "C"
  AND (SELECT count(*) = 2 FROM pg_trigger
        WHERE tgrelid = 'public.user_recordings'::regclass
          AND tgname IN ('trg_share_with_singer', 'trg_notify_added_as_singer')),
  'sharing runs after the notice for a published recording'
);

-- ── Fixtures: the seeded member owns three private recordings of a public song; the seeded expert is the singer ──
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_can_listen)
SELECT t.id, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', sv.id, 'Take',
       'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-listen-' || t.id || '.webm', t.can_listen
  FROM (VALUES ('76666666-6666-4666-8666-666666660001'::uuid, true), ('76666666-6666-4666-8666-666666660002'::uuid, true),
               ('76666666-6666-4666-8666-666666660003'::uuid, false)) AS t(id, can_listen),
       (SELECT v.id FROM public.song_versions v JOIN public.compositions c ON c.id = v.composition_id
         WHERE c.is_public ORDER BY v.id LIMIT 1) AS sv;

SELECT is(
  (SELECT count(*)::int FROM public.recording_shares WHERE recording_id::text LIKE '76666666-%'),
  0, 'without a singer account nothing is shared'
);

-- ── A failing share is not hidden: the owner must not read that the singer can listen ──
CREATE FUNCTION pg_temp.boom() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'sharing is broken'; END;
$$;
CREATE TRIGGER pgtap_block_share BEFORE INSERT ON public.recording_shares
FOR EACH ROW EXECUTE FUNCTION pg_temp.boom();

SELECT throws_ok(
  $$UPDATE public.user_recordings SET singer_profile_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
     WHERE id = '76666666-6666-4666-8666-666666660001'$$,
  'P0001', 'sharing is broken', 'a failing share stops the save'
);

SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '76666666-6666-4666-8666-666666660001'),
  NULL, 'and the singer is not saved'
);

DROP TRIGGER pgtap_block_share ON public.recording_shares;

-- ── One statement, several recordings: each follows its own choice ──
UPDATE public.user_recordings SET singer_profile_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
 WHERE id::text LIKE '76666666-%';

SELECT results_eq(
  $$SELECT recording_id FROM public.recording_shares WHERE recording_id::text LIKE '76666666-%'
     AND shared_with_user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' ORDER BY 1$$,
  $$VALUES ('76666666-6666-4666-8666-666666660001'::uuid), ('76666666-6666-4666-8666-666666660002'::uuid)$$,
  'only the recordings with the choice on are shared'
);

-- ── The owner as singer ──
UPDATE public.user_recordings SET singer_profile_id = user_id WHERE id = '76666666-6666-4666-8666-666666660001';

SELECT is(
  (SELECT count(*)::int FROM public.recording_shares WHERE recording_id = '76666666-6666-4666-8666-666666660001'),
  0, 'the previous singer loses access and the owner gets no share with themselves'
);

-- ── Deleting a recording that is shared with its singer ──
SELECT lives_ok(
  $$DELETE FROM public.user_recordings WHERE id = '76666666-6666-4666-8666-666666660002'$$,
  'a recording that is shared with its singer can be deleted'
);

SELECT * FROM finish();
ROLLBACK;
