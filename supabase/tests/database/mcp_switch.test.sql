-- Story 8.1.9 (#915): the global MCP switch that an admin turns off to respond to abuse, and the
-- admin's view of every member's tokens. #681: what the admin does there is in the audit log.
BEGIN;

SELECT plan(23);

INSERT INTO public.personal_access_tokens
  (id, owner_id, name, token_hash, token_prefix, scopes, expires_at)
VALUES
  ('81999999-9999-4999-8999-999999990001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Member token',
   repeat('c', 64), 'sfs_pat_cccccccc', ARRAY['songs:read'], now() + interval '30 days'),
  ('81999999-9999-4999-8999-999999990002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Own revoke',
   repeat('d', 64), 'sfs_pat_dddddddd', ARRAY['songs:read'], now() + interval '30 days');

SELECT ok(
  NOT has_table_privilege('anon', 'public.mcp_settings', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public.mcp_settings', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public.mcp_settings', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.mcp_settings', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.mcp_settings', 'DELETE'),
  'mcp_settings: read and written through its functions only'
);

SELECT ok(
  has_function_privilege('anon', 'public.fn_mcp_switched_on()', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.fn_mcp_switched_on()', 'EXECUTE'),
  'fn_mcp_switched_on: every caller of the endpoint can ask, also without a token'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_admin_set_mcp_switch(boolean)', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'public.fn_admin_set_mcp_switch(boolean)', 'EXECUTE'),
  'fn_admin_set_mcp_switch: signed-in callers only'
);

SELECT is(public.fn_mcp_switched_on(), true, 'MCP starts switched on (the server env still decides)');

-- A member cannot flip the switch.
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'role', 'authenticated')::text, true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$SELECT public.fn_admin_set_mcp_switch(false)$$,
  '42501', 'Only admins can switch MCP on or off',
  'member: switching MCP off is refused'
);

-- Neither can an admin's token.
RESET ROLE;
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'role', 'authenticated',
  'sfs_pat', json_build_object('id', '81999999-9999-4999-8999-999999990001', 'scopes', ARRAY['songs:write']))::text, true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$SELECT public.fn_admin_set_mcp_switch(false)$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: switching MCP off is refused'
);

SELECT is_empty(
  $$UPDATE public.personal_access_tokens SET revoked_at = now()
     WHERE id = '81999999-9999-4999-8999-999999990001' RETURNING id$$,
  'admin token session: revoking another member''s token changes nothing'
);

-- An admin in the browser.
RESET ROLE;
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'role', 'authenticated')::text, true);
SET LOCAL ROLE authenticated;

SELECT lives_ok($$SELECT public.fn_admin_set_mcp_switch(false)$$, 'admin: switches MCP off');
SELECT is(public.fn_mcp_switched_on(), false, 'MCP is off');

SELECT throws_ok(
  $$SELECT public.fn_create_pat('While off', ARRAY['songs:read'], 30)$$,
  'P0001', 'MCP is switched off',
  'switched off: not even an admin creates a token'
);

SELECT results_eq(
  $$SELECT name FROM public.personal_access_tokens WHERE id = '81999999-9999-4999-8999-999999990001'$$,
  ARRAY['Member token'],
  'switched off: the admin still sees the members'' tokens'
);

SELECT results_eq(
  $$UPDATE public.personal_access_tokens SET revoked_at = now()
     WHERE id = '81999999-9999-4999-8999-999999990001' RETURNING revoked_at = now()$$,
  ARRAY[true],
  'switched off: the admin still revokes a member''s token'
);

-- A member cannot create one either.
RESET ROLE;
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'role', 'authenticated')::text, true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$SELECT public.fn_create_pat('While off', ARRAY['songs:read'], 30)$$,
  'P0001', 'MCP is switched off',
  'switched off: a member cannot create a token'
);

RESET ROLE;
SELECT is(
  (SELECT changed_by FROM public.mcp_settings),
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
  'the switch records which admin changed it'
);
SELECT ok((SELECT changed_at = now() FROM public.mcp_settings), 'and when');

SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'role', 'authenticated')::text, true);
SET LOCAL ROLE authenticated;

SELECT lives_ok($$SELECT public.fn_admin_set_mcp_switch(true)$$, 'admin: switches MCP on again');
SELECT is(public.fn_mcp_switched_on(), true, 'MCP is on');
SELECT lives_ok(
  $$SELECT public.fn_create_pat('Back on', ARRAY['songs:read'], 30)$$,
  'switched on: tokens can be created again'
);

SELECT throws_ok(
  $$SELECT public.fn_admin_set_mcp_switch(NULL)$$,
  '22023', 'The switch is on or off',
  'the switch has no third position'
);

-- The audit log (#681). The switch is already on: asking for "on" again is no change.
SELECT public.fn_admin_set_mcp_switch(true);
RESET ROLE;

SELECT results_eq(
  $$SELECT actor_id, target_user_id, details FROM public.admin_audit_log
     WHERE action = 'mcp_switch_changed' ORDER BY details->>'switched_on'$$,
  $$VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid, NULL::uuid, '{"switched_on": false}'::jsonb),
           ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid, NULL::uuid, '{"switched_on": true}'::jsonb)$$,
  'every change of the switch is recorded, and only a change'
);

SELECT results_eq(
  $$SELECT actor_id, target_user_id, details FROM public.admin_audit_log WHERE action = 'access_token_revoked'$$,
  $$VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'::uuid,
            jsonb_build_object('token_id', '81999999-9999-4999-8999-999999990001', 'name', 'Member token'))$$,
  'an admin''s revoke of a member''s token is recorded, without the token or its hash'
);

-- A member's revoke of their own token is not an admin action.
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'role', 'authenticated')::text, true);
SET LOCAL ROLE authenticated;
SELECT isnt_empty(
  $$UPDATE public.personal_access_tokens SET revoked_at = now()
     WHERE id = '81999999-9999-4999-8999-999999990002' RETURNING id$$,
  'member: revokes their own token'
);
RESET ROLE;
SELECT is(
  (SELECT count(*)::int FROM public.admin_audit_log WHERE action = 'access_token_revoked'), 1,
  'a revoke of an own token is not recorded'
);

SELECT * FROM finish();
ROLLBACK;
