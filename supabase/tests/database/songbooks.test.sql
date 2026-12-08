BEGIN;

SELECT plan(26);

-- 1. RLS enabled & function search_path checks for songbooks domain
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relname = t),
  format('%s: RLS is enabled', t)
)
FROM unnest(ARRAY['songbooks', 'song_version_sources', 'song_translations']) AS t;

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = fn
      AND p.proconfig IS NOT NULL
      AND EXISTS (SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg LIKE 'search_path=%')
  ),
  format('public.%s pins search_path', fn)
)
FROM unnest(ARRAY[
  'fn_guard_catalog_slug',
  'fn_guard_catalog_source_id',
  'fn_search_filter_counts',
  'fn_song_id_for_catalog_slug'
]) AS fn;

-- Fixtures inserted as postgres (importer/migration role)
INSERT INTO public.songbooks (id, title, short_name, languages)
VALUES
  ('pgtap-pub-book',  'pgTAP Public Songbook',  'PPB', ARRAY['en']),
  ('pgtap-priv-book', 'pgTAP Private Songbook', 'PPR', ARRAY['es']),
  ('pgtap-empty-book','pgTAP Empty Songbook',   'PEB', ARRAY['fr']);

INSERT INTO public.compositions (id, title, owner_id, is_public, catalog_slug)
VALUES
  ('61111111-1111-4111-8111-111111110001', 'Songbook Public Song',  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true,  'pgtap-sb-public'),
  ('61111111-1111-4111-8111-111111110002', 'Songbook Private Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, NULL);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id, catalog_source_id)
VALUES
  ('62222222-2222-4222-8222-222222220001', '61111111-1111-4111-8111-111111110001', 'Main', '[C]Pub',  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'pgtap-pub-book'),
  ('62222222-2222-4222-8222-222222220002', '61111111-1111-4111-8111-111111110002', 'Main', '[D]Priv', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL);

INSERT INTO public.song_version_sources (id, song_version_id, songbook_id, is_primary)
VALUES
  ('63333333-3333-4333-8333-333333330001', '62222222-2222-4222-8222-222222220001', 'pgtap-pub-book',  true),
  ('63333333-3333-4333-8333-333333330002', '62222222-2222-4222-8222-222222220002', 'pgtap-priv-book', true);

INSERT INTO public.song_translations (id, composition_id, language, title, lyrics)
VALUES
  ('64444444-4444-4444-8444-444444440001', '61111111-1111-4111-8111-111111110001', 'es', 'Cancion Publica',  'Letra'),
  ('64444444-4444-4444-8444-444444440002', '61111111-1111-4111-8111-111111110002', 'es', 'Cancion Privada',  'Oculta');

-- Redirect for fn_song_id_for_catalog_slug test
INSERT INTO public.composition_redirects (old_id, new_id, catalog_slug)
VALUES ('69999999-9999-4999-8999-999999990001', '61111111-1111-4111-8111-111111110001', 'pgtap-sb-redirected');

-- ── ANON (guest) ─────────────────────────────────────────────────────────────────
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;

SELECT is(
  (SELECT count(*)::int FROM public.songbooks WHERE id IN ('pgtap-pub-book', 'pgtap-priv-book', 'pgtap-empty-book')),
  1,
  'songbooks: anon sees only songbooks cited by readable public versions'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_version_sources WHERE id IN ('63333333-3333-4333-8333-333333330001', '63333333-3333-4333-8333-333333330002')),
  1,
  'song_version_sources: anon sees sources of public versions only'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_translations WHERE id IN ('64444444-4444-4444-8444-444444440001', '64444444-4444-4444-8444-444444440002')),
  1,
  'song_translations: anon sees translations of public songs only'
);

SELECT is(
  (SELECT song_count FROM public.fn_search_filter_counts() WHERE kind = 'songbook' AND value = 'pgtap-pub-book'),
  1,
  'fn_search_filter_counts: counts public songbook for anon'
);

SELECT is(
  (SELECT count(*)::int FROM public.fn_search_filter_counts() WHERE kind = 'songbook' AND value = 'pgtap-priv-book'),
  0,
  'fn_search_filter_counts: excludes private-only songbook for anon (SECURITY INVOKER)'
);

SELECT throws_ok(
  $$SELECT public.fn_song_id_for_catalog_slug('pgtap-sb-public')$$,
  '42501',
  NULL,
  'fn_song_id_for_catalog_slug: anon cannot execute'
);

SELECT throws_ok(
  $$INSERT INTO public.songbooks (id, title) VALUES ('anon-book', 'Anon Book')$$,
  '42501',
  NULL,
  'songbooks: anon cannot insert'
);

-- ── MEMBER / GATEKEEPER (non-admin) ──────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  public.fn_song_id_for_catalog_slug('pgtap-sb-public'),
  '61111111-1111-4111-8111-111111110001'::uuid,
  'fn_song_id_for_catalog_slug: resolves live public catalog_slug for authenticated'
);

SELECT is(
  public.fn_song_id_for_catalog_slug('pgtap-sb-redirected'),
  '61111111-1111-4111-8111-111111110001'::uuid,
  'fn_song_id_for_catalog_slug: resolves redirected catalog_slug when target is readable'
);

SELECT is(
  (SELECT count(*)::int FROM public.songbooks WHERE id IN ('pgtap-pub-book', 'pgtap-priv-book', 'pgtap-empty-book')),
  1,
  'songbooks: non-admin gatekeeper does not see uncited or private-only songbooks'
);

SELECT throws_ok(
  $$INSERT INTO public.songbooks (id, title) VALUES ('gk-book', 'Gatekeeper Book')$$,
  '42501',
  NULL,
  'songbooks: gatekeeper cannot insert songbooks'
);

SELECT throws_ok(
  $$INSERT INTO public.song_version_sources (song_version_id, songbook_id) VALUES ('62222222-2222-4222-8222-222222220001', 'pgtap-pub-book')$$,
  '42501',
  NULL,
  'song_version_sources: gatekeeper cannot insert'
);

SELECT throws_ok(
  $$INSERT INTO public.song_translations (composition_id, language, title, lyrics) VALUES ('61111111-1111-4111-8111-111111110001', 'fr', 'Titre', 'Paroles')$$,
  '42501',
  NULL,
  'song_translations: gatekeeper cannot insert'
);

SELECT throws_ok(
  $$INSERT INTO public.compositions (title, owner_id, is_public, catalog_slug) VALUES ('Claim Slug', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, 'claimed-slug')$$,
  '42501',
  NULL,
  'fn_guard_catalog_slug: non-admin cannot set catalog_slug on insert'
);

SELECT throws_ok(
  $$INSERT INTO public.song_versions (composition_id, version_name, content_chordpro, contributor_id, catalog_source_id)
    VALUES ('61111111-1111-4111-8111-111111110001', 'Rogue Source', 'Lyrics', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'pgtap-pub-book')$$,
  '42501',
  NULL,
  'fn_guard_catalog_source_id: non-admin cannot set catalog_source_id on insert'
);

-- ── ADMIN ────────────────────────────────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.songbooks WHERE id IN ('pgtap-pub-book', 'pgtap-priv-book', 'pgtap-empty-book')),
  3,
  'songbooks: admin reads all songbooks including uncited and private-only'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_version_sources WHERE id IN ('63333333-3333-4333-8333-333333330001', '63333333-3333-4333-8333-333333330002')),
  2,
  'song_version_sources: admin reads sources of private versions'
);

SELECT lives_ok(
  $$INSERT INTO public.songbooks (id, title) VALUES ('admin-pgtap-book', 'Admin Songbook')$$,
  'songbooks: admin can insert songbooks'
);

SELECT throws_ok(
  $$DELETE FROM public.songbooks WHERE id = 'pgtap-pub-book'$$,
  '23503',
  NULL,
  'songbooks: cited songbook cannot be deleted (ON DELETE RESTRICT)'
);

SELECT * FROM finish();
ROLLBACK;
