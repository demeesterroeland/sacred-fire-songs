BEGIN;

SELECT plan(19);

-- Story 3.6.13 (#887): admins see the singers that members invited. The BDD scenarios
-- (testing/bdd/features/admin/admin-singer-invitations.feature) cover who may ask and what the list says;
-- this file covers the privileges, the hidden address, the order, the paging and the edge cases.

SELECT ok(
  has_function_privilege('authenticated', 'public.admin_list_singer_invitations(text, integer, integer)', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'public.admin_list_singer_invitations(text, integer, integer)', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'public.admin_list_singer_invitations(text, integer, integer)', 'EXECUTE'),
  'admin_list_singer_invitations: signed-in sessions only (the function itself asks for an admin)'
);

SELECT ok(
  (SELECT p.prosecdef AND p.proconfig @> ARRAY['search_path=""'] FROM pg_proc p
    WHERE p.oid = 'public.admin_list_singer_invitations(text, integer, integer)'::regprocedure),
  'admin_list_singer_invitations is SECURITY DEFINER with an empty search_path'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.admin_reveal_singer_invitation(uuid)', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'public.admin_reveal_singer_invitation(uuid)', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'public.admin_reveal_singer_invitation(uuid)', 'EXECUTE'),
  'admin_reveal_singer_invitation: signed-in sessions only (the function itself asks for an admin)'
);

SELECT ok(
  (SELECT p.prosecdef AND p.proconfig @> ARRAY['search_path=""'] FROM pg_proc p
    WHERE p.oid = 'public.admin_reveal_singer_invitation(uuid)'::regprocedure),
  'admin_reveal_singer_invitation is SECURITY DEFINER with an empty search_path'
);

SELECT ok(
  NOT has_table_privilege('authenticated', 'public.singer_invitations', 'SELECT'),
  'the table itself stays closed'
);

-- ── Fixtures: no recording (deleted since), addresses of every length ──
DELETE FROM public.singer_invitations;
INSERT INTO public.singer_invitations (id, inviter_id, email_norm, status, created_at) VALUES
  ('88700000-0000-4000-8000-000000000001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a@example.org',             'sent', now() - interval '5 days'),
  ('88700000-0000-4000-8000-000000000002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'abc@example.org',           'sent', now() - interval '4 days'),
  ('88700000-0000-4000-8000-000000000003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'abcd+choir@example.org',    'sent', now() - interval '3 days'),
  ('88700000-0000-4000-8000-000000000004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'early@example.org',         'suppressed', now() - interval '2 days'),
  ('88700000-0000-4000-8000-000000000009', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'member@example.org',        'linked', now() - interval '6 days'),
  ('88700000-0000-4000-8000-000000000005', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'unconfirmed@example.org',   'sent', now() - interval '1 day');

INSERT INTO auth.users (instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '88700000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'early@example.org', now() - interval '10 days', '{}', '{}', now() - interval '10 days', now()),
  ('00000000-0000-0000-0000-000000000000', '88700000-0000-4000-8000-0000000000a2', 'authenticated', 'authenticated', 'unconfirmed@example.org', NULL, '{}', '{}', now(), now());

SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$ SELECT right(id::text, 1) FROM public.admin_list_singer_invitations('all', 50, 0) $$,
  ARRAY['5', '4', '3', '2', '1'],
  'newest first'
);

SELECT results_eq(
  $$ SELECT masked_email FROM public.admin_list_singer_invitations('all', 50, 2) $$,
  ARRAY['ab…@example.org', 'a…@example.org', '…@example.org'],
  'the address is hidden: at most two characters, never all of them, never the +tag'
);

SELECT results_eq(
  $$ SELECT right(id::text, 1) FROM public.admin_list_singer_invitations('all', 2, 2) $$,
  ARRAY['3', '2'],
  'limit and offset give the next page'
);

SELECT is(
  (SELECT count(*)::int FROM public.admin_list_singer_invitations('all', 100000, 0) WHERE joined),
  0,
  'not joined: an account from before the invitation, or one whose address is not confirmed'
);

SELECT is(
  (SELECT song_title FROM public.admin_list_singer_invitations('all', 1, 0)),
  NULL,
  'a deleted recording leaves the invitation without a song'
);

SELECT isnt_empty(
  $$ SELECT 1 FROM public.admin_list_singer_invitations(NULL, NULL, NULL) $$,
  'without arguments: all results, the first page'
);

SELECT is_empty(
  $$ SELECT 1 FROM public.admin_list_singer_invitations('all', 50, 5) $$,
  'past the end: an empty page'
);

SELECT lives_ok(
  $$ SELECT * FROM public.admin_list_singer_invitations('all', -1, -1) $$,
  'a negative limit or offset is no error'
);

SELECT throws_ok(
  $$ SELECT * FROM public.admin_list_singer_invitations('everything', 50, 0) $$,
  '22023', NULL,
  'an unknown filter is refused'
);

SELECT throws_ok(
  $$ SELECT * FROM public.singer_invitations $$,
  '42501', NULL,
  'an admin cannot read the table directly'
);

SELECT is(
  public.admin_reveal_singer_invitation('88700000-0000-4000-8000-0000000000ff'),
  NULL,
  'an invitation that is gone: no address and no error'
);

SELECT is(
  public.admin_reveal_singer_invitation('88700000-0000-4000-8000-000000000009'),
  NULL,
  'an address that is not in the list (it belonged to a member) cannot be shown either'
);

RESET ROLE;

SELECT is_empty(
  $$ SELECT 1 FROM public.admin_audit_log WHERE action = 'singer_invitation_address_viewed' AND created_at = now() $$,
  'no address shown, nothing in the history'
);

-- ── A later page: only its own rows are looked up in the accounts, not every row before it ──
INSERT INTO public.singer_invitations (inviter_id, email_norm, status, created_at)
SELECT 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'many' || n || '@example.org', 'sent', now() - interval '20 days' - n * interval '1 minute'
  FROM generate_series(1, 2000) n;
INSERT INTO auth.users (instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'account' || n || '@example.org', now(), '{}', '{}', now(), now()
  FROM generate_series(1, 3000) n;

SELECT performs_ok(
  $$ SELECT * FROM public.admin_list_singer_invitations('all', 51, 1950) $$,
  2000,
  'a later page does not get slower with every page before it'
);

SELECT * FROM finish();
ROLLBACK;
