BEGIN;

SELECT plan(46);

-- 1. RLS enabled & SECURITY DEFINER search_path checks for songs domain
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relname = t),
  format('%s: RLS is enabled', t)
)
FROM unnest(ARRAY['compositions', 'song_versions', 'categories', 'song_category_map', 'song_views']) AS t;

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = fn
      AND p.prosecdef = true
      AND p.proconfig IS NOT NULL
      AND EXISTS (SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg LIKE 'search_path=%')
  ),
  format('SECURITY DEFINER function public.%s pins search_path', fn)
)
FROM unnest(ARRAY['fn_check_song_manage_access', 'fn_catalog_edits_export', 'fn_clear_catalog_edit']) AS fn;

-- Seeded accounts (supabase/seeds/01_auth_users.sql & 02_profiles.sql):
-- admin:      a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11
-- expert:     a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12
-- member:     a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13
-- gatekeeper: a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14

-- Insert isolated test fixtures in this rolled-back transaction
INSERT INTO public.compositions (id, title, owner_id, is_public, catalog_slug)
VALUES
  ('11111111-1111-4111-8111-111111110001', 'pgTAP Public Song',  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true,  'pgtap-public-song'),
  ('11111111-1111-4111-8111-111111110002', 'pgTAP Private Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, NULL),
  ('11111111-1111-4111-8111-111111110003', 'pgTAP Expert Private', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, NULL);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id, catalog_source_id)
VALUES
  ('22222222-2222-4222-8222-222222220001', '11111111-1111-4111-8111-111111110001', 'Main', '[Am]Public lyrics', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'pgtap-book'),
  ('22222222-2222-4222-8222-222222220002', '11111111-1111-4111-8111-111111110002', 'Main', '[Em]Private lyrics', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL),
  ('22222222-2222-4222-8222-222222220003', '11111111-1111-4111-8111-111111110003', 'Main', '[C]Expert private', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL);

-- ── ANON (guest) ────────────────────────────────────────────────────────────────
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;

SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE NOT is_public),
  0,
  'compositions: anon role sees zero non-public rows'
);

SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110001'),
  1,
  'compositions: anon role reads public song'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_versions WHERE id IN ('22222222-2222-4222-8222-222222220002', '22222222-2222-4222-8222-222222220003')),
  0,
  'song_versions: anon role sees zero versions of private songs'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001'),
  1,
  'song_versions: anon role reads version of public song'
);

SELECT throws_ok(
  $$INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('Anon Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true)$$,
  '42501',
  NULL,
  'compositions: anon role cannot insert'
);

SELECT throws_ok(
  $$SELECT public.fn_catalog_edits_export()$$,
  '42501',
  NULL,
  'fn_catalog_edits_export: anon role cannot execute'
);

-- ── MEMBER (owner of 0001 & 0002, non-owner of 0003) ───────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE id IN ('11111111-1111-4111-8111-111111110001', '11111111-1111-4111-8111-111111110002')),
  2,
  'compositions: owner reads own public and private songs'
);

SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110003'),
  0,
  'compositions: member cannot read another member private song'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220003'),
  0,
  'song_versions: member cannot read versions of another member private song'
);

SELECT throws_ok(
  $$INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('Spoofed', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true)$$,
  '42501',
  NULL,
  'compositions: member cannot insert song owned by another user'
);

SELECT lives_ok(
  $$INSERT INTO public.compositions (id, title, owner_id, is_public) VALUES ('11111111-1111-4111-8111-111111110004', 'Member Own Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false)$$,
  'compositions: member can insert own song'
);

SELECT throws_ok(
  $$INSERT INTO public.song_versions (composition_id, version_name, content_chordpro, contributor_id) VALUES ('11111111-1111-4111-8111-111111110003', 'Hijack', 'lyrics', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13')$$,
  '42501',
  NULL,
  'song_versions: member cannot insert version into another member song'
);

SELECT throws_ok(
  $$INSERT INTO public.song_versions (composition_id, version_name, content_chordpro, contributor_id) VALUES ('11111111-1111-4111-8111-111111110002', 'Spoofed Contributor', 'lyrics', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12')$$,
  '42501',
  NULL,
  'song_versions: owner cannot insert version claiming another contributor_id'
);

SELECT lives_ok(
  $$UPDATE public.song_versions SET content_chordpro = '[Am]Updated by owner' WHERE id = '22222222-2222-4222-8222-222222220001'$$,
  'song_versions: contributor can update content_chordpro and catalog edit is tracked'
);

SELECT ok(
  (SELECT edited_in_app AND 'content_chordpro' = ANY(edited_fields) FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001'),
  'song_versions: app edit sets edited_in_app and edited_fields'
);

SELECT throws_ok(
  $$UPDATE public.song_versions SET composition_id = '11111111-1111-4111-8111-111111110002' WHERE id = '22222222-2222-4222-8222-222222220001'$$,
  '42501',
  NULL,
  'song_versions: contributor cannot change composition_id via UPDATE column grant'
);

SELECT throws_ok(
  $$SELECT public.fn_catalog_edits_export()$$,
  '42501',
  NULL,
  'fn_catalog_edits_export: member cannot export catalog edits'
);

SELECT throws_ok(
  $$SELECT public.fn_clear_catalog_edit('version', '22222222-2222-4222-8222-222222220001', now())$$,
  '42501',
  NULL,
  'fn_clear_catalog_edit: member cannot clear catalog edit marker'
);

SELECT throws_ok(
  $$INSERT INTO public.categories (name, slug) VALUES ('Rogue Group', 'rogue-group')$$,
  '42501',
  NULL,
  'categories: member cannot insert non-artists category'
);

SELECT lives_ok(
  $$INSERT INTO public.song_views (user_id, song_id) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '11111111-1111-4111-8111-111111110001')$$,
  'song_views: member can record own song view'
);

SELECT throws_ok(
  $$INSERT INTO public.song_views (user_id, song_id) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '11111111-1111-4111-8111-111111110001')$$,
  '42501',
  NULL,
  'song_views: member cannot record song view for another user'
);

SELECT lives_ok(
  $$INSERT INTO public.categories (id, name, slug, parent_id)
    VALUES ('33333333-3333-4333-8333-333333330002', 'pgTAP Artist', 'artist-pgtap', (SELECT id FROM public.categories WHERE slug = 'artists'))$$,
  'categories: member can insert artist-* subcategory under artists'
);

SELECT is(
  public.fn_check_song_manage_access('11111111-1111-4111-8111-111111110001'),
  true,
  'fn_check_song_manage_access: returns true for owner'
);

SELECT lives_ok(
  $$INSERT INTO public.song_category_map (song_id, category_id) VALUES ('11111111-1111-4111-8111-111111110001', '33333333-3333-4333-8333-333333330002')$$,
  'song_category_map: owner can tag own song'
);

DELETE FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110004';
SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110004'),
  0,
  'compositions: owner can delete own song'
);

-- ── GATEKEEPER (non-owner) ───────────────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  public.fn_check_song_manage_access('11111111-1111-4111-8111-111111110001'),
  false,
  'fn_check_song_manage_access: returns false for non-owner gatekeeper'
);

SELECT throws_ok(
  $$INSERT INTO public.song_category_map (song_id, category_id) VALUES ('11111111-1111-4111-8111-111111110003', '33333333-3333-4333-8333-333333330002')$$,
  '42501',
  NULL,
  'song_category_map: non-owner gatekeeper cannot tag another member song'
);

UPDATE public.compositions SET title = 'Gatekeeper Attempt' WHERE id = '11111111-1111-4111-8111-111111110001';
SELECT is(
  (SELECT title FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110001'),
  'pgTAP Public Song',
  'compositions: gatekeeper cannot update another member public song'
);

DELETE FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110001';
SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110001'),
  1,
  'compositions: gatekeeper cannot delete another member song'
);

UPDATE public.song_versions SET content_chordpro = 'Gatekeeper hijack' WHERE id = '22222222-2222-4222-8222-222222220001';
SELECT is(
  (SELECT content_chordpro FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001'),
  '[Am]Updated by owner',
  'song_versions: gatekeeper cannot update another member version'
);

DELETE FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001';
SELECT is(
  (SELECT count(*)::int FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001'),
  1,
  'song_versions: gatekeeper cannot delete another member version'
);

-- ── ADMIN ────────────────────────────────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  public.fn_check_song_manage_access('11111111-1111-4111-8111-111111110003'),
  true,
  'fn_check_song_manage_access: returns true for admin on any song'
);

SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE id IN ('11111111-1111-4111-8111-111111110002', '11111111-1111-4111-8111-111111110003')),
  2,
  'compositions: admin reads all private songs'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_versions WHERE id IN ('22222222-2222-4222-8222-222222220002', '22222222-2222-4222-8222-222222220003')),
  2,
  'song_versions: admin reads versions of all private songs'
);

SELECT lives_ok(
  $$UPDATE public.compositions SET title = 'Admin Updated' WHERE id = '11111111-1111-4111-8111-111111110002'$$,
  'compositions: admin can update any song'
);

SELECT lives_ok(
  $$SELECT public.fn_catalog_edits_export()$$,
  'fn_catalog_edits_export: admin can export catalog edits'
);

SELECT is(
  public.fn_clear_catalog_edit(
    'version',
    '22222222-2222-4222-8222-222222220001',
    (SELECT edited_at FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001')
  ),
  'cleared',
  'fn_clear_catalog_edit: admin can clear catalog edit marker'
);

SELECT lives_ok(
  $$INSERT INTO public.categories (id, name, slug) VALUES ('33333333-3333-4333-8333-333333330001', 'Admin Group', 'admin-group')$$,
  'categories: admin can insert non-artist category'
);

SELECT * FROM finish();
ROLLBACK;
