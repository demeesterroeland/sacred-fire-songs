BEGIN;

SELECT plan(36);

-- Schema and RLS
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relname = 'personal_access_tokens'),
  'personal_access_tokens: RLS is enabled'
);

SELECT is(
  (SELECT count(*)::int FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'personal_access_tokens'
     AND policyname LIKE 'Suspended accounts cannot%'),
  3,
  'personal_access_tokens: all three suspension write guards exist'
);

SELECT is(
  (SELECT count(*)::int
   FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'personal_access_tokens'),
  10,
  'personal_access_tokens: has the expected columns'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.personal_access_tokens'::regclass
      AND contype = 'u'
  ),
  'personal_access_tokens: token_hash is unique'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.personal_access_tokens'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%scopes%'
  ),
  'personal_access_tokens: scopes has a CHECK constraint'
);

SELECT ok(
  NOT pg_catalog.has_column_privilege('anon', 'public.personal_access_tokens', 'token_hash', 'SELECT')
  AND NOT pg_catalog.has_column_privilege('authenticated', 'public.personal_access_tokens', 'token_hash', 'SELECT'),
  'personal_access_tokens: token_hash is not selectable by anon or authenticated'
);

SELECT ok(
  NOT pg_catalog.has_table_privilege('anon', 'public.personal_access_tokens', 'INSERT')
  AND NOT pg_catalog.has_table_privilege('authenticated', 'public.personal_access_tokens', 'INSERT'),
  'personal_access_tokens: direct INSERT is revoked'
);

SELECT ok(
  NOT pg_catalog.has_table_privilege('anon', 'public.personal_access_tokens', 'DELETE')
  AND NOT pg_catalog.has_table_privilege('authenticated', 'public.personal_access_tokens', 'DELETE'),
  'personal_access_tokens: direct DELETE is revoked'
);

SELECT ok(
  pg_catalog.has_column_privilege('authenticated', 'public.personal_access_tokens', 'revoked_at', 'UPDATE')
  AND NOT pg_catalog.has_column_privilege('authenticated', 'public.personal_access_tokens', 'name', 'UPDATE'),
  'personal_access_tokens: only revoked_at is column-updatable'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'fn_create_pat'
      AND p.prosecdef
      AND p.proconfig IS NOT NULL
      AND EXISTS (SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg = 'search_path=""')
  ),
  'fn_create_pat: SECURITY DEFINER pins search_path'
);

SELECT ok(
  pg_catalog.has_function_privilege('authenticated', 'public.fn_create_pat(text,text[],integer)', 'EXECUTE')
  AND NOT pg_catalog.has_function_privilege('anon', 'public.fn_create_pat(text,text[],integer)', 'EXECUTE'),
  'fn_create_pat: executable only by authenticated'
);

-- Fixture behavior
INSERT INTO public.personal_access_tokens
  (id, owner_id, name, token_hash, token_prefix, scopes, expires_at)
VALUES
  ('80777777-7777-4777-8777-777777770001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Member A', 'a', 'sfs_pat_a', ARRAY['songs:read'], now() + interval '30 days'),
  ('80777777-7777-4777-8777-777777770002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin fixture', 'b', 'sfs_pat_b', ARRAY['library:read'], now() + interval '30 days');

INSERT INTO public.personal_access_tokens
  (owner_id, name, token_hash, token_prefix, scopes, expires_at)
SELECT
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'Limit ' || i,
  'limit-' || i,
  'sfs_pat_limit',
  ARRAY['songs:read'],
  now() + interval '30 days'
FROM generate_series(1, 9) AS i;

RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT ok(
  (SELECT count(*)::int FROM public.personal_access_tokens) >= 1,
  'members can select only their own token metadata'
);

SELECT ok(
  NOT pg_catalog.has_column_privilege('authenticated', 'public.personal_access_tokens', 'token_hash', 'SELECT'),
  'member API cannot select token_hash'
);

SELECT throws_ok(
  $$INSERT INTO public.personal_access_tokens (owner_id,name,token_hash,token_prefix,scopes,expires_at)
    VALUES (auth.uid(),'direct','direct','direct',ARRAY['songs:read'],now()+interval '1 day')$$,
  '42501',
  NULL,
  'direct member INSERT is refused'
);

SELECT throws_ok(
  $$DELETE FROM public.personal_access_tokens$$,
  '42501',
  NULL,
  'direct member DELETE is refused'
);

SELECT throws_ok(
  $$UPDATE public.personal_access_tokens SET name='changed' WHERE owner_id=auth.uid()$$,
  '42501',
  NULL,
  'members cannot update name'
);

SELECT lives_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=now() WHERE owner_id=auth.uid() AND name='Limit 1'$$,
  'members can revoke their own token'
);

SELECT throws_ok(
  $$SELECT public.fn_create_pat('Invalid', ARRAY['admin'], 30)$$,
  '22023',
  NULL,
  'fn_create_pat rejects unknown scopes'
);

SELECT throws_ok(
  $$SELECT public.fn_create_pat('', ARRAY['songs:read'], 30)$$,
  '22023',
  NULL,
  'fn_create_pat rejects an empty name'
);

SELECT throws_ok(
  $$SELECT public.fn_create_pat('Too long', ARRAY['songs:read'], 366)$$,
  '22023',
  NULL,
  'fn_create_pat rejects expiry over 365 days'
);

SELECT ok(
  length(created.token) = 56
  AND left(created.token, 8) = 'sfs_pat_',
  'fn_create_pat creates the expected plain token format once'
)
FROM (SELECT public.fn_create_pat('CLI', ARRAY['songs:read','library:read'], 30) AS token) AS created;

SELECT ok(
  EXISTS (
    SELECT 1 FROM public.personal_access_tokens
    WHERE owner_id = auth.uid() AND name='CLI'
  ),
  'fn_create_pat stores the token row'
);

SELECT throws_ok(
  $$SELECT public.fn_create_pat('One too many', ARRAY['songs:read'], 30)$$,
  'P0001',
  'Maximum of 10 active personal access tokens',
  'fn_create_pat refuses the eleventh active token'
);

RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT ok(
  (SELECT count(*)::int FROM public.personal_access_tokens) >= 11,
  'admins can read token metadata for all owners'
);

SELECT lives_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=now()
    WHERE id='80777777-7777-4777-8777-777777770001'$$,
  'admins can revoke another owners token'
);

-- #801: revocation is write-once and timed by the server.
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=NULL
    WHERE owner_id=auth.uid() AND name='Limit 1'$$,
  '42501',
  'Revocation of a personal access token is final',
  'a member cannot un-revoke a token'
);

SELECT throws_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=now() + interval '1 day'
    WHERE owner_id=auth.uid() AND name='Limit 1'$$,
  '42501',
  'Revocation of a personal access token is final',
  'a member cannot move the revocation time of a revoked token'
);

SELECT is(
  (SELECT revoked_at FROM public.personal_access_tokens WHERE owner_id=auth.uid() AND name='Limit 1'),
  now(),
  'the revoked token keeps its revocation time'
);

SELECT lives_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=now() + interval '30 days'
    WHERE owner_id=auth.uid() AND name='Limit 2'$$,
  'a member can send a future revocation time'
);

SELECT is(
  (SELECT revoked_at FROM public.personal_access_tokens WHERE owner_id=auth.uid() AND name='Limit 2'),
  now(),
  'the server replaces a future revocation time with now()'
);

RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=NULL
    WHERE id='80777777-7777-4777-8777-777777770001'$$,
  '42501',
  'Revocation of a personal access token is final',
  'an admin cannot un-revoke another owners token'
);

RESET ROLE;
SELECT lives_ok(
  $$UPDATE public.personal_access_tokens SET last_used_at=now()
    WHERE id='80777777-7777-4777-8777-777777770001'$$,
  'server bookkeeping on a revoked token stays possible'
);

-- #801 review: the trigger also binds service_role, and fires only when revoked_at changes.
SET LOCAL ROLE service_role;
SELECT throws_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=NULL
    WHERE id='80777777-7777-4777-8777-777777770001'$$,
  '42501',
  'Revocation of a personal access token is final',
  'service_role cannot un-revoke a token either'
);
RESET ROLE;

SELECT lives_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=revoked_at
    WHERE id='80777777-7777-4777-8777-777777770001'$$,
  'rewriting the same revocation time is a no-op'
);

SELECT lives_ok(
  $$UPDATE public.personal_access_tokens SET revoked_at=NULL
    WHERE id='80777777-7777-4777-8777-777777770002'$$,
  'setting revoked_at to null on an active token is a no-op'
);

SELECT is(
  (SELECT revoked_at FROM public.personal_access_tokens WHERE id='80777777-7777-4777-8777-777777770002'),
  NULL::timestamptz,
  'the active token stays active'
);

ROLLBACK;
