BEGIN;

SELECT plan(74);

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
  ('11111111-1111-4111-8111-111111110003', 'pgTAP Expert Private', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, NULL),
  ('11111111-1111-4111-8111-111111110005', 'pgTAP Export Target', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, 'pgtap-export-target'),
  ('11111111-1111-4111-8111-111111110006', 'pgTAP Export Source', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, 'pgtap-export-source'),
  ('11111111-1111-4111-8111-111111110007', 'pgTAP Service Role Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, 'pgtap-service-role');

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id, catalog_source_id)
VALUES
  ('22222222-2222-4222-8222-222222220001', '11111111-1111-4111-8111-111111110001', 'Main', '[Am]Public lyrics', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'pgtap-book'),
  ('22222222-2222-4222-8222-222222220002', '11111111-1111-4111-8111-111111110002', 'Main', '[Em]Private lyrics', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL),
  ('22222222-2222-4222-8222-222222220003', '11111111-1111-4111-8111-111111110003', 'Main', '[C]Expert private', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL),
  ('22222222-2222-4222-8222-222222220004', '11111111-1111-4111-8111-111111110006', 'Catalog', '[D]Catalog source', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'pgtap-export-book');

-- Another member's view history, to prove below that the member neither reads nor changes it
INSERT INTO public.song_views (user_id, song_id, viewed_at)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '11111111-1111-4111-8111-111111110007', '2000-01-01T00:00:00Z');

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

-- Depending on the image anon has no privilege on song_views or no row to see (row-level security): either way
-- a guest gets no view history.
CREATE FUNCTION pg_temp.visible_song_views() RETURNS int LANGUAGE plpgsql AS $$
BEGIN
  RETURN (SELECT count(*)::int FROM public.song_views);
EXCEPTION WHEN insufficient_privilege THEN
  RETURN 0;
END $$;

SELECT is(pg_temp.visible_song_views(), 0, 'song_views: anon role reads no view history');

SELECT throws_ok(
  $$INSERT INTO public.song_views (user_id, song_id) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '11111111-1111-4111-8111-111111110001')$$,
  '42501',
  NULL,
  'song_views: anon role cannot record a view'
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

-- #813: opening a song again upserts the row. This is the statement PostgREST makes of the upsert in
-- app/actions/recordSongView.ts (every column of the payload is set again); it needs SELECT and UPDATE.
SELECT lives_ok(
  $$INSERT INTO public.song_views (user_id, song_id, viewed_at)
    VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '11111111-1111-4111-8111-111111110001', '2001-02-03T04:05:06Z')
    ON CONFLICT (user_id, song_id) DO UPDATE
      SET user_id = EXCLUDED.user_id, song_id = EXCLUDED.song_id, viewed_at = EXCLUDED.viewed_at$$,
  'song_views: member can record a view of the same song again'
);

SELECT results_eq(
  $$SELECT viewed_at FROM public.song_views
     WHERE user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' AND song_id = '11111111-1111-4111-8111-111111110001'$$,
  $$VALUES ('2001-02-03T04:05:06Z'::timestamptz)$$,
  'song_views: member reads the own view, with the time of the last opening'
);

SELECT is_empty(
  $$SELECT 1 FROM public.song_views WHERE user_id <> 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'$$,
  'song_views: member reads no view of another member'
);

SELECT throws_ok(
  $$INSERT INTO public.song_views (user_id, song_id, viewed_at)
    VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '11111111-1111-4111-8111-111111110007', now())
    ON CONFLICT (user_id, song_id) DO UPDATE SET viewed_at = EXCLUDED.viewed_at$$,
  '42501',
  NULL,
  'song_views: member cannot upsert onto the view of another member'
);

-- The two updates below have no WHERE and no RETURNING on purpose: either one makes PostgreSQL apply the SELECT policy
-- as well, which hides the rows of others whatever the UPDATE policy says.
SELECT throws_ok(
  $$UPDATE public.song_views SET user_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'$$,
  '42501',
  NULL,
  'song_views: member cannot hand an own view to another member'
);

UPDATE public.song_views SET viewed_at = '2002-02-02T00:00:00Z';
RESET ROLE;
SELECT is(
  (SELECT array_agg(DISTINCT user_id) FROM public.song_views WHERE viewed_at = '2002-02-02T00:00:00Z'),
  ARRAY['a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'::uuid],
  'song_views: an update without a filter changes only the own views'
);
SET LOCAL ROLE authenticated;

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
INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES ('11111111-1111-4111-8111-111111110008', 'pgTAP Admin Delete Target', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false);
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

SELECT is(
  (SELECT title FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110002'),
  'Admin Updated',
  'compositions: admin title update persisted'
);

SELECT lives_ok(
  $$DELETE FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110008'$$,
  'compositions: admin can delete a song of someone else'
);

SELECT is(
  (SELECT count(*)::int FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110008'),
  0,
  'compositions: the song of someone else is gone after the admin deleted it'
);

SELECT lives_ok(
  $$SELECT public.fn_catalog_edits_export()$$,
  'fn_catalog_edits_export: admin can export catalog edits'
);

UPDATE public.compositions SET catalog_slug = NULL WHERE id = '11111111-1111-4111-8111-111111110001';
SELECT ok(
  (SELECT edited_in_app AND 'catalog_slug' = ANY(edited_fields)
   FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110001'),
  'catalog edit trigger: clearing an existing song slug marks catalog_slug as changed'
);

SELECT lives_ok(
  $$SELECT public.fn_link_song_as_version('11111111-1111-4111-8111-111111110006', '11111111-1111-4111-8111-111111110005')$$,
  'fn_link_song_as_version: admin can move a catalog version to a destination song'
);

SELECT is(
  (SELECT e.value #>> '{values,composition_id}'
   FROM jsonb_array_elements(public.fn_catalog_edits_export() -> 'versions') AS e(value)
   WHERE e.value ->> 'version_id' = '22222222-2222-4222-8222-222222220004'),
  'pgtap-export-target',
  'fn_catalog_edits_export: moved version value uses the destination catalog slug'
);

SELECT is(
  (SELECT e.value #>> '{values,catalog_slug}'
   FROM jsonb_array_elements(public.fn_catalog_edits_export() -> 'songs') AS e(value)
   WHERE e.value ->> 'song_id' = '11111111-1111-4111-8111-111111110001'),
  NULL,
  'fn_catalog_edits_export: a cleared catalog slug is exported as null'
);

SELECT is(
  public.fn_clear_catalog_edit(
    'version',
    '22222222-2222-4222-8222-222222220001',
    (SELECT edited_at - interval '1 second' FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001')
  ),
  'changed',
  'fn_clear_catalog_edit: does not clear a marker changed after export'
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

SELECT is(
  public.fn_clear_catalog_edit(
    'version',
    '22222222-2222-4222-8222-222222220001',
    (SELECT edited_at FROM public.song_versions WHERE id = '22222222-2222-4222-8222-222222220001')
  ),
  'not_marked',
  'fn_clear_catalog_edit: reports not_marked after the marker was cleared'
);

SELECT lives_ok(
  $$INSERT INTO public.categories (id, name, slug) VALUES ('33333333-3333-4333-8333-333333330001', 'Admin Group', 'admin-group')$$,
  'categories: admin can insert non-artist category'
);

-- A trusted service-role write must not become an app edit in the external catalog feed.
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SELECT set_config('request.jwt.claim.role', 'service_role', true);
SET LOCAL ROLE service_role;

UPDATE public.compositions SET title = 'Service Role Update' WHERE id = '11111111-1111-4111-8111-111111110007';
SELECT is(
  (SELECT edited_in_app FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110007'),
  false,
  'catalog edit trigger: service_role updates are not marked as app edits'
);

-- ── SONG FLAGS (Story 7.1.1 / D1.1, #551) ──────────────────────────────────────────
-- compositions.has_chords / has_melody are derived in the database: a trigger on song_versions recomputes
-- them, and a direct write of the flags (a client, an import) is derived again from the versions.
RESET ROLE;
SELECT set_config('request.jwt.claims', '', true);
SELECT set_config('request.jwt.claim.role', '', true);

SELECT has_trigger('public', 'song_versions', 'trg_sync_song_flags', 'song_versions: trg_sync_song_flags exists');
SELECT has_trigger('public', 'compositions', 'trg_derive_song_flags', 'compositions: trg_derive_song_flags exists');

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'fn_sync_song_flags' AND p.prosecdef
      AND EXISTS (SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg LIKE 'search_path=%')
  ),
  'SECURITY DEFINER function public.fn_sync_song_flags pins search_path'
);

SELECT ok(
  NOT has_function_privilege('authenticated', 'public.fn_recompute_song_flags(uuid)', 'execute')
  AND NOT has_function_privilege('anon', 'public.fn_recompute_song_flags(uuid)', 'execute')
  AND NOT has_function_privilege('authenticated', 'public.fn_sync_song_flags()', 'execute'),
  'song flags: API roles cannot call the recompute or trigger functions'
);

-- Review N1 of PR #792: the pure rule helpers run only inside the owner's functions; fn_has_chords costs CPU on
-- bracket-heavy input, so the API roles cannot call them as RPCs.
SELECT ok(
  NOT has_function_privilege('anon', 'public.fn_has_chords(text)', 'execute')
  AND NOT has_function_privilege('authenticated', 'public.fn_has_chords(text)', 'execute')
  AND NOT has_function_privilege('anon', 'public.fn_split_alternative_chords(text)', 'execute')
  AND NOT has_function_privilege('authenticated', 'public.fn_split_alternative_chords(text)', 'execute')
  AND NOT has_function_privilege('anon', 'public.fn_version_has_melody(text, text, text, text)', 'execute')
  AND NOT has_function_privilege('authenticated', 'public.fn_version_has_melody(text, text, text, text)', 'execute'),
  'song flags: API roles cannot call the pure rule helpers'
);

INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES ('11111111-1111-4111-8111-111111110551', 'pgTAP Flags Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true);
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
VALUES ('22222222-2222-4222-8222-222222220551', '11111111-1111-4111-8111-111111110551', 'Main', 'Only words',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

SELECT is(
  (SELECT ROW(has_chords, has_melody)::text FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110551'),
  '(f,f)',
  'song flags: a lyrics-only song has neither flag'
);

-- An import that writes the song with flags but without (matching) versions.
INSERT INTO public.compositions (id, title, owner_id, is_public, has_chords, has_melody)
VALUES ('11111111-1111-4111-8111-111111110552', 'pgTAP Flags Import', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, true);
SELECT is(
  (SELECT ROW(has_chords, has_melody)::text FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110552'),
  '(f,f)',
  'song flags: an insert with flags but no versions is derived to (false, false)'
);

-- The owner's app writes stale flags: they are derived again from the versions.
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
UPDATE public.compositions SET has_chords = true, has_melody = true WHERE id = '11111111-1111-4111-8111-111111110551';
RESET ROLE;
SELECT is(
  (SELECT ROW(has_chords, has_melody)::text FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110551'),
  '(f,f)',
  'song flags: a client write of the flags is derived again from the versions'
);

-- The owner's app saves chords and a melody notation on the version: the trigger sets both flags.
SET LOCAL ROLE authenticated;
UPDATE public.song_versions SET content_chordpro = '[Am]Words', melody_notation = 'C D E'
 WHERE id = '22222222-2222-4222-8222-222222220551';
RESET ROLE;
SELECT is(
  (SELECT ROW(has_chords, has_melody)::text FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110551'),
  '(t,t)',
  'song flags: saving a version with chords and a melody sets both flags'
);

-- A client cannot clear derived flags either.
SET LOCAL ROLE authenticated;
UPDATE public.compositions SET has_chords = false, has_melody = false WHERE id = '11111111-1111-4111-8111-111111110551';
RESET ROLE;
SELECT is(
  (SELECT ROW(has_chords, has_melody)::text FROM public.compositions WHERE id = '11111111-1111-4111-8111-111111110551'),
  '(t,t)',
  'song flags: a client cannot clear flags that the versions support'
);

SELECT * FROM finish();
ROLLBACK;
