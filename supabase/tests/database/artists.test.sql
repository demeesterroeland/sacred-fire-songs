BEGIN;

-- Story 7.1.12 / D1.5 (#751): saving a song finds or creates its artist categories through
-- public.fn_ensure_artist_categories. Names match literally (no wildcards), ignoring case and spacing.
SELECT plan(15);

-- Seeded member: a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13
INSERT INTO public.categories (name, slug, emoji)
SELECT 'Artists', 'artists', '👤'
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE slug = 'artists');

INSERT INTO public.categories (id, name, slug, emoji, parent_id)
SELECT v.id::uuid, v.name, v.slug, '👤', (SELECT id FROM public.categories WHERE slug = 'artists')
FROM (VALUES
  ('75100000-0000-4000-8000-000000000001', 'AxB',     'artist-pgtap-751-axb'),
  ('75100000-0000-4000-8000-000000000002', 'Zora Pgtap El', 'artist-pgtap-751-zora'),
  ('75100000-0000-4000-8000-000000000003', 'Pgtap Jose',    'artist-pgtap-jose'),
  ('75100000-0000-4000-8000-000000000004', U&'Pgtap Zzjos\00E9', 'artist-pgtap-zzjose')
) AS v(id, name, slug);

SELECT has_function('public', 'fn_ensure_artist_categories', ARRAY['text[]'], 'fn_ensure_artist_categories(text[]) exists');

SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_ensure_artist_categories(text[])', 'EXECUTE'),
  'a guest may not create artists'
);

SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

-- An underscore is a literal character, not "any one character": A_B is a new artist, not AxB.
SELECT isnt(
  (public.fn_ensure_artist_categories(ARRAY['A_B']))[1],
  '75100000-0000-4000-8000-000000000001'::uuid,
  'A_B does not match AxB'
);
SELECT is(
  (SELECT name FROM public.categories WHERE id = (public.fn_ensure_artist_categories(ARRAY['A_B']))[1]),
  'A_B',
  'A_B is saved under its own name'
);

-- A percent sign is a literal character, not "anything".
SELECT isnt(
  (public.fn_ensure_artist_categories(ARRAY['Zora%']))[1],
  '75100000-0000-4000-8000-000000000002'::uuid,
  'Zora% does not match Zora Pgtap El'
);

-- The same name in other capitals or spacing is the existing artist.
SELECT is(
  public.fn_ensure_artist_categories(ARRAY['zora   PGTAP el', ' Zora Pgtap El ']),
  ARRAY['75100000-0000-4000-8000-000000000002', '75100000-0000-4000-8000-000000000002']::uuid[],
  'the same name in other capitals or spacing reuses the existing artist'
);

-- Asking twice returns the same artist (find-or-create is idempotent).
SELECT is(
  public.fn_ensure_artist_categories(ARRAY['A_B']),
  public.fn_ensure_artist_categories(ARRAY['A_B']),
  'asking twice returns the same artist'
);

-- Empty names are skipped, not saved as an artist.
SELECT is(
  public.fn_ensure_artist_categories(ARRAY['', '   ']),
  ARRAY[]::uuid[],
  'empty names are skipped'
);

-- A similar name whose slug is taken gets its own artist with a suffixed slug, never an error or a drop.
SELECT isnt(
  (public.fn_ensure_artist_categories(ARRAY['Pgtap José']))[1],
  '75100000-0000-4000-8000-000000000003'::uuid,
  'Pgtap José is not Pgtap Jose'
);
SELECT is(
  (SELECT slug FROM public.categories WHERE id = (public.fn_ensure_artist_categories(ARRAY['Pgtap José']))[1]),
  'artist-pgtap-jose-2',
  'Pgtap José gets the next free slug'
);

-- The same name in another Unicode form (NFD: "e" + combining accent, from pasted text or an imported file)
-- is the existing artist (stored as NFC: one "é"), not a second identical-looking one.
SELECT is(
  (public.fn_ensure_artist_categories(ARRAY[U&'Pgtap Zzjose\0301']))[1],
  '75100000-0000-4000-8000-000000000004'::uuid,
  'the NFD spelling of a name reuses the NFC artist'
);
SELECT isnt(public.fn_ensure_artist_categories(ARRAY[U&'Pgtap Nfd Rene\0301']), ARRAY[]::uuid[], 'a name typed in NFD is saved');
SELECT is(
  (SELECT name FROM public.categories WHERE id = (public.fn_ensure_artist_categories(ARRAY[U&'Pgtap Nfd Rene\0301']))[1]),
  U&'Pgtap Nfd Ren\00E9',
  'a new artist typed in NFD is saved in NFC'
);

-- A name without Latin letters gets a URL-friendly slug derived from the name, not from the clock.
-- (Created in its own statement: a statement does not see rows inserted by a function it calls.)
SELECT isnt(public.fn_ensure_artist_categories(ARRAY['Пгтап Иван']), ARRAY[]::uuid[], 'a name without Latin letters is saved');
SELECT matches(
  (SELECT slug FROM public.categories WHERE id = (public.fn_ensure_artist_categories(ARRAY['Пгтап Иван']))[1]),
  '^artist-[a-z0-9]+(-[a-z0-9]+)*$',
  'a name without Latin letters gets a URL-friendly slug'
);

SELECT * FROM finish();
ROLLBACK;
