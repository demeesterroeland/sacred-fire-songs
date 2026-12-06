-- Story 7.1.8 / D5.1 (#558): public takes require consent and a public composition.

-- Repair inconsistent rows before adding database invariants.
UPDATE public.user_recordings ur
SET is_public = false
WHERE ur.is_public = true
  AND (
    ur.singer_consent_confirmed = false
    OR NOT EXISTS (
      SELECT 1
      FROM public.song_versions sv
      JOIN public.compositions c ON c.id = sv.composition_id
      WHERE sv.id = ur.song_version_id
        AND c.is_public = true
    )
  );

ALTER TABLE public.user_recordings
  DROP CONSTRAINT IF EXISTS user_recordings_public_requires_consent;

ALTER TABLE public.user_recordings
  ADD CONSTRAINT user_recordings_public_requires_consent
  CHECK (NOT is_public OR singer_consent_confirmed);

CREATE OR REPLACE FUNCTION public.fn_guard_public_take()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_composition_is_public boolean;
BEGIN
  IF COALESCE(NEW.is_public, false) AND NOT COALESCE(NEW.singer_consent_confirmed, false) THEN
    RAISE EXCEPTION 'A public take requires singer consent'
      USING ERRCODE = '23514';
  END IF;

  IF COALESCE(NEW.is_public, false) THEN
    SELECT c.is_public
      INTO v_composition_is_public
      FROM public.song_versions sv
      JOIN public.compositions c ON c.id = sv.composition_id
      WHERE sv.id = NEW.song_version_id;

    IF COALESCE(v_composition_is_public, false) = false THEN
      RAISE EXCEPTION 'A take can only be public on a public composition'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_public_take() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_guard_public_take() TO service_role;

DROP TRIGGER IF EXISTS trg_guard_public_take ON public.user_recordings;
CREATE TRIGGER trg_guard_public_take
BEFORE INSERT OR UPDATE OF is_public, song_version_id, singer_consent_confirmed
ON public.user_recordings
FOR EACH ROW
EXECUTE FUNCTION public.fn_guard_public_take();

CREATE OR REPLACE FUNCTION public.fn_hide_public_takes_when_composition_private()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF OLD.is_public = true AND NOT (NEW.is_public IS TRUE) THEN
    UPDATE public.user_recordings ur
    SET is_public = false
    FROM public.song_versions sv
    WHERE sv.composition_id = NEW.id
      AND ur.song_version_id = sv.id
      AND ur.is_public = true;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_hide_public_takes_when_composition_private() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_hide_public_takes_when_composition_private() TO service_role;

DROP TRIGGER IF EXISTS trg_hide_public_takes_when_composition_private ON public.compositions;
CREATE TRIGGER trg_hide_public_takes_when_composition_private
AFTER UPDATE OF is_public
ON public.compositions
FOR EACH ROW
EXECUTE FUNCTION public.fn_hide_public_takes_when_composition_private();

DROP POLICY IF EXISTS "Allow users to read accessible recordings" ON public.user_recordings;
CREATE POLICY "Allow users to read accessible recordings" ON public.user_recordings
FOR SELECT TO authenticated
USING (
  auth.uid() = user_id
  OR (
    is_public = true
    AND singer_consent_confirmed = true
    AND EXISTS (
      SELECT 1
      FROM public.song_versions sv
      JOIN public.compositions c ON c.id = sv.composition_id
      WHERE sv.id = song_version_id
        AND c.is_public = true
    )
  )
  OR public.has_recording_share(id, auth.uid())
);

DROP POLICY IF EXISTS "Allow public to read public recordings" ON public.user_recordings;
CREATE POLICY "Allow public to read public recordings" ON public.user_recordings
FOR SELECT TO anon
USING (
  is_public = true
  AND singer_consent_confirmed = true
  AND EXISTS (
    SELECT 1
    FROM public.song_versions sv
    JOIN public.compositions c ON c.id = sv.composition_id
    WHERE sv.id = song_version_id
      AND c.is_public = true
  )
);

DROP POLICY IF EXISTS "Allow public to read public rehearsals" ON storage.objects;
CREATE POLICY "Allow public to read public rehearsals" ON storage.objects
FOR SELECT TO anon
USING (
  bucket_id = 'rehearsals'
  AND EXISTS (
    SELECT 1
    FROM public.user_recordings ur
    JOIN public.song_versions sv ON sv.id = ur.song_version_id
    JOIN public.compositions c ON c.id = sv.composition_id
    WHERE ur.storage_path = name
      AND ur.is_public = true
      AND ur.singer_consent_confirmed = true
      AND c.is_public = true
  )
);

DROP POLICY IF EXISTS "Allow authenticated users to read accessible rehearsals" ON storage.objects;
CREATE POLICY "Allow authenticated users to read accessible rehearsals" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'rehearsals'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (
      SELECT 1
      FROM public.user_recordings ur
      JOIN public.song_versions sv ON sv.id = ur.song_version_id
      JOIN public.compositions c ON c.id = sv.composition_id
      WHERE ur.storage_path = name
        AND (
          (
            ur.is_public = true
            AND ur.singer_consent_confirmed = true
            AND c.is_public = true
          )
          OR public.has_recording_share(ur.id, auth.uid())
        )
    )
  )
);
