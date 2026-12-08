BEGIN;

SELECT plan(114);

-- Story 3.6.7 (#674): inviting a credited singer by e-mail. The BDD scenarios
-- (testing/bdd/features/recording/invite-credited-singer.feature) cover the behaviour in business words;
-- this file covers the privileges, the pinned search_path, the limits and the edge cases of the functions.

-- ── Privileges: the record of invitations is private, the functions are for trusted server code ──
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.singer_invitations'::regclass),
  'singer_invitations has row-level security'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.singer_invitations', 'SELECT,INSERT,UPDATE,DELETE')
  AND NOT has_table_privilege('authenticated', 'public.singer_invitations', 'SELECT,INSERT,UPDATE,DELETE')
  AND NOT has_table_privilege('service_role', 'public.singer_invitations', 'SELECT,INSERT,UPDATE,DELETE'),
  'nobody reaches singer_invitations through the API, not even the server role: only the functions write it'
);

SELECT ok(
  NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'singer_invitations' AND policyname NOT LIKE 'Suspended accounts cannot %'),
  'no policy opens singer_invitations to members'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_index x
    JOIN pg_attribute a ON a.attrelid = x.indrelid AND a.attnum = x.indkey[0]
    WHERE x.indrelid = 'public.singer_invitations'::regclass AND a.attname = 'recording_id'
  ),
  'recording_id has an index: deleting a take does not scan the whole record'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_process_singer_invite(uuid, uuid, boolean, boolean)', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_process_singer_invite(uuid, uuid, boolean, boolean)', 'EXECUTE')
  AND has_function_privilege('service_role', 'public.fn_process_singer_invite(uuid, uuid, boolean, boolean)', 'EXECUTE'),
  'fn_process_singer_invite: only the server role can execute it'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_finish_singer_invite(uuid, boolean)', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_finish_singer_invite(uuid, boolean)', 'EXECUTE')
  AND has_function_privilege('service_role', 'public.fn_finish_singer_invite(uuid, boolean)', 'EXECUTE'),
  'fn_finish_singer_invite: only the server role can execute it'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.own_recording_singer_invited(uuid[])', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'public.own_recording_singer_invited(uuid[])', 'EXECUTE'),
  'own_recording_singer_invited: signed-in members only'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_proc p, LATERAL aclexplode(p.proacl) a
    WHERE p.oid IN ('public.fn_process_singer_invite(uuid, uuid, boolean, boolean)'::regprocedure,
                    'public.fn_finish_singer_invite(uuid, boolean)'::regprocedure,
                    'public.own_recording_singer_invited(uuid[])'::regprocedure)
      AND a.grantee = 0
  ),
  'none of the three functions is executable by PUBLIC'
);

SELECT ok(
  (SELECT bool_and(p.prosecdef AND p.proconfig @> ARRAY['search_path=""'])
   FROM pg_proc p
   WHERE p.oid IN ('public.fn_process_singer_invite(uuid, uuid, boolean, boolean)'::regprocedure,
                   'public.fn_finish_singer_invite(uuid, boolean)'::regprocedure,
                   'public.own_recording_singer_invited(uuid[])'::regprocedure)),
  'all three functions are SECURITY DEFINER with an empty search_path'
);

-- ── Fixtures ──
INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES ('71111111-1111-4111-8111-111111110001', 'Invite Test Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
VALUES ('72222222-2222-4222-8222-222222220001', '71111111-1111-4111-8111-111111110001', 'Main', '[Am]Invite test', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

-- Bart (member) and Eva (expert) own takes; both are seeded profiles.
CREATE FUNCTION pg_temp.take(p_id uuid, p_owner uuid, p_name text, p_email text) RETURNS void
LANGUAGE sql AS $$
  INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email, singer_can_listen)
  VALUES (p_id, p_owner, '72222222-2222-4222-8222-222222220001', 'Take',
          p_owner || '/pgtap-invite-' || p_id || '.webm', p_name, p_email, true);
$$;

CREATE FUNCTION pg_temp.process(p_owner uuid, p_take uuid, p_can_send boolean DEFAULT true) RETURNS jsonb
LANGUAGE sql AS $$ SELECT public.fn_process_singer_invite(p_owner, p_take, p_can_send) $$;

SELECT pg_temp.take('73333333-3333-4333-8333-333333330001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Ana', '  Ana@Invite.EXAMPLE.org ');

-- ── An invitation is reserved for a take with an unknown address ──
CREATE TEMP TABLE r1 AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330001') AS res;

SELECT is((SELECT res->>'outcome' FROM r1), 'reserved', 'an unknown address gets an invitation reserved');
SELECT is((SELECT res->>'email' FROM r1), 'ana@invite.example.org', 'the address is trimmed and lower-cased');
SELECT is((SELECT res->>'owner_name' FROM r1), 'Local Member', 'the owner is named by display name');
SELECT is((SELECT res->>'song_title' FROM r1), 'Invite Test Song', 'the song is named by title');
SELECT ok(
  NOT ((SELECT res FROM r1)::text ~* 'pgtap-invite|\.webm|storage_path|Take'),
  'the result carries no recording name or file'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations
    WHERE id = (SELECT (res->>'invitation_id')::uuid FROM r1)
      AND inviter_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'
      AND recording_id = '73333333-3333-4333-8333-333333330001'
      AND email_norm = 'ana@invite.example.org' AND status = 'reserved'),
  1,
  'who, which address, which take and when are recorded'
);

-- Nothing counts as pending before the mail has really gone out.
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13"}', true);
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-333333330001'::uuid])),
  0,
  'a reserved invitation is not "pending invite" yet'
);
RESET ROLE;

-- ── The same take and address is not processed twice ──
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330001')->>'outcome',
  'unchanged',
  'saving the same address again does nothing while its invitation is under way'
);
SELECT is((SELECT count(*)::int FROM public.singer_invitations), 1, 'and records nothing new');

-- ── The mail went out ──
SELECT lives_ok(
  $$SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM r1), true)$$,
  'a sent invitation is marked sent'
);
SELECT is(
  (SELECT status || ':' || (finished_at IS NOT NULL)::text FROM public.singer_invitations WHERE id = (SELECT (res->>'invitation_id')::uuid FROM r1)),
  'sent:true',
  'it is sent and has a finish time'
);
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM r1), false);
SELECT is(
  (SELECT status FROM public.singer_invitations WHERE id = (SELECT (res->>'invitation_id')::uuid FROM r1)),
  'sent',
  'a finished invitation cannot be turned into a failure afterwards'
);

SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13"}', true);
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT recording_id FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-333333330001'::uuid])),
  '73333333-3333-4333-8333-333333330001'::uuid,
  'the owner sees "pending invite" once the invitation was sent'
);
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12"}', true);
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-333333330001'::uuid])),
  0,
  'someone else asking about that take learns nothing'
);
RESET ROLE;

UPDATE public.user_recordings SET singer_email = 'someone.else@invite.example.org' WHERE id = '73333333-3333-4333-8333-333333330001';
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13"}', true);
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-333333330001'::uuid])),
  0,
  'a different address on the take is not "pending invite": the invitation went to the old address'
);
RESET ROLE;

-- ── A failed send can be retried ──
SELECT pg_temp.take('73333333-3333-4333-8333-333333330002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Bo', 'bo@invite.example.org');
CREATE TEMP TABLE r2 AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330002') AS res;
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM r2), false);
SELECT is(
  (SELECT status FROM public.singer_invitations WHERE id = (SELECT (res->>'invitation_id')::uuid FROM r2)),
  'failed',
  'a failed send is recorded as failed'
);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330002')->>'outcome',
  'reserved',
  'saving again after a failed send tries again'
);

-- ── Nothing to invite ──
SELECT pg_temp.take('73333333-3333-4333-8333-333333330003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Cy', NULL);
SELECT pg_temp.take('73333333-3333-4333-8333-333333330004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Di', '   ');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330005', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Ed', 'not-an-address');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330006', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Fy', 'fy@invite.example.org' || E'\r\nBcc: x@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330007', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Gu', repeat('x', 250) || '@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330008', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Hu', 'hu@invite.example.org');
UPDATE public.user_recordings SET singer_profile_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' WHERE id = '73333333-3333-4333-8333-333333330008';

SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330003')->>'outcome', 'none', 'a name without an address invites nobody');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330004')->>'outcome', 'none', 'a blank address invites nobody');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330005')->>'outcome', 'none', 'text that is not an address invites nobody');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330006')->>'outcome', 'none', 'an address with a line break in it invites nobody');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330007')->>'outcome', 'none', 'an address longer than 254 characters invites nobody');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330008')->>'outcome', 'none', 'a take that already has a singer profile invites nobody');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330001')->>'outcome', 'none', 'someone who does not own the take invites nobody');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333399ff')->>'outcome', 'none', 'a take that does not exist invites nobody');
SELECT is(pg_temp.process(NULL, '73333333-3333-4333-8333-333333330001')->>'outcome', 'none', 'no caller invites nobody');

-- A day goes by: every record moves back 25 hours (the limits are tested on their own below).
CREATE FUNCTION pg_temp.new_day() RETURNS void LANGUAGE sql AS $$
  UPDATE public.singer_invitations SET created_at = created_at - interval '25 hours', finished_at = finished_at - interval '25 hours';
$$;

-- ── Only ONE plain address is accepted (review M1 of #842) ──
-- A value such as "<a@b.org>", "a@b.org,x.y" or "(hi)a@b.org" is read by a mail library as an address LIST or
-- as a name plus an address: it would be mailed to the same mailbox, escape the 30-day rule and carry
-- member-typed text into the recipient name. Such a value invites nobody; the attribution stays saved.
SELECT pg_temp.new_day();
CREATE TEMP TABLE m1_variants (n int PRIMARY KEY, addr text NOT NULL, label text NOT NULL);
INSERT INTO m1_variants VALUES
  (1,  '<victim@invite.example.org>', 'angle brackets'),
  (2,  'victim@invite.example.org,x.y', 'a second recipient after a comma'),
  (3,  'g:victim@invite.example.org;', 'a group'),
  (4,  '(hi)victim@invite.example.org', 'a comment'),
  (5,  'Your_account_is_locked:visit_evil.com<victim@invite.example.org>', 'a display name with a link'),
  (6,  'a@b.org;c@d.org', 'a semicolon'),
  (7,  '"quoted"@invite.example.org', 'a quoted local part'),
  (8,  'victim@[127.0.0.1]', 'an address literal'),
  (9,  'victim@@invite.example.org', 'two at signs'),
  (10, 'victim@invite', 'no dot in the domain'),
  (11, 'victim@.invite.example.org', 'a dot at the start of the domain'),
  (12, 'victim@invite..example.org', 'an empty label in the domain'),
  (13, 'victim@-invite.example.org', 'a label that starts with a dash'),
  (14, 'victim@invite-.example.org', 'a label that ends with a dash'),
  (15, E'vic\ttim@invite.example.org', 'a tab inside'),
  (16, 'vic,tim@invite.example.org', 'a comma in the local part'),
  (17, 'vic tim@invite.example.org', 'a space in the local part');
SELECT pg_temp.take(('73333333-3333-4333-8333-3333333350' || lpad(n::text, 2, '0'))::uuid, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Vic', addr)
  FROM m1_variants;
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', ('73333333-3333-4333-8333-3333333350' || lpad(n::text, 2, '0'))::uuid)->>'outcome',
  'none',
  'not a single plain address, so it invites nobody: ' || label
) FROM m1_variants ORDER BY n;
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations
    WHERE recording_id::text LIKE '73333333-3333-4333-8333-3333333350%'),
  0,
  'and nothing is recorded or counted for those values'
);

CREATE TEMP TABLE m1_plain (n int PRIMARY KEY, addr text NOT NULL, label text NOT NULL);
INSERT INTO m1_plain VALUES
  (1, 'first.last@invite.example.org', 'dots in the local part'),
  (2, 'choir.alto+tag@invite.example.org', 'a plus tag'),
  (3, 'a-b_c@my-host.sub.example.co.uk', 'hyphens, an underscore, a subdomain and a country domain'),
  (4, 'o''brien@invite.example.org', 'an apostrophe');
SELECT pg_temp.take(('73333333-3333-4333-8333-3333333351' || lpad(n::text, 2, '0'))::uuid, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Ann', addr)
  FROM m1_plain;
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', ('73333333-3333-4333-8333-3333333351' || lpad(n::text, 2, '0'))::uuid)->>'email',
  addr,
  'an ordinary address still gets its invitation: ' || label
) FROM m1_plain ORDER BY n;

-- ── An address that belongs to a confirmed member links that member instead of inviting ──
SELECT pg_temp.new_day();
CREATE FUNCTION pg_temp.new_user(p_id uuid, p_email text, p_confirmed boolean) RETURNS void
LANGUAGE sql AS $$
  INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, created_at, updated_at)
  VALUES (p_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', p_email,
          CASE WHEN p_confirmed THEN now() END, now(), now());
$$;

SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440001', 'Member.Two@Invite.example.org', true);
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440002', 'unconfirmed@invite.example.org', false);
SELECT pg_temp.take('73333333-3333-4333-8333-333333330011', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Kim', ' member.two@INVITE.example.org ');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330012', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Lo', 'unconfirmed@invite.example.org');

CREATE TEMP TABLE r3 AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330011') AS res;

SELECT is((SELECT res FROM r3), '{"outcome": "linked"}'::jsonb, 'a confirmed member is linked, and the result says nothing more than that');
SELECT is(
  (SELECT singer_profile_id::text || ':' || coalesce(singer_email, 'no-address') FROM public.user_recordings WHERE id = '73333333-3333-4333-8333-333333330011'),
  '74444444-4444-4444-8444-444444440001:no-address',
  'the take is linked to that member and no longer stores the address'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'member.two@invite.example.org' AND status IN ('reserved', 'sent')),
  0,
  'no invitation is reserved or sent for a member'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'member.two@invite.example.org' AND status = 'linked' AND inviter_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  1,
  'the lookup is recorded (it counts toward the daily limit)'
);
SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' AND type = 'credited_singer_linked' AND actor_id = '74444444-4444-4444-8444-444444440001'),
  1,
  'the owner is told through the bell that the singer is linked'
);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330012')->>'outcome',
  'reserved',
  'an account whose address is not confirmed does not count as a member: the address is invited'
);
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '73333333-3333-4333-8333-333333330012'),
  NULL,
  'and the take stays unlinked'
);

-- ── Crediting the same address again after removing the singer (review M2 of #842) ──
SELECT pg_temp.new_day();
-- (a) a member who was linked: remove the singer, credit the address again -> linked again, not "unchanged"
UPDATE public.user_recordings SET singer_profile_id = NULL, singer_email = 'member.two@invite.example.org' WHERE id = '73333333-3333-4333-8333-333333330011';
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330011')->>'outcome',
  'linked',
  'crediting a confirmed member again after removing the singer links the member again'
);
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '73333333-3333-4333-8333-333333330011'),
  '74444444-4444-4444-8444-444444440001'::uuid,
  'and the take is linked'
);

-- (b) a stranger who was invited, signed up and was linked: remove the singer, credit again
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300a0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Pia', 'later.member@invite.example.org');
CREATE TEMP TABLE m2_stranger AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300a0') AS res;
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM m2_stranger), true);
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440004', 'later.member@invite.example.org', true);
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '73333333-3333-4333-8333-3333333300a0'),
  '74444444-4444-4444-8444-444444440004'::uuid,
  'the invited person signs up and confirms: the take is linked (3.6.8)'
);
UPDATE public.user_recordings SET singer_profile_id = NULL, singer_email = 'later.member@invite.example.org' WHERE id = '73333333-3333-4333-8333-3333333300a0';
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300a0')->>'outcome',
  'linked',
  'crediting that address again after removing the singer links the new member, not "unchanged"'
);
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13"}', true);
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-3333333300a0'::uuid])),
  0,
  'and the take shows no "pending invite" for someone who is already a member'
);
RESET ROLE;

-- (c) the member lookup stays behind the daily limit: it is not a free address test
SELECT pg_temp.new_day();
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440005', 'behind.limit@invite.example.org', true);
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300a1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Quin', 'sent.before@invite.example.org');
CREATE TEMP TABLE m2_limit AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300a1') AS res;
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM m2_limit), true);
INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
SELECT 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'filler' || n || '@invite.example.org', 'sent', now() FROM generate_series(1, 4) n;
UPDATE public.user_recordings SET singer_email = 'behind.limit@invite.example.org' WHERE id = '73333333-3333-4333-8333-3333333300a1';
UPDATE public.singer_invitations SET email_norm = 'behind.limit@invite.example.org' WHERE id = (SELECT (res->>'invitation_id')::uuid FROM m2_limit);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300a1')->>'outcome',
  'limit',
  'over the daily limit nothing is looked up, even for an address that was invited on this take before'
);
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '73333333-3333-4333-8333-3333333300a1'),
  NULL,
  'and the take is not linked'
);
SELECT pg_temp.new_day();

-- ── One invitation per address per 30 days, across all owners ──
SELECT pg_temp.new_day();
CREATE FUNCTION pg_temp.bart() RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13"}', true);
$$;
CREATE FUNCTION pg_temp.eva() RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12"}', true);
$$;

SELECT pg_temp.take('73333333-3333-4333-8333-333333330020', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Mo', 'shared@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330021', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Mo', ' Shared@Invite.Example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330022', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Mo again', 'SHARED@invite.example.org ');

CREATE TEMP TABLE r4 AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330020') AS res;
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM r4), true);

SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330021')->>'outcome',
  'suppressed',
  'another owner crediting an address that was invited less than 30 days ago sends no new invitation'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'shared@invite.example.org' AND status IN ('reserved', 'sent')),
  1,
  'there is still exactly one invitation for that address'
);
SELECT pg_temp.eva();
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-333333330021'::uuid])),
  1,
  'the second owner sees "pending invite" too (review M3): an invitation did go to that address, and a different label would tell the owner that somebody else invited it'
);
RESET ROLE;
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330022')->>'outcome',
  'suppressed',
  'the same owner crediting the same address (other spelling) on another take sends no new invitation either'
);
SELECT pg_temp.bart();
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-333333330020'::uuid, '73333333-3333-4333-8333-333333330022'::uuid])),
  2,
  'the owner who sent it sees "pending invite" on both takes of that address'
);
RESET ROLE;

UPDATE public.singer_invitations SET created_at = now() - interval '29 days' WHERE email_norm = 'shared@invite.example.org' AND status = 'sent';
SELECT pg_temp.take('73333333-3333-4333-8333-333333330023', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Mo', 'shared@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330023')->>'outcome',
  'suppressed',
  'an invitation sent 29 days ago still counts'
);
UPDATE public.singer_invitations SET created_at = now() - interval '31 days' WHERE email_norm = 'shared@invite.example.org' AND status = 'sent';
SELECT pg_temp.take('73333333-3333-4333-8333-333333330024', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Mo', 'shared@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330024')->>'outcome',
  'reserved',
  'after 30 days the address can be invited again'
);

SELECT pg_temp.new_day();
SELECT pg_temp.take('73333333-3333-4333-8333-333333330030', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Ny', 'failed@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330031', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Ny', 'failed@invite.example.org');
CREATE TEMP TABLE r5 AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330030') AS res;
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM r5), false);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330031')->>'outcome',
  'reserved',
  'a failed send does not block the address for 30 days'
);

SELECT pg_temp.take('73333333-3333-4333-8333-333333330032', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Oz', 'stale@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330033', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Oz', 'stale@invite.example.org');
CREATE TEMP TABLE r6 AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330032') AS res;
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330033')->>'outcome',
  'suppressed',
  'an invitation that is being sent right now blocks a second one'
);
-- Review S1: an unclear outcome (nobody recorded how the send ended) must not lead to a second mail to a
-- stranger, so a reserved record blocks the address for the whole 30 days, not for 10 minutes.
UPDATE public.singer_invitations SET created_at = now() - interval '11 minutes' WHERE id = (SELECT (res->>'invitation_id')::uuid FROM r6);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330033')->>'outcome',
  'suppressed',
  'a record that is still "being sent" after 11 minutes (the outcome is unknown) still blocks the address'
);
UPDATE public.singer_invitations SET created_at = now() - interval '29 days' WHERE id = (SELECT (res->>'invitation_id')::uuid FROM r6);
SELECT pg_temp.take('73333333-3333-4333-8333-333333330034', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Oz', 'stale@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330034')->>'outcome',
  'suppressed',
  'and still after 29 days'
);
UPDATE public.singer_invitations SET created_at = now() - interval '31 days' WHERE id = (SELECT (res->>'invitation_id')::uuid FROM r6);
SELECT pg_temp.take('73333333-3333-4333-8333-333333330035', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Oz', 'stale@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330035')->>'outcome',
  'reserved',
  'after 30 days the address can be invited again'
);
SELECT pg_temp.bart();
SET LOCAL ROLE authenticated;
SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_invited(ARRAY['73333333-3333-4333-8333-333333330032'::uuid])),
  0,
  'an unknown outcome is not shown as "pending invite" to the owner who tried'
);
RESET ROLE;

-- ── A "+tag" does not get round the 30-day rule (review S2 of #842) ──
-- user+1@x and user+2@x reach the same mailbox. The 30-day rule compares addresses without the +tag; sending
-- and the member lookup keep the exact address.
SELECT pg_temp.new_day();
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300b0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Rut', 'plus@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300b1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Rut', 'plus+two@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300b2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Rut', 'Plus+three@invite.example.org');
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300b3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Rut', 'plus.other@invite.example.org');
CREATE TEMP TABLE s2_first AS
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300b0') AS res;
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM s2_first), true);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-3333333300b1')->>'outcome',
  'suppressed',
  'plus+two@ is the mailbox of plus@, invited a moment ago: another owner sends nothing'
);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300b2')->>'outcome',
  'suppressed',
  'and the same owner cannot invite the same mailbox under a second tag either'
);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-3333333300b3')->>'outcome',
  'reserved',
  'a different mailbox that merely starts the same is invited'
);
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440006', 'tagged.member+club@invite.example.org', true);
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300b4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Sol', 'tagged.member+club@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300b4')->>'outcome',
  'linked',
  'the member lookup keeps the exact address, tag included'
);
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300b5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Sol', 'tagged.member@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-3333333300b5')->>'email',
  'tagged.member@invite.example.org',
  'and an address without the tag is not that member, and is mailed as typed'
);
SELECT pg_temp.take('73333333-3333-4333-8333-3333333300b6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Tia', 'fresh+tag@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-3333333300b6')->>'email',
  'fresh+tag@invite.example.org',
  'a first invitation to an address with a tag goes to the exact address, tag included'
);
SELECT pg_temp.new_day();

-- ── At most 5 per member per day; over the limit nothing is looked up ──
SELECT pg_temp.new_day();
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440003', 'limit.member@invite.example.org', true);
SELECT pg_temp.take(('73333333-3333-4333-8333-3333333340' || lpad(n::text, 2, '0'))::uuid, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Pat ' || n,
                    CASE WHEN n = 5 THEN 'limit.member@invite.example.org' ELSE 'limit' || n || '@invite.example.org' END)
  FROM generate_series(1, 7) AS n;

CREATE TEMP TABLE r7 AS
SELECT n, pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', ('73333333-3333-4333-8333-3333333340' || lpad(n::text, 2, '0'))::uuid) AS res
  FROM generate_series(1, 5) AS n ORDER BY n;
SELECT public.fn_finish_singer_invite((SELECT (res->>'invitation_id')::uuid FROM r7 WHERE n = 4), false);

SELECT is(
  (SELECT array_agg(res->>'outcome' ORDER BY n) FROM r7),
  ARRAY['reserved', 'reserved', 'reserved', 'reserved', 'linked'],
  'the first five lookups of the day are handled: three invitations, one failed send and one member link'
);
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '73333333-3333-4333-8333-333333334006')->>'outcome',
  'limit',
  'the sixth is over the limit (a failed send and a member link count too)'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE inviter_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
  5,
  'a refused request leaves no record that would extend the limit'
);
UPDATE public.user_recordings SET singer_email = 'limit.member@invite.example.org', singer_profile_id = NULL WHERE id = '73333333-3333-4333-8333-333333334007';
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '73333333-3333-4333-8333-333333334007')->>'outcome'
    || ':' || coalesce((SELECT singer_profile_id::text FROM public.user_recordings WHERE id = '73333333-3333-4333-8333-333333334007'), 'unlinked'),
  'limit:unlinked',
  'over the limit nobody is looked up: a member''s address is not linked either'
);
SELECT pg_temp.take('73333333-3333-4333-8333-333333334090', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Quin', 'other.owner@invite.example.org');
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333334090')->>'outcome',
  'reserved',
  'the limit is per member: another owner is not affected'
);
UPDATE public.singer_invitations SET created_at = now() - interval '25 hours' WHERE inviter_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
SELECT is(
  pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '73333333-3333-4333-8333-333333334006')->>'outcome',
  'reserved',
  'after a day the member can invite again'
);

-- ── Addresses are not kept for ever ──
SELECT pg_temp.new_day();
INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, created_at, finished_at)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'old@invite.example.org', 'sent', now() - interval '400 days', now() - interval '400 days'),
       ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'recent@invite.example.org', 'sent', now() - interval '300 days', now() - interval '300 days');
SELECT pg_temp.take('73333333-3333-4333-8333-333333330040', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Ruth', 'purge@invite.example.org');
SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '73333333-3333-4333-8333-333333330040');
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'old@invite.example.org'),
  0,
  'a record older than a year is removed'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'recent@invite.example.org'),
  1,
  'a record younger than a year stays'
);

-- ── Deleting an account removes what the invitation record holds about it (review S3 of #842) ──
SELECT pg_temp.new_day();
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440007', 'Leaver+x@invite.example.org', true);
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440008', 'inviter.leaves@invite.example.org', true);
INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'leaver+x@invite.example.org', 'sent', now()),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'leaver@invite.example.org', 'suppressed', now()),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'stays@invite.example.org', 'sent', now()),
  ('74444444-4444-4444-8444-444444440008', NULL, 'made.by.leaver@invite.example.org', 'sent', now()),
  ('74444444-4444-4444-8444-444444440008', NULL, 'stays@invite.example.org', 'sent', now());
DELETE FROM auth.users WHERE id = '74444444-4444-4444-8444-444444440007';
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_key = 'leaver@invite.example.org'),
  0,
  'when the invited person deletes their account, the records about their address go (any +tag of it too)'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'stays@invite.example.org' AND inviter_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  1,
  'records about other addresses stay'
);
DELETE FROM auth.users WHERE id = '74444444-4444-4444-8444-444444440008';
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE inviter_id IS NULL OR email_norm = 'made.by.leaver@invite.example.org'),
  0,
  'when a member deletes their account, the invitations they made go with it (no record is left with nobody attached)'
);
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'stays@invite.example.org'),
  1,
  'and only theirs: the other owner''s record for the same address stays'
);
-- Deleting an account must never fail because of this clean-up.
SELECT pg_temp.new_user('74444444-4444-4444-8444-444444440009', 'unlucky@invite.example.org', true);
ALTER TABLE public.singer_invitations RENAME TO singer_invitations_away;
SELECT lives_ok(
  $$DELETE FROM auth.users WHERE id = '74444444-4444-4444-8444-444444440009'$$,
  'deleting an account still works when the clean-up of the invitation record fails'
);
ALTER TABLE public.singer_invitations_away RENAME TO singer_invitations;
SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE id = '74444444-4444-4444-8444-444444440009'),
  0,
  'and the account is gone'
);
SELECT ok(
  (SELECT prosecdef AND proconfig @> ARRAY['search_path=""'] FROM pg_proc WHERE oid = to_regprocedure('public.fn_forget_singer_invitations()'))
  AND NOT coalesce(has_function_privilege('authenticated', to_regprocedure('public.fn_forget_singer_invitations()'), 'EXECUTE'), true)
  AND NOT coalesce(has_function_privilege('anon', to_regprocedure('public.fn_forget_singer_invitations()'), 'EXECUTE'), true),
  'the clean-up function is SECURITY DEFINER with an empty search_path and out of reach of the API roles'
);
SELECT pg_temp.new_day();

-- ── Without mail configured nothing is reserved ──
SELECT pg_temp.new_day();
SELECT pg_temp.take('73333333-3333-4333-8333-333333330009', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Ivo', 'ivo@invite.example.org');
SELECT is(pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330009', false)->>'outcome', 'skipped', 'without mail the invitation is skipped');
SELECT is(
  (SELECT count(*)::int FROM public.singer_invitations WHERE email_norm = 'ivo@invite.example.org' AND status IN ('reserved', 'sent')),
  0,
  'and no invitation is recorded as reserved or sent'
);

-- ── A suspended account cannot invite ──
ALTER TABLE public.profiles DISABLE TRIGGER trg_guard_profile_suspension;
UPDATE public.profiles SET status = 'suspended', suspended_at = now() WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14';
ALTER TABLE public.profiles ENABLE TRIGGER trg_guard_profile_suspension;
SELECT pg_temp.take('73333333-3333-4333-8333-333333330010', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'Jo', 'jo@invite.example.org');
SELECT throws_ok(
  $$SELECT pg_temp.process('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '73333333-3333-4333-8333-333333330010')$$,
  '42501',
  NULL,
  'a suspended account cannot invite'
);

-- ── Roles ──
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13"}', true);
SET LOCAL ROLE authenticated;
SELECT throws_ok(
  $$SELECT public.fn_process_singer_invite('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '73333333-3333-4333-8333-333333330001', true)$$,
  '42501', NULL, 'a signed-in member cannot run the invite function directly'
);
SELECT throws_ok(
  $$SELECT * FROM public.singer_invitations$$,
  '42501', NULL, 'a signed-in member cannot read the record of invitations'
);
RESET ROLE;
SET LOCAL ROLE anon;
SELECT throws_ok(
  $$SELECT public.fn_finish_singer_invite(gen_random_uuid(), true)$$,
  '42501', NULL, 'a guest cannot finish an invitation'
);
RESET ROLE;

-- ── The mailbox key is the address without its "+tag" ──
-- email_key is what the 30-day rule compares (user+1@x and user+2@x are one mailbox); email_norm keeps the exact
-- address that is mailed and looked up. A generated column, so no writer can get it wrong.
INSERT INTO public.singer_invitations (inviter_id, email_norm, status)
VALUES (NULL, 'key+tag@invite.example.org', 'skipped'), (NULL, 'plain@invite.example.org', 'skipped'),
       (NULL, 'two+a+b@invite.example.org', 'skipped');
SELECT is(
  (SELECT string_agg(email_norm || ' => ' || email_key, ', ' ORDER BY email_norm) FROM public.singer_invitations
    WHERE email_norm IN ('key+tag@invite.example.org', 'plain@invite.example.org', 'two+a+b@invite.example.org')),
  'key+tag@invite.example.org => key@invite.example.org, plain@invite.example.org => plain@invite.example.org, two+a+b@invite.example.org => two@invite.example.org',
  'email_key drops the +tag and nothing else'
);
SELECT ok(
  (SELECT a.attgenerated = 's' FROM pg_attribute a WHERE a.attrelid = 'public.singer_invitations'::regclass AND a.attname = 'email_key'),
  'email_key is a stored generated column'
);

-- ── A new table with row-level security gets the suspension guard (it has no member policy either way) ──
SELECT ok(
  EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'singer_invitations' AND policyname = 'Suspended accounts cannot insert'),
  'singer_invitations carries the suspension write guard'
);

SELECT * FROM finish();
ROLLBACK;
