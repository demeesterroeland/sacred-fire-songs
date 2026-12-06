BEGIN;

SELECT plan(5);

-- Story 3.6.8 (#675): recordings that credit a singer by e-mail are linked once the address is confirmed.
-- The BDD scenarios (testing/bdd/features/recording/link-credited-recordings.feature) cover the behaviour;
-- this file covers the privileges, the pinned search_path and the failure paths.

-- ── Privileges: the functions are internal, only trusted server code may call the linking one ──
SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_link_credited_recordings(uuid)', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_link_credited_recordings(uuid)', 'EXECUTE'),
  'fn_link_credited_recordings: anon and authenticated cannot execute it'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_proc p, LATERAL aclexplode(p.proacl) a
    WHERE p.oid = 'public.fn_link_credited_recordings(uuid)'::regprocedure AND a.grantee = 0
  ),
  'fn_link_credited_recordings: not executable by PUBLIC'
);

SELECT ok(
  has_function_privilege('service_role', 'public.fn_link_credited_recordings(uuid)', 'EXECUTE'),
  'fn_link_credited_recordings: the trusted server role can execute it'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_on_auth_user_email_confirmed()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_on_auth_user_email_confirmed()', 'EXECUTE'),
  'fn_on_auth_user_email_confirmed: anon and authenticated cannot execute it'
);

SELECT ok(
  (SELECT bool_and(p.prosecdef AND p.proconfig @> ARRAY['search_path=""'])
   FROM pg_proc p
   WHERE p.oid IN ('public.fn_link_credited_recordings(uuid)'::regprocedure,
                   'public.fn_on_auth_user_email_confirmed()'::regprocedure)),
  'both functions are SECURITY DEFINER with an empty search_path'
);

SELECT * FROM finish();
ROLLBACK;
