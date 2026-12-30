-- Token → session bridge (Story 8.1.3, #709): a request made with a personal access token runs
-- with a JWT that carries the claim `sfs_pat`. Sensitive functions refuse such a session, even
-- for an admin with every scope, and a token session cannot read or change tokens.
BEGIN;

SELECT plan(24);

INSERT INTO public.personal_access_tokens
  (id, owner_id, name, token_hash, token_prefix, scopes, expires_at)
VALUES
  ('80888888-8888-4888-8888-888888880001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Member token',
   repeat('a', 64), 'sfs_pat_aaaaaaaa', ARRAY['songs:read'], now() + interval '30 days'),
  ('80888888-8888-4888-8888-888888880002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin token',
   repeat('b', 64), 'sfs_pat_bbbbbbbb', ARRAY['songs:read', 'library:read', 'library:write', 'songs:write'],
   now() + interval '30 days');

-- The registry: every sensitive function calls the guard.
SELECT is(
  (SELECT array_agg(p.proname::text ORDER BY p.proname)
     FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN ('admin_set_user_role', 'fn_accept_song_link_suggestion', 'fn_admin_set_user_suspension',
                        'fn_catalog_edits_export', 'fn_clear_catalog_edit', 'fn_create_pat',
                        'fn_decline_song_link_suggestion', 'fn_link_song_as_version', 'fn_reopen_song_link_suggestion')
      AND p.prosrc LIKE '%public.fn_refuse_pat_session()%'),
  ARRAY['admin_set_user_role', 'fn_accept_song_link_suggestion', 'fn_admin_set_user_suspension',
        'fn_catalog_edits_export', 'fn_clear_catalog_edit', 'fn_create_pat',
        'fn_decline_song_link_suggestion', 'fn_link_song_as_version', 'fn_reopen_song_link_suggestion'],
  'every sensitive function calls fn_refuse_pat_session()'
);

-- An admin token session with every scope
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'role', 'authenticated',
  'sfs_pat', json_build_object('id', '80888888-8888-4888-8888-888888880002',
                               'scopes', ARRAY['songs:read', 'library:read', 'library:write', 'songs:write'])
)::text, true);
SET LOCAL ROLE authenticated;

SELECT ok(public.fn_is_pat_session(), 'fn_is_pat_session: true for a JWT with the sfs_pat claim');

SELECT throws_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'gatekeeper')$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: a role change is refused'
);

SELECT throws_ok(
  $$SELECT public.fn_admin_set_user_suspension('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, 'test')$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: a suspension is refused'
);

SELECT throws_ok(
  $$SELECT public.fn_catalog_edits_export()$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: the catalog-edit export is refused'
);

SELECT throws_ok(
  $$SELECT public.fn_clear_catalog_edit('song', gen_random_uuid(), now())$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: clearing a catalog-edit marker is refused'
);

SELECT throws_ok(
  $$SELECT public.fn_create_pat('From a token', ARRAY['songs:read'], 30)$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: a token cannot create a token'
);

-- Linking songs and deciding link suggestions (#808)
SELECT throws_ok(
  $$SELECT public.fn_link_song_as_version(gen_random_uuid(), gen_random_uuid())$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: linking songs is refused'
);

SELECT throws_ok(
  $$SELECT public.fn_accept_song_link_suggestion(gen_random_uuid())$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: accepting a link suggestion is refused'
);

SELECT throws_ok(
  $$SELECT public.fn_decline_song_link_suggestion(gen_random_uuid())$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: declining a link suggestion is refused'
);

SELECT throws_ok(
  $$SELECT public.fn_reopen_song_link_suggestion(gen_random_uuid())$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: reopening a link suggestion is refused'
);

SELECT is_empty(
  $$SELECT id FROM public.personal_access_tokens$$,
  'admin token session: cannot read any token metadata'
);

SELECT is_empty(
  $$UPDATE public.personal_access_tokens SET revoked_at = now() RETURNING id$$,
  'admin token session: cannot revoke tokens'
);

-- Direct profile updates bypass the functions above; a token session reaches no other member's row (#713).
SELECT is_empty(
  $$UPDATE public.profiles SET role = 'admin' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' RETURNING id$$,
  'admin token session: a direct role update changes nothing'
);

SELECT is_empty(
  $$UPDATE public.profiles SET status = 'suspended' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' RETURNING id$$,
  'admin token session: a direct status update changes nothing'
);

RESET ROLE;

-- A member token session
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'role', 'authenticated',
  'sfs_pat', json_build_object('id', '80888888-8888-4888-8888-888888880001', 'scopes', ARRAY['songs:read'])
)::text, true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$SELECT public.fn_create_pat('From a token', ARRAY['songs:read'], 30)$$,
  '42501', 'Not allowed with a personal access token',
  'member token session: a token cannot create a token'
);

SELECT is_empty(
  $$SELECT id FROM public.personal_access_tokens$$,
  'member token session: cannot read its own token metadata'
);

-- The own row is reachable; the profile triggers refuse the sensitive fields there.
SELECT throws_ok(
  $$UPDATE public.profiles SET role = 'admin' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'$$,
  '42501', 'This profile field cannot be changed',
  'member token session: a direct update of the own role is refused'
);

RESET ROLE;

-- The same users in a browser session (no sfs_pat claim) keep their rights.
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'role', 'authenticated'
)::text, true);
SET LOCAL ROLE authenticated;

SELECT ok(NOT public.fn_is_pat_session(), 'fn_is_pat_session: false for a browser session');

SELECT lives_ok(
  $$SELECT public.fn_catalog_edits_export()$$,
  'admin browser session: the catalog-edit export still works'
);

SELECT throws_ok(
  $$SELECT public.fn_decline_song_link_suggestion(gen_random_uuid())$$,
  'P0002', 'Suggestion not found',
  'admin browser session: a decision still reaches the suggestion lookup'
);

SELECT lives_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'gatekeeper')$$,
  'admin browser session: a role change still works'
);

SELECT isnt_empty(
  $$SELECT id FROM public.personal_access_tokens$$,
  'admin browser session: still reads token metadata'
);

RESET ROLE;

SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'role', 'authenticated'
)::text, true);
SET LOCAL ROLE authenticated;

SELECT lives_ok(
  $$SELECT public.fn_create_pat('From the browser', ARRAY['songs:read'], 30)$$,
  'member browser session: can still create a token'
);

RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
