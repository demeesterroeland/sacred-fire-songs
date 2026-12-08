-- Story 7.1.12 / D1.5 (#751), review follow-up of #790: artist names compare and are stored in one Unicode form.
--
-- The same name can arrive as NFC ("é" as one character) or NFD ("e" plus a combining accent, for example from
-- pasted text or an imported file). Migration 20261206140000 compared the raw text, so the two spellings became
-- two identical-looking artists. Now the artist key and the stored name are normalised to NFC.

-- One explicit transaction: scripts/db/run-migrations.sh runs a file with a plpgsql BEGIN in autocommit mode, and
-- a failure (for example two sub-categories that clash after a merge) must not leave the merge half-applied.
BEGIN;

-- The unique index is built on fn_artist_name_key; drop it before the function changes its answers.
DROP INDEX IF EXISTS public.categories_artist_name_key;

-- 1. The artist identity: one Unicode form (NFC), lower case, one space between words, no surrounding spaces.
--    Accents are kept: "José" and "Jose" are two artists, while "José" in NFC and in NFD is one. This is not the
--    rule of the artist filter and the Artists page (lib/songs/authors.ts, artistIndex.ts, filterConfig.ts), which
--    ignore accents and show "Jose" and "José" as one artist (the comment in 20261206140000 says otherwise).
CREATE OR REPLACE FUNCTION public.fn_artist_name_key(p_name text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = ''
AS $$
  SELECT lower(btrim(regexp_replace(normalize(p_name, NFC), '\s+', ' ', 'g')));
$$;

COMMENT ON FUNCTION public.fn_artist_name_key(text) IS
  'Story 7.1.12 (#751): normalised artist name (NFC, lower case, single spaces, trimmed; accents kept).';

-- 2. Merge artists that are the same name in two Unicode forms: the oldest one keeps the song links and the
--    sub-categories of the others. The slug, emoji, icon and flavour text of a duplicate go with its row.
--    The notice shows how many were merged.
DO $$
DECLARE
  r record;
  v_merged integer := 0;
BEGIN
  FOR r IN
    SELECT d.id, d.name, d.keeper_id
    FROM (
      SELECT c.id, c.name,
             first_value(c.id) OVER (
               PARTITION BY c.parent_id, public.fn_artist_name_key(c.name)
               ORDER BY c.created_at NULLS LAST, c.id
             ) AS keeper_id
      FROM public.categories c
      WHERE c.slug LIKE 'artist-%'
        AND c.parent_id IS NOT NULL
    ) d
    WHERE d.id <> d.keeper_id
  LOOP
    INSERT INTO public.song_category_map (song_id, category_id)
    SELECT m.song_id, r.keeper_id
    FROM public.song_category_map m
    WHERE m.category_id = r.id
    ON CONFLICT DO NOTHING;

    UPDATE public.categories SET parent_id = r.keeper_id WHERE parent_id = r.id;

    -- Cascades the duplicate's own song links.
    DELETE FROM public.categories WHERE id = r.id;

    v_merged := v_merged + 1;
    RAISE NOTICE 'Merged duplicate artist "%" (%) into %', r.name, r.id, r.keeper_id;
  END LOOP;
  RAISE NOTICE 'Artists that were one name in two Unicode forms: % merged', v_merged;
END;
$$;

-- 3. Store the remaining artist names in NFC.
UPDATE public.categories
SET name = normalize(name, NFC)
WHERE slug LIKE 'artist-%'
  AND name IS NOT NFC NORMALIZED;

-- 4. One artist per normalised name under a parent (as before, now on the NFC key).
CREATE UNIQUE INDEX IF NOT EXISTS categories_artist_name_key
  ON public.categories (parent_id, public.fn_artist_name_key(name))
  WHERE slug LIKE 'artist-%';

-- 5. Find or create (unchanged except that the name is normalised to NFC before it is matched and stored).
--    CREATE OR REPLACE keeps the grants of 20261206140000.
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
    v_name := btrim(regexp_replace(normalize(coalesce(v_raw, ''), NFC), '\s+', ' ', 'g'));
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

COMMIT;
