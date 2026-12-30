-- Token → session bridge (Story 8.1.3, #709): fn_resolve_pat turns a token hash into the
-- token owner and scopes for the app server; only the service role may call it.
BEGIN;

SELECT plan(15);

-- Fixtures: one token per state. The plain tokens are known here so the hashes match the
-- app side (sha256 hex of the full `sfs_pat_…` string).
INSERT INTO public.personal_access_tokens
  (id, owner_id, name, token_hash, token_prefix, scopes, expires_at, revoked_at)
VALUES
  ('80999999-9999-4999-8999-999999990001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Valid',
   encode(extensions.digest('sfs_pat_validvalidvalidvalidvalidvalidvalidvalidvali', 'sha256'), 'hex'),
   'sfs_pat_validval', ARRAY['songs:read', 'library:read'], now() + interval '30 days', NULL),
  ('80999999-9999-4999-8999-999999990002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Revoked',
   encode(extensions.digest('sfs_pat_revokedrevokedrevokedrevokedrevokedrevokedre', 'sha256'), 'hex'),
   'sfs_pat_revokedr', ARRAY['songs:read'], now() + interval '30 days', now()),
  ('80999999-9999-4999-8999-999999990004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Suspended owner',
   encode(extensions.digest('sfs_pat_suspendedsuspendedsuspendedsuspendedsuspende', 'sha256'), 'hex'),
   'sfs_pat_suspende', ARRAY['songs:read'], now() + interval '30 days', NULL);

-- An expired token: created in the past so the expiry CHECK (expires_at > created_at) holds.
INSERT INTO public.personal_access_tokens
  (id, owner_id, name, token_hash, token_prefix, scopes, created_at, expires_at)
VALUES
  ('80999999-9999-4999-8999-999999990003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Expired',
   encode(extensions.digest('sfs_pat_expiredexpiredexpiredexpiredexpiredexpiredex', 'sha256'), 'hex'),
   'sfs_pat_expiredex', ARRAY['songs:read'], now() - interval '40 days', now() - interval '1 day');

UPDATE public.profiles SET status = 'suspended' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';

-- Privileges
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'fn_resolve_pat'
      AND p.prosecdef
      AND EXISTS (SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg = 'search_path=""')
  ),
  'fn_resolve_pat: SECURITY DEFINER with a pinned search_path'
);

SELECT ok(
  pg_catalog.has_function_privilege('service_role', 'public.fn_resolve_pat(text)', 'EXECUTE')
  AND NOT pg_catalog.has_function_privilege('authenticated', 'public.fn_resolve_pat(text)', 'EXECUTE')
  AND NOT pg_catalog.has_function_privilege('anon', 'public.fn_resolve_pat(text)', 'EXECUTE'),
  'fn_resolve_pat: executable by the service role only'
);

SET LOCAL ROLE service_role;

SELECT results_eq(
  $$SELECT token_id, owner_id, scopes FROM public.fn_resolve_pat(
      encode(extensions.digest('sfs_pat_validvalidvalidvalidvalidvalidvalidvalidvali', 'sha256'), 'hex'))$$,
  $$VALUES ('80999999-9999-4999-8999-999999990001'::uuid,
            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'::uuid,
            ARRAY['songs:read', 'library:read']::text[])$$,
  'fn_resolve_pat: a valid token resolves to its id, owner and scopes'
);

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat(repeat('0', 64))$$,
  'fn_resolve_pat: an unknown hash resolves to nothing'
);

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat(
      encode(extensions.digest('sfs_pat_revokedrevokedrevokedrevokedrevokedrevokedre', 'sha256'), 'hex'))$$,
  'fn_resolve_pat: a revoked token resolves to nothing'
);

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat(
      encode(extensions.digest('sfs_pat_expiredexpiredexpiredexpiredexpiredexpiredex', 'sha256'), 'hex'))$$,
  'fn_resolve_pat: an expired token resolves to nothing'
);

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat(
      encode(extensions.digest('sfs_pat_suspendedsuspendedsuspendedsuspendedsuspende', 'sha256'), 'hex'))$$,
  'fn_resolve_pat: a token of a suspended owner resolves to nothing'
);

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat(NULL)$$,
  'fn_resolve_pat: a NULL hash resolves to nothing'
);

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat('sfs_pat_validvalidvalidvalidvalidvalidvalidvalidvali')$$,
  'fn_resolve_pat: a plain token instead of its hash resolves to nothing'
);

RESET ROLE;

-- Banned in Auth (the app server sets the ban when an admin suspends): refused too.
UPDATE public.profiles SET status = 'active' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
UPDATE auth.users SET banned_until = now() + interval '1 day' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';

SET LOCAL ROLE service_role;

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat(
      encode(extensions.digest('sfs_pat_suspendedsuspendedsuspendedsuspendedsuspende', 'sha256'), 'hex'))$$,
  'fn_resolve_pat: a token of an owner banned in Auth resolves to nothing'
);

RESET ROLE;

-- Deleted in Auth (soft delete): refused too.
UPDATE auth.users SET banned_until = NULL, deleted_at = now() WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';

SET LOCAL ROLE service_role;

SELECT is_empty(
  $$SELECT * FROM public.fn_resolve_pat(
      encode(extensions.digest('sfs_pat_suspendedsuspendedsuspendedsuspendedsuspende', 'sha256'), 'hex'))$$,
  'fn_resolve_pat: a token of an owner deleted in Auth resolves to nothing'
);

RESET ROLE;

-- last_used_at: written on use, at most once per minute per token.
SELECT ok(
  (SELECT last_used_at = now() FROM public.personal_access_tokens
    WHERE id = '80999999-9999-4999-8999-999999990001'),
  'fn_resolve_pat: a first use records last_used_at'
);

SELECT ok(
  (SELECT last_used_at IS NULL FROM public.personal_access_tokens
    WHERE id = '80999999-9999-4999-8999-999999990002'),
  'fn_resolve_pat: a refused (revoked) token does not record a use'
);

UPDATE public.personal_access_tokens SET last_used_at = now() - interval '30 seconds'
 WHERE id = '80999999-9999-4999-8999-999999990001';
SET LOCAL ROLE service_role;
SELECT * FROM public.fn_resolve_pat(
  encode(extensions.digest('sfs_pat_validvalidvalidvalidvalidvalidvalidvalidvali', 'sha256'), 'hex'));
RESET ROLE;

SELECT ok(
  (SELECT last_used_at = now() - interval '30 seconds' FROM public.personal_access_tokens
    WHERE id = '80999999-9999-4999-8999-999999990001'),
  'fn_resolve_pat: a use within a minute of the last one does not write again'
);

UPDATE public.personal_access_tokens SET last_used_at = now() - interval '2 minutes'
 WHERE id = '80999999-9999-4999-8999-999999990001';
SET LOCAL ROLE service_role;
SELECT * FROM public.fn_resolve_pat(
  encode(extensions.digest('sfs_pat_validvalidvalidvalidvalidvalidvalidvalidvali', 'sha256'), 'hex'));
RESET ROLE;

SELECT ok(
  (SELECT last_used_at = now() FROM public.personal_access_tokens
    WHERE id = '80999999-9999-4999-8999-999999990001'),
  'fn_resolve_pat: a use more than a minute later records last_used_at again'
);

SELECT * FROM finish();
ROLLBACK;
