BEGIN;

SELECT plan(6);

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

INSERT INTO storage.objects (bucket_id, name, created_at, updated_at)
SELECT 'rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pgtap-left-' || n || '.webm', now() - interval '9 years', now() - interval '9 years'
  FROM generate_series(1, 3) AS n;

PREPARE limited AS SELECT public.fn_check_recording_files(2);
SELECT lives_ok('limited', 'the check runs with a limit');
SELECT ok(
  (SELECT jsonb_array_length(c -> 'files') = 2 AND (c ->> 'file_count')::int >= 3
     FROM (SELECT public.fn_check_recording_files(2) AS c) AS x),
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

SELECT * FROM finish();
ROLLBACK;
