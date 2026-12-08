BEGIN;

SELECT plan(9);

-- Story 3.6.14 (#912): delete a user account. The behaviour is in testing/bdd/features/admin/delete-account.feature;
-- this file covers privileges, personal access token sessions, and that no user column is forgotten.

SELECT ok(
  (SELECT bool_and(has_function_privilege('authenticated', f, 'EXECUTE') AND NOT has_function_privilege('anon', f, 'EXECUTE'))
     FROM unnest(ARRAY['public.fn_request_account_deletion(uuid, text)', 'public.fn_cancel_account_deletion(uuid)']) f)
  AND NOT has_function_privilege('service_role', 'public.fn_request_account_deletion(uuid, text)', 'EXECUTE')
  AND has_function_privilege('service_role', 'public.fn_cancel_account_deletion(uuid)', 'EXECUTE'),
  'signed-in users can call the request and the undo, the server only the undo'
);

SELECT ok(
  (SELECT bool_and(has_function_privilege('service_role', f, 'EXECUTE') AND NOT has_function_privilege('anon', f, 'EXECUTE')
                   AND NOT has_function_privilege('authenticated', f, 'EXECUTE'))
     FROM unnest(ARRAY['public.fn_start_due_account_deletions()', 'public.fn_finish_account_deletion(uuid)']) f),
  'only the server can delete for good'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.account_deletions', 'SELECT, INSERT, UPDATE, DELETE')
  AND NOT has_table_privilege('authenticated', 'public.account_deletions', 'INSERT, UPDATE, DELETE')
  AND NOT has_table_privilege('service_role', 'public.account_deletions', 'INSERT, UPDATE, DELETE'),
  'the table is written by the functions only'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_account_addresses(uuid)', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_account_addresses(uuid)', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'public.fn_account_addresses(uuid)', 'EXECUTE'),
  'nobody can ask for the addresses of an account');

-- A new reference to a profile must be thought about in fn_finish_account_deletion: these two block the deletion
-- until they are emptied there; every other one is CASCADE or SET NULL.
SELECT is(
  (SELECT array_agg(conname::text ORDER BY conname) FROM pg_constraint
    WHERE contype = 'f' AND confrelid = 'public.profiles'::regclass AND confdeltype NOT IN ('c', 'n')),
  ARRAY['compositions_owner_id_fkey', 'song_versions_contributor_id_fkey'],
  'no other reference to a profile blocks the deletion'
);

-- An account that was not requested is never deleted, also not by the server.
SELECT is(public.fn_finish_account_deletion('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'), false,
          'an account without a request is not deleted');

-- Personal access token sessions
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'role', 'authenticated',
  'sfs_pat', json_build_object('id', '80888888-8888-4888-8888-888888880002', 'scopes', ARRAY['songs:write'])
)::text, true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$SELECT public.fn_request_account_deletion('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'member@sfs.example')$$,
  '42501', 'Not allowed with a personal access token', 'a token session cannot ask for a deletion'
);
SELECT throws_ok(
  $$SELECT public.fn_cancel_account_deletion('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13')$$,
  '42501', 'Not allowed with a personal access token', 'a token session cannot undo a deletion'
);

-- A member cannot see who is being deleted.
RESET ROLE;
INSERT INTO public.account_deletions (user_id, by_member, was_suspended)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false);
SELECT set_config('request.jwt.claims',
  '{"sub": "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12", "role": "authenticated"}', true);
SET LOCAL ROLE authenticated;
SELECT is((SELECT count(*)::int FROM public.account_deletions), 0, 'only admins can read the planned deletions');

SELECT * FROM finish();

ROLLBACK;
