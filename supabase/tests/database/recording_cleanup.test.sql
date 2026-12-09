BEGIN;

SELECT plan(10);

-- Story 7.1.14 (#753): which files count as left behind is in testing/bdd/features/recording/recording-cleanup.feature;
-- this file covers who may ask, and the limit on the list.

SELECT has_function('public', 'fn_check_recording_files', ARRAY['integer'], 'the check exists');

SELECT is(
  (SELECT array_agg(r.role ORDER BY r.role)
     FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role)
     JOIN pg_proc p ON p.proname = 'fn_check_recording_files'
    WHERE has_function_privilege(r.role, p.oid, 'EXECUTE')),
  ARRAY['service_role'],
  'only the server may list files of every member'
);

CREATE TEMP TABLE before ON COMMIT DROP AS SELECT public.fn_check_recording_files(0) AS c;

INSERT INTO storage.objects (bucket_id, name, created_at, updated_at)
SELECT 'rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-left-' || n || '.webm', now() - interval '9 years', now() - interval '9 years'
  FROM generate_series(1, 3) AS n;

PREPARE limited AS SELECT public.fn_check_recording_files(2);
SELECT lives_ok('limited', 'the check runs with a limit');
SELECT ok(
  (SELECT jsonb_array_length(x.c -> 'files') = 2
          AND (x.c ->> 'file_count')::int = (b.c ->> 'file_count')::int + 3
     FROM (SELECT public.fn_check_recording_files(2) AS c) AS x, before b),
  'the list stops at the limit, the count does not'
);

-- The dashboard keeps an empty folder with this file; it belongs to no recording but is not audio either.
INSERT INTO storage.objects (bucket_id, name, created_at, updated_at)
VALUES ('rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/.emptyFolderPlaceholder', now() - interval '9 years', now() - interval '9 years');
SELECT ok(
  NOT (public.fn_check_recording_files(100000) -> 'files') ? 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/.emptyFolderPlaceholder',
  'a folder placeholder is not a leftover file'
);

-- A size the storage did not write as a whole number must not stop the whole check.
INSERT INTO storage.objects (bucket_id, name, created_at, updated_at, metadata)
VALUES ('rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-odd-size.webm', now() - interval '9 years', now() - interval '9 years', '{"size": "12.5"}');
PREPARE odd_size AS SELECT public.fn_check_recording_files(100000);
SELECT lives_ok('odd_size', 'a size that is not a whole number counts as 0');

-- Which rows count where; the scenarios in recording-cleanup.feature cover deleted songs, new uploads and avatars.
CREATE TEMP TABLE edge ON COMMIT DROP AS SELECT public.fn_check_recording_files(0) AS c;

-- An old file that was written again in the last day may belong to an upload that is still running.
INSERT INTO storage.objects (bucket_id, name, created_at, updated_at)
VALUES ('rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rewritten.webm', now() - interval '9 years', now() - interval '1 hour');
SELECT ok(
  NOT (public.fn_check_recording_files(100000) -> 'files') ? 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-rewritten.webm',
  'a file changed in the last day is left alone'
);

-- A file without a size in its metadata counts, with 0 bytes.
INSERT INTO storage.objects (bucket_id, name, created_at, updated_at, metadata)
VALUES ('rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-no-size.webm', now() - interval '9 years', now() - interval '9 years', NULL);
SELECT ok(
  (SELECT (x.c -> 'files') ? 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-no-size.webm'
          AND (x.c ->> 'bytes')::bigint = (e.c ->> 'bytes')::bigint
     FROM (SELECT public.fn_check_recording_files(100000) AS c) AS x, edge e),
  'a file without a size counts with 0 bytes'
);

-- A recording of the last day whose file is not there yet: its upload may still be running.
INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path)
SELECT u.id, (SELECT v.id FROM public.song_versions v LIMIT 1), 'pgtap new', u.id || '/pgtap-not-yet.webm'
  FROM auth.users u LIMIT 1;
SELECT is(
  (public.fn_check_recording_files(0) ->> 'recordings_without_file')::int,
  (SELECT (e.c ->> 'recordings_without_file')::int FROM edge e),
  'a recording of the last day without its file is not counted'
);

-- The same recording a day later is counted, and only counted.
UPDATE public.user_recordings SET created_at = now() - interval '2 days' WHERE recording_name = 'pgtap new';
SELECT is(
  (public.fn_check_recording_files(0) ->> 'recordings_without_file')::int,
  (SELECT (e.c ->> 'recordings_without_file')::int + 1 FROM edge e),
  'an older recording without its file is counted'
);

SELECT * FROM finish();
ROLLBACK;
