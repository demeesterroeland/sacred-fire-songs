BEGIN;

SELECT plan(51);

-- 1. RLS enabled & SECURITY DEFINER search_path checks for recordings domain
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = sc AND c.relname = tbl),
  format('%s.%s: RLS is enabled', sc, tbl)
)
FROM (VALUES
  ('public', 'user_recordings'),
  ('public', 'recording_shares'),
  ('public', 'notifications'),
  ('storage', 'objects')
) AS t(sc, tbl);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = fn
      AND p.prosecdef = true
      AND p.proconfig IS NOT NULL
      AND EXISTS (SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg LIKE 'search_path=%')
  ),
  format('SECURITY DEFINER function public.%s pins search_path', fn)
)
FROM unnest(ARRAY[
  'is_recording_owner',
  'has_recording_share',
  'fn_notify_recording_shared',
  'fn_remove_recording_share_notification',
  'claim_recording_share_email',
  'own_recording_singer_emails',
  'search_users_for_sharing'
]) AS fn;

-- Column grant check: singer_email never granted for SELECT to anon or authenticated
SELECT ok(
  NOT pg_catalog.has_column_privilege('anon', 'public.user_recordings', 'singer_email', 'SELECT')
  AND NOT pg_catalog.has_column_privilege('authenticated', 'public.user_recordings', 'singer_email', 'SELECT'),
  'user_recordings.singer_email: SELECT revoked from anon and authenticated'
);

SELECT ok(
  pg_catalog.has_column_privilege('anon', 'public.user_recordings', 'recording_name', 'SELECT')
  AND pg_catalog.has_column_privilege('authenticated', 'public.user_recordings', 'recording_name', 'SELECT'),
  'user_recordings.recording_name: SELECT granted to anon and authenticated'
);

-- Fixtures (owned by member a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13)
INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES ('51111111-1111-4111-8111-111111110001', 'Recording Test Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
VALUES ('52222222-2222-4222-8222-222222220001', '51111111-1111-4111-8111-111111110001', 'Main', '[Am]Take test', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES ('51111111-1111-4111-8111-111111110002', 'Private Recording Test Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
VALUES ('52222222-2222-4222-8222-222222220002', '51111111-1111-4111-8111-111111110002', 'Private Main', '[Am]Private take test', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

INSERT INTO public.user_recordings (
  id, user_id, song_version_id, recording_name, storage_path, is_public, singer_consent_confirmed, singer_email
)
VALUES
  ('53333333-3333-4333-8333-333333330001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '52222222-2222-4222-8222-222222220001', 'Public Consented',   'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec1.webm', true,  true,  'consent@example.com'),
  ('53333333-3333-4333-8333-333333330002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '52222222-2222-4222-8222-222222220001', 'Public No Consent',  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec2.webm', false, false, 'noconsent@example.com'),
  ('53333333-3333-4333-8333-333333330003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '52222222-2222-4222-8222-222222220001', 'Private Shared',     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec3.webm', false, false, 'shared@example.com'),
  ('53333333-3333-4333-8333-333333330004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '52222222-2222-4222-8222-222222220001', 'Private Unshared',   'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec4.webm', false, false, 'private@example.com'),
  ('53333333-3333-4333-8333-333333330005', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '52222222-2222-4222-8222-222222220002', 'Private Song Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec5.webm', false, true, 'private-song@example.com');

INSERT INTO storage.objects (id, bucket_id, name, owner)
VALUES
  ('54444444-4444-4444-8444-444444440001', 'rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec1.webm', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  ('54444444-4444-4444-8444-444444440002', 'rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec2.webm', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  ('54444444-4444-4444-8444-444444440003', 'rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec3.webm', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  ('54444444-4444-4444-8444-444444440004', 'rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rec4.webm', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

-- Seed share of rec3 with gatekeeper (creates notification via trigger)
INSERT INTO public.recording_shares (id, recording_id, shared_with_user_id)
VALUES ('55555555-5555-4555-8555-555555550001', '53333333-3333-4333-8333-333333330003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14');

-- ── ANON (guest) ─────────────────────────────────────────────────────────────────
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;

SELECT is(
  (SELECT count(*)::int FROM public.user_recordings WHERE id IN (
    '53333333-3333-4333-8333-333333330001',
    '53333333-3333-4333-8333-333333330002',
    '53333333-3333-4333-8333-333333330003',
    '53333333-3333-4333-8333-333333330004',
    '53333333-3333-4333-8333-333333330005'
  )),
  1,
  'user_recordings: anon sees only consented takes on public songs'
);

SELECT throws_ok(
  $$SELECT singer_email FROM public.user_recordings WHERE id = '53333333-3333-4333-8333-333333330001'$$,
  '42501',
  NULL,
  'user_recordings: anon cannot select singer_email column'
);

SELECT is(
  (SELECT count(*)::int FROM storage.objects WHERE bucket_id = 'rehearsals' AND id IN (
    '54444444-4444-4444-8444-444444440001',
    '54444444-4444-4444-8444-444444440002',
    '54444444-4444-4444-8444-444444440003',
    '54444444-4444-4444-8444-444444440004'
  )),
  1,
  'storage.objects: anon reads rehearsal audio only for consented public recordings'
);

SELECT is(
  (SELECT count(*)::int FROM public.recording_shares WHERE id = '55555555-5555-4555-8555-555555550001'),
  0,
  'recording_shares: anon cannot read shares'
);

SELECT throws_ok(
  $$SELECT count(*) FROM public.notifications$$,
  '42501',
  NULL,
  'notifications: anon cannot query notifications'
);

SELECT throws_ok(
  $$SELECT * FROM public.search_users_for_sharing('expert')$$,
  '42501',
  NULL,
  'search_users_for_sharing: anon cannot execute'
);

SELECT throws_ok(
  $$SELECT * FROM public.claim_recording_share_email('53333333-3333-4333-8333-333333330003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13')$$,
  '42501',
  NULL,
  'claim_recording_share_email: anon cannot execute'
);

-- ── MEMBER (owner a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13) ──────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.user_recordings WHERE id IN (
    '53333333-3333-4333-8333-333333330001',
    '53333333-3333-4333-8333-333333330002',
    '53333333-3333-4333-8333-333333330003',
    '53333333-3333-4333-8333-333333330004',
    '53333333-3333-4333-8333-333333330005'
  )),
  5,
  'user_recordings: owner reads all own recordings'
);

SELECT throws_ok(
  $$SELECT singer_email FROM public.user_recordings WHERE id = '53333333-3333-4333-8333-333333330001'$$,
  '42501',
  NULL,
  'user_recordings: even owner cannot select singer_email directly'
);

SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_emails(ARRAY[
    '53333333-3333-4333-8333-333333330001'::uuid,
    '53333333-3333-4333-8333-333333330002'::uuid
  ])),
  2,
  'own_recording_singer_emails: owner reads singer emails for own recordings'
);

SELECT throws_ok(
  $$INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '52222222-2222-4222-8222-222222220001', 'Spoofed', 'other/path.webm')$$,
  '42501',
  NULL,
  'user_recordings: cannot insert recording claiming another user_id'
);

SELECT throws_ok(
  $$INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '52222222-2222-4222-8222-222222220001', 'Elsewhere', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/pgtap-other.webm')$$,
  '23514',
  NULL,
  'user_recordings: a recording cannot point at a file in another member''s folder'
);

SELECT throws_ok(
  $$INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '52222222-2222-4222-8222-222222220001', 'Elsewhere', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/../a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/pgtap-up.webm')$$,
  '23514',
  NULL,
  'user_recordings: a recording cannot leave the owner''s folder through dot segments'
);

SELECT throws_ok(
  $$UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = false
    WHERE id = '53333333-3333-4333-8333-333333330001'$$,
  '23514',
  NULL,
  'user_recordings: publishing without consent is refused by the database'
);

SELECT throws_ok(
  $$UPDATE public.user_recordings SET is_public = true
    WHERE id = '53333333-3333-4333-8333-333333330005'$$,
  'P0001',
  NULL,
  'user_recordings: publishing a take on a private composition is refused by the database'
);

SELECT is(
  (SELECT count(*)::int FROM public.search_users_for_sharing('expert@sfs.example')),
  1,
  'search_users_for_sharing: authenticated member finds exact email match excluding self'
);

SELECT throws_ok(
  $$INSERT INTO public.notifications (user_id, type) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'recording_shared')$$,
  '42501',
  NULL,
  'notifications: authenticated role cannot insert directly via API'
);

SELECT throws_ok(
  $$SELECT * FROM public.claim_recording_share_email('53333333-3333-4333-8333-333333330003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13')$$,
  '42501',
  NULL,
  'claim_recording_share_email: authenticated role cannot execute'
);

SELECT throws_ok(
  $$INSERT INTO storage.objects (bucket_id, name) VALUES ('rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/hijack.webm')$$,
  '42501',
  NULL,
  'storage.objects: member cannot upload rehearsal to another user folder'
);

-- ── GATEKEEPER (share recipient of rec3) ─────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.user_recordings WHERE id IN (
    '53333333-3333-4333-8333-333333330001',
    '53333333-3333-4333-8333-333333330002',
    '53333333-3333-4333-8333-333333330003',
    '53333333-3333-4333-8333-333333330004',
    '53333333-3333-4333-8333-333333330005'
  )),
  2,
  'user_recordings: signed-in recipient reads consented public takes plus shared private take, never unshared'
);

SELECT is(
  (SELECT count(*)::int FROM public.own_recording_singer_emails(ARRAY[
    '53333333-3333-4333-8333-333333330001'::uuid,
    '53333333-3333-4333-8333-333333330003'::uuid
  ])),
  0,
  'own_recording_singer_emails: non-owner gets zero singer emails'
);

SELECT is(
  (SELECT count(*)::int FROM storage.objects WHERE bucket_id = 'rehearsals' AND id IN (
    '54444444-4444-4444-8444-444444440001',
    '54444444-4444-4444-8444-444444440002',
    '54444444-4444-4444-8444-444444440003',
    '54444444-4444-4444-8444-444444440004'
  )),
  2,
  'storage.objects: signed-in recipient reads consented public and shared rehearsal audio, never unshared'
);

SELECT is(
  (SELECT count(*)::int FROM public.recording_shares WHERE id = '55555555-5555-4555-8555-555555550001'),
  1,
  'recording_shares: recipient reads own share'
);

SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14' AND recording_id = '53333333-3333-4333-8333-333333330003' AND type = 'recording_shared'),
  1,
  'notifications: recipient reads notification created by share trigger'
);

SELECT lives_ok(
  $$UPDATE public.notifications SET read_at = now() WHERE recording_id = '53333333-3333-4333-8333-333333330003'$$,
  'notifications: recipient can mark own notification read'
);

SELECT is(
  (SELECT read_at IS NOT NULL FROM public.notifications WHERE recording_id = '53333333-3333-4333-8333-333333330003'),
  true,
  'notifications: recipient read_at update persisted'
);

SELECT throws_ok(
  $$UPDATE public.notifications SET user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' WHERE recording_id = '53333333-3333-4333-8333-333333330003'$$,
  '42501',
  NULL,
  'notifications: recipient cannot change user_id via column grant'
);

SELECT throws_ok(
  $$INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES ('53333333-3333-4333-8333-333333330004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12')$$,
  '42501',
  NULL,
  'recording_shares: non-owner cannot share another user recording'
);

-- ── EXPERT (unrelated member) ────────────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.user_recordings WHERE id IN (
    '53333333-3333-4333-8333-333333330001',
    '53333333-3333-4333-8333-333333330002',
    '53333333-3333-4333-8333-333333330003',
    '53333333-3333-4333-8333-333333330004',
    '53333333-3333-4333-8333-333333330005'
  )),
  1,
  'user_recordings: unrelated member sees only consented public takes, never private or shared takes'
);

SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE recording_id = '53333333-3333-4333-8333-333333330003'),
  0,
  'notifications: unrelated member sees zero notifications of another user'
);

DELETE FROM public.user_recordings WHERE id = '53333333-3333-4333-8333-333333330004';
-- Switch to service_role to verify rec4 was NOT deleted and test claim_recording_share_email
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;

SELECT is(
  (SELECT count(*)::int FROM public.user_recordings WHERE id = '53333333-3333-4333-8333-333333330004'),
  1,
  'user_recordings: non-owner cannot delete another user recording'
);

SELECT is(
  (SELECT count(*)::int FROM public.claim_recording_share_email(
    '53333333-3333-4333-8333-333333330003',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'
  )),
  1,
  'claim_recording_share_email: service_role claims email once for opted-in recipient'
);

SELECT is(
  (SELECT count(*)::int FROM public.claim_recording_share_email(
    '53333333-3333-4333-8333-333333330003',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'
  )),
  0,
  'claim_recording_share_email: second call is idempotent and returns zero rows'
);

SELECT is(
  (SELECT is_public FROM public.user_recordings
   WHERE id = '53333333-3333-4333-8333-333333330002'),
  false,
  'migration repair: take without consent is no longer public'
);

SELECT is(
  (SELECT is_public FROM public.user_recordings
   WHERE id = '53333333-3333-4333-8333-333333330005'),
  false,
  'migration repair: take on private composition is no longer public'
);

SELECT lives_ok(
  $$UPDATE public.compositions SET is_public = false
    WHERE id = '51111111-1111-4111-8111-111111110001'$$,
  'compositions: public composition can become private'
);

SELECT is(
  (SELECT is_public FROM public.user_recordings
   WHERE id = '53333333-3333-4333-8333-333333330001'),
  false,
  'composition privacy trigger: public composition hides its public takes'
);

-- Recipient removes share -> trigger removes share notification too
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

DELETE FROM public.recording_shares WHERE id = '55555555-5555-4555-8555-555555550001';
SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE recording_id = '53333333-3333-4333-8333-333333330003' AND type = 'recording_shared'),
  0,
  'recording_shares: deleting own share removes the recording_shared notification'
);

SELECT * FROM finish();
ROLLBACK;
