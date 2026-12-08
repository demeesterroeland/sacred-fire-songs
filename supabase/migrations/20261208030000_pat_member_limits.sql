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

COMMIT;
