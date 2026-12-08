BEGIN;

SELECT plan(42);

-- 1. Global DB security invariants across EVERY public base table & SECURITY DEFINER function
SELECT is(
  (SELECT count(*)::int FROM pg_class c
   JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity),
  0,
  'all public tables have row-level security enabled'
);

SELECT is(
  (SELECT count(*)::int
   FROM pg_class c
   JOIN pg_namespace n ON n.oid = c.relnamespace
   CROSS JOIN unnest(ARRAY['INSERT', 'UPDATE', 'DELETE']) AS req(cmd)
   WHERE n.nspname = 'public' AND c.relkind = 'r'
     AND NOT EXISTS (
       SELECT 1 FROM pg_policies p
       WHERE p.schemaname = 'public' AND p.tablename = c.relname
         AND p.permissive = 'RESTRICTIVE'
         AND p.cmd = req.cmd
         AND p.policyname LIKE 'Suspended accounts cannot%'
     )),
  0,
  'all public RLS tables have restrictive INSERT/UPDATE/DELETE suspension write guard policies'
);

SELECT is(
  (SELECT count(*)::int FROM pg_proc p
   JOIN pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public' AND p.prokind = 'f' AND p.prosecdef = true
     AND (p.proconfig IS NULL OR NOT EXISTS (
       SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg LIKE 'search_path=%'
     ))),
  0,
  'all SECURITY DEFINER functions in public pin search_path'
);

SELECT ok(
  NOT pg_catalog.has_column_privilege('anon', 'public.profiles', 'email', 'SELECT')
  AND pg_catalog.has_column_privilege('anon', 'public.profiles', 'id', 'SELECT')
  AND pg_catalog.has_column_privilege('anon', 'public.profiles', 'role', 'SELECT'),
  'profiles: anon can read safe public profile columns (id, role), never email'
);

-- handle_new_user defaults to member even when signup metadata claims admin
INSERT INTO auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
VALUES (
  '81111111-1111-4111-8111-111111110099',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'pgtap-signup@example.com',
  '{"role":"admin"}'::jsonb,
  now(),
  now()
);

SELECT is(
  (SELECT role::text FROM public.profiles WHERE id = '81111111-1111-4111-8111-111111110099'),
  'member',
  'handle_new_user: ignores client-supplied role metadata and defaults to member'
);

-- ── ANON (guest) ─────────────────────────────────────────────────────────────────
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;

SELECT is(
  (SELECT count(*)::int FROM public.profiles),
  0,
  'profiles: anon sees zero rows'
);

SELECT throws_ok(
  $$SELECT email FROM public.profiles$$,
  '42501',
  NULL,
  'profiles: anon cannot select email column'
);

SELECT is(
  (SELECT count(*)::int FROM public.public_profiles WHERE role IS NOT NULL),
  0,
  'public_profiles: anon sees zero role values (masked as NULL)'
);

SELECT ok(
  (SELECT count(*)::int FROM public.public_profiles) >= 4,
  'public_profiles: anon reads safe display fields of profiles'
);

SELECT throws_ok(
  $$SELECT count(*) FROM public.admin_audit_log$$,
  '42501',
  NULL,
  'admin_audit_log: anon cannot select'
);

SELECT is(public.fn_is_admin(), false, 'fn_is_admin: false for anon');
SELECT is(public.fn_is_suspended(), false, 'fn_is_suspended: false for anon');

SELECT throws_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'admin'::public.user_role)$$,
  '42501',
  NULL,
  'admin_set_user_role: anon cannot execute'
);

SELECT throws_ok(
  $$SELECT public.fn_admin_set_user_suspension('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, 'test')$$,
  '42501',
  NULL,
  'fn_admin_set_user_suspension: anon cannot execute'
);

-- ── MEMBER (a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13) ────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.profiles),
  1,
  'profiles: member reads own profile only (never other users emails)'
);

SELECT ok(
  (SELECT count(*)::int FROM public.public_profiles WHERE role IS NOT NULL) >= 4,
  'public_profiles: signed-in member reads roles safely without exposing email'
);

SELECT lives_ok(
  $$UPDATE public.profiles SET full_name = 'pgTAP Member Name' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'$$,
  'profiles: member can update own full_name'
);

SELECT is(
  (SELECT full_name FROM public.profiles WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  'pgTAP Member Name',
  'profiles: member own full_name update persisted'
);

SELECT throws_ok(
  $$UPDATE public.profiles SET role = 'admin' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'$$,
  '42501',
  NULL,
  'fn_guard_profile_fields: member cannot self-promote role via UPDATE'
);

SELECT throws_ok(
  $$UPDATE public.profiles SET email = 'hijack@example.com' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'$$,
  '42501',
  NULL,
  'fn_guard_profile_fields: member cannot change email via UPDATE'
);

SELECT throws_ok(
  $$UPDATE public.profiles SET status = 'suspended' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'$$,
  '42501',
  NULL,
  'fn_guard_profile_suspension: member cannot change status via UPDATE'
);

SELECT is(
  (SELECT count(*)::int FROM public.admin_audit_log),
  0,
  'admin_audit_log: member sees zero audit rows'
);

SELECT throws_ok(
  $$INSERT INTO public.admin_audit_log (actor_id, target_user_id, action) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'fake')$$,
  '42501',
  NULL,
  'admin_audit_log: member cannot insert via API'
);

SELECT throws_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'admin'::public.user_role)$$,
  '42501',
  NULL,
  'admin_set_user_role: member cannot change roles'
);

-- ── GATEKEEPER (a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14) ────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.profiles),
  1,
  'profiles: gatekeeper reads own profile only'
);

SELECT throws_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'gatekeeper'::public.user_role)$$,
  '42501',
  NULL,
  'admin_set_user_role: gatekeeper cannot change roles'
);

-- ── ADMIN (a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11) ─────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT ok(
  (SELECT count(*)::int FROM public.profiles) >= 4,
  'profiles: admin reads all profiles'
);

SELECT throws_ok(
  $$UPDATE public.profiles SET role = 'gatekeeper' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'$$,
  '42501',
  NULL,
  'fn_guard_profile_fields: even admin cannot change role by plain UPDATE'
);

SELECT throws_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'member'::public.user_role)$$,
  'P0001',
  'You cannot change your own role',
  'admin_set_user_role: admin cannot change own role'
);

SELECT throws_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'musician'::public.user_role)$$,
  '22023',
  'This role can no longer be assigned',
  'admin_set_user_role: refuses legacy musician role'
);

SELECT is(
  public.admin_set_user_role('81111111-1111-4111-8111-111111110099', 'gatekeeper'::public.user_role),
  true,
  'admin_set_user_role: admin promotes user and returns true'
);

SELECT is(
  (SELECT count(*)::int FROM public.admin_audit_log WHERE target_user_id = '81111111-1111-4111-8111-111111110099' AND action = 'role_changed'),
  1,
  'admin_audit_log: role change logged and readable by admin'
);

SELECT throws_ok(
  $$SELECT public.fn_admin_set_user_suspension('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, 'Self')$$,
  '42501',
  'You cannot suspend your own account',
  'fn_admin_set_user_suspension: admin cannot suspend self'
);

SELECT throws_ok(
  $$SELECT public.fn_admin_set_user_suspension('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, '   ')$$,
  'P0001',
  'A reason is required',
  'fn_admin_set_user_suspension: suspension requires a non-empty reason'
);

SELECT lives_ok(
  $$SELECT public.fn_admin_set_user_suspension('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, 'Policy verification')$$,
  'fn_admin_set_user_suspension: admin can suspend member with reason'
);

-- Suspended member cannot write (restrictive suspension guard)
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(public.fn_is_suspended(), true, 'fn_is_suspended: true for suspended member');

SELECT throws_ok(
  $$INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('Blocked By Suspension', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false)$$,
  '42501',
  NULL,
  'compositions: suspended member is blocked from writing via RLS'
);

-- Last active admin protection (trigger fn_guard_last_active_admin guards SQL & service_role paths)
RESET ROLE;

SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE role = 'admin' AND status = 'active'),
  1,
  'profiles: seeded database has exactly one active admin for guard verification'
);

SELECT throws_ok(
  $$UPDATE public.profiles SET role = 'member'::public.user_role WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'$$,
  'P0001',
  'At least one active admin is required',
  'fn_guard_last_active_admin: refuses demoting the last active admin'
);

SELECT throws_ok(
  $$UPDATE public.profiles SET status = 'suspended' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'$$,
  'P0001',
  'At least one active admin is required',
  'fn_guard_last_active_admin: refuses suspending the last active admin'
);

-- service_role revocation
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;

SELECT throws_ok(
  $$SELECT public.admin_set_user_role('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'admin'::public.user_role)$$,
  '42501',
  NULL,
  'admin_set_user_role: service_role cannot execute'
);

SELECT throws_ok(
  $$SELECT public.fn_admin_set_user_suspension('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, 'Unlock')$$,
  '42501',
  NULL,
  'fn_admin_set_user_suspension: service_role cannot execute'
);

SELECT * FROM finish();
ROLLBACK;
