BEGIN;

SELECT plan(5);

-- Story 3.6.12 (#847): no new singer links or shares for a suspended account. The behaviour is in
-- testing/bdd/features/admin/suspended-no-new-links.feature; this file covers privileges and the guards'
-- reach beyond the API roles.

SELECT ok(
  (SELECT bool_and(NOT has_function_privilege(r.role, f.fn, 'EXECUTE'))
     FROM (VALUES ('anon'), ('authenticated')) AS r(role),
          (VALUES ('public.fn_require_active_account(uuid)'),
                  ('public.fn_guard_singer_link()'),
                  ('public.fn_guard_recording_share()'),
                  ('public.fn_link_credited_recordings(uuid)'),
                  ('public.fn_process_singer_invite(uuid, uuid, boolean, boolean)')) AS f(fn)),
  'the guards and the linking functions are not callable by anon or authenticated'
);

SELECT ok(
  (SELECT bool_and(p.prosecdef AND p.proconfig @> ARRAY['search_path=""'])
     FROM pg_proc p
    WHERE p.oid IN ('public.fn_require_active_account(uuid)'::regprocedure,
                    'public.fn_guard_singer_link()'::regprocedure,
                    'public.fn_guard_recording_share()'::regprocedure,
                    'public.search_users_for_sharing(text)'::regprocedure)),
  'they are SECURITY DEFINER with an empty search_path'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.search_users_for_sharing(text)', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'public.search_users_for_sharing(text)', 'EXECUTE'),
  'the member search keeps its grants'
);

-- ── Server code (no RLS) is held by the same guards ──
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path)
SELECT '73333333-3333-4333-8333-333333330001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', sv.id, 'Take',
       'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-suspended.webm'
  FROM public.song_versions sv ORDER BY sv.id LIMIT 1;

UPDATE public.profiles SET status = 'suspended' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';

SELECT throws_ok(
  $$UPDATE public.user_recordings SET singer_profile_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
     WHERE id = '73333333-3333-4333-8333-333333330001'$$,
  '42501', 'This account cannot be added',
  'a trusted writer cannot add a suspended singer either'
);

SELECT throws_ok(
  $$INSERT INTO public.recording_shares (recording_id, shared_with_user_id)
    VALUES ('73333333-3333-4333-8333-333333330001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12')$$,
  '42501', 'This account cannot be added',
  'a trusted writer cannot share with a suspended account either'
);

SELECT * FROM finish();

ROLLBACK;
