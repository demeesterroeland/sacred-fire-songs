BEGIN;

SELECT plan(38);

-- 1. RLS enabled & SECURITY DEFINER search_path checks for playlists domain
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relname = t),
  format('%s: RLS is enabled', t)
)
FROM unnest(ARRAY['playlists', 'playlist_items']) AS t;

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'fn_can_edit_playlist'
      AND p.prosecdef = true
      AND p.proconfig IS NOT NULL
      AND EXISTS (SELECT 1 FROM unnest(p.proconfig) cfg WHERE cfg LIKE 'search_path=%')
  ),
  'SECURITY DEFINER function public.fn_can_edit_playlist pins search_path'
);

-- Seeded accounts:
-- admin:      a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11
-- expert:     a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12
-- member:     a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13
-- gatekeeper: a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14

INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES
  ('41111111-1111-4111-8111-111111110001', 'Playlist Public Song',  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true),
  ('41111111-1111-4111-8111-111111110002', 'Playlist Private Song', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
VALUES
  ('42222222-2222-4222-8222-222222220001', '41111111-1111-4111-8111-111111110001', 'Main', '[C]Public',  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  ('42222222-2222-4222-8222-222222220002', '41111111-1111-4111-8111-111111110002', 'Main', '[G]Private', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

INSERT INTO public.playlists (id, owner_id, title, description, is_public)
VALUES
  ('43333333-3333-4333-8333-333333330001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Member Public Playlist',  'Public set',  true),
  ('43333333-3333-4333-8333-333333330002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Member Private Playlist', 'Private set', false),
  ('43333333-3333-4333-8333-333333330003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Expert Private Playlist', 'Hidden set',  false),
  ('43333333-3333-4333-8333-333333330004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Expert Public Playlist',  'Shared set',  true);

INSERT INTO public.playlist_items (id, playlist_id, song_version_id, order_index)
VALUES
  ('44444444-4444-4444-8444-444444440001', '43333333-3333-4333-8333-333333330001', '42222222-2222-4222-8222-222222220001', 1),
  ('44444444-4444-4444-8444-444444440002', '43333333-3333-4333-8333-333333330002', '42222222-2222-4222-8222-222222220002', 1),
  ('44444444-4444-4444-8444-444444440003', '43333333-3333-4333-8333-333333330003', '42222222-2222-4222-8222-222222220002', 1);

-- ── ANON (guest) ─────────────────────────────────────────────────────────────────
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;

SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE NOT coalesce(is_public, false)),
  0,
  'playlists: anon role sees zero non-public playlists'
);

SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE id IN ('43333333-3333-4333-8333-333333330001', '43333333-3333-4333-8333-333333330004')),
  2,
  'playlists: anon role reads public playlists'
);

SELECT is(
  (SELECT count(*)::int FROM public.playlist_items WHERE id IN ('44444444-4444-4444-8444-444444440002', '44444444-4444-4444-8444-444444440003')),
  0,
  'playlist_items: anon role sees zero items of private playlists'
);

SELECT is(
  (SELECT count(*)::int FROM public.playlist_items WHERE id = '44444444-4444-4444-8444-444444440001'),
  1,
  'playlist_items: anon role reads items of public playlists'
);

SELECT throws_ok(
  $$INSERT INTO public.playlists (owner_id, title, is_public) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Anon Playlist', true)$$,
  '42501',
  NULL,
  'playlists: anon role cannot insert'
);

SELECT throws_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES ('43333333-3333-4333-8333-333333330001', '42222222-2222-4222-8222-222222220001', 2)$$,
  '42501',
  NULL,
  'playlist_items: anon role cannot insert'
);

SELECT throws_ok(
  $$SELECT public.fn_can_edit_playlist('43333333-3333-4333-8333-333333330001')$$,
  '42501',
  NULL,
  'fn_can_edit_playlist: anon cannot execute'
);

-- ── MEMBER (owner of 0001/0002, non-owner of 0003/0004) ──────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE id IN (
    '43333333-3333-4333-8333-333333330001',
    '43333333-3333-4333-8333-333333330002',
    '43333333-3333-4333-8333-333333330004'
  )),
  3,
  'playlists: member reads own private playlist and all public playlists'
);

SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330003'),
  0,
  'playlists: member cannot read another member private playlist'
);

SELECT is(
  (SELECT count(*)::int FROM public.playlist_items WHERE id = '44444444-4444-4444-8444-444444440003'),
  0,
  'playlist_items: member cannot read items of another member private playlist'
);

SELECT throws_ok(
  $$INSERT INTO public.playlists (owner_id, title, is_public) VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Spoofed', false)$$,
  '42501',
  NULL,
  'playlists: member cannot insert playlist claiming another owner_id'
);

SELECT lives_ok(
  $$INSERT INTO public.playlists (id, owner_id, title, is_public) VALUES ('43333333-3333-4333-8333-333333330005', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Member Ephemeral', false)$$,
  'playlists: member can insert own playlist'
);

SELECT throws_ok(
  $$UPDATE public.playlists SET owner_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' WHERE id = '43333333-3333-4333-8333-333333330002'$$,
  '42501',
  NULL,
  'playlists: owner cannot transfer owner_id via UPDATE column grant'
);

SELECT lives_ok(
  $$INSERT INTO public.playlist_items (id, playlist_id, song_version_id, order_index) VALUES ('44444444-4444-4444-8444-444444440004', '43333333-3333-4333-8333-333333330002', '42222222-2222-4222-8222-222222220001', 2)$$,
  'playlist_items: owner can insert item into own playlist'
);

UPDATE public.playlists SET title = 'Hijacked Public' WHERE id = '43333333-3333-4333-8333-333333330004';
SELECT is(
  (SELECT title FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330004'),
  'Expert Public Playlist',
  'playlists: non-owner member cannot update another member public playlist'
);

SELECT throws_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES ('43333333-3333-4333-8333-333333330004', '42222222-2222-4222-8222-222222220001', 1)$$,
  '42501',
  NULL,
  'playlist_items: non-owner member cannot insert into another member public playlist'
);

SELECT throws_ok(
  $$UPDATE public.playlist_items SET playlist_id = '43333333-3333-4333-8333-333333330004' WHERE id = '44444444-4444-4444-8444-444444440004'$$,
  '42501',
  NULL,
  'playlist_items: member cannot move item into another member playlist'
);

DELETE FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330005';
SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330005'),
  0,
  'playlists: owner can delete own playlist'
);

-- ── GATEKEEPER (non-owner) ───────────────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330003'),
  0,
  'playlists: gatekeeper cannot read another member private playlist'
);

SELECT is(
  public.fn_can_edit_playlist('43333333-3333-4333-8333-333333330001'),
  true,
  'fn_can_edit_playlist: returns true for gatekeeper on public playlist'
);

SELECT is(
  public.fn_can_edit_playlist('43333333-3333-4333-8333-333333330002'),
  false,
  'fn_can_edit_playlist: returns false for gatekeeper on another member private playlist'
);

UPDATE public.playlists SET title = 'Gatekeeper Edited Public' WHERE id = '43333333-3333-4333-8333-333333330001';
SELECT is(
  (SELECT title FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330001'),
  'Gatekeeper Edited Public',
  'playlists: gatekeeper can update public playlist'
);

SELECT lives_ok(
  $$INSERT INTO public.playlist_items (id, playlist_id, song_version_id, order_index) VALUES ('44444444-4444-4444-8444-444444440005', '43333333-3333-4333-8333-333333330001', '42222222-2222-4222-8222-222222220001', 3)$$,
  'playlist_items: gatekeeper can add items to public playlist'
);

SELECT throws_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES ('43333333-3333-4333-8333-333333330002', '42222222-2222-4222-8222-222222220001', 9)$$,
  '42501',
  NULL,
  'playlist_items: gatekeeper cannot add items to private playlist'
);

UPDATE public.playlists SET title = 'Gatekeeper Private Hijack' WHERE id = '43333333-3333-4333-8333-333333330002';

DELETE FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330001';
SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330001'),
  1,
  'playlists: gatekeeper cannot delete another member public playlist'
);

-- ── ADMIN ────────────────────────────────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT title FROM public.playlists WHERE id = '43333333-3333-4333-8333-333333330002'),
  'Member Private Playlist',
  'playlists: gatekeeper cannot update private playlist'
);

SELECT is(
  (SELECT count(*)::int FROM public.playlists WHERE id IN ('43333333-3333-4333-8333-333333330002', '43333333-3333-4333-8333-333333330003')),
  2,
  'playlists: admin reads all private playlists'
);

SELECT is(
  (SELECT count(*)::int FROM public.playlist_items WHERE id IN ('44444444-4444-4444-8444-444444440002', '44444444-4444-4444-8444-444444440003')),
  2,
  'playlist_items: admin reads items of all private playlists'
);

SELECT is(
  public.fn_can_edit_playlist('43333333-3333-4333-8333-333333330003'),
  true,
  'fn_can_edit_playlist: returns true for admin on any private playlist'
);

SELECT lives_ok(
  $$INSERT INTO public.playlist_items (id, playlist_id, song_version_id, order_index) VALUES ('44444444-4444-4444-8444-444444440006', '43333333-3333-4333-8333-333333330003', '42222222-2222-4222-8222-222222220002', 2)$$,
  'playlist_items: admin can add items to any private playlist'
);

-- ── Reorder in one statement (#681) ──────────────────────────────────────────────
-- The member's private playlist holds items …02 and …04; item …01 is in their public one.
RESET ROLE;
SELECT is(
  (SELECT prosecdef FROM pg_proc WHERE oid = to_regprocedure('public.fn_reorder_playlist_items(uuid, uuid[])')),
  false,
  'fn_reorder_playlist_items: runs with the rights of the caller, so row-level security decides'
);

SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
SELECT public.fn_reorder_playlist_items('43333333-3333-4333-8333-333333330002', ARRAY[
  '44444444-4444-4444-8444-444444440004', '44444444-4444-4444-8444-444444440002',
  '44444444-4444-4444-8444-444444440001']::uuid[]);

SELECT results_eq(
  $$SELECT id::text, order_index FROM public.playlist_items
     WHERE playlist_id = '43333333-3333-4333-8333-333333330002' ORDER BY order_index$$,
  $$VALUES ('44444444-4444-4444-8444-444444440004', 0), ('44444444-4444-4444-8444-444444440002', 1)$$,
  'fn_reorder_playlist_items: the owner puts the items in the order given'
);

SELECT is(
  (SELECT order_index FROM public.playlist_items WHERE id = '44444444-4444-4444-8444-444444440001'),
  1,
  'fn_reorder_playlist_items: an item of another playlist keeps its place'
);

-- Another member.
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
SELECT public.fn_reorder_playlist_items('43333333-3333-4333-8333-333333330002', ARRAY[
  '44444444-4444-4444-8444-444444440002', '44444444-4444-4444-8444-444444440004']::uuid[]);
RESET ROLE;
SELECT is(
  (SELECT order_index FROM public.playlist_items WHERE id = '44444444-4444-4444-8444-444444440004'),
  0,
  'fn_reorder_playlist_items: another member changes nothing'
);

-- An admin's access token changes its own playlists only.
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'role', 'authenticated',
  'sfs_pat', json_build_object('id', '45555555-5555-4555-8555-555555550001', 'scopes', ARRAY['library:write']))::text, true);
SET LOCAL ROLE authenticated;
SELECT public.fn_reorder_playlist_items('43333333-3333-4333-8333-333333330002', ARRAY[
  '44444444-4444-4444-8444-444444440002', '44444444-4444-4444-8444-444444440004']::uuid[]);
RESET ROLE;
SELECT is(
  (SELECT order_index FROM public.playlist_items WHERE id = '44444444-4444-4444-8444-444444440004'),
  0,
  'fn_reorder_playlist_items: an admin''s token session changes nothing of another member'
);

SELECT * FROM finish();
ROLLBACK;
