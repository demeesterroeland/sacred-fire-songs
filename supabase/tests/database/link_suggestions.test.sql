BEGIN;

SELECT plan(65);

-- 1. RLS enabled & SECURITY DEFINER search_path checks for link suggestions domain
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relname = t),
  format('%s: RLS is enabled', t)
)
FROM unnest(ARRAY['composition_redirects', 'song_link_audit', 'song_link_suggestions']) AS t;

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = fn
      AND p.prosecdef = true
      AND p.proconfig IS NOT NULL
      AND 'search_path=""' = ANY(p.proconfig)
  ),
  format('SECURITY DEFINER function public.%s pins empty search_path=""', fn)
)
FROM unnest(ARRAY[
  'fn_assert_can_link_song',
  'fn_song_link_summary',
  'fn_preview_song_link',
  'fn_link_song_as_version',
  'fn_assert_can_review_link',
  'fn_link_song_as_version_core',
  'fn_suggest_song_link',
  'fn_withdraw_song_link_suggestion',
  'fn_decline_song_link_suggestion',
  'fn_preview_song_link_suggestion',
  'fn_accept_song_link_suggestion',
  'fn_reopen_song_link_suggestion',
  'fn_open_song_link_suggestion_count',
  'fn_close_link_suggestions_on_song_delete',
  'fn_close_link_suggestions_on_visibility_change'
]) AS fn;

-- Internal helpers revoked from API roles
SELECT ok(
  NOT pg_catalog.has_function_privilege(r, 'public.fn_assert_can_link_song(uuid, uuid)', 'EXECUTE')
  AND NOT pg_catalog.has_function_privilege(r, 'public.fn_assert_can_review_link(uuid, uuid)', 'EXECUTE')
  AND NOT pg_catalog.has_function_privilege(r, 'public.fn_link_song_as_version_core(uuid, uuid, uuid)', 'EXECUTE'),
  format('internal song-link helpers revoked from %s', r)
)
FROM unnest(ARRAY['anon', 'authenticated']) AS r;

SELECT ok(
  NOT pg_catalog.has_function_privilege('service_role', 'public.fn_assert_can_review_link(uuid, uuid)', 'EXECUTE')
  AND NOT pg_catalog.has_function_privilege('service_role', 'public.fn_link_song_as_version_core(uuid, uuid, uuid)', 'EXECUTE'),
  'internal suggestion review/core helpers revoked from service_role'
);

-- Fixtures (member = ...a013, expert = ...a012, gatekeeper = ...a014, admin = ...a011)
INSERT INTO public.compositions (id, title, owner_id, is_public)
VALUES
  ('71111111-1111-4111-8111-111111110001', 'Link Target Public Member',     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true),
  ('71111111-1111-4111-8111-111111110002', 'Link Source Public Member',     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true),
  ('71111111-1111-4111-8111-111111110003', 'Link Public Gatekeeper 1',      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true),
  ('71111111-1111-4111-8111-111111110004', 'Link Public Gatekeeper 2',      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true),
  ('71111111-1111-4111-8111-111111110005', 'Link Public Expert',            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true),
  ('71111111-1111-4111-8111-111111110006', 'Link Private Member',           'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false),
  ('71111111-1111-4111-8111-111111110007', 'Link Private Expert',           'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false),
  ('71111111-1111-4111-8111-111111110008', 'Link Direct Source',             'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true),
  ('71111111-1111-4111-8111-111111110009', 'Link Direct Target',             'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true),
  ('71111111-1111-4111-8111-111111110010', 'Link Delete Source',             'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true),
  ('71111111-1111-4111-8111-111111110011', 'Link Delete Target',             'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true),
  ('71111111-1111-4111-8111-111111110012', 'Link Unrelated Target',          'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true);

INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
VALUES
  ('72222222-2222-4222-8222-222222220001', '71111111-1111-4111-8111-111111110001', 'Main', '[C]Target',     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  ('72222222-2222-4222-8222-222222220002', '71111111-1111-4111-8111-111111110002', 'Main', '[G]Source',     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  ('72222222-2222-4222-8222-222222220003', '71111111-1111-4111-8111-111111110003', 'Main', '[D]GK 1',       'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14'),
  ('72222222-2222-4222-8222-222222220004', '71111111-1111-4111-8111-111111110004', 'Main', '[Em]GK 2',      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14'),
  ('72222222-2222-4222-8222-222222220005', '71111111-1111-4111-8111-111111110005', 'Main', '[Am]Expert',    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'),
  ('72222222-2222-4222-8222-222222220006', '71111111-1111-4111-8111-111111110008', 'Main', '[A]Direct source', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14'),
  ('72222222-2222-4222-8222-222222220007', '71111111-1111-4111-8111-111111110009', 'Main', '[E]Direct target', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14'),
  ('72222222-2222-4222-8222-222222220008', '71111111-1111-4111-8111-111111110010', 'Main', '[D]Delete source', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'),
  ('72222222-2222-4222-8222-222222220009', '71111111-1111-4111-8111-111111110011', 'Main', '[G]Delete target', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13');

-- Extra public songs so member can hit the 10-open suggestion limit without colliding
INSERT INTO public.compositions (id, title, owner_id, is_public)
SELECT
  ('71111111-1111-4111-8111-1111111101' || lpad(i::text, 2, '0'))::uuid,
  'Cap Song ' || i,
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  true
FROM generate_series(1, 10) AS i;

INSERT INTO public.composition_redirects (old_id, new_id, catalog_slug)
VALUES
  ('79999999-9999-4999-8999-999999990001', '71111111-1111-4111-8111-111111110001', 'pgtap-redir-pub'),
  ('79999999-9999-4999-8999-999999990002', '71111111-1111-4111-8111-111111110007', 'pgtap-redir-priv');

-- Pre-seed an open suggestion by expert so member/gatekeeper visibility and own-review rules can be tested
INSERT INTO public.song_link_suggestions (id, source_id, target_id, source_title, target_title, suggested_by, note)
VALUES (
  '75555555-5555-4555-8555-555555550001',
  '71111111-1111-4111-8111-111111110005',
  '71111111-1111-4111-8111-111111110001',
  'Link Public Expert',
  'Link Target Public Member',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
  'Expert suggestion'
);

-- ── ANON (guest) ─────────────────────────────────────────────────────────────────
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;

SELECT is(
  (SELECT count(*)::int FROM public.composition_redirects WHERE old_id IN ('79999999-9999-4999-8999-999999990001', '79999999-9999-4999-8999-999999990002')),
  1,
  'composition_redirects: anon sees redirect to public song only, never private target'
);

SELECT throws_ok(
  $$SELECT count(*) FROM public.song_link_audit$$,
  '42501',
  NULL,
  'song_link_audit: anon cannot select'
);

SELECT throws_ok(
  $$SELECT count(*) FROM public.song_link_suggestions$$,
  '42501',
  NULL,
  'song_link_suggestions: anon cannot select'
);

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110002', '71111111-1111-4111-8111-111111110001', null)$$,
  '42501',
  NULL,
  'fn_suggest_song_link: anon cannot suggest'
);

-- ── MEMBER (a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13) ────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$INSERT INTO public.composition_redirects (old_id, new_id) VALUES ('79999999-9999-4999-8999-999999990099', '71111111-1111-4111-8111-111111110001')$$,
  '42501',
  NULL,
  'composition_redirects: member cannot insert via API'
);

SELECT throws_ok(
  $$INSERT INTO public.song_link_audit (source_id, source_title, target_id, target_title, actor_id) VALUES ('71111111-1111-4111-8111-111111110002', 'S', '71111111-1111-4111-8111-111111110001', 'T', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13')$$,
  '42501',
  NULL,
  'song_link_audit: member cannot insert via API'
);

SELECT throws_ok(
  $$INSERT INTO public.song_link_suggestions (source_id, target_id, source_title, target_title, suggested_by) VALUES ('71111111-1111-4111-8111-111111110002', '71111111-1111-4111-8111-111111110001', 'S', 'T', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13')$$,
  '42501',
  NULL,
  'song_link_suggestions: member cannot insert directly via API'
);

SELECT throws_ok(
  $$SELECT public.fn_link_song_as_version('71111111-1111-4111-8111-111111110002', '71111111-1111-4111-8111-111111110001')$$,
  '42501',
  'Only gatekeepers and admins can link songs',
  'fn_link_song_as_version: member cannot link songs directly'
);

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110006', '71111111-1111-4111-8111-111111110001', null)$$,
  '22023',
  'Both songs must be public, or both private',
  'fn_suggest_song_link: refuses mixed public/private visibility'
);

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('79999999-9999-4999-8999-999999990002', '71111111-1111-4111-8111-111111110001', null)$$,
  'P0002',
  'Song not found',
  'fn_suggest_song_link: private target behind redirect reads as Song not found (no already-linked leak)'
);

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110002', '71111111-1111-4111-8111-111111110001', repeat('a', 281))$$,
  '22023',
  'The note is too long',
  'fn_suggest_song_link: refuses note over 280 chars'
);

SELECT lives_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110002', '71111111-1111-4111-8111-111111110001', 'Same melody')$$,
  'fn_suggest_song_link: member can suggest linking two public songs'
);

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110001', '71111111-1111-4111-8111-111111110002', null)$$,
  '23505',
  'This suggestion already exists',
  'fn_suggest_song_link: refuses reverse duplicate open suggestion'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_link_suggestions WHERE id = '75555555-5555-4555-8555-555555550001'),
  0,
  'song_link_suggestions: member cannot read another member suggestion'
);

SELECT is(
  public.fn_open_song_link_suggestion_count(),
  0,
  'fn_open_song_link_suggestion_count: returns 0 for member'
);

SELECT throws_ok(
  $$SELECT public.fn_withdraw_song_link_suggestion('75555555-5555-4555-8555-555555550001')$$,
  '42501',
  'You can only withdraw your own suggestions',
  'fn_withdraw_song_link_suggestion: member cannot withdraw another member suggestion'
);

SELECT lives_ok(
  $$SELECT public.fn_withdraw_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110002' AND status = 'open')
  )$$,
  'fn_withdraw_song_link_suggestion: member can withdraw own open suggestion'
);

RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT lives_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110008', '71111111-1111-4111-8111-111111110009', 'Direct link')$$,
  'fn_suggest_song_link: expert can suggest a public pair owned by a gatekeeper'
);

SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110008', '71111111-1111-4111-8111-111111110012', 'Another possible link');

RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

-- Reach the 10-open limit with cap songs, then verify 11th throws 22023
SELECT count(*)::int FROM (
  SELECT public.fn_suggest_song_link(
    ('71111111-1111-4111-8111-1111111101' || lpad(i::text, 2, '0'))::uuid,
    '71111111-1111-4111-8111-111111110001',
    null
  ) FROM generate_series(1, 10) AS i
) AS s;

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110002', '71111111-1111-4111-8111-111111110001', 'Eleventh')$$,
  '22023',
  'Too many open suggestions',
  'fn_suggest_song_link: enforces limit of 10 open suggestions per member'
);

-- Withdraw 1 cap suggestion so member can suggest 0002 -> 0001 cleanly for review tests
SELECT public.fn_withdraw_song_link_suggestion(
  (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110101' AND status = 'open')
);
SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110002', '71111111-1111-4111-8111-111111110001', 'For review');

-- ── GATEKEEPER (a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14) ────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM public.song_link_suggestions WHERE id = '75555555-5555-4555-8555-555555550001'),
  1,
  'song_link_suggestions: gatekeeper reads all suggestions including other members'
);

SELECT lives_ok(
  $$SELECT count(*) FROM public.song_link_audit$$,
  'song_link_audit: gatekeeper can read audit rows'
);

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110003', '71111111-1111-4111-8111-111111110004', null)$$,
  '42501',
  'You can link or review these songs yourself',
  'fn_suggest_song_link: gatekeeper owning both songs cannot suggest (must link directly)'
);

SELECT lives_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110003', '71111111-1111-4111-8111-111111110001', 'Cross owner')$$,
  'fn_suggest_song_link: gatekeeper can suggest when not owning both songs'
);

SELECT lives_ok(
  $$SELECT public.fn_link_song_as_version('71111111-1111-4111-8111-111111110008', '71111111-1111-4111-8111-111111110009')$$,
  'fn_link_song_as_version: gatekeeper can directly link songs they own'
);

SELECT is(
  (SELECT status FROM public.song_link_suggestions
   WHERE source_title = 'Link Direct Source' AND target_title = 'Link Unrelated Target' AND suggested_by = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'),
  'superseded',
  'fn_link_song_as_version: a direct link supersedes other open suggestions for the source song'
);

-- Gatekeeper's own suggestion must be excluded from badge count
SELECT is(
  (SELECT count(*)::int FROM public.song_link_suggestions WHERE status = 'open' AND suggested_by = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14'),
  1,
  'gatekeeper has 1 open own suggestion (fixture sanity)'
);

SELECT ok(
  public.fn_open_song_link_suggestion_count() < (SELECT count(*)::int FROM public.song_link_suggestions WHERE status = 'open'),
  'fn_open_song_link_suggestion_count: excludes reviewer own open suggestions from badge'
);

SELECT throws_ok(
  $$SELECT public.fn_preview_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110003' AND status = 'open'),
    false
  )$$,
  '42501',
  'You cannot decide your own suggestion',
  'fn_preview_song_link_suggestion: reviewer cannot preview own suggestion'
);

SELECT throws_ok(
  $$SELECT public.fn_decline_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110003' AND status = 'open'),
    'Self'
  )$$,
  '42501',
  'You cannot decide your own suggestion',
  'fn_decline_song_link_suggestion: reviewer cannot decline own suggestion'
);

SELECT throws_ok(
  $$SELECT public.fn_accept_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110003' AND status = 'open'),
    false
  )$$,
  '42501',
  'You cannot decide your own suggestion',
  'fn_accept_song_link_suggestion: reviewer cannot accept own suggestion'
);

SELECT throws_ok(
  $$SELECT public.fn_link_song_as_version('71111111-1111-4111-8111-111111110003', '71111111-1111-4111-8111-111111110001')$$,
  '42501',
  'Gatekeepers can only link songs they own',
  'fn_link_song_as_version: gatekeeper cannot direct-link song owned by another user'
);

SELECT lives_ok(
  $$SELECT public.fn_link_song_as_version('71111111-1111-4111-8111-111111110003', '71111111-1111-4111-8111-111111110004')$$,
  'fn_link_song_as_version: gatekeeper can direct-link two public songs they own'
);

SELECT lives_ok(
  $$SELECT public.fn_decline_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110002' AND status = 'open'),
    'Different songs'
  )$$,
  'fn_decline_song_link_suggestion: gatekeeper can decline another member suggestion'
);

SELECT throws_ok(
  $$SELECT public.fn_decline_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110002' AND status = 'declined'),
    repeat('x', 281)
  )$$,
  '22023',
  'The reason is too long',
  'fn_decline_song_link_suggestion: refuses a reason over 280 characters'
);

SELECT throws_ok(
  $$SELECT public.fn_reopen_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110002' AND status = 'declined' LIMIT 1)
  )$$,
  '42501',
  'Only admins can reopen suggestions',
  'fn_reopen_song_link_suggestion: gatekeeper cannot reopen declined suggestion (admin only)'
);

-- A declined suggestion cannot be reopened when its suggester is already at the 10-open limit.
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110010', '71111111-1111-4111-8111-111111110011', 'At reopen limit');

-- ── ADMIN (a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11) ─────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$SELECT public.fn_reopen_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110002' AND status = 'declined' LIMIT 1)
  )$$,
  '22023',
  'Too many open suggestions',
  'fn_reopen_song_link_suggestion: enforces the 10-open limit for a reopened suggestion'
);

SELECT throws_ok(
  $$SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110005', '71111111-1111-4111-8111-111111110001', null)$$,
  '42501',
  'You can link or review these songs yourself',
  'fn_suggest_song_link: admin cannot suggest links (can review/link directly)'
);

-- Free one slot, then prove owner deletion closes a different open suggestion.
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT public.fn_withdraw_song_link_suggestion(
  (SELECT id FROM public.song_link_suggestions
   WHERE source_id = '71111111-1111-4111-8111-111111110010' AND status = 'open')
);

SELECT public.fn_suggest_song_link('71111111-1111-4111-8111-111111110010', '71111111-1111-4111-8111-111111110011', 'Delete source');

SELECT lives_ok(
  $$DELETE FROM public.compositions WHERE id = '71111111-1111-4111-8111-111111110010'$$,
  'compositions: owner can delete a song with an open suggestion'
);

SELECT is(
  (SELECT count(*)::int FROM public.song_link_suggestions
   WHERE source_title = 'Link Delete Source' AND status = 'superseded'),
  1,
  'song-delete trigger: supersedes open suggestions before removing a song'
);

RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT lives_ok(
  $$SELECT public.fn_reopen_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110002' AND status = 'declined' LIMIT 1)
  )$$,
  'fn_reopen_song_link_suggestion: admin can reopen declined suggestion'
);

SELECT lives_ok(
  $$SELECT public.fn_accept_song_link_suggestion(
    (SELECT id FROM public.song_link_suggestions WHERE source_id = '71111111-1111-4111-8111-111111110002' AND status = 'open'),
    false
  )$$,
  'fn_accept_song_link_suggestion: admin can accept suggestion, move versions, and record audit'
);

SELECT is(
  (SELECT count(*)::int FROM public.composition_redirects WHERE old_id = '71111111-1111-4111-8111-111111110002' AND new_id = '71111111-1111-4111-8111-111111110001'),
  1,
  'fn_accept_song_link_suggestion: creates composition_redirect on accept'
);

-- Visibility trigger closes open suggestions when song turns private
UPDATE public.compositions SET is_public = false WHERE id = '71111111-1111-4111-8111-111111110005';
SELECT is(
  (SELECT status FROM public.song_link_suggestions WHERE id = '75555555-5555-4555-8555-555555550001'),
  'superseded',
  'visibility trigger: turning a public song private closes its open suggestions'
);

-- ── SERVICE_ROLE ─────────────────────────────────────────────────────────────────
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
SET LOCAL ROLE service_role;

SELECT throws_ok(
  $$SELECT public.fn_link_song_as_version('71111111-1111-4111-8111-111111110005', '71111111-1111-4111-8111-111111110001')$$,
  '42501',
  NULL,
  'fn_link_song_as_version: service_role cannot execute'
);

SELECT * FROM finish();
ROLLBACK;
