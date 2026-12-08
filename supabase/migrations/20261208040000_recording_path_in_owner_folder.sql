-- Story 7.1.14 / D5.2 (#753): the audio file of a recording is in its owner's folder.
--
-- The storage policies give everybody write access to their own folder only (`<user id>/...`), but the row in
-- user_recordings could name any path. A row that names someone else's file opens that file to the people who may
-- read the row, so the database now refuses it, for every writer.
--
-- If this migration stops with "check constraint ... is violated by some row", a recording points outside its
-- owner's folder. Find it with the condition below, then correct or remove that row and run the migration again.
ALTER TABLE public.user_recordings
  ADD CONSTRAINT user_recordings_path_in_owner_folder CHECK (
    starts_with(storage_path, user_id::text || '/')
    AND storage_path !~ '(^|/)\.\.?(/|$)'
    -- A browser can read these as ".." or cut the path when it builds the address of the file.
    AND storage_path !~ '[\\%?#[:cntrl:]]'
  );

COMMENT ON CONSTRAINT user_recordings_path_in_owner_folder ON public.user_recordings IS
  'The audio file is in the folder of the owner (<user id>/...), without "." or ".." segments, also not in a hidden form (#753).';
