-- Token sessions never act on other members or publish for their owner (#713; owner decisions of Dec 8, 2026 in
-- epic #681 §6). The same account in the browser keeps exactly its rights.
BEGIN;

SELECT plan(44);

\set admin 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
\set member 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'
\set gatekeeper 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14'
\set admin_token '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated","sfs_pat":{"id":"71300000-0000-4000-8000-0000000000f1","scopes":["songs:read","library:read","library:write","songs:write"]}}'
\set admin_browser '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}'
\set gatekeeper_token '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated","sfs_pat":{"id":"71300000-0000-4000-8000-0000000000f2","scopes":["library:read","library:write"]}}'
\set gatekeeper_browser '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}'

INSERT INTO public.compositions (id, title, owner_id, is_public) VALUES
  ('71300000-0000-4000-8000-000000000001', 'PAT 713 song', :'member', true);
INSERT INTO public.song_versions (id, composition_id, content_chordpro, contributor_id) VALUES
  ('71300000-0000-4000-8000-000000000011', '71300000-0000-4000-8000-000000000001', 'one', :'member');

-- Playlists: 21 private and 22 public of the member, 23 of the admin, 24 of the gatekeeper.
INSERT INTO public.playlists (id, owner_id, title, is_public) VALUES
  ('71300000-0000-4000-8000-000000000021', :'member', 'Member private', false),
  ('71300000-0000-4000-8000-000000000022', :'member', 'Member public', true),
  ('71300000-0000-4000-8000-000000000023', :'admin', 'Admin own', false),
  ('71300000-0000-4000-8000-000000000024', :'gatekeeper', 'Gatekeeper own', false);
INSERT INTO public.playlist_items (id, playlist_id, song_version_id, order_index) VALUES
  ('71300000-0000-4000-8000-000000000031', '71300000-0000-4000-8000-000000000021', '71300000-0000-4000-8000-000000000011', 0),
  ('71300000-0000-4000-8000-000000000032', '71300000-0000-4000-8000-000000000022', '71300000-0000-4000-8000-000000000011', 0);

-- 1. Playlists of other members ----------------------------------------------------------------------
SELECT set_config('request.jwt.claims', :'admin_token', true);
SET LOCAL ROLE authenticated;

SELECT is_empty(
  $$UPDATE public.playlists SET title = 'Changed' WHERE id = '71300000-0000-4000-8000-000000000021' RETURNING id$$,
  'admin token: cannot rename a member''s private playlist');
SELECT is_empty(
  $$UPDATE public.playlists SET title = 'Changed' WHERE id = '71300000-0000-4000-8000-000000000022' RETURNING id$$,
  'admin token: cannot rename a member''s public playlist');
SELECT throws_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
    VALUES ('71300000-0000-4000-8000-000000000021', '71300000-0000-4000-8000-000000000011', 1)$$,
  '42501', NULL, 'admin token: cannot add to a member''s playlist');
SELECT is_empty(
  $$UPDATE public.playlist_items SET order_index = 9 WHERE id = '71300000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin token: cannot reorder a member''s playlist');
SELECT is_empty(
  $$DELETE FROM public.playlist_items WHERE id = '71300000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin token: cannot remove from a member''s playlist');
SELECT throws_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
    VALUES ('71300000-0000-4000-8000-000000000023', '71300000-0000-4000-8000-000000000011', 0),
           ('71300000-0000-4000-8000-000000000022', '71300000-0000-4000-8000-000000000011', 1)$$,
  '42501', NULL, 'admin token: cannot add to a member''s public playlist');
SELECT lives_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
    VALUES ('71300000-0000-4000-8000-000000000023', '71300000-0000-4000-8000-000000000011', 0)$$,
  'admin token: adds to the own playlist');
SELECT isnt_empty(
  $$UPDATE public.playlists SET title = 'Admin renamed' WHERE id = '71300000-0000-4000-8000-000000000023' RETURNING id$$,
  'admin token: renames the own playlist');
SELECT isnt_empty(
  $$DELETE FROM public.playlist_items WHERE playlist_id = '71300000-0000-4000-8000-000000000023' RETURNING id$$,
  'admin token: removes from the own playlist');
SELECT is_empty(
  $$DELETE FROM public.playlists WHERE id = '71300000-0000-4000-8000-000000000023' RETURNING id$$,
  'admin token: cannot delete a playlist, not even the own one');

SELECT set_config('request.jwt.claims', :'gatekeeper_token', true);
SELECT is_empty(
  $$UPDATE public.playlists SET title = 'Changed' WHERE id = '71300000-0000-4000-8000-000000000022' RETURNING id$$,
  'gatekeeper token: cannot rename a member''s public playlist');
SELECT throws_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
    VALUES ('71300000-0000-4000-8000-000000000022', '71300000-0000-4000-8000-000000000011', 1)$$,
  '42501', NULL, 'gatekeeper token: cannot add to a member''s public playlist');
SELECT is_empty(
  $$DELETE FROM public.playlist_items WHERE id = '71300000-0000-4000-8000-000000000032' RETURNING id$$,
  'gatekeeper token: cannot remove from a member''s public playlist');
SELECT is(
  public.fn_can_edit_playlist('71300000-0000-4000-8000-000000000022'), false,
  'gatekeeper token: fn_can_edit_playlist is false for another member''s playlist');
SELECT is(
  public.fn_can_edit_playlist('71300000-0000-4000-8000-000000000024'), true,
  'gatekeeper token: fn_can_edit_playlist is true for the own playlist');

-- The browser keeps the role-based rights.
SELECT set_config('request.jwt.claims', :'gatekeeper_browser', true);
SELECT isnt_empty(
  $$UPDATE public.playlists SET title = 'Curated' WHERE id = '71300000-0000-4000-8000-000000000022' RETURNING id$$,
  'gatekeeper browser: renames a public playlist');
SELECT lives_ok(
  $$INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
    VALUES ('71300000-0000-4000-8000-000000000022', '71300000-0000-4000-8000-000000000011', 1)$$,
  'gatekeeper browser: adds to a public playlist');

SELECT set_config('request.jwt.claims', :'admin_browser', true);
SELECT isnt_empty(
  $$UPDATE public.playlist_items SET order_index = 5 WHERE id = '71300000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin browser: reorders a member''s private playlist');
SELECT isnt_empty(
  $$DELETE FROM public.playlist_items WHERE id = '71300000-0000-4000-8000-000000000031' RETURNING id$$,
  'admin browser: removes from a member''s private playlist');
SELECT isnt_empty(
  $$DELETE FROM public.playlists WHERE id = '71300000-0000-4000-8000-000000000023' RETURNING id$$,
  'admin browser: deletes the own playlist');

-- 2. Other members' profiles --------------------------------------------------------------------------
SELECT set_config('request.jwt.claims', :'admin_token', true);
SELECT is_empty(
  $$UPDATE public.profiles SET full_name = 'Changed' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' RETURNING id$$,
  'admin token: cannot change a member''s name');
SELECT is_empty(
  $$UPDATE public.profiles SET avatar_url = 'changed.png' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' RETURNING id$$,
  'admin token: cannot change a member''s avatar');
SELECT is_empty(
  $$UPDATE public.profiles SET email_notifications = false WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' RETURNING id$$,
  'admin token: cannot change a member''s notification setting');
SELECT isnt_empty(
  $$UPDATE public.profiles SET full_name = 'Own name' WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' RETURNING id$$,
  'admin token: the own profile is as before');
SELECT set_config('request.jwt.claims', :'admin_browser', true);
SELECT isnt_empty(
  $$UPDATE public.profiles SET full_name = 'By admin', email_notifications = false
     WHERE id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' RETURNING id$$,
  'admin browser: changes a member''s profile');

-- 3. Publishing stays a browser action ----------------------------------------------------------------
-- Song 2 is the admin's private draft, song 3 the admin's published song.
RESET ROLE;
INSERT INTO public.compositions (id, title, owner_id, is_public) VALUES
  ('71300000-0000-4000-8000-000000000002', 'PAT 713 draft', :'admin', false),
  ('71300000-0000-4000-8000-000000000003', 'PAT 713 published', :'admin', true);
SELECT set_config('request.jwt.claims', :'admin_token', true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$UPDATE public.compositions SET is_public = true WHERE id = '71300000-0000-4000-8000-000000000002'$$,
  '42501', 'Not allowed with a personal access token', 'token: cannot publish the own song');
SELECT throws_ok(
  $$INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('Public', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true)$$,
  '42501', 'Not allowed with a personal access token', 'token: cannot add a published song');
SELECT throws_ok(
  $$INSERT INTO public.compositions (title, owner_id) VALUES ('Default', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11')$$,
  '42501', 'Not allowed with a personal access token', 'token: cannot add a song that is public by default');
-- Making a song private also hides its public takes, so a token does not do that either.
SELECT throws_ok(
  $$UPDATE public.compositions SET is_public = false WHERE id = '71300000-0000-4000-8000-000000000003'$$,
  '42501', 'Not allowed with a personal access token', 'token: cannot unpublish the own song');
SELECT isnt_empty(
  $$UPDATE public.compositions SET title = 'Retitled' WHERE id = '71300000-0000-4000-8000-000000000003' RETURNING id$$,
  'token: still edits the own published song');

SELECT set_config('request.jwt.claims', :'admin_browser', true);
SELECT isnt_empty(
  $$UPDATE public.compositions SET is_public = true WHERE id = '71300000-0000-4000-8000-000000000002' RETURNING id$$,
  'browser: publishes the own song');

-- 4. Recordings: a token never changes, publishes, shares or deletes them ------------------------------
RESET ROLE;
\set member_token '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated","sfs_pat":{"id":"71300000-0000-4000-8000-0000000000f3","scopes":["songs:read","library:read","library:write","songs:write"]}}'
\set member_browser '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}'
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path) VALUES
  ('71300000-0000-4000-8000-000000000041', :'member', '71300000-0000-4000-8000-000000000011', 'Take',
   'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pat-713.webm');
INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES
  ('71300000-0000-4000-8000-000000000041', :'admin');
INSERT INTO storage.objects (bucket_id, name) VALUES ('rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pat-713.webm');
SELECT set_config('request.jwt.claims', :'member_token', true);
SET LOCAL ROLE authenticated;
-- Storage refuses a plain DELETE by trigger unless the storage API sets this, as it does for its own requests.
SELECT set_config('storage.allow_delete_query', 'true', true);

SELECT throws_ok(
  $$INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path)
    VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '71300000-0000-4000-8000-000000000011', 'New', 'x/new.webm')$$,
  '42501', NULL, 'token: cannot add a recording');
SELECT is_empty(
  $$UPDATE public.user_recordings SET recording_name = 'Changed' WHERE id = '71300000-0000-4000-8000-000000000041' RETURNING id$$,
  'token: cannot change the own recording');
SELECT is_empty(
  $$UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = true
     WHERE id = '71300000-0000-4000-8000-000000000041' RETURNING id$$,
  'token: cannot publish the own recording');
SELECT throws_ok(
  $$INSERT INTO public.recording_shares (recording_id, shared_with_user_id)
    VALUES ('71300000-0000-4000-8000-000000000041', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14')$$,
  '42501', NULL, 'token: cannot share the own recording');
SELECT is_empty(
  $$DELETE FROM public.recording_shares WHERE recording_id = '71300000-0000-4000-8000-000000000041' RETURNING id$$,
  'token: cannot end a share');
SELECT is_empty(
  $$DELETE FROM public.user_recordings WHERE id = '71300000-0000-4000-8000-000000000041' RETURNING id$$,
  'token: cannot delete the own recording');
SELECT throws_ok(
  $$INSERT INTO storage.objects (bucket_id, name) VALUES ('rehearsals', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/new.webm')$$,
  '42501', NULL, 'token: cannot upload audio');
SELECT is_empty(
  $$UPDATE storage.objects SET name = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/moved.webm'
     WHERE name = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pat-713.webm' RETURNING id$$,
  'token: cannot overwrite or move the audio of a recording');
SELECT is_empty(
  $$DELETE FROM storage.objects WHERE name = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pat-713.webm' RETURNING id$$,
  'token: cannot delete the audio of a recording');

SELECT set_config('request.jwt.claims', :'member_browser', true);
SELECT isnt_empty(
  $$UPDATE public.user_recordings SET recording_name = 'Renamed' WHERE id = '71300000-0000-4000-8000-000000000041' RETURNING id$$,
  'browser: renames the own recording');
SELECT isnt_empty(
  $$DELETE FROM public.recording_shares WHERE recording_id = '71300000-0000-4000-8000-000000000041' RETURNING id$$,
  'browser: ends a share');
SELECT isnt_empty(
  $$DELETE FROM storage.objects WHERE name = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/pat-713.webm' RETURNING id$$,
  'browser: deletes the audio');
SELECT isnt_empty(
  $$DELETE FROM public.user_recordings WHERE id = '71300000-0000-4000-8000-000000000041' RETURNING id$$,
  'browser: deletes the own recording');

SELECT * FROM finish();
ROLLBACK;
