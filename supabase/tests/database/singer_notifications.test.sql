BEGIN;

SELECT plan(15);

-- Story 4.6.10 (#848): the singer is told about linked recordings. The behaviour is in
-- testing/bdd/features/recording/singer-notified.feature; this file covers the privileges, the private
-- record behind the limit and the failure paths.

SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_notify_added_as_singer()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_notify_added_as_singer()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.fn_restore_credited_recordings(uuid, text)', 'EXECUTE'),
  'the notification and restore functions are not callable through the API'
);

SELECT ok(
  (SELECT p.prosecdef AND p.proconfig @> ARRAY['search_path=""']
     FROM pg_proc p WHERE p.oid = 'public.fn_notify_added_as_singer()'::regprocedure),
  'the notification function is SECURITY DEFINER with an empty search_path'
);

SELECT ok(
  (SELECT bool_and(NOT has_table_privilege(r.role, 'public.singer_notice_log', p.priv))
     FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role),
          (VALUES ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE')) AS p(priv)),
  'no API role can read or write the record behind the limit'
);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.singer_notice_log'::regclass),
  'row-level security is on'
);

SELECT ok(
  (SELECT bool_and(NOT has_table_privilege(r.role, 'public.singer_notice_recordings', p.priv))
     FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role),
          (VALUES ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE')) AS p(priv))
  AND (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.singer_notice_recordings'::regclass),
  'which recordings were announced is private too'
);

-- ── Fixtures: the seeded member owns three published recordings; the seeded expert is the singer ──
-- Published recordings of a public song: only the case under test may keep a notification away.
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, is_public, singer_consent_confirmed)
SELECT t.id, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', sv.id, 'Take',
       'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-notice-' || t.id || '.webm', true, true
  FROM (VALUES ('75555555-5555-4555-8555-555555550001'::uuid), ('75555555-5555-4555-8555-555555550002'::uuid),
               ('75555555-5555-4555-8555-555555550003'::uuid)) AS t(id),
       (SELECT v.id FROM public.song_versions v JOIN public.compositions c ON c.id = v.composition_id
         WHERE c.is_public ORDER BY v.id LIMIT 1) AS sv;

-- ── A failing notification never blocks the save ──
CREATE FUNCTION pg_temp.boom() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'notifying is broken'; END;
$$;
CREATE TRIGGER pgtap_block_notice BEFORE INSERT ON public.notifications
FOR EACH ROW EXECUTE FUNCTION pg_temp.boom();

SELECT lives_ok(
  $$UPDATE public.user_recordings SET singer_profile_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
     WHERE id = '75555555-5555-4555-8555-555555550001'$$,
  'a failing notification does not block saving the singer'
);

SELECT is(
  (SELECT singer_profile_id FROM public.user_recordings WHERE id = '75555555-5555-4555-8555-555555550001'),
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'::uuid,
  'the singer is saved'
);

-- A failed notification does not use up the day's turn.
SELECT is(
  (SELECT count(*)::int FROM public.singer_notice_log WHERE singer_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'),
  0,
  'a failed notification is not recorded as sent'
);

DROP TRIGGER pgtap_block_notice ON public.notifications;

-- ── None to a suspended account, even where a link gets past the guard ──
UPDATE public.profiles SET status = 'suspended' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
ALTER TABLE public.user_recordings DISABLE TRIGGER trg_guard_singer_link;
UPDATE public.user_recordings SET singer_profile_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
 WHERE id = '75555555-5555-4555-8555-555555550002';

SELECT is(
  (SELECT count(*)::int FROM public.notifications
    WHERE user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' AND type = 'added_as_singer'),
  0,
  'a suspended account gets no notification'
);

-- Control: the same kind of recording does notify once nothing stands in the way.
UPDATE public.profiles SET status = 'active' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
UPDATE public.user_recordings SET singer_profile_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
 WHERE id = '75555555-5555-4555-8555-555555550003';

SELECT is(
  (SELECT count(*)::int FROM public.notifications
    WHERE user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' AND type = 'added_as_singer'),
  1,
  'these recordings do notify an active singer'
);

-- ── Publishing ──
-- Two private recordings that name a singer: the expert, and the owner themselves. Nothing is sent yet.
DELETE FROM public.notifications WHERE type = 'added_as_singer';
DELETE FROM public.singer_notice_log;
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_profile_id)
SELECT t.id, ur.user_id, ur.song_version_id, 'Take',
       ur.user_id::text || '/pgtap-notice-' || t.id || '.webm', t.singer
  FROM public.user_recordings ur,
       (VALUES ('75555555-5555-4555-8555-555555550004'::uuid, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'::uuid),
               ('75555555-5555-4555-8555-555555550005'::uuid, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'::uuid)) AS t(id, singer)
 WHERE ur.id = '75555555-5555-4555-8555-555555550001';

CREATE TRIGGER pgtap_block_notice BEFORE INSERT ON public.notifications
FOR EACH ROW EXECUTE FUNCTION pg_temp.boom();

SELECT lives_ok(
  $$UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = true
     WHERE id = '75555555-5555-4555-8555-555555550004'$$,
  'a failing notification does not block publishing'
);

SELECT ok(
  (SELECT is_public FROM public.user_recordings WHERE id = '75555555-5555-4555-8555-555555550004'),
  'the recording is published'
);

SELECT is(
  (SELECT count(*)::int FROM public.singer_notice_recordings WHERE recording_id = '75555555-5555-4555-8555-555555550004'),
  0,
  'a failed notification does not count as announced'
);

DROP TRIGGER pgtap_block_notice ON public.notifications;

UPDATE public.user_recordings SET is_public = false WHERE id = '75555555-5555-4555-8555-555555550004';
UPDATE public.profiles SET status = 'suspended' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = true
 WHERE id IN ('75555555-5555-4555-8555-555555550004', '75555555-5555-4555-8555-555555550005');

SELECT is(
  (SELECT count(*)::int FROM public.notifications WHERE type = 'added_as_singer'),
  0,
  'publishing notifies neither a suspended singer nor the owner themselves'
);

-- Control: the same publication does notify an active singer.
UPDATE public.user_recordings SET is_public = false WHERE id = '75555555-5555-4555-8555-555555550004';
UPDATE public.profiles SET status = 'active' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
UPDATE public.user_recordings SET is_public = true WHERE id = '75555555-5555-4555-8555-555555550004';

SELECT is(
  (SELECT count(*)::int FROM public.notifications
    WHERE user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' AND type = 'added_as_singer'),
  1,
  'publishing does notify an active singer'
);

SELECT * FROM finish();

ROLLBACK;
