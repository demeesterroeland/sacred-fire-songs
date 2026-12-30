-- Story 7.1.12 / D1.5 (#751): saving a song finds or creates its artists in the database.
--
-- Before: the browser looked an artist up with `ilike(name)` (unescaped: `_` and `%` matched other artists),
-- inserted it with an accent-folded slug, and ignored a failed insert, so an artist could silently vanish from
-- a song. Now one function finds each artist by its normalised name (case and spacing ignored, accents kept)
-- or creates it, and raises instead of dropping a name. A unique index on the normalised name makes the
-- find-or-create safe between concurrent saves.

-- 1. The artist identity: lower case, one space between words, no surrounding spaces. Accents are kept:
--    "José" and "Jose" are two artists. Same rule as the artist filter (lib/songs/authors.ts).
CREATE OR REPLACE FUNCTION public.fn_artist_name_key(p_name text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = ''
AS $$
  SELECT lower(btrim(regexp_replace(p_name, '\s+', ' ', 'g')));
$$;

COMMENT ON FUNCTION public.fn_artist_name_key(text) IS
  'Story 7.1.12 (#751): normalised artist name (lower case, single spaces, trimmed; accents kept).';

-- The base slug of a new artist: "artist-" and the name in lower case without accents, words joined by "-"
-- (same as slugifyArtist in lib/songs/artistUtils.ts). A name without Latin letters or digits ("Иван") gets
-- a stable hash of its normalised name instead of an empty slug.
CREATE OR REPLACE FUNCTION public.fn_artist_slug(p_name text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = ''
AS $$
  SELECT 'artist-' || coalesce(
    nullif(
      btrim(
        regexp_replace(
          regexp_replace(normalize(lower(p_name), NFD), '[\u0300-\u036f]', '', 'g'),
          '[^a-z0-9]+', '-', 'g'),
        '-'),
      ''),
    left(md5(public.fn_artist_name_key(p_name)), 12)
  );
$$;

COMMENT ON FUNCTION public.fn_artist_slug(text) IS
  'Story 7.1.12 (#751): base slug of a new artist (accent-folded; a hash of the normalised name when no Latin letter or digit is left).';

-- 2. Merge artists that already share a normalised name under the same parent (a check-then-insert race could
--    create them): the oldest one keeps the songs of the others. Artists with sub-categories are left alone.
WITH ranked AS (
  SELECT c.id,
         first_value(c.id) OVER (
           PARTITION BY c.parent_id, public.fn_artist_name_key(c.name)
           ORDER BY c.created_at NULLS LAST, c.id
         ) AS keeper_id
  FROM public.categories c
  WHERE c.slug LIKE 'artist-%'
    AND c.parent_id IS NOT NULL
), dupes AS (
  SELECT r.id, r.keeper_id
  FROM ranked r
  WHERE r.id <> r.keeper_id
    AND NOT EXISTS (SELECT 1 FROM public.categories child WHERE child.parent_id = r.id)
), moved AS (
  -- A data-modifying CTE always runs; the delete below cascades the duplicates' own links.
  INSERT INTO public.song_category_map (song_id, category_id)
  SELECT m.song_id, d.keeper_id
  FROM public.song_category_map m
  JOIN dupes d ON d.id = m.category_id
  ON CONFLICT DO NOTHING
)
DELETE FROM public.categories c
USING dupes d
WHERE c.id = d.id;

-- 3. One artist per normalised name under a parent.
CREATE UNIQUE INDEX IF NOT EXISTS categories_artist_name_key
  ON public.categories (parent_id, public.fn_artist_name_key(name))
  WHERE slug LIKE 'artist-%';

-- 4. Find or create the artist sub-categories for a song's artist names, in input order. Runs as the caller
--    (SECURITY INVOKER): the policy "Users can add artist categories" decides who may create one. A name that
--    cannot be saved raises an error; it is never dropped.
CREATE OR REPLACE FUNCTION public.fn_ensure_artist_categories(p_names text[])
RETURNS uuid[]
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_parent uuid;
  v_raw text;
  v_name text;
  v_slug text;
  v_id uuid;
  v_attempt integer;
  v_ids uuid[] := ARRAY[]::uuid[];
BEGIN
  IF p_names IS NULL OR cardinality(p_names) = 0 THEN
    RETURN v_ids;
  END IF;

  SELECT id INTO v_parent FROM public.categories WHERE slug = 'artists';
  IF v_parent IS NULL THEN
    INSERT INTO public.categories (name, slug, emoji, parent_id)
    VALUES ('Artists', 'artists', '👤', NULL)
    ON CONFLICT DO NOTHING;
    SELECT id INTO v_parent FROM public.categories WHERE slug = 'artists';
  END IF;

  FOREACH v_raw IN ARRAY p_names LOOP
    v_name := btrim(regexp_replace(coalesce(v_raw, ''), '\s+', ' ', 'g'));
    CONTINUE WHEN v_name = '';

    SELECT id INTO v_id
    FROM public.categories
    WHERE parent_id = v_parent
      AND public.fn_artist_name_key(name) = public.fn_artist_name_key(v_name)
    ORDER BY created_at NULLS LAST, id
    LIMIT 1;

    IF v_id IS NULL THEN
      -- The slug: the base slug, or the first free "<base>-2", "<base>-3", ... when another artist
      -- ("Jose" for "José") already has it.
      v_attempt := 1;
      LOOP
        v_slug := public.fn_artist_slug(v_name) || CASE WHEN v_attempt > 1 THEN '-' || v_attempt ELSE '' END;

        INSERT INTO public.categories (name, slug, emoji, parent_id)
        VALUES (v_name, v_slug, '👤', v_parent)
        ON CONFLICT DO NOTHING
        RETURNING id INTO v_id;
        EXIT WHEN v_id IS NOT NULL;

        -- Nothing inserted: a concurrent save created this artist in the meantime, or the slug is taken.
        SELECT id INTO v_id
        FROM public.categories
        WHERE parent_id = v_parent
          AND public.fn_artist_name_key(name) = public.fn_artist_name_key(v_name)
        ORDER BY created_at NULLS LAST, id
        LIMIT 1;
        EXIT WHEN v_id IS NOT NULL OR v_attempt >= 100;

        v_attempt := v_attempt + 1;
      END LOOP;
    END IF;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'The artist "%" could not be saved', v_name USING ERRCODE = 'P0001', HINT = 'sfs_artist_not_saved';
    END IF;

    v_ids := v_ids || v_id;
    v_id := NULL;
  END LOOP;

  RETURN v_ids;
END;
$$;

COMMENT ON FUNCTION public.fn_ensure_artist_categories(text[]) IS
  'Story 7.1.12 (#751): find or create the artist sub-categories for the given names (in order, blanks skipped); raises instead of dropping a name.';

REVOKE ALL ON FUNCTION public.fn_ensure_artist_categories(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_ensure_artist_categories(text[]) TO authenticated, service_role;
