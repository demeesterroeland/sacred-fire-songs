-- Token sessions and direct catalog writes (#822): songs are linked and curated in the browser. In the
-- catalog a personal access token session has no more rights than a plain member, also when its owner is
-- an admin, and it never deletes a song or a version. The same admin in the browser keeps every right.
BEGIN;

SELECT plan(70);

\set admin 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
\set expert 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
\set member 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'
\set admin_token '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated","sfs_pat":{"id":"82200000-0000-4000-8000-0000000000f1","scopes":["songs:read","library:read","library:write","songs:write"]}}'
\set admin_browser '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}'
\set member_token '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated","sfs_pat":{"id":"82200000-0000-4000-8000-0000000000f2","scopes":["songs:read","library:read","library:write","songs:write"]}}'

-- Songs 1, 2 and 4 belong to an expert, 3 and 5 to the admin, 6 to a member. Version 1n belongs to song n.
INSERT INTO public.compositions (id, title, owner_id, is_public) VALUES
  ('82200000-0000-4000-8000-000000000001', 'PAT 822 one', :'expert', true),
  ('82200000-0000-4000-8000-000000000002', 'PAT 822 two', :'expert', true),
  ('82200000-0000-4000-8000-000000000003', 'PAT 822 admin', :'admin', false),
  ('82200000-0000-4000-8000-000000000004', 'PAT 822 to delete', :'expert', true),
  ('82200000-0000-4000-8000-000000000005', 'PAT 822 admin to delete', :'admin', true),
  ('82200000-0000-4000-8000-000000000006', 'PAT 822 member', :'member', false);
INSERT INTO public.song_versions (id, composition_id, content_chordpro, contributor_id) VALUES
  ('82200000-0000-4000-8000-000000000011', '82200000-0000-4000-8000-000000000001', 'one', :'expert'),
  ('82200000-0000-4000-8000-000000000012', '82200000-0000-4000-8000-000000000002', 'two', :'expert'),
  ('82200000-0000-4000-8000-000000000013', '82200000-0000-4000-8000-000000000003', 'admin', :'admin'),
  ('82200000-0000-4000-8000-000000000016', '82200000-0000-4000-8000-000000000006', 'member', :'member');
INSERT INTO public.categories (id, name, slug, parent_id) VALUES
  ('82200000-0000-4000-8000-000000000041', 'PAT 822 group', 'pat-822-group', NULL),
  ('82200000-0000-4000-8000-000000000042', 'PAT 822 theme', 'pat-822-theme', '82200000-0000-4000-8000-000000000041');
INSERT INTO public.song_category_map (song_id, category_id) VALUES
  ('82200000-0000-4000-8000-000000000001', '82200000-0000-4000-8000-000000000042');
INSERT INTO public.song_translations (id, composition_id, language, title) VALUES
  ('82200000-0000-4000-8000-000000000021', '82200000-0000-4000-8000-000000000001', 'nl', 'Een');
INSERT INTO public.songbooks (id, title) VALUES ('pat-822-used', 'Used'), ('pat-822-free', 'Free');
INSERT INTO public.song_version_sources (id, song_version_id, songbook_id) VALUES
  ('82200000-0000-4000-8000-000000000031', '82200000-0000-4000-8000-000000000011', 'pat-822-used');

-- 1. Tables only an admin writes: translations, songbooks, songbook sources ---------------------------
SELECT set_config('request.jwt.claims', :'admin_token', true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$INSERT INTO public.song_translations (composition_id, language) VALUES ('82200000-0000-4000-8000-000000000001', 'fr')$$,
  '42501', NULL, 'admin token session: cannot add a translation');
SELECT is_empty(
  $$UPDATE public.song_translations SET composition_id = '82200000-0000-4000-8000-000000000002'
     WHERE id = '82200000-0000-4000-8000-000000000021' RETURNING id$$,
  'admin token session: cannot move a translation to another song');
SELECT is_empty(
  $$DELETE FROM public.song_translations WHERE id = '82200000-0000-4000-8000-000000000021' RETURNING id$$,
  'admin token session: cannot delete a translation');
SELECT throws_ok(
  $$INSERT INTO public.songbooks (id, title) VALUES ('pat-822-new', 'New')$$,
  '42501', NULL, 'admin token session: cannot add a songbook');
SELECT is_empty(
  $$UPDATE public.songbooks SET title = 'Changed' WHERE id = 'pat-822-used' RETURNING id$$,
  'admin token session: cannot change a songbook');
SELECT is_empty(
  $$DELETE FROM public.songbooks WHERE id = 'pat-822-free' RETURNING id$$,
  'admin token session: cannot delete a songbook');
SELECT throws_ok(
  $$INSERT INTO public.song_version_sources (song_version_id, songbook_id)
    VALUES ('82200000-0000-4000-8000-000000000012', 'pat-822-used')$$,
  '42501', NULL, 'admin token session: cannot add a songbook source');
SELECT is_empty(
  $$UPDATE public.song_version_sources SET song_version_id = '82200000-0000-4000-8000-000000000013'
     WHERE id = '82200000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin token session: cannot move a songbook source to another version');
SELECT is_empty(
  $$DELETE FROM public.song_version_sources WHERE id = '82200000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin token session: cannot delete a songbook source');

-- Reading is unchanged: the restrictive policies cover writes only.
SELECT isnt_empty(
  $$SELECT id FROM public.song_translations WHERE id = '82200000-0000-4000-8000-000000000021'$$,
  'admin token session: still reads translations');
SELECT isnt_empty(
  $$SELECT id FROM public.songbooks WHERE id = 'pat-822-used'$$,
  'admin token session: still reads songbooks');
SELECT isnt_empty(
  $$SELECT id FROM public.song_version_sources WHERE id = '82200000-0000-4000-8000-000000000031'$$,
  'admin token session: still reads songbook sources');

SELECT set_config('request.jwt.claims', :'admin_browser', true);

SELECT lives_ok(
  $$INSERT INTO public.song_translations (composition_id, language) VALUES ('82200000-0000-4000-8000-000000000001', 'fr')$$,
  'admin browser session: adds a translation');
SELECT isnt_empty(
  $$UPDATE public.song_translations SET composition_id = '82200000-0000-4000-8000-000000000002'
     WHERE id = '82200000-0000-4000-8000-000000000021' RETURNING id$$,
  'admin browser session: moves a translation to another song');
SELECT isnt_empty(
  $$DELETE FROM public.song_translations WHERE id = '82200000-0000-4000-8000-000000000021' RETURNING id$$,
  'admin browser session: deletes a translation');
SELECT lives_ok(
  $$INSERT INTO public.songbooks (id, title) VALUES ('pat-822-new', 'New')$$,
  'admin browser session: adds a songbook');
SELECT isnt_empty(
  $$UPDATE public.songbooks SET title = 'Changed' WHERE id = 'pat-822-used' RETURNING id$$,
  'admin browser session: changes a songbook');
SELECT isnt_empty(
  $$DELETE FROM public.songbooks WHERE id = 'pat-822-free' RETURNING id$$,
  'admin browser session: deletes a songbook');
SELECT lives_ok(
  $$INSERT INTO public.song_version_sources (song_version_id, songbook_id)
    VALUES ('82200000-0000-4000-8000-000000000013', 'pat-822-used')$$,
  'admin browser session: adds a songbook source');
SELECT isnt_empty(
  $$UPDATE public.song_version_sources SET song_version_id = '82200000-0000-4000-8000-000000000012'
     WHERE id = '82200000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin browser session: moves a songbook source to another version');
SELECT isnt_empty(
  $$DELETE FROM public.song_version_sources WHERE id = '82200000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin browser session: deletes a songbook source');

-- 2. Songs: the owner's rights only, and no delete ----------------------------------------------------
SELECT set_config('request.jwt.claims', :'admin_token', true);

SELECT throws_ok(
  $$INSERT INTO public.compositions (title, owner_id) VALUES ('For somebody else', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12')$$,
  '42501', NULL, 'admin token session: cannot add a song for another member');
SELECT throws_ok(
  $$INSERT INTO public.compositions (title) VALUES ('Without owner')$$,
  '42501', NULL, 'admin token session: cannot add a song without an owner');
SELECT is_empty(
  $$UPDATE public.compositions SET title = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000001' RETURNING id$$,
  'admin token session: cannot change another member''s song');
SELECT throws_ok(
  $$UPDATE public.compositions SET owner_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'
     WHERE id = '82200000-0000-4000-8000-000000000003'$$,
  '42501', NULL, 'admin token session: cannot give a song to another member');
SELECT is_empty(
  $$DELETE FROM public.compositions WHERE id = '82200000-0000-4000-8000-000000000004' RETURNING id$$,
  'admin token session: cannot delete another member''s song');
SELECT is_empty(
  $$DELETE FROM public.compositions WHERE id = '82200000-0000-4000-8000-000000000005' RETURNING id$$,
  'admin token session: cannot delete the admin''s own song');
SELECT lives_ok(
  $$INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('Draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false)$$,
  'admin token session: adds an own private song');
SELECT isnt_empty(
  $$UPDATE public.compositions SET title = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000003' RETURNING id$$,
  'admin token session: changes an own song');

SELECT set_config('request.jwt.claims', :'member_token', true);

SELECT lives_ok(
  $$INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('Draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false)$$,
  'member token session: adds an own private song');
SELECT isnt_empty(
  $$UPDATE public.compositions SET title = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000006' RETURNING id$$,
  'member token session: changes an own song');
SELECT is_empty(
  $$DELETE FROM public.compositions WHERE id = '82200000-0000-4000-8000-000000000006' RETURNING id$$,
  'member token session: cannot delete an own song');

SELECT set_config('request.jwt.claims', :'admin_browser', true);

SELECT lives_ok(
  $$INSERT INTO public.compositions (title, owner_id) VALUES ('For somebody else', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12')$$,
  'admin browser session: adds a song for another member');
SELECT isnt_empty(
  $$UPDATE public.compositions SET title = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000001' RETURNING id$$,
  'admin browser session: changes another member''s song');
SELECT isnt_empty(
  $$DELETE FROM public.compositions WHERE id = '82200000-0000-4000-8000-000000000004' RETURNING id$$,
  'admin browser session: deletes another member''s song');
SELECT isnt_empty(
  $$DELETE FROM public.compositions WHERE id = '82200000-0000-4000-8000-000000000005' RETURNING id$$,
  'admin browser session: deletes an own song');

-- 3. Versions and category links: the owner's rights only, and no version delete ----------------------
SELECT set_config('request.jwt.claims', :'admin_token', true);

SELECT throws_ok(
  $$INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id)
    VALUES ('82200000-0000-4000-8000-000000000001', 'new', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11')$$,
  '42501', NULL, 'admin token session: cannot add a version to another member''s song');
SELECT is_empty(
  $$UPDATE public.song_versions SET song_note = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000011' RETURNING id$$,
  'admin token session: cannot change another member''s version');
SELECT is_empty(
  $$DELETE FROM public.song_versions WHERE id = '82200000-0000-4000-8000-000000000011' RETURNING id$$,
  'admin token session: cannot delete another member''s version');
SELECT is_empty(
  $$DELETE FROM public.song_versions WHERE id = '82200000-0000-4000-8000-000000000013' RETURNING id$$,
  'admin token session: cannot delete the admin''s own version');
SELECT throws_ok(
  $$INSERT INTO public.song_category_map (song_id, category_id)
    VALUES ('82200000-0000-4000-8000-000000000002', '82200000-0000-4000-8000-000000000042')$$,
  '42501', NULL, 'admin token session: cannot add a category to another member''s song');
SELECT is_empty(
  $$DELETE FROM public.song_category_map WHERE song_id = '82200000-0000-4000-8000-000000000001' RETURNING song_id$$,
  'admin token session: cannot remove a category from another member''s song');

SELECT set_config('request.jwt.claims', :'member_token', true);

SELECT lives_ok(
  $$INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id)
    VALUES ('82200000-0000-4000-8000-000000000006', 'new', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13')$$,
  'member token session: adds a version to an own song');
SELECT isnt_empty(
  $$UPDATE public.song_versions SET song_note = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000016' RETURNING id$$,
  'member token session: changes an own version');
SELECT is_empty(
  $$DELETE FROM public.song_versions WHERE id = '82200000-0000-4000-8000-000000000016' RETURNING id$$,
  'member token session: cannot delete an own version');
SELECT lives_ok(
  $$INSERT INTO public.song_category_map (song_id, category_id)
    VALUES ('82200000-0000-4000-8000-000000000006', '82200000-0000-4000-8000-000000000042')$$,
  'member token session: adds a category to an own song');
SELECT isnt_empty(
  $$DELETE FROM public.song_category_map WHERE song_id = '82200000-0000-4000-8000-000000000006' RETURNING song_id$$,
  'member token session: removes a category from an own song');

SELECT set_config('request.jwt.claims', :'admin_browser', true);

SELECT lives_ok(
  $$INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id)
    VALUES ('82200000-0000-4000-8000-000000000001', 'new', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11')$$,
  'admin browser session: adds a version to another member''s song');
SELECT isnt_empty(
  $$UPDATE public.song_versions SET song_note = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000011' RETURNING id$$,
  'admin browser session: changes another member''s version');
SELECT isnt_empty(
  $$DELETE FROM public.song_versions WHERE id = '82200000-0000-4000-8000-000000000011' RETURNING id$$,
  'admin browser session: deletes another member''s version');
SELECT lives_ok(
  $$INSERT INTO public.song_category_map (song_id, category_id)
    VALUES ('82200000-0000-4000-8000-000000000002', '82200000-0000-4000-8000-000000000042')$$,
  'admin browser session: adds a category to another member''s song');
SELECT isnt_empty(
  $$DELETE FROM public.song_category_map WHERE song_id = '82200000-0000-4000-8000-000000000001' RETURNING song_id$$,
  'admin browser session: removes a category from another member''s song');

-- 4. Categories: curated in the browser; an artist is still added with a song -------------------------
SELECT set_config('request.jwt.claims', :'admin_token', true);

SELECT throws_ok(
  $$INSERT INTO public.categories (name, slug) VALUES ('PAT 822 new', 'pat-822-new')$$,
  '42501', NULL, 'admin token session: cannot add a category');
SELECT is_empty(
  $$UPDATE public.categories SET name = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000042' RETURNING id$$,
  'admin token session: cannot change a category');
SELECT is_empty(
  $$DELETE FROM public.categories WHERE id = '82200000-0000-4000-8000-000000000042' RETURNING id$$,
  'admin token session: cannot delete a category');
SELECT is(
  cardinality(public.fn_ensure_artist_categories(ARRAY['PAT 822 Admin Artist'])), 1,
  'admin token session: adds an artist, as every member may');

SELECT set_config('request.jwt.claims', :'member_token', true);

SELECT is(
  cardinality(public.fn_ensure_artist_categories(ARRAY['PAT 822 Member Artist'])), 1,
  'member token session: adds an artist');

SELECT set_config('request.jwt.claims', :'admin_browser', true);

SELECT lives_ok(
  $$INSERT INTO public.categories (name, slug) VALUES ('PAT 822 new', 'pat-822-new')$$,
  'admin browser session: adds a category');
SELECT isnt_empty(
  $$UPDATE public.categories SET name = 'Changed' WHERE id = '82200000-0000-4000-8000-000000000042' RETURNING id$$,
  'admin browser session: changes a category');
SELECT isnt_empty(
  $$DELETE FROM public.categories WHERE id = '82200000-0000-4000-8000-000000000042' RETURNING id$$,
  'admin browser session: deletes a category');

-- 5. Catalog keys: an admin-only column, so not for a token session, not even on an own song -----------
SELECT set_config('request.jwt.claims', :'admin_token', true);

SELECT throws_ok(
  $$UPDATE public.compositions SET catalog_slug = 'pat-822' WHERE id = '82200000-0000-4000-8000-000000000003'$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: cannot set the catalog slug of an own song');
SELECT throws_ok(
  $$INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id, catalog_source_id)
    VALUES ('82200000-0000-4000-8000-000000000003', 'new', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'pat-822')$$,
  '42501', 'Not allowed with a personal access token',
  'admin token session: cannot set the catalog source id of an own version');

SELECT set_config('request.jwt.claims', :'admin_browser', true);

SELECT isnt_empty(
  $$UPDATE public.compositions SET catalog_slug = 'pat-822' WHERE id = '82200000-0000-4000-8000-000000000003' RETURNING id$$,
  'admin browser session: sets the catalog slug');
SELECT lives_ok(
  $$INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id, catalog_source_id)
    VALUES ('82200000-0000-4000-8000-000000000003', 'new', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'pat-822')$$,
  'admin browser session: sets the catalog source id');

SELECT set_config('request.jwt.claims', :'admin_token', true);

SELECT isnt_empty(
  $$UPDATE public.compositions SET title = 'Again' WHERE id = '82200000-0000-4000-8000-000000000003' RETURNING id$$,
  'admin token session: still changes an own song that has a catalog slug');

-- 6. The library tools of #713 keep working: own playlists and their items -----------------------------
SELECT set_config('request.jwt.claims', :'member_token', true);

SELECT lives_ok(
  $$INSERT INTO public.playlists (id, owner_id, title)
    VALUES ('82200000-0000-4000-8000-000000000051', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Saturday circle')$$,
  'member token session: creates an own playlist');
SELECT lives_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
    VALUES ('82200000-0000-4000-8000-000000000051', '82200000-0000-4000-8000-000000000012', 1)$$,
  'member token session: adds a song to an own playlist');
SELECT isnt_empty(
  $$UPDATE public.playlist_items SET order_index = 2
     WHERE playlist_id = '82200000-0000-4000-8000-000000000051' RETURNING id$$,
  'member token session: reorders an own playlist');
SELECT isnt_empty(
  $$DELETE FROM public.playlist_items WHERE playlist_id = '82200000-0000-4000-8000-000000000051' RETURNING id$$,
  'member token session: removes a song from an own playlist');

RESET ROLE;

-- The guard never covers reading: a FOR ALL or FOR SELECT policy would also hide rows.
SELECT is_empty(
  $$SELECT tablename, policyname FROM pg_policies
     WHERE schemaname = 'public' AND permissive = 'RESTRICTIVE' AND cmd IN ('ALL', 'SELECT')
       AND tablename <> 'personal_access_tokens'$$,
  'no restrictive policy limits reading the catalog');

SELECT * FROM finish();
ROLLBACK;
