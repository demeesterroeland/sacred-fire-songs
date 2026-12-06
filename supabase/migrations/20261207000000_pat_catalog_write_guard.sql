-- Migration: token sessions cannot curate the catalog with direct writes (Epic 8.1, issue #822)
-- Date: 2026-12-06
--
-- Owner decision: songs are linked and curated in the browser. The song-link functions already refuse a
-- personal access token session (20261206200000), but row-level security still let an admin's token session
-- write every catalog row. These restrictive policies take the admin's extra rights away from a token
-- session.
--
-- Restrictive policies are ANDed with the existing ones. Each one is true for a session without the
-- sfs_pat claim, so browser sessions keep exactly their rights; they cover INSERT, UPDATE and DELETE only, so
-- reading is unchanged; anon has no write policy on these tables. SECURITY DEFINER functions bypass
-- row-level security and guard themselves with fn_refuse_pat_session().

BEGIN;

-- Translations, songbooks and songbook sources: only admins write them, so a token session never does.
DROP POLICY IF EXISTS "Token sessions cannot insert translations" ON public.song_translations;
CREATE POLICY "Token sessions cannot insert translations" ON public.song_translations
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot update translations" ON public.song_translations;
CREATE POLICY "Token sessions cannot update translations" ON public.song_translations
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete translations" ON public.song_translations;
CREATE POLICY "Token sessions cannot delete translations" ON public.song_translations
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

DROP POLICY IF EXISTS "Token sessions cannot insert songbooks" ON public.songbooks;
CREATE POLICY "Token sessions cannot insert songbooks" ON public.songbooks
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot update songbooks" ON public.songbooks;
CREATE POLICY "Token sessions cannot update songbooks" ON public.songbooks
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete songbooks" ON public.songbooks;
CREATE POLICY "Token sessions cannot delete songbooks" ON public.songbooks
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

DROP POLICY IF EXISTS "Token sessions cannot insert version sources" ON public.song_version_sources;
CREATE POLICY "Token sessions cannot insert version sources" ON public.song_version_sources
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot update version sources" ON public.song_version_sources;
CREATE POLICY "Token sessions cannot update version sources" ON public.song_version_sources
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete version sources" ON public.song_version_sources;
CREATE POLICY "Token sessions cannot delete version sources" ON public.song_version_sources
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

-- Songs: a token session writes its owner's songs only (an admin's right to every song does not count), and it
-- never deletes a song: no token tool deletes (Epic 8.1), and a delete takes other members' playlist items and
-- recordings with it.
DROP POLICY IF EXISTS "Token sessions insert only own songs" ON public.compositions;
CREATE POLICY "Token sessions insert only own songs" ON public.compositions
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Token sessions update only own songs" ON public.compositions;
CREATE POLICY "Token sessions update only own songs" ON public.compositions
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Token sessions cannot delete songs" ON public.compositions;
CREATE POLICY "Token sessions cannot delete songs" ON public.compositions
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

-- Versions: the same. A version goes on a song of the token's owner; a contributor still changes their own version.
DROP POLICY IF EXISTS "Token sessions insert versions only on own songs" ON public.song_versions;
CREATE POLICY "Token sessions insert versions only on own songs" ON public.song_versions
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    NOT (SELECT public.fn_is_pat_session())
    OR EXISTS (
      SELECT 1 FROM public.compositions c
      WHERE c.id = song_versions.composition_id AND c.owner_id = (SELECT auth.uid())
    )
  );
DROP POLICY IF EXISTS "Token sessions update only own versions" ON public.song_versions;
CREATE POLICY "Token sessions update only own versions" ON public.song_versions
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()) OR contributor_id = (SELECT auth.uid()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR contributor_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Token sessions cannot delete versions" ON public.song_versions;
CREATE POLICY "Token sessions cannot delete versions" ON public.song_versions
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

-- Category links of a song: on the owner's songs only. There is no update policy on this table.
DROP POLICY IF EXISTS "Token sessions add categories only to own songs" ON public.song_category_map;
CREATE POLICY "Token sessions add categories only to own songs" ON public.song_category_map
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    NOT (SELECT public.fn_is_pat_session())
    OR EXISTS (
      SELECT 1 FROM public.compositions c
      WHERE c.id = song_category_map.song_id AND c.owner_id = (SELECT auth.uid())
    )
  );
DROP POLICY IF EXISTS "Token sessions remove categories only from own songs" ON public.song_category_map;
CREATE POLICY "Token sessions remove categories only from own songs" ON public.song_category_map
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (
    NOT (SELECT public.fn_is_pat_session())
    OR EXISTS (
      SELECT 1 FROM public.compositions c
      WHERE c.id = song_category_map.song_id AND c.owner_id = (SELECT auth.uid())
    )
  );

-- Categories: admins curate them in the browser. What every member may add stays open: the group "Artists" and an
-- artist in it, the same condition as "Users can add artist categories" (a new song creates its artists).
DROP POLICY IF EXISTS "Token sessions insert only artist categories" ON public.categories;
CREATE POLICY "Token sessions insert only artist categories" ON public.categories
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    NOT (SELECT public.fn_is_pat_session())
    OR (parent_id IS NULL AND slug = 'artists' AND name = 'Artists')
    OR (slug LIKE 'artist-%' AND parent_id = (SELECT c.id FROM public.categories c WHERE c.slug = 'artists'))
  );
DROP POLICY IF EXISTS "Token sessions cannot update categories" ON public.categories;
CREATE POLICY "Token sessions cannot update categories" ON public.categories
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete categories" ON public.categories;
CREATE POLICY "Token sessions cannot delete categories" ON public.categories
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

COMMIT;
