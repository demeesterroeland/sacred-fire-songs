BEGIN;

SELECT plan(36);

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

-- A locked take must not hold a confirmation up: both functions give up waiting after 2 s, which the
-- trigger's handler then turns into a WARNING (the take stays unlinked until trusted code runs the
-- function again). The real lock is checked by hand on a second connection (the harness is one session).
SELECT ok(
  (SELECT bool_and(p.proconfig @> ARRAY['lock_timeout=2s'])
   FROM pg_proc p
   WHERE p.oid IN ('public.fn_link_credited_recordings(uuid)'::regprocedure,
                   'public.fn_on_auth_user_email_confirmed()'::regprocedure)),
  'both functions stop waiting for a row lock after 2 seconds'
);

-- ── Fixtures: one owner (the seeded member), one song, takes crediting an address ──
INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES ('61111111-1111-4111-8111-111111110001', 'Linking Test Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
VALUES ('62222222-2222-4222-8222-222222220001', '61111111-1111-4111-8111-111111110001', 'Main', '[Am]Link test', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

CREATE FUNCTION pg_temp.credit(p_id uuid, p_email text, p_name text DEFAULT 'Ana') RETURNS void
LANGUAGE sql AS $$
  INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email)
  VALUES (p_id, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '62222222-2222-4222-8222-222222220001', 'Take',
          'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-link-' || p_id || '.webm', p_name, p_email);
$$;

CREATE FUNCTION pg_temp.new_user(p_id uuid, p_email text, p_confirmed boolean) RETURNS void
LANGUAGE sql AS $$
  INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, created_at, updated_at)
  VALUES (p_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', p_email,
          CASE WHEN p_confirmed THEN now() END, now(), now());
$$;

-- ── A problem while linking never blocks the confirmation or the sign-up ──
CREATE FUNCTION pg_temp.boom() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'linking is broken'; END;
$$;

SELECT pg_temp.credit('63333333-3333-4333-8333-333333330001', 'broken@sfs.example');
SELECT pg_temp.new_user('64444444-4444-4444-8444-444444440001', 'broken@sfs.example', false);
CREATE TRIGGER pgtap_block_linking BEFORE UPDATE OF singer_profile_id ON public.user_recordings
FOR EACH ROW EXECUTE FUNCTION pg_temp.boom();

SELECT lives_ok(
  $$UPDATE auth.users SET email_confirmed_at = now() WHERE id = '64444444-4444-4444-8444-444444440001'$$,
  'a failing link does not block the confirmation'
);
SELECT isnt(
  (SELECT email_confirmed_at FROM auth.users WHERE id = '64444444-4444-4444-8444-444444440001'),
  NULL,
  'the e-mail address is confirmed'
);
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '63333333-3333-4333-8333-333333330001'),
  NULL,
  'the recording is left as it was (no half-done link)'
);

SELECT pg_temp.credit('63333333-3333-4333-8333-333333330003', 'broken-too@sfs.example');
SELECT lives_ok(
  $$SELECT pg_temp.new_user('64444444-4444-4444-8444-444444440002', 'broken-too@sfs.example', true)$$,
  'a failing link does not block an account that is created confirmed'
);
SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE id = '64444444-4444-4444-8444-444444440002'),
  1,
  'that account has its profile'
);
DROP TRIGGER pgtap_block_linking ON public.user_recordings;

-- ── A problem while notifying does not undo the links ──
SELECT pg_temp.credit('63333333-3333-4333-8333-333333330002', 'quiet@sfs.example');
SELECT pg_temp.new_user('64444444-4444-4444-8444-444444440003', 'quiet@sfs.example', false);
CREATE TRIGGER pgtap_block_notifying BEFORE INSERT ON public.notifications
FOR EACH ROW EXECUTE FUNCTION pg_temp.boom();

SELECT lives_ok(
  $$UPDATE auth.users SET email_confirmed_at = now() WHERE id = '64444444-4444-4444-8444-444444440003'$$,
  'a failing notification does not block the confirmation'
);
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '63333333-3333-4333-8333-333333330002'),
  '64444444-4444-4444-8444-444444440003'::uuid,
  'the recording is still linked'
);
DROP TRIGGER pgtap_block_notifying ON public.notifications;

-- ── The function itself ──
SELECT pg_temp.credit('63333333-3333-4333-8333-333333330004', 'direct@sfs.example');
SELECT pg_temp.credit('63333333-3333-4333-8333-333333330005', ' Direct@SFS.example ');
SELECT pg_temp.new_user('64444444-4444-4444-8444-444444440004', 'direct@sfs.example', false);

SELECT is(
  public.fn_link_credited_recordings('64444444-4444-4444-8444-444444440004'),
  0,
  'an address that is not confirmed links nothing'
);
SELECT is(
  public.fn_link_credited_recordings('64444444-4444-4444-8444-4444444499ff'),
  0,
  'an unknown account links nothing'
);

UPDATE auth.users SET email_confirmed_at = now() WHERE id = '64444444-4444-4444-8444-444444440004';
SELECT is(
  (SELECT count(*)::int FROM public.user_recordings
    WHERE id IN ('63333333-3333-4333-8333-333333330004', '63333333-3333-4333-8333-333333330005')
      AND singer_profile_id = '64444444-4444-4444-8444-444444440004' AND singer_email IS NULL),
  2,
  'confirming links both spellings of the address and clears the stored address'
);
SELECT is(
  public.fn_link_credited_recordings('64444444-4444-4444-8444-444444440004'),
  0,
  'a second run links nothing'
);
SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE type = 'credited_singer_linked'
    AND actor_id = '64444444-4444-4444-8444-444444440004'),
  1,
  'one notification for two recordings of one owner, and none from the second run'
);

-- The owner is the singer: linked, but nobody is told about their own account.
SELECT pg_temp.new_user('a0eebc99-9c0b-4ef8-bb6d-6bb9bd3800ee', 'self@sfs.example', false);
UPDATE public.profiles SET role = 'member' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd3800ee';
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email)
VALUES ('63333333-3333-4333-8333-333333330006', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd3800ee',
        '62222222-2222-4222-8222-222222220001', 'Own take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd3800ee/pgtap-self.webm', 'Me', 'self@sfs.example');
UPDATE auth.users SET email_confirmed_at = now() WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd3800ee';
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '63333333-3333-4333-8333-333333330006'),
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd3800ee'::uuid,
  'an owner who credited their own address is linked'
);
SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd3800ee'
    AND type = 'credited_singer_linked'),
  0,
  'and is not notified about themselves'
);

-- ── Linking changes the singer and the stored address of a take, nothing else ──
-- Linking neither publishes a take nor counts as the singer's consent: is_public, singer_consent_confirmed and
-- the credited name stay as the owner set them.
SELECT pg_temp.credit('63333333-3333-4333-8333-3333333300a1', 'keep@sfs.example', 'Kim');
SELECT pg_temp.credit('63333333-3333-4333-8333-3333333300a2', 'keep@sfs.example', 'Kim');
UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = true
 WHERE id = '63333333-3333-4333-8333-3333333300a2';
SELECT pg_temp.new_user('64444444-4444-4444-8444-444444440006', 'keep@sfs.example', true);
SELECT is(
  (SELECT count(*)::int FROM public.user_recordings
    WHERE id IN ('63333333-3333-4333-8333-3333333300a1', '63333333-3333-4333-8333-3333333300a2')
      AND singer_profile_id = '64444444-4444-4444-8444-444444440006' AND singer_email IS NULL),
  2,
  'an account created confirmed links its credited takes'
);
SELECT is(
  (SELECT is_public::text || '/' || singer_consent_confirmed::text || '/' || singer_name
     FROM public.user_recordings WHERE id = '63333333-3333-4333-8333-3333333300a1'),
  'false/false/Kim',
  'a private take without consent stays private and without consent after linking'
);
SELECT is(
  (SELECT is_public::text || '/' || singer_consent_confirmed::text || '/' || singer_name
     FROM public.user_recordings WHERE id = '63333333-3333-4333-8333-3333333300a2'),
  'true/true/Kim',
  'a public take with consent keeps both after linking'
);

-- ── The two triggers on auth.users fire on confirmation only ──
-- An account created confirmed, or an address that goes from unconfirmed to confirmed. Any other update of
-- auth.users must not run the linking function. The condition is part of the trigger, so it is read from the catalog.
SELECT is(
  (SELECT regexp_replace(split_part(pg_get_triggerdef(t.oid), ' EXECUTE ', 1), '[()]', '', 'g')
     FROM pg_trigger t WHERE t.tgrelid = 'auth.users'::regclass AND t.tgname = 'on_auth_user_created_link_recordings' AND t.tgfoid = 'public.fn_on_auth_user_email_confirmed()'::regprocedure),
  'CREATE TRIGGER on_auth_user_created_link_recordings AFTER INSERT ON auth.users FOR EACH ROW WHEN new.email_confirmed_at IS NOT NULL',
  'on_auth_user_created_link_recordings: after insert, only when the account is created confirmed'
);
SELECT is(
  (SELECT regexp_replace(split_part(pg_get_triggerdef(t.oid), ' EXECUTE ', 1), '[()]', '', 'g')
     FROM pg_trigger t WHERE t.tgrelid = 'auth.users'::regclass AND t.tgname = 'on_auth_user_email_confirmed_link_recordings' AND t.tgfoid = 'public.fn_on_auth_user_email_confirmed()'::regprocedure),
  'CREATE TRIGGER on_auth_user_email_confirmed_link_recordings AFTER UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW WHEN old.email_confirmed_at IS NULL AND new.email_confirmed_at IS NOT NULL',
  'on_auth_user_email_confirmed_link_recordings: after update of email_confirmed_at, only from unconfirmed to confirmed'
);

-- ── The lookup of takes by credited address is indexed ──
SELECT is(
  (SELECT regexp_replace(indexdef, '^.* USING ', 'USING ') FROM pg_indexes
    WHERE schemaname = 'public' AND indexname = 'idx_user_recordings_credited_email'),
  'USING btree (lower(btrim(singer_email))) WHERE ((singer_profile_id IS NULL) AND (singer_email IS NOT NULL))',
  'user_recordings: a partial index on the normalised credited address serves the lookup'
);

-- ── Roles ──
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13"}', true);
SET LOCAL ROLE authenticated;
SELECT throws_ok(
  $$SELECT public.fn_link_credited_recordings('64444444-4444-4444-8444-444444440004')$$,
  '42501',
  NULL,
  'a signed-in member cannot run the linking function'
);
RESET ROLE;
SET LOCAL ROLE anon;
SELECT throws_ok(
  $$SELECT public.fn_link_credited_recordings('64444444-4444-4444-8444-444444440004')$$,
  '42501',
  NULL,
  'a guest cannot run the linking function'
);
RESET ROLE;

-- ── Giving the credit back (the rollback of an admin-created account, #675) ──
-- The account of 64444444-...0004 was linked above (two takes, one notification). Another account's
-- take must stay as it is.
SELECT pg_temp.credit('63333333-3333-4333-8333-333333330007', 'other@sfs.example');
SELECT pg_temp.new_user('64444444-4444-4444-8444-444444440005', 'other@sfs.example', true);

SELECT has_function('public', 'fn_restore_credited_recordings', ARRAY['uuid', 'text'],
  'fn_restore_credited_recordings(uuid, text) exists');
SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_restore_credited_recordings(uuid, text)', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_restore_credited_recordings(uuid, text)', 'EXECUTE')
  AND has_function_privilege('service_role', 'public.fn_restore_credited_recordings(uuid, text)', 'EXECUTE'),
  'fn_restore_credited_recordings: only the trusted server role can execute it'
);
SELECT ok(
  (SELECT p.prosecdef AND p.proconfig @> ARRAY['search_path=""'] AND p.proconfig @> ARRAY['lock_timeout=2s']
   FROM pg_proc p WHERE p.oid = 'public.fn_restore_credited_recordings(uuid, text)'::regprocedure),
  'fn_restore_credited_recordings: SECURITY DEFINER, empty search_path, lock_timeout'
);

SELECT is(
  public.fn_restore_credited_recordings('64444444-4444-4444-8444-444444440004', 'direct@sfs.example'),
  2,
  'it gives back the two takes that were linked to the account'
);
SELECT is(
  (SELECT count(*)::int FROM public.user_recordings
    WHERE id IN ('63333333-3333-4333-8333-333333330004', '63333333-3333-4333-8333-333333330005')
      AND singer_profile_id IS NULL AND singer_email = 'direct@sfs.example' AND singer_name = 'Ana'),
  2,
  'the address is back, the profile is cleared and the credited name is kept'
);
SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE actor_id = '64444444-4444-4444-8444-444444440004'),
  0,
  'the owner no longer has a notification about that account'
);
SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '63333333-3333-4333-8333-333333330007'),
  '64444444-4444-4444-8444-444444440005'::uuid,
  'a take linked to another account is not touched'
);

-- Linking again after the restore works as if nothing had happened (the credit survived).
SELECT is(
  public.fn_link_credited_recordings('64444444-4444-4444-8444-444444440004'),
  2,
  'the restored credit can be linked again'
);

SELECT * FROM finish();
ROLLBACK;
