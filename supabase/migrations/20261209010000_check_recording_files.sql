-- Story 7.1.14 / D5.2 (#753): find audio files that no recording uses, for example after a song was deleted.
--
-- Read only: the server removes the files through the storage service, which also removes the data itself.
-- An upload stores the file first and the recording second, so files and recordings of the last day do not count.
CREATE FUNCTION public.fn_check_recording_files(p_limit integer)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH left_behind AS (
    SELECT o.name, CASE WHEN o.metadata ->> 'size' ~ '^[0-9]{1,18}$' THEN (o.metadata ->> 'size')::bigint ELSE 0 END AS bytes, o.created_at
      FROM storage.objects o
     WHERE o.bucket_id = 'rehearsals'
       AND greatest(o.created_at, o.updated_at) < now() - interval '1 day'
       AND o.name !~ '(^|/)\.emptyFolderPlaceholder$'
       AND NOT EXISTS (SELECT 1 FROM public.user_recordings r WHERE r.storage_path = o.name)
  ), listed AS (
    SELECT l.name, l.created_at FROM left_behind l ORDER BY l.created_at, l.name LIMIT greatest(p_limit, 0)
  )
  SELECT jsonb_build_object(
    'files', (SELECT coalesce(jsonb_agg(l.name ORDER BY l.created_at, l.name), '[]'::jsonb) FROM listed l),
    'file_count', (SELECT count(*) FROM left_behind),
    'bytes', (SELECT coalesce(sum(l.bytes), 0) FROM left_behind l),
    'recordings_without_file', (
      SELECT count(*)
        FROM public.user_recordings r
       WHERE r.created_at < now() - interval '1 day'
         AND NOT EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id = 'rehearsals' AND o.name = r.storage_path)
    )
  );
$$;

COMMENT ON FUNCTION public.fn_check_recording_files(integer) IS
  'Audio files older than a day that no recording uses (at most p_limit names, with the full count and size), and how many recordings have no file. Server only (#753).';

REVOKE ALL ON FUNCTION public.fn_check_recording_files(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_check_recording_files(integer) TO service_role;
