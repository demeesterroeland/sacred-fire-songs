-- Migration: token sessions never act on other members or publish for their owner (Story 8.1.7, #713)
-- Date: 2026-12-08
--
-- Owner decisions of Dec 8, 2026 (epic #681 §6): a personal access token session never has an admin's or
-- gatekeeper's rights over another member. Browser sessions (no sfs_pat claim) keep exactly their rights:
-- every restrictive policy below is true for them.

BEGIN;

-- 1. Playlists ---------------------------------------------------------------------------------------
-- A token session changes its owner's playlists only. The items follow through fn_can_edit_playlist.

CREATE OR REPLACE FUNCTION public.fn_can_edit_playlist(p_playlist_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.playlists s
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE s.id = p_playlist_id
      AND (
        s.owner_id = auth.uid()
        OR (
          NOT public.fn_is_pat_session()
          AND (
            p.role = 'admin'::public.user_role
            OR (s.is_public AND p.role = 'gatekeeper'::public.user_role)
          )
        )
      )
  );
$$;

DROP POLICY IF EXISTS "Token sessions update only own playlists" ON public.playlists;
CREATE POLICY "Token sessions update only own playlists" ON public.playlists
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()));
-- No token tool deletes (epic #681 §3), like songs and versions (#822).
DROP POLICY IF EXISTS "Token sessions cannot delete playlists" ON public.playlists;
CREATE POLICY "Token sessions cannot delete playlists" ON public.playlists
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

-- 2. Profiles ----------------------------------------------------------------------------------------
-- An admin changes other members' name, avatar and notification setting in the browser only.

DROP POLICY IF EXISTS "Token sessions update only own profile" ON public.profiles;
CREATE POLICY "Token sessions update only own profile" ON public.profiles
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()) OR id = (SELECT auth.uid()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR id = (SELECT auth.uid()));

-- 3. Songs: publishing stays a browser action ---------------------------------------------------------
-- A trigger, not a policy: a policy cannot compare the old and the new value, and a token still edits its owner's
-- published songs. Unpublishing is refused too: it hides the song's public takes
-- (fn_hide_public_takes_when_composition_private), and a token never changes recordings.
-- is_public defaults to true, so a token session adds a song with is_public = false.

CREATE OR REPLACE FUNCTION public.fn_guard_pat_song_visibility()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  changes_visibility boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    changes_visibility := NEW.is_public IS TRUE;
  ELSE
    changes_visibility := NEW.is_public IS DISTINCT FROM OLD.is_public;
  END IF;
  IF changes_visibility THEN
    PERFORM public.fn_refuse_pat_session();
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_pat_song_visibility() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_guard_pat_song_visibility ON public.compositions;
CREATE TRIGGER trg_guard_pat_song_visibility
  BEFORE INSERT OR UPDATE ON public.compositions
  FOR EACH ROW EXECUTE FUNCTION public.fn_guard_pat_song_visibility();

-- 4. Recordings ---------------------------------------------------------------------------------------
-- A token session never writes recordings, their shares or any stored file (audio and avatars): no token tool
-- uploads, and removing or replacing the audio file would delete or change the recording behind the table's back.

DO $$
DECLARE
  target text;
BEGIN
  FOREACH target IN ARRAY ARRAY['public.user_recordings', 'public.recording_shares', 'storage.objects'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Token sessions cannot insert" ON %s', target);
    EXECUTE format('CREATE POLICY "Token sessions cannot insert" ON %s AS RESTRICTIVE FOR INSERT TO authenticated
      WITH CHECK (NOT (SELECT public.fn_is_pat_session()))', target);
    EXECUTE format('DROP POLICY IF EXISTS "Token sessions cannot update" ON %s', target);
    EXECUTE format('CREATE POLICY "Token sessions cannot update" ON %s AS RESTRICTIVE FOR UPDATE TO authenticated
      USING (NOT (SELECT public.fn_is_pat_session()))', target);
    EXECUTE format('DROP POLICY IF EXISTS "Token sessions cannot delete" ON %s', target);
    EXECUTE format('CREATE POLICY "Token sessions cannot delete" ON %s AS RESTRICTIVE FOR DELETE TO authenticated
      USING (NOT (SELECT public.fn_is_pat_session()))', target);
  END LOOP;
END;
$$;

COMMIT;
