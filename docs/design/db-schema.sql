/*
 **Version:** 3.23
 **Status:** Current
 **Date:** December 5, 2026
 
 ## Usage
 This script provides a complete setup for the "Sacred Fire Songs" database. 
 It consolidates the initial schema and all subsequent migrations up to December 5, 2026.
 (v3.24: Story 7.1.8 / D5.1 (#558), migration 20261206010100_take_public_consent_invariants.sql: existing inconsistent public takes are repaired, user_recordings gains a consent CHECK constraint and insert/update/composition guards, making a composition private automatically hides its public takes, and signed-in/guest table and storage read policies require consent plus a public composition.)
 (v3.23: review fixes of PR #679 in migration 20261205120000_admin_invite_users.sql: admin_audit_log is now defined exactly like the role-change migration (revoke all from public, anon, authenticated; grant select to authenticated; no extra created_at index; the explicit grant all to service_role is kept, which Supabase grants by default anyway); audit actions are named user_invited / user_created.)
 (v3.22: an admin invites or creates a user with a role, Story 3.6.2 (#275), migration 20261205120000_admin_invite_users.sql: profiles.invited_at (set by the server when an admin invites or creates the account; with no last_seen_at the users list shows "Invited") and the table admin_audit_log (actor_id, target_user_id, action, details; admins read, nobody writes through the API, the server writes with the service role; shared with the role-change and suspend actions).)
 (v3.21: admin suspends and reactivates a user account, Story 3.6.3 (#276), migration 20261205110000_suspend_reactivate_users.sql: profiles.status ('active' | 'suspended') with suspended_at, suspended_by and suspension_reason; table admin_audit_log (admins read; nobody writes through the API; also created by the role-change migration with the same definition); SECURITY DEFINER fn_admin_set_user_suspension(target, suspend, reason) for active admins (no self-suspension, a reason is required, audit entry in the same transaction); triggers trg_guard_profile_suspension (the status fields change only through that function) and trg_guard_last_active_admin ("At least one active admin is required", for every path); fn_is_admin() is false for a suspended admin; fn_is_suspended() and fn_suspension_write_guard_policies() add restrictive INSERT / UPDATE / DELETE policies on every table with row-level security and on storage.objects, so a suspended user cannot write through RLS with an access token that is still valid (SECURITY DEFINER functions bypass RLS: the ones that write check fn_is_suspended() themselves since migration 20261206170000_suspended_definer_write_guard.sql, issue #717). The Auth ban itself is set by the app server with the secret key).
 (v3.20: an admin changes a user's role, Story 3.6.4 (#277), migration 20261205100000_admin_set_user_role.sql: table admin_audit_log (admins read, nobody writes through the API) and the SECURITY DEFINER function admin_set_user_role(target_user, new_role) (admin only, never the caller's own role, at least one other active admin, audit entry in the same transaction); fn_guard_profile_fields now refuses every role UPDATE from the API, admins included).
 (v3.19: review fixes of PR #669 in migration 20261124180000_gatekeepers_suggest_links.sql: fn_preview_song_link_suggestion refuses a reviewer previewing their own suggestion; fn_accept_song_link_suggestion checks it before any song check; a direct link by the suggester closes their own suggestion as superseded, not accepted).
 (v3.18: gatekeepers suggest too (owner decision on PR #658): fn_suggest_song_link refuses an admin, and a gatekeeper only when they own both songs; a reviewer never decides their own suggestion (fn_link_song_as_version_core and fn_decline_song_link_suggestion raise 42501 "You cannot decide your own suggestion"); fn_open_song_link_suggestion_count does not count the caller's own open suggestions).
 (v3.17: review fixes of #598 in migration 20261124150000_song_link_suggestions.sql: trigger trg_close_link_suggestions_on_visibility_change closes the open suggestions of a song whose visibility changes; fn_link_song_as_version_core re-checks that a suggestion still names exactly the two songs and that both are public, and re-points no suggestion across a visibility; fn_suggest_song_link checks readability before "already linked" / "itself" and says "already linked" only when the song it lives in is readable; fn_reopen_song_link_suggestion holds both songs (FOR KEY SHARE) and enforces the limit of 10 open per member).
 (v3.16: members suggest a song as a version of another song, Story 6.2.26 (#598), migration 20261124150000_song_link_suggestions.sql: table song_link_suggestions (read by the suggester; gatekeepers and admins read all; nobody writes through the API) with the SECURITY DEFINER functions fn_suggest_song_link, fn_withdraw_song_link_suggestion, fn_decline_song_link_suggestion, fn_preview_song_link_suggestion, fn_accept_song_link_suggestion, fn_reopen_song_link_suggestion and fn_open_song_link_suggestion_count, the reviewer check fn_assert_can_review_link (no ownership rule: a gatekeeper reviews every suggestion), and the trigger fn_close_link_suggestions_on_song_delete; the body of fn_link_song_as_version moves into fn_link_song_as_version_core (no API grants) which also accepts, re-points or supersedes suggestions; song_link_audit.suggestion_id; notifications.type also allows link_suggestion_accepted and link_suggestion_declined).
 (v3.15: setlist renamed to playlist, #573, migration 20261124120000_rename_setlist_to_playlist.sql: tables playlists / playlist_items, column playlist_items.playlist_id, function fn_can_edit_playlist(p_playlist_id), the 12 RLS policies, the indexes and constraints, and the bodies of fn_song_link_summary / fn_link_song_as_version; the rows, ids, access rules and grants are unchanged and no compatibility views are kept; the script also gains the three playlist indexes idx_playlists_owner_id, idx_playlist_items_playlist_id and idx_playlist_items_song_version_id that migration 20260130030000 created but the script lacked. Older changelog lines below keep the names of their time).
 (v3.14: merge of origin/develop into feat/ux-v3; the fresh-install schema already includes the role column from migration 20261113120000_public_profiles_role.sql; no additional schema changes).
 (v3.13: previous merge sync; the schema of v3.12 is added to v3.11, nothing else changes).
 (v3.12: public_profiles gains role (NULL for a guest), Story 6.1.38, migration 20261113120000_public_profiles_role.sql; develop 3.9).
 (v3.12: global search window songbook and language filter counts, Story 6.2.25 (#570), migration 20261113140000_search_filter_counts.sql: read-only SECURITY INVOKER function fn_search_filter_counts() returning (kind, value, label, song_count) for visible songbooks via song_version_sources and language categories under the Languages group via song_category_map JOIN compositions so RLS filters unreadable private songs; executable by anon, authenticated, and service_role).
 (v3.11: catalog songs and versions corrected in the app, Story 6.2.21 (#524), migration 20261112160000_protect_catalog_app_edits.sql: compositions and song_versions gain edited_in_app / edited_at / edited_fields, set by trigger trg_track_catalog_edit when a signed-in app user (JWT role authenticated, also through a SECURITY DEFINER function) changes a tracked column of a row with a catalog key; importers (service_role) and data migrations do not mark, and API callers cannot set or clear the markers; admin-only fn_catalog_edits_export() and fn_clear_catalog_edit(). Review of PR #540 (Nov 13, 2026): removing a catalog key in the app counts; the export gives a moved version's new song slug; fn_clear_catalog_edit(kind, id, edited_at) returns 'cleared' / 'changed' / 'not_marked' and leaves a correction made after the download marked; the service role may not execute either function and reads and clears markers with plain SQL; re-check: the service role may not execute fn_track_catalog_edit() either).
 (v3.10: link a song as a version of another song, Story 6.2.9, migration 20261112120000_link_song_as_version.sql: tables composition_redirects (old song id -> target, readable exactly when the target song is; keeps the source's catalog slug when the target kept its own) and song_link_audit (gatekeepers and admins read, nobody writes through the API); SECURITY DEFINER functions fn_link_song_as_version and fn_preview_song_link (signed-in callers only, no service_role grant: the checks need auth.uid(), importers resolve slugs with fn_song_id_for_catalog_slug instead; admins link any song, gatekeepers only songs they own, source and target; both songs public or both private, for everyone; a deliberate bypass of the admin-only catalog guards, the keys only ever come from the source song), helpers fn_assert_can_link_song, fn_song_link_summary, fn_merge_song_names, and fn_song_id_for_catalog_slug for importers).
 (v3.9: migration 20261112140000_translation_versions_to_translations.sql moves the interim song_versions rows with version_kind = 'translation' to song_translations, Story 6.2.13 (#516). It changes data only: the schema is unchanged and a fresh install has no such rows, so this script needs nothing from it. Review of PR #535: the migration also keeps versions with chords in another key/capo/tuning or blank lyrics, appends moved takes after the original's and reports dropped sources; the re-check also keeps versions with their own melody, note, beats, media link or votes, or lyrics-only in another key that a playlist transposes, and reports the contributor.)
 (v3.8: songbook data model, Story 6.2.1, migration 20261111150000_songbook_data_model.sql: compositions.catalog_slug / aliases / authors; song_versions.catalog_source_id / version_kind / beats / song_note, unique per song and catalog source; new tables songbooks, song_version_sources and song_translations, readable when their song is readable and written by admins only. Review round on PR #527: triggers trg_guard_catalog_slug / trg_guard_catalog_source_id let only trusted roles and admins set the catalog keys; keys without surrounding spaces; lowercase translation languages; a cited songbook cannot be deleted (on delete restrict)).
 (v3.7: share e-mails are claimed by the server only, migration 20261111120000_share_email_server_claim.sql: claim_recording_share_email takes the owner as a parameter and only service_role may execute it).
 (v3.6: profile e-mail privacy, migration 20261110120000_profile_email_privacy.sql: public_profiles gains is_musician; the three profile read policies for singers and share partners are gone; search_users_for_sharing matches a name or an exact address and returns no address; user_recordings.singer_email is no longer selectable, the owner reads it with own_recording_singer_emails(); notifications and share e-mails name the sharer by name only).
 (v3.5: back-merge of release 1.7.1 from main: the access rules of migrations 20261106120000, 20261106130000 and 20261106140000 (public_profiles view, fn_can_edit_setlist, fn_guard_profile_fields, song and version read/write rules), compositions.is_public, profiles.last_seen_at and song_views; combined with the develop line below).
 (v3.4: the chord rule of the recompute at the end of the script counts a bracketed chord token ("[Am]"), not a bracketed word that starts with A-G ("[Chorus]"), and uses the same whitespace set as JavaScript (leading BOM, U+0085); migration 20261106180000_recompute_song_flags.sql, review round on PR #474, M6).
 (v3.3: compositions.has_chords / has_melody are declared in the table and recomputed for every song at the end of the script (true when ANY version has chords / a melody, the rule of lib/songs/versionFlags.ts); migration 20261106180000_recompute_song_flags.sql; UX v2 validation 1, fix 7).
 (v3.2: compositions SELECT/ALL policies now mirror the migrations (anon sees is_public = true only; owner/admin policies); the superseded "Public compositions are viewable by everyone" USING (true) and mock-mode public insert/update/delete policies are gone; Story 6.1.28, #412).
 (v3.1: Anon (guest) reads of public takes now also require singer_consent_confirmed; UXD-2, Story 6.1.26).
 (v3.0: Added notifications inbox with share triggers and profiles.email_notifications opt-out).
 (v2.9: Added is_recording_owner / has_recording_share security definer helpers to prevent RLS recursion).
 (v2.8: Added recording_shares, singer attribution, public recording visibility, and consent confirmation).
 (main v3.0: Song and version read and write rules now match the migrations).
 (main v2.9: Write rules for profile fields, categories, playlist owner and song versions; fn_guard_profile_fields, fn_check_song_manage_access).
 (main v2.8: Profile and playlist item access rules, public_profiles view, fn_can_edit_setlist;
 installs without errors again: added missing columns, song_views, new-user trigger).
 (v2.7: Added Guaraní and Camino Rojo categories).
 (v2.6: Added partial indexes for is_public and alphabetical title index).
 (v2.4: Added tuning to song_versions).
 Run this in the Supabase SQL Editor to initialize a fresh database.
 */
-- Enable necessary extensions
create extension if not exists "uuid-ossp";
-- 1. Create ENUMs
create type user_role as enum ('admin', 'musician', 'member', 'expert', 'gatekeeper');
-- 2. Create Tables
-- PROFILES (Extends Supabase Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  role user_role default 'member',
  full_name text,
  avatar_url text,
  email_notifications boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  last_seen_at timestamp with time zone,
  invited_at timestamptz
);
-- CATEGORIES (Recursive Structure)
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  emoji text,
  flavour_text text,
  icon_name text,
  parent_id uuid references public.categories(id),
  created_at timestamptz default now()
);
-- COMPOSITIONS (Parent Song entity)
create table public.compositions (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  original_author text,
  owner_id uuid references public.profiles(id),
  is_public boolean default true,
  has_chords boolean default false,
  has_melody boolean default false,
  -- Songbook catalog data (v3.8, Story 6.2.1): stable external id, other titles, every author.
  -- original_author stays the display text.
  catalog_slug text unique
    constraint compositions_catalog_slug_check check (catalog_slug <> '' and catalog_slug = btrim(catalog_slug)),
  aliases text[] not null default '{}',
  authors text[] not null default '{}',
  -- Catalog songs corrected in the app (v3.10, Story 6.2.21): set by trg_track_catalog_edit.
  edited_in_app boolean not null default false,
  edited_at timestamptz,
  edited_fields text[] not null default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
-- SONG_CATEGORY_MAP (Join Table)
create table public.song_category_map (
  song_id uuid references public.compositions(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  primary key (song_id, category_id)
);
-- SONG_VERSIONS (The actual playable content)
create table public.song_versions (
  id uuid default uuid_generate_v4() primary key,
  composition_id uuid references public.compositions(id) on delete cascade not null,
  version_name text default 'Standard',
  content_chordpro text not null,
  melody_notation text,
  -- ABC Notation
  key text,
  capo integer default 0,
  tuning text default 'Standard',
  -- Added v2.4
  soundcloud_url text,
  -- Renamed from audio_url (v2.3)
  youtube_url text,
  -- Video ID or URL for YouTube embed
  spotify_url text,
  -- Added v2.3
  contributor_id uuid references public.profiles(id),
  vote_count integer default 0,
  -- Songbook catalog data (v3.8, Story 6.2.1): key and capo above hold the per-book values.
  catalog_source_id text
    constraint song_versions_catalog_source_id_check
    check (catalog_source_id <> '' and catalog_source_id = btrim(catalog_source_id)),
  version_kind text not null default 'original'
    check (version_kind in ('original', 'variant', 'translation')),
  beats text,
  song_note text,
  -- Catalog versions corrected in the app (v3.10, Story 6.2.21): set by trg_track_catalog_edit.
  edited_in_app boolean not null default false,
  edited_at timestamptz,
  edited_fields text[] not null default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
-- PLAYLISTS
create table public.playlists (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  is_public boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
-- PLAYLIST ITEMS
create table public.playlist_items (
  id uuid default uuid_generate_v4() primary key,
  playlist_id uuid references public.playlists(id) on delete cascade not null,
  song_version_id uuid references public.song_versions(id) on delete cascade not null,
  order_index integer not null,
  transposition_override integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
-- USER RECORDINGS
create table public.user_recordings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  song_version_id uuid references public.song_versions(id) on delete cascade not null,
  recording_name text not null,
  storage_path text not null unique,
  position integer default 0 not null,
  file_size_bytes bigint default 0,
  duration_seconds integer default 0,
  is_public boolean default false not null,
  singer_consent_confirmed boolean default false not null,
  singer_profile_id uuid references public.profiles(id) on delete set null,
  singer_name text,
  singer_email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint user_recordings_public_requires_consent check (not is_public or singer_consent_confirmed)
);
-- RECORDING SHARES (Private user-to-user sharing)
create table public.recording_shares (
  id uuid default gen_random_uuid() primary key,
  recording_id uuid references public.user_recordings(id) on delete cascade not null,
  shared_with_user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  email_sent_at timestamptz,
  constraint uq_recording_shares unique (recording_id, shared_with_user_id)
);
-- SONG VIEWS (Recently Viewed)
create table public.song_views (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  song_id uuid references public.compositions(id) on delete cascade not null,
  viewed_at timestamp with time zone default now() not null,
  unique (user_id, song_id)
);
-- SONGBOOKS (v3.8, Story 6.2.1): one row per source book, keyed by its external id
create table public.songbooks (
  id text primary key constraint songbooks_id_check check (id <> '' and id = btrim(id)),
  title text not null,
  short_name text,
  compiler text,
  community text,
  year integer check (year between 1 and 9999),
  languages text[] not null default '{}',
  attribution text,
  created_at timestamptz not null default now()
);
-- SONG VERSION SOURCES (v3.8): the songbooks a version was printed in. A songbook that a
-- source cites cannot be deleted (on delete restrict): delete the sources first.
create table public.song_version_sources (
  id uuid primary key default gen_random_uuid(),
  song_version_id uuid not null references public.song_versions(id) on delete cascade,
  songbook_id text not null references public.songbooks(id) on update cascade on delete restrict,
  original_title text,
  page text,
  source_file text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (song_version_id, songbook_id)
);
-- SONG TRANSLATIONS (v3.8): one translation per song and language
create table public.song_translations (
  id uuid primary key default gen_random_uuid(),
  composition_id uuid not null references public.compositions(id) on delete cascade,
  -- Lowercase BCP 47-style tag ('nl', 'pt-br'), so one language has one spelling.
  language text not null constraint song_translations_language_check
    check (language = lower(language) and language ~ '^[a-z]{2,3}(-[a-z0-9]{1,8})*$'),
  title text,
  lyrics text,
  translator text,
  created_at timestamptz not null default now(),
  unique (composition_id, language)
);
-- 3. Indexes
-- Songbook catalog keys (v3.8): an importer upserts versions on (composition_id, catalog_source_id).
create unique index song_versions_composition_catalog_source_key
  on public.song_versions (composition_id, catalog_source_id);
create index idx_song_version_sources_songbook_id on public.song_version_sources (songbook_id);
create unique index song_version_sources_one_primary
  on public.song_version_sources (song_version_id) where is_primary;
-- Partial indexes for public content optimization
CREATE INDEX IF NOT EXISTS idx_compositions_is_public_true ON public.compositions (created_at DESC) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_playlists_is_public_true ON public.playlists (created_at DESC) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_playlists_owner_id ON public.playlists(owner_id);
CREATE INDEX IF NOT EXISTS idx_playlist_items_playlist_id ON public.playlist_items(playlist_id);
CREATE INDEX IF NOT EXISTS idx_playlist_items_song_version_id ON public.playlist_items(song_version_id);
CREATE INDEX IF NOT EXISTS idx_compositions_title_alphabetical ON public.compositions (title ASC);
CREATE INDEX IF NOT EXISTS idx_recording_shares_user ON public.recording_shares(shared_with_user_id);
CREATE INDEX IF NOT EXISTS idx_recording_shares_recording ON public.recording_shares(recording_id);
CREATE INDEX IF NOT EXISTS idx_user_recordings_public ON public.user_recordings(song_version_id) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_user_recordings_singer ON public.user_recordings(singer_profile_id) WHERE singer_profile_id IS NOT NULL;
-- Story 3.6.8 (#675): finds the recordings that credit an address when the singer confirms it.
CREATE INDEX IF NOT EXISTS idx_user_recordings_credited_email ON public.user_recordings (lower(btrim(singer_email))) WHERE singer_profile_id IS NULL AND singer_email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_song_views_user_viewed ON public.song_views (user_id, viewed_at DESC);

-- 4. Triggers & Functions
-- Trigger to prevent linking songs to parent groups (only subcategories allowed)
create or replace function public.check_is_subcategory() returns trigger as $$ begin if (
    select parent_id
    from public.categories
    where id = new.category_id
  ) is null then raise exception 'Songs can only be linked to subcategories, not parent groups.';
end if;
return new;
end;
$$ language plpgsql security definer
set search_path = public;
create trigger trg_check_subcategory before
insert
  or
update on public.song_category_map for each row execute function public.check_is_subcategory();
-- Public take invariants (Story 7.1.8 / D5.1, #558)
create or replace function public.fn_guard_public_take()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_composition_is_public boolean;
begin
  if coalesce(new.is_public, false) and not coalesce(new.singer_consent_confirmed, false) then
    raise exception 'A public take requires singer consent' using errcode = '23514';
  end if;
  if coalesce(new.is_public, false) then
    select c.is_public
      into v_composition_is_public
      from public.song_versions sv
      join public.compositions c on c.id = sv.composition_id
     where sv.id = new.song_version_id;
    if coalesce(v_composition_is_public, false) = false then
      raise exception 'A take can only be public on a public composition' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.fn_guard_public_take() from public, anon, authenticated;
grant execute on function public.fn_guard_public_take() to service_role;
drop trigger if exists trg_guard_public_take on public.user_recordings;
create trigger trg_guard_public_take
before insert or update of is_public, song_version_id, singer_consent_confirmed
on public.user_recordings
for each row execute function public.fn_guard_public_take();

create or replace function public.fn_hide_public_takes_when_composition_private()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.is_public = true and not (new.is_public is true) then
    update public.user_recordings ur
       set is_public = false
      from public.song_versions sv
     where sv.composition_id = new.id
       and ur.song_version_id = sv.id
       and ur.is_public = true;
  end if;
  return new;
end;
$$;
revoke all on function public.fn_hide_public_takes_when_composition_private() from public, anon, authenticated;
grant execute on function public.fn_hide_public_takes_when_composition_private() to service_role;
drop trigger if exists trg_hide_public_takes_when_composition_private on public.compositions;
create trigger trg_hide_public_takes_when_composition_private
after update of is_public
on public.compositions
for each row execute function public.fn_hide_public_takes_when_composition_private();
-- Create a profile for every new auth user. New profiles start with the default role.
create or replace function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'member'::public.user_role);
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute function public.handle_new_user();
-- Link credited recordings when the singer's e-mail address is confirmed (Story 3.6.8, #675)
-- Links every recording that credits the (confirmed) e-mail address of this user to this user's
-- profile and tells each owner once. Returns the number of recordings linked.
--   * Only a confirmed address counts: the address is read from auth.users, never passed in.
--   * Only recordings without a singer profile are touched; a take that already has one stays as it is.
--   * Nothing but singer_profile_id and singer_email changes: singer_name, is_public and
--     singer_consent_confirmed are not touched, so linking neither publishes a take nor counts as consent.
--   * A failure while notifying is reported as a WARNING and does not undo the links.
-- Internal: called by the trigger below and by trusted server code, never through the API.
CREATE OR REPLACE FUNCTION public.fn_link_credited_recordings(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
-- A locked take must not hold a confirmation up (the lock wait raises 55P03, which the trigger's handler catches).
SET lock_timeout = '2s'
AS $$
DECLARE
  v_email text;
  v_profile_name text;
  v_status text;
  v_linked integer;
  v_owners jsonb;
BEGIN
  SELECT lower(btrim(u.email))
    INTO v_email
    FROM auth.users u
   WHERE u.id = p_user_id
     AND u.email_confirmed_at IS NOT NULL;

  IF v_email IS NULL OR v_email = '' THEN
    RETURN 0;
  END IF;

  SELECT nullif(btrim(p.full_name), ''), p.status
    INTO v_profile_name, v_status
    FROM public.profiles p
   WHERE p.id = p_user_id
     FOR SHARE;

  IF v_status = 'suspended' THEN
    RETURN 0;
  END IF;

  WITH linked AS (
    UPDATE public.user_recordings ur
       SET singer_profile_id = p_user_id,
           singer_email = NULL
     WHERE ur.singer_profile_id IS NULL
       AND ur.singer_email IS NOT NULL
       AND lower(btrim(ur.singer_email)) = v_email
    RETURNING ur.id, ur.user_id, ur.song_version_id, ur.singer_name, ur.created_at
  ), per_owner AS (
    SELECT l.user_id,
           count(*)::integer AS recording_count,
           (array_agg(l.id ORDER BY l.created_at, l.id))[1] AS recording_id,
           (array_agg(sv.composition_id ORDER BY l.created_at, l.id))[1] AS composition_id,
           (array_agg(nullif(btrim(l.singer_name), '') ORDER BY l.created_at, l.id)
              FILTER (WHERE nullif(btrim(l.singer_name), '') IS NOT NULL AND l.singer_name NOT LIKE '%@%'))[1] AS singer_name
      FROM linked l
      LEFT JOIN public.song_versions sv ON sv.id = l.song_version_id
     GROUP BY l.user_id
  )
  SELECT coalesce(sum(po.recording_count), 0)::integer,
         coalesce(jsonb_agg(to_jsonb(po)), '[]'::jsonb)
    INTO v_linked, v_owners
    FROM per_owner po;

  IF v_linked > 0 THEN
    BEGIN
      INSERT INTO public.notifications (user_id, actor_id, type, recording_id, composition_id, metadata)
      SELECT o.user_id,
             p_user_id,
             'credited_singer_linked',
             o.recording_id,
             o.composition_id,
             jsonb_build_object(
               'singer_name', coalesce(o.singer_name, CASE WHEN v_profile_name LIKE '%@%' THEN NULL ELSE v_profile_name END, ''),
               'recording_count', o.recording_count
             )
        FROM jsonb_to_recordset(v_owners)
             AS o(user_id uuid, recording_id uuid, composition_id uuid, singer_name text, recording_count integer)
       WHERE o.user_id <> p_user_id;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'fn_link_credited_recordings: notifying the owners failed (SQLSTATE %)', SQLSTATE;
    END;
  END IF;

  RETURN v_linked;
END;
$$;

-- Internal: no API role can call it. The trigger below runs it as the function owner; trusted
-- server code (service_role) may call it, e.g. when a credited singer is invited (#674).
REVOKE ALL ON FUNCTION public.fn_link_credited_recordings(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_link_credited_recordings(uuid) TO service_role;

-- Gives the credit back when an account that was just linked is removed again (the rollback of an
-- admin-created account whose later steps failed): the address goes back on the takes that were linked
-- to it, the profile is cleared and the owners' notifications about that account go. Internal, for trusted
-- server code only. Deliberately not a trigger on profile deletion: that would write back the address of
-- someone who deleted their own account.
CREATE OR REPLACE FUNCTION public.fn_restore_credited_recordings(p_user_id uuid, p_email text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET lock_timeout = '2s'
AS $$
DECLARE
  v_restored integer;
BEGIN
  IF p_user_id IS NULL OR nullif(btrim(p_email), '') IS NULL THEN
    RETURN 0;
  END IF;

  UPDATE public.user_recordings ur
     SET singer_profile_id = NULL,
         singer_email = lower(btrim(p_email))
   WHERE ur.singer_profile_id = p_user_id;
  GET DIAGNOSTICS v_restored = ROW_COUNT;

  DELETE FROM public.notifications n
   WHERE n.actor_id = p_user_id
     AND n.type = 'credited_singer_linked';

  -- The account's own "added as singer" notifications, and the record of when they were sent.
  DELETE FROM public.notifications n
   WHERE n.user_id = p_user_id
     AND n.type = 'added_as_singer';
  DELETE FROM public.singer_notice_log l WHERE l.singer_id = p_user_id;
  DELETE FROM public.singer_notice_recordings r WHERE r.singer_id = p_user_id;

  RETURN v_restored;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_restore_credited_recordings(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_restore_credited_recordings(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.fn_on_auth_user_email_confirmed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET lock_timeout = '2s'
AS $$
BEGIN
  -- Linking is a convenience: whatever goes wrong here must never block a sign-up or a confirmation.
  -- The block is a subtransaction, so a failure leaves no half-done link. The WARNING carries the
  -- SQLSTATE and the account id only: the error text could contain an address.
  BEGIN
    PERFORM public.fn_link_credited_recordings(NEW.id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'link credited recordings failed for account % (SQLSTATE %)', NEW.id, SQLSTATE;
  END;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_on_auth_user_email_confirmed() FROM PUBLIC, anon, authenticated;

-- AFTER INSERT triggers fire in name order: this one must sort after on_auth_user_created
-- (handle_new_user), which creates the profile the recordings are linked to.
DROP TRIGGER IF EXISTS on_auth_user_created_link_recordings ON auth.users;
CREATE TRIGGER on_auth_user_created_link_recordings
AFTER INSERT ON auth.users
FOR EACH ROW
WHEN (NEW.email_confirmed_at IS NOT NULL)
EXECUTE FUNCTION public.fn_on_auth_user_email_confirmed();

DROP TRIGGER IF EXISTS on_auth_user_email_confirmed_link_recordings ON auth.users;
CREATE TRIGGER on_auth_user_email_confirmed_link_recordings
AFTER UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW
WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
EXECUTE FUNCTION public.fn_on_auth_user_email_confirmed();

-- 5. Views
-- View: Category Details (for UI display)
create or replace view public.category_details with (security_invoker = true) as
select child.id as subcategory_id,
  child.name as subcategory_name,
  child.slug as subcategory_slug,
  child.emoji as subcategory_emoji,
  child.flavour_text,
  parent.name as parent_group_name,
  parent.emoji as parent_emoji,
  concat(
    child.emoji,
    ' ',
    child.name,
    ' (',
    parent.emoji,
    ' ',
    parent.name,
    ')'
  ) as full_display_name
from public.categories child
  join public.categories parent on child.parent_id = parent.id
where child.parent_id is not null;
-- View: Songs with Categories
create or replace view public.song_with_categories with (security_invoker = true) as
select s.id as song_id,
  s.title,
  jsonb_agg(
    jsonb_build_object(
      'category',
      cd.subcategory_name,
      'emoji',
      cd.subcategory_emoji,
      'parent',
      cd.parent_group_name
    )
  ) as categories
from public.compositions s
  join public.song_category_map scm on s.id = scm.song_id
  join public.category_details cd on scm.category_id = cd.subcategory_id
group by s.id,
  s.title;
-- 6. Row Level Security (RLS) Policies
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.compositions enable row level security;
alter table public.song_category_map enable row level security;

-- Admin Helper Function (Security Definer avoids RLS recursion)
create or replace function public.fn_is_admin() returns boolean as $$
begin
  return exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
end;
$$ language plpgsql security definer
set search_path = public;

grant execute on function public.fn_is_admin to authenticated;
grant execute on function public.fn_is_admin to service_role;

-- Recording sharing helpers (security definer to avoid RLS recursion between
-- user_recordings and recording_shares policies)
create or replace function public.is_recording_owner(p_recording_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.user_recordings
    where id = p_recording_id
    and user_id = p_user_id
  );
$$;

create or replace function public.has_recording_share(p_recording_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.recording_shares
    where recording_id = p_recording_id
    and shared_with_user_id = p_user_id
  );
$$;

-- Profiles Policies
create policy "Users can read own profile" on public.profiles for
select to authenticated using (id = auth.uid());

create policy "Admins can read all profiles" on public.profiles for
select to authenticated using (public.fn_is_admin());

create policy "Users can update own profile" on public.profiles for
update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- id, email and created_at change only in a trusted server context (service role,
-- auth triggers). role changes there or through admin_set_user_role (admins only; no direct
-- UPDATE from the API). A trigger is used because admin and member share the authenticated database role.
create or replace function public.fn_guard_profile_fields() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- API callers run as anon or authenticated. Every other role is a trusted context.
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if new.id is distinct from old.id
    or new.email is distinct from old.email
    or new.created_at is distinct from old.created_at
  then
    raise exception 'This profile field cannot be changed' using errcode = '42501';
  end if;

  -- Roles change through admin_set_user_role only (guards and audit log), not by UPDATE.
  if new.role is distinct from old.role then
    raise exception 'This profile field cannot be changed' using errcode = '42501';
  end if;

  return new;
end;
$$;
revoke all on function public.fn_guard_profile_fields() from public, anon, authenticated;
create trigger trg_guard_profile_fields
before update on public.profiles
for each row execute function public.fn_guard_profile_fields();

revoke insert, delete, truncate, references, trigger on public.profiles from authenticated;

create policy "Admins can update profiles" on public.profiles for
update to authenticated using (public.fn_is_admin()) with check (public.fn_is_admin());

-- anon has no row access and no privilege on the email column. id and role stay
-- granted because row-level policies on other tables look up the caller's role.
revoke all on public.profiles from anon;
grant select (id, role) on public.profiles to anon;

-- Runs with the owner's rights, so it lists only fields that are safe for anyone.
-- Privileges are replaced because a simple view is writable by default.
create or replace view public.public_profiles
with (security_invoker = false, security_barrier = true) as
-- role is NULL for a guest: every signed-in member sees every role (Story 6.1.38).
select id, full_name, avatar_url, (role in ('musician', 'expert')) as is_musician,
       case when (select auth.uid()) is null then null else role end as role
from public.profiles;

revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated, service_role;

-- Song Category Map Policies
create policy "Public read access for song_category_map" on public.song_category_map for
select to public using (true);
create policy "Owners/Admins can insert song categories" on public.song_category_map for
insert to authenticated with check (
    exists (
      select 1
      from public.compositions
      where id = song_category_map.song_id
        and (
          owner_id = auth.uid()
          or exists (
            select 1
            from public.profiles
            where id = auth.uid()
              and role = 'admin'
          )
        )
    )
  );
create policy "Owners/Admins can delete song categories" on public.song_category_map for delete to authenticated using (
  exists (
    select 1
    from public.compositions
    where id = song_category_map.song_id
      and (
        owner_id = auth.uid()
        or exists (
          select 1
          from public.profiles
          where id = auth.uid()
            and role = 'admin'
        )
      )
  )
);
alter table public.song_versions enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_items enable row level security;
alter table public.user_recordings enable row level security;
alter table public.recording_shares enable row level security;
-- Public Read Policies
create policy "Allow public read access" on public.categories for
select to public using (true);
-- Compositions SELECT mirrors migrations 20260128175700 / 20260128175900: guests (anon) see public songs only;
-- signed-in users also see their own songs, admins see all.
create policy "Public songs are viewable by everyone" on public.compositions for
select to public using (is_public = true);
create policy "Authenticated users can view appropriate songs" on public.compositions for
select to authenticated using (
    is_public = true
    or owner_id = (select auth.uid())
    or (select role from public.profiles where id = (select auth.uid())) = 'admin'
  );
create policy "Respect composition privacy for versions" on public.song_versions for
select to public using (
    exists (
      select 1 from public.compositions c
      where c.id = song_versions.composition_id and c.is_public = true
    )
  );
create policy "Authenticated users can view appropriate versions" on public.song_versions for
select to authenticated using (
    exists (
      select 1 from public.compositions c
      where c.id = song_versions.composition_id
        and (
          c.is_public = true
          or c.owner_id = (select auth.uid())
          or (select role from public.profiles where id = (select auth.uid())) = 'admin'
        )
    )
  );
-- Admin/Member Policies (Simplified for MVP)
-- Admin/Member Policies (Optimized: Split actions, cached auth)
-- admin manages categories. Signed-in users may add an artist sub-category, and the
-- Artists parent if it does not exist yet: saving a song creates them through the
-- user's session.
create policy "Admins can insert categories" on public.categories for
insert to authenticated with check (public.fn_is_admin());
create policy "Admins can update categories" on public.categories for
update to authenticated using (public.fn_is_admin()) with check (public.fn_is_admin());
create policy "Admins can delete categories" on public.categories for delete to authenticated using (public.fn_is_admin());
create policy "Users can add artist categories" on public.categories for
insert to authenticated with check (
    (parent_id is null and slug = 'artists' and name = 'Artists')
    or (
      slug like 'artist-%'
      and parent_id = (select c.id from public.categories c where c.slug = 'artists')
    )
  );
-- Story 7.1.12 / D1.5 (#751, migration 20261206140000): artist find-or-create on song save.
-- The artist identity: one Unicode form (NFC, migration 20261206190000), lower case, one space between words, no
--    surrounding spaces. Accents are kept: "José" and "Jose" are two artists. Not the rule of the artist filter and
--    the Artists page (lib/songs/authors.ts, artistIndex.ts, filterConfig.ts), which ignore accents.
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

-- One artist per normalised name under a parent.
CREATE UNIQUE INDEX IF NOT EXISTS categories_artist_name_key
  ON public.categories (parent_id, public.fn_artist_name_key(name))
  WHERE slug LIKE 'artist-%';

-- Find or create the artist sub-categories for a song's artist names, in input order. Runs as the caller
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

COMMENT ON FUNCTION public.fn_ensure_artist_categories(text[]) IS
  'Story 7.1.12 (#751): find or create the artist sub-categories for the given names (in order, blanks skipped); raises instead of dropping a name.';

REVOKE ALL ON FUNCTION public.fn_ensure_artist_categories(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_ensure_artist_categories(text[]) TO authenticated, service_role;
-- Compositions: Authenticated creation
-- Compositions: Authenticated creation, Owner Edit, Admin Edit
-- (The mock-mode "Allow public insert/update/delete compositions" policies were dropped by migration 20260128175900.)
-- create policy "Authenticated users can create compositions" on public.compositions for insert to authenticated with check ((select auth.role()) = 'authenticated');
create policy "Owners can manage their songs" on public.compositions for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy "Admins can manage all songs" on public.compositions for all to authenticated
  using ((select role from public.profiles where id = (select auth.uid())) = 'admin');
create policy "Owners can update their songs" on public.compositions for
update to authenticated using (
    owner_id = (
      select auth.uid()
    )
  );
create policy "Admins can update all songs" on public.compositions for
update to authenticated using (
    (
      select role
      from public.profiles
      where id = (
          select auth.uid()
        )
    ) = 'admin'
  );
-- create policy "Admins can delete songs" on public.compositions for delete to authenticated using ((select role from public.profiles where id = (select auth.uid())) = 'admin');
-- Song Versions: Strict contributor check + Admin Override
-- create policy "Users can insert versions" on public.song_versions for insert with check ((select auth.uid()) = contributor_id);
create or replace function public.fn_check_song_manage_access(target_song_id uuid) returns boolean as $$
begin
  return exists (
    select 1 from public.compositions
    where id = target_song_id and owner_id = auth.uid()
  ) or exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer
set search_path = public;
grant execute on function public.fn_check_song_manage_access to authenticated;
grant execute on function public.fn_check_song_manage_access to service_role;
create policy "Song managers can insert versions" on public.song_versions for
insert to authenticated with check (
    contributor_id = (select auth.uid())
    and public.fn_check_song_manage_access(composition_id)
  );
-- A version stays on its song and keeps its contributor.
revoke update on public.song_versions from anon, authenticated;
grant update (
  version_name, content_chordpro, melody_notation, key, capo, tuning,
  soundcloud_url, youtube_url, spotify_url,
  version_kind, beats, song_note
) on public.song_versions to authenticated;
create policy "Contributors can update their versions" on public.song_versions for
update to authenticated using (
    contributor_id = (
      select auth.uid()
    )
  );
create policy "Admins can update all versions" on public.song_versions for
update to authenticated using (
    (
      select role
      from public.profiles
      where id = (
          select auth.uid()
        )
    ) = 'admin'
  );
-- create policy "Admins can delete versions" on public.song_versions for delete to authenticated using ((select role from public.profiles where id = (select auth.uid())) = 'admin');
create policy "Allow contributors and admins to delete versions" on public.song_versions for delete to authenticated using (
    contributor_id = (select auth.uid())
    or (select role from public.profiles where id = (select auth.uid())) = 'admin'
  );
-- Playlist Policies (RLS enabled)
create policy "Public playlists visible" on public.playlists for
select to public using (is_public = true);
create policy "Owners can view their playlists" on public.playlists for
select to authenticated using (
    owner_id = (
      select auth.uid()
    )
  );
create policy "Owners can insert playlists" on public.playlists for
insert to authenticated with check (
    owner_id = (
      select auth.uid()
    )
  );
create policy "Owners can update playlists" on public.playlists for
update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy "Owners can delete playlists" on public.playlists for
delete to authenticated using (
    owner_id = (
      select auth.uid()
    )
  );
create policy "Admins can view all playlists" on public.playlists for
select to authenticated using (public.fn_is_admin());
create policy "Admins and Gatekeepers can update public playlists" on public.playlists for
update to authenticated using (
    is_public = true
    and (select role::text from public.profiles where id = (select auth.uid())) in ('admin', 'gatekeeper')
  ) with check (
    is_public = true
    and (select role::text from public.profiles where id = (select auth.uid())) in ('admin', 'gatekeeper')
  );
-- A policy cannot compare a row with its previous value, so column privileges keep owner_id fixed.
revoke update on public.playlists from anon, authenticated;
grant update (title, description, is_public) on public.playlists to authenticated;
-- Playlist Items Policies
-- Read: parent playlist is public, or the caller owns it, or the caller is admin.
-- Write: caller owns the parent playlist, or is admin, or is gatekeeper and the
-- parent playlist is public. Checked for the old and the new row.
create or replace function public.fn_can_edit_playlist(p_playlist_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.playlists s
    left join public.profiles p on p.id = auth.uid()
    where s.id = p_playlist_id
      and (
        s.owner_id = auth.uid()
        or p.role = 'admin'::public.user_role
        or (s.is_public and p.role = 'gatekeeper'::public.user_role)
      )
  );
$$;

revoke all on function public.fn_can_edit_playlist(uuid) from public, anon;
grant execute on function public.fn_can_edit_playlist(uuid) to authenticated, service_role;

create policy "Guests can read items of public playlists" on public.playlist_items for
select to anon using (
    exists (
      select 1 from public.playlists s
      where s.id = playlist_items.playlist_id
        and s.is_public = true
    )
  );
create policy "Users can read items of visible playlists" on public.playlist_items for
select to authenticated using (
    exists (
      select 1 from public.playlists s
      where s.id = playlist_items.playlist_id
        and (
          s.is_public = true
          or s.owner_id = (select auth.uid())
          or (select public.fn_is_admin())
        )
    )
  );
create policy "Editors can insert playlist items" on public.playlist_items for
insert to authenticated with check (public.fn_can_edit_playlist(playlist_id));
create policy "Editors can update playlist items" on public.playlist_items for
update to authenticated using (public.fn_can_edit_playlist(playlist_id))
  with check (public.fn_can_edit_playlist(playlist_id));
create policy "Editors can delete playlist items" on public.playlist_items for delete to authenticated using (public.fn_can_edit_playlist(playlist_id));
-- Song Views Policies
alter table public.song_views enable row level security;
create policy "Users can read own song views" on public.song_views for
select using (auth.uid() = user_id);
create policy "Users can upsert own song views" on public.song_views for
insert with check (auth.uid() = user_id);
create policy "Users can update own song views" on public.song_views for
update using (auth.uid() = user_id);
-- User Recordings Policies
create policy "Allow users to read accessible recordings" on public.user_recordings for
select to authenticated using (
  auth.uid() = user_id
  or (
    is_public = true
    and singer_consent_confirmed = true
    and exists (
      select 1
      from public.song_versions sv
      join public.compositions c on c.id = sv.composition_id
      where sv.id = song_version_id
        and c.is_public = true
    )
  )
  or public.has_recording_share(id, auth.uid())
);
create policy "Allow public to read public recordings" on public.user_recordings for
select to anon using (
  is_public = true
  and singer_consent_confirmed = true
  and exists (
    select 1
    from public.song_versions sv
    join public.compositions c on c.id = sv.composition_id
    where sv.id = song_version_id
      and c.is_public = true
  )
);
create policy "Allow users to insert their own recordings" on public.user_recordings for
insert to authenticated with check (auth.uid() = user_id);
create policy "Allow users to update their own recordings" on public.user_recordings for
update to authenticated using (auth.uid() = user_id);
create policy "Allow users to delete their own recordings" on public.user_recordings for delete to authenticated using (auth.uid() = user_id);

-- Rehearsal audio follows the same public-take audience rule.
create policy "Allow public to read public rehearsals" on storage.objects
for select to anon
using (
  bucket_id = 'rehearsals'
  and exists (
    select 1
    from public.user_recordings ur
    join public.song_versions sv on sv.id = ur.song_version_id
    join public.compositions c on c.id = sv.composition_id
    where ur.storage_path = name
      and ur.is_public = true
      and ur.singer_consent_confirmed = true
      and c.is_public = true
  )
);
create policy "Allow authenticated users to read accessible rehearsals" on storage.objects
for select to authenticated
using (
  bucket_id = 'rehearsals'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1
      from public.user_recordings ur
      join public.song_versions sv on sv.id = ur.song_version_id
      join public.compositions c on c.id = sv.composition_id
      where ur.storage_path = name
        and (
          (
            ur.is_public = true
            and ur.singer_consent_confirmed = true
            and c.is_public = true
          )
          or public.has_recording_share(ur.id, auth.uid())
        )
    )
  )
);

-- Recording Shares Policies
create policy "Allow owners and recipients to read shares" on public.recording_shares for
select to authenticated using (
  shared_with_user_id = auth.uid()
  or public.is_recording_owner(recording_id, auth.uid())
);
create policy "Allow owners to insert shares" on public.recording_shares for
insert to authenticated with check (
  public.is_recording_owner(recording_id, auth.uid())
);
create policy "Allow owners and recipients to delete shares" on public.recording_shares for delete to authenticated using (
  shared_with_user_id = auth.uid()
  or public.is_recording_owner(recording_id, auth.uid())
);

-- public.search_users_for_sharing is defined near the end of this script: it reads profiles.status.

-- user_recordings.singer_email (an unregistered singer's address) is not selectable through the
-- API: every other column is. A new user_recordings column must be added to this list.
revoke select on public.user_recordings from anon, authenticated;
grant select (
  id, user_id, song_version_id, recording_name, storage_path, position, created_at,
  file_size_bytes, duration_seconds, is_public, singer_consent_confirmed, singer_profile_id, singer_name
) on public.user_recordings to anon, authenticated;

-- The owner reads the singer addresses of their own takes.
create or replace function public.own_recording_singer_emails(p_recording_ids uuid[])
returns table (recording_id uuid, singer_email text)
language sql stable security definer set search_path = '' as $$
  select ur.id, ur.singer_email
    from public.user_recordings ur
   where ur.id = any (p_recording_ids)
     and ur.user_id = auth.uid()
     and ur.singer_email is not null;
$$;
revoke all on function public.own_recording_singer_emails(uuid[]) from public, anon;
grant execute on function public.own_recording_singer_emails(uuid[]) to authenticated, service_role;
-- NOTIFICATIONS inbox (Story 4.6.6). Display text is rendered client-side from `type`
--    and the `metadata` snapshot, so it follows the reader's locale.
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  type text NOT NULL CONSTRAINT notifications_type_check CHECK (type IN ('recording_shared', 'link_suggestion_accepted', 'link_suggestion_declined', 'credited_singer_linked', 'added_as_singer')),
  recording_id uuid REFERENCES public.user_recordings(id) ON DELETE CASCADE,
  composition_id uuid REFERENCES public.compositions(id) ON DELETE CASCADE,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON public.notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id) WHERE read_at IS NULL;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Recipients read, mark read and dismiss their own notifications. There is no
-- INSERT policy: rows are only created by the SECURITY DEFINER trigger below.
DROP POLICY IF EXISTS "Users can read own notifications" ON public.notifications;
CREATE POLICY "Users can read own notifications" ON public.notifications FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can delete own notifications" ON public.notifications;
CREATE POLICY "Users can delete own notifications" ON public.notifications FOR DELETE TO authenticated
USING (user_id = auth.uid());

-- Supabase grants ALL on new public tables by default; narrow it so recipients
-- can only flip `read_at`.
REVOKE ALL ON public.notifications FROM anon, authenticated;
GRANT SELECT, DELETE ON public.notifications TO authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;

-- Create a notification when a recording is shared. Errors are swallowed
--    (logged as WARNING) so a notification failure never blocks the share.
CREATE OR REPLACE FUNCTION public.fn_notify_recording_shared()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner uuid;
  v_owner_name text;
  v_recording_name text;
  v_composition uuid;
  v_song_title text;
BEGIN
  BEGIN
    SELECT ur.user_id, ur.recording_name, sv.composition_id, c.title,
           NULLIF(p.full_name, '')
      INTO v_owner, v_recording_name, v_composition, v_song_title, v_owner_name
      FROM public.user_recordings ur
      JOIN public.song_versions sv ON sv.id = ur.song_version_id
      JOIN public.compositions c ON c.id = sv.composition_id
      LEFT JOIN public.profiles p ON p.id = ur.user_id
     WHERE ur.id = NEW.recording_id;

    INSERT INTO public.notifications (user_id, actor_id, type, recording_id, composition_id, metadata)
    VALUES (
      NEW.shared_with_user_id, v_owner, 'recording_shared', NEW.recording_id, v_composition,
      jsonb_build_object(
        'actor_name', v_owner_name,
        'song_title', v_song_title,
        'recording_name', v_recording_name
      )
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'fn_notify_recording_shared failed for share %: %', NEW.id, SQLERRM;
  END;
  RETURN NEW;
END;
$$;

-- Revoking a share removes its notification so no dead link stays behind.
CREATE OR REPLACE FUNCTION public.fn_remove_recording_share_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.notifications
   WHERE user_id = OLD.shared_with_user_id
     AND recording_id = OLD.recording_id
     AND type = 'recording_shared';
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_recording_shared ON public.recording_shares;
CREATE TRIGGER trg_notify_recording_shared
  AFTER INSERT ON public.recording_shares
  FOR EACH ROW EXECUTE FUNCTION public.fn_notify_recording_shared();

DROP TRIGGER IF EXISTS trg_remove_recording_share_notification ON public.recording_shares;
CREATE TRIGGER trg_remove_recording_share_notification
  AFTER DELETE ON public.recording_shares
  FOR EACH ROW EXECUTE FUNCTION public.fn_remove_recording_share_notification();

-- One transactional email per share. The app server (secret key, never a user's
--    session) claims the share for its owner (sets email_sent_at) and gets the
--    recipient's details back only when the claim succeeds and the recipient has not
--    opted out. This keeps the email idempotent and owner-only.
CREATE OR REPLACE FUNCTION public.claim_recording_share_email(p_recording_id uuid, p_recipient_id uuid, p_owner_id uuid)
RETURNS TABLE (
  recipient_email text,
  recipient_name text,
  actor_name text,
  song_title text,
  recording_name text,
  composition_id uuid
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH claimed AS (
    UPDATE public.recording_shares rs
       SET email_sent_at = now()
     WHERE rs.recording_id = p_recording_id
       AND rs.shared_with_user_id = p_recipient_id
       AND rs.email_sent_at IS NULL
       AND public.is_recording_owner(rs.recording_id, p_owner_id)
    RETURNING rs.recording_id, rs.shared_with_user_id
  )
  SELECT rp.email,
         rp.full_name,
         NULLIF(op.full_name, ''),
         c.title,
         ur.recording_name,
         sv.composition_id
    FROM claimed cl
    JOIN public.profiles rp ON rp.id = cl.shared_with_user_id
    JOIN public.user_recordings ur ON ur.id = cl.recording_id
    JOIN public.profiles op ON op.id = ur.user_id
    JOIN public.song_versions sv ON sv.id = ur.song_version_id
    JOIN public.compositions c ON c.id = sv.composition_id
   WHERE rp.email_notifications;
$$;

REVOKE ALL ON FUNCTION public.claim_recording_share_email(uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_recording_share_email(uuid, uuid, uuid) TO service_role;

-- Songbook data model (v3.8, Story 6.2.1, migration 20261111150000_songbook_data_model.sql).
-- Readable when the song is readable (the subqueries run with the caller's row-level
-- security), written by admins only. Importers may also use service_role.

-- Catalog keys are set by importers and admins only. Song owners may insert and update
-- their songs and versions, so without these guards a member could pre-claim a
-- catalog_slug (or a catalog_source_id) that an importer later needs.
CREATE OR REPLACE FUNCTION public.fn_guard_catalog_slug() RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  sets_key boolean;
BEGIN
  -- API callers run as anon or authenticated. Every other role (service_role, the
  -- database owner) is a trusted importer context.
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    sets_key := NEW.catalog_slug IS NOT NULL;
  ELSE
    sets_key := NEW.catalog_slug IS DISTINCT FROM OLD.catalog_slug;
  END IF;

  IF sets_key THEN
    -- An admin's personal access token session does not curate the catalog (#822).
    PERFORM public.fn_refuse_pat_session();
  END IF;
  IF sets_key AND NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can set the catalog slug' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_guard_catalog_slug() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_catalog_slug ON public.compositions;
CREATE TRIGGER trg_guard_catalog_slug
BEFORE INSERT OR UPDATE ON public.compositions
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_catalog_slug();

CREATE OR REPLACE FUNCTION public.fn_guard_catalog_source_id() RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  sets_key boolean;
BEGIN
  -- API callers run as anon or authenticated. Every other role (service_role, the
  -- database owner) is a trusted importer context.
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  -- Updates are already refused by the column privileges (catalog_source_id has no
  -- UPDATE grant); the check also covers them should such a grant ever be added.
  IF TG_OP = 'INSERT' THEN
    sets_key := NEW.catalog_source_id IS NOT NULL;
  ELSE
    sets_key := NEW.catalog_source_id IS DISTINCT FROM OLD.catalog_source_id;
  END IF;

  IF sets_key THEN
    -- An admin's personal access token session does not curate the catalog (#822).
    PERFORM public.fn_refuse_pat_session();
  END IF;
  IF sets_key AND NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can set the catalog source id' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_guard_catalog_source_id() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_catalog_source_id ON public.song_versions;
CREATE TRIGGER trg_guard_catalog_source_id
BEFORE INSERT OR UPDATE ON public.song_versions
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_catalog_source_id();

-- Catalog songs and versions corrected in the app (v3.10, Story 6.2.21, migration
-- 20261112160000_protect_catalog_app_edits.sql). trg_track_catalog_edit marks a row with a catalog key
-- (catalog_slug / catalog_source_id) when a signed-in app user (JWT role 'authenticated', also through a
-- SECURITY DEFINER function) changes a tracked column; importers (service_role) and data migrations do not
-- mark. API callers cannot set or clear the markers. fn_catalog_edits_export() and fn_clear_catalog_edit()
-- are for signed-in admins only (not the service role); the clear function only clears the edit the admin
-- downloaded (review of PR #540, v3.10). Importer contract: docs/guides/importing-songbooks.md.
CREATE INDEX IF NOT EXISTS idx_compositions_edited_in_app
  ON public.compositions (edited_at DESC) WHERE edited_in_app;
CREATE INDEX IF NOT EXISTS idx_song_versions_edited_in_app
  ON public.song_versions (edited_at DESC) WHERE edited_in_app;

-- Trigger: TG_ARGV[0] is the catalog key column (tracked too), the other arguments the
-- tracked columns.
CREATE OR REPLACE FUNCTION public.fn_track_catalog_edit() RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  new_row jsonb;
  old_row jsonb;
  changed text[] := '{}';
  col text;
  i integer;
BEGIN
  -- API callers never write the markers themselves.
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.edited_in_app := false;
      NEW.edited_at := NULL;
      NEW.edited_fields := '{}';
    ELSE
      NEW.edited_in_app := OLD.edited_in_app;
      NEW.edited_at := OLD.edited_at;
      NEW.edited_fields := OLD.edited_fields;
    END IF;
  END IF;

  -- Only updates by a signed-in app user count.
  IF TG_OP <> 'UPDATE' OR coalesce(auth.role(), '') <> 'authenticated' THEN
    RETURN NEW;
  END IF;

  -- Only catalog rows count: the key before or after the write, so removing it is marked too.
  IF TG_ARGV[0] = 'catalog_slug' THEN
    IF NEW.catalog_slug IS NULL AND OLD.catalog_slug IS NULL THEN
      RETURN NEW;
    END IF;
  ELSIF TG_ARGV[0] = 'catalog_source_id' THEN
    IF NEW.catalog_source_id IS NULL AND OLD.catalog_source_id IS NULL THEN
      RETURN NEW;
    END IF;
  ELSE
    RAISE EXCEPTION 'Unknown catalog key %', TG_ARGV[0] USING ERRCODE = '22023';
  END IF;

  new_row := to_jsonb(NEW);
  old_row := to_jsonb(OLD);
  FOR i IN 0 .. TG_NARGS - 1 LOOP
    col := TG_ARGV[i];
    IF (new_row -> col) IS DISTINCT FROM (old_row -> col) THEN
      changed := changed || col;
    END IF;
  END LOOP;

  IF cardinality(changed) = 0 THEN
    RETURN NEW;
  END IF;

  NEW.edited_in_app := true;
  NEW.edited_at := now();
  NEW.edited_fields := ARRAY(
    SELECT DISTINCT f FROM unnest(OLD.edited_fields || changed) AS f ORDER BY f
  );
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_track_catalog_edit() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS trg_track_catalog_edit ON public.compositions;
CREATE TRIGGER trg_track_catalog_edit
BEFORE INSERT OR UPDATE ON public.compositions
FOR EACH ROW EXECUTE FUNCTION public.fn_track_catalog_edit(
  'catalog_slug', 'title', 'original_author', 'aliases', 'authors'
);

DROP TRIGGER IF EXISTS trg_track_catalog_edit ON public.song_versions;
CREATE TRIGGER trg_track_catalog_edit
BEFORE INSERT OR UPDATE ON public.song_versions
FOR EACH ROW EXECUTE FUNCTION public.fn_track_catalog_edit(
  'catalog_source_id', 'version_name', 'content_chordpro', 'melody_notation', 'key', 'capo', 'tuning',
  'soundcloud_url', 'youtube_url', 'spotify_url', 'version_kind', 'beats', 'song_note', 'composition_id'
);

-- Export (admins only): every marked song and version with its catalog keys and the current
-- values of its edited fields. A key is null when it was removed in the app; a moved version
-- gives the catalog_slug of its new song as the value of composition_id, not the internal id.
CREATE OR REPLACE FUNCTION public.fn_catalog_edits_export() RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can export catalog edits' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'songs', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
          'song_id', c.id,
          'catalog_slug', c.catalog_slug,
          'title', c.title,
          'edited_at', c.edited_at,
          'edited_fields', to_jsonb(c.edited_fields),
          'values', (SELECT coalesce(jsonb_object_agg(f, to_jsonb(c) -> f), '{}'::jsonb)
                     FROM unnest(c.edited_fields) AS f)
        ) ORDER BY c.edited_at DESC, c.catalog_slug)
      FROM public.compositions c
      WHERE c.edited_in_app
    ), '[]'::jsonb),
    'versions', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
          'song_id', c.id,
          'version_id', v.id,
          'catalog_slug', c.catalog_slug,
          'catalog_source_id', v.catalog_source_id,
          'title', c.title,
          'version_name', v.version_name,
          'edited_at', v.edited_at,
          'edited_fields', to_jsonb(v.edited_fields),
          'values', (SELECT coalesce(jsonb_object_agg(
                       f, CASE WHEN f = 'composition_id' THEN to_jsonb(c.catalog_slug) ELSE to_jsonb(v) -> f END
                     ), '{}'::jsonb)
                     FROM unnest(v.edited_fields) AS f)
        ) ORDER BY v.edited_at DESC, c.catalog_slug, v.catalog_source_id)
      FROM public.song_versions v
      JOIN public.compositions c ON c.id = v.composition_id
      WHERE v.edited_in_app
    ), '[]'::jsonb)
  );
END;
$$;
REVOKE ALL ON FUNCTION public.fn_catalog_edits_export() FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_catalog_edits_export() TO authenticated;

-- Clear a marker (admins only), once the external catalog has taken the correction over.
-- p_kind is 'song' or 'version'; p_edited_at is the edited_at the admin downloaded, so a
-- correction made after the download stays marked. Returns 'cleared', 'changed' (still marked,
-- corrected again since p_edited_at) or 'not_marked' (nothing to clear).
CREATE OR REPLACE FUNCTION public.fn_clear_catalog_edit(p_kind text, p_id uuid, p_edited_at timestamptz) RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  cleared integer;
  marked boolean;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can clear catalog edits' USING ERRCODE = '42501';
  END IF;

  IF p_kind = 'song' THEN
    UPDATE public.compositions
       SET edited_in_app = false, edited_at = NULL, edited_fields = '{}'
     WHERE id = p_id AND edited_in_app AND edited_at = p_edited_at;
    GET DIAGNOSTICS cleared = ROW_COUNT;
    IF cleared = 0 THEN
      SELECT edited_in_app INTO marked FROM public.compositions WHERE id = p_id;
    END IF;
  ELSIF p_kind = 'version' THEN
    UPDATE public.song_versions
       SET edited_in_app = false, edited_at = NULL, edited_fields = '{}'
     WHERE id = p_id AND edited_in_app AND edited_at = p_edited_at;
    GET DIAGNOSTICS cleared = ROW_COUNT;
    IF cleared = 0 THEN
      SELECT edited_in_app INTO marked FROM public.song_versions WHERE id = p_id;
    END IF;
  ELSE
    RAISE EXCEPTION 'Unknown kind %', p_kind USING ERRCODE = '22023';
  END IF;

  IF cleared > 0 THEN
    RETURN 'cleared';
  END IF;
  RETURN CASE WHEN coalesce(marked, false) THEN 'changed' ELSE 'not_marked' END;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_clear_catalog_edit(text, uuid, timestamptz) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_clear_catalog_edit(text, uuid, timestamptz) TO authenticated;

-- Privileges: guests read; signed-in users read and (admins only, by policy) write.
REVOKE ALL ON public.songbooks, public.song_version_sources, public.song_translations FROM anon, authenticated;
GRANT SELECT ON public.songbooks, public.song_version_sources, public.song_translations TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.songbooks, public.song_version_sources, public.song_translations TO authenticated;
GRANT ALL ON public.songbooks, public.song_version_sources, public.song_translations TO service_role;

-- Row-level security
ALTER TABLE public.songbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.song_version_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.song_translations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Songbooks are readable with a readable version" ON public.songbooks;
CREATE POLICY "Songbooks are readable with a readable version"
ON public.songbooks FOR SELECT
TO public
USING (EXISTS (SELECT 1 FROM public.song_version_sources s WHERE s.songbook_id = songbooks.id));
-- Admins also read songbooks no version cites yet, through the policy below.

DROP POLICY IF EXISTS "Admins can manage songbooks" ON public.songbooks;
CREATE POLICY "Admins can manage songbooks"
ON public.songbooks FOR ALL
TO authenticated
USING ((select public.fn_is_admin()))
WITH CHECK ((select public.fn_is_admin()));

DROP POLICY IF EXISTS "Version sources follow version privacy" ON public.song_version_sources;
CREATE POLICY "Version sources follow version privacy"
ON public.song_version_sources FOR SELECT
TO public
USING (EXISTS (SELECT 1 FROM public.song_versions v WHERE v.id = song_version_sources.song_version_id));

DROP POLICY IF EXISTS "Admins can manage version sources" ON public.song_version_sources;
CREATE POLICY "Admins can manage version sources"
ON public.song_version_sources FOR ALL
TO authenticated
USING ((select public.fn_is_admin()))
WITH CHECK ((select public.fn_is_admin()));

DROP POLICY IF EXISTS "Translations follow song privacy" ON public.song_translations;
CREATE POLICY "Translations follow song privacy"
ON public.song_translations FOR SELECT
TO public
USING (EXISTS (SELECT 1 FROM public.compositions c WHERE c.id = song_translations.composition_id));

DROP POLICY IF EXISTS "Admins can manage translations" ON public.song_translations;
CREATE POLICY "Admins can manage translations"
ON public.song_translations FOR ALL
TO authenticated
USING ((select public.fn_is_admin()))
WITH CHECK ((select public.fn_is_admin()));

-- LINK A SONG AS A VERSION OF ANOTHER SONG (v3.9, Story 6.2.9, migration 20261112120000_link_song_as_version.sql).
-- fn_link_song_as_version moves the source song's versions, categories, views, translations and notifications
-- to the target in one transaction, merges aliases, authors and favourites, keeps the catalog slug reachable,
-- deletes the source, leaves a redirect (chains collapse) and an audit row. fn_preview_song_link: same checks, no change.
-- Who: admins link any song; gatekeepers only songs they own (source AND target). Both songs must be public or both
-- private, for everyone. The function runs as its owner, so the admin-only catalog guards do not fire: a gatekeeper's
-- link deliberately moves catalog keys, whose values only ever come from the source song (see the migration header).
-- Link 1. Redirects: old song id -> the song it was linked into
CREATE TABLE IF NOT EXISTS public.composition_redirects (
  old_id uuid PRIMARY KEY,
  new_id uuid NOT NULL REFERENCES public.compositions(id) ON DELETE CASCADE,
  -- The source's catalog slug when the target kept its own (an importer resolves it here).
  catalog_slug text UNIQUE
    CONSTRAINT composition_redirects_catalog_slug_check CHECK (catalog_slug <> '' AND catalog_slug = btrim(catalog_slug)),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT composition_redirects_not_self CHECK (old_id <> new_id)
);
CREATE INDEX IF NOT EXISTS idx_composition_redirects_new_id ON public.composition_redirects (new_id);

ALTER TABLE public.composition_redirects ENABLE ROW LEVEL SECURITY;
-- A redirect is readable exactly when its target song is (the compositions policies of the
-- caller apply inside EXISTS): a guest never learns that a private song took over an old id.
DROP POLICY IF EXISTS "Song redirects are readable by everyone" ON public.composition_redirects;
DROP POLICY IF EXISTS "Song redirects follow the target song" ON public.composition_redirects;
CREATE POLICY "Song redirects follow the target song" ON public.composition_redirects
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.compositions c WHERE c.id = new_id));
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.composition_redirects FROM anon, authenticated;
GRANT SELECT ON public.composition_redirects TO anon, authenticated;

-- Link 1b. Suggestions (v3.16, Story 6.2.26, migration 20261124150000_song_link_suggestions.sql): members suggest that a
-- song is a version of another song, gatekeepers and admins review EVERY suggestion (also on songs they own neither)
-- and link or decline. Written only by the fn_*_song_link_suggestion functions below; public songs only; one open
-- suggestion per pair in either direction; at most 10 open per member; note and reason at most 280 characters.
CREATE TABLE IF NOT EXISTS public.song_link_suggestions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id     uuid REFERENCES public.compositions(id) ON DELETE SET NULL,  -- the duplicate
  target_id     uuid REFERENCES public.compositions(id) ON DELETE SET NULL,  -- the song it is a version of
  source_title  text NOT NULL,
  target_title  text NOT NULL,
  suggested_by  uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  note          text CHECK (note IS NULL OR char_length(note) <= 280),
  status        text NOT NULL DEFAULT 'open'
                CHECK (status IN ('open', 'accepted', 'declined', 'withdrawn', 'superseded')),
  decision_note text CHECK (decision_note IS NULL OR char_length(decision_note) <= 280),
  reviewed_by   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at   timestamptz,
  reopened_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT song_link_suggestions_open_has_songs CHECK (status <> 'open' OR (source_id IS NOT NULL AND target_id IS NOT NULL)),
  CONSTRAINT song_link_suggestions_not_self CHECK (source_id <> target_id),
  CONSTRAINT song_link_suggestions_decided CHECK (status NOT IN ('accepted', 'declined') OR reviewed_at IS NOT NULL)
);
-- One open suggestion per pair of songs, in either direction.
CREATE UNIQUE INDEX IF NOT EXISTS uq_song_link_suggestions_open_pair
  ON public.song_link_suggestions (LEAST(source_id, target_id), GREATEST(source_id, target_id))
  WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_song_link_suggestions_queue ON public.song_link_suggestions (status, created_at);
CREATE INDEX IF NOT EXISTS idx_song_link_suggestions_member ON public.song_link_suggestions (suggested_by, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_song_link_suggestions_source ON public.song_link_suggestions (source_id) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_song_link_suggestions_target ON public.song_link_suggestions (target_id) WHERE status = 'open';

ALTER TABLE public.song_link_suggestions ENABLE ROW LEVEL SECURITY;
-- A member reads their own suggestions (any status); gatekeepers and admins read all of them.
DROP POLICY IF EXISTS "Members read their own link suggestions" ON public.song_link_suggestions;
CREATE POLICY "Members read their own link suggestions" ON public.song_link_suggestions
  FOR SELECT TO authenticated
  USING (suggested_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Reviewers read every link suggestion" ON public.song_link_suggestions;
CREATE POLICY "Reviewers read every link suggestion" ON public.song_link_suggestions
  FOR SELECT TO authenticated
  USING ((SELECT role::text FROM public.profiles WHERE id = (SELECT auth.uid())) IN ('admin', 'gatekeeper'));
REVOKE ALL ON public.song_link_suggestions FROM anon, authenticated;
GRANT SELECT ON public.song_link_suggestions TO authenticated;

-- Link 2. Audit: one row per link, written by fn_link_song_as_version only
CREATE TABLE IF NOT EXISTS public.song_link_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  source_id uuid NOT NULL,
  target_id uuid NOT NULL,
  source_title text NOT NULL,
  target_title text NOT NULL,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- The suggestion an accepted link came from (Story 6.2.26).
  suggestion_id uuid REFERENCES public.song_link_suggestions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_song_link_audit_created ON public.song_link_audit (created_at DESC);

ALTER TABLE public.song_link_audit ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Gatekeepers and admins read the song link audit" ON public.song_link_audit;
CREATE POLICY "Gatekeepers and admins read the song link audit" ON public.song_link_audit
  FOR SELECT TO authenticated
  USING ((SELECT role::text FROM public.profiles WHERE id = (SELECT auth.uid())) IN ('admin', 'gatekeeper'));
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.song_link_audit FROM anon, authenticated;
REVOKE ALL ON public.song_link_audit FROM anon;
GRANT SELECT ON public.song_link_audit TO authenticated;

-- Link 3. Checks shared by preview and link. Returns the target id after following a redirect.
CREATE OR REPLACE FUNCTION public.fn_assert_can_link_song(p_source uuid, p_target uuid)
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_target uuid;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
BEGIN
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can link songs' USING ERRCODE = '42501';
  END IF;

  IF p_source IS NULL OR p_target IS NULL THEN
    RAISE EXCEPTION 'Pick the song to link and the song to link it to' USING ERRCODE = '22023';
  END IF;

  -- A target that was itself linked earlier stands for the song it now lives in.
  SELECT r.new_id INTO v_target FROM public.composition_redirects r WHERE r.old_id = p_target;
  v_target := coalesce(v_target, p_target);

  IF p_source = v_target THEN
    RAISE EXCEPTION 'A song cannot be linked to itself' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  IF NOT FOUND THEN
    IF EXISTS (SELECT 1 FROM public.composition_redirects WHERE old_id = p_source) THEN
      RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
    END IF;
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_role <> 'admin' THEN
    -- A song the gatekeeper cannot read (private, someone else's) stays "not found".
    IF NOT ((v_source.is_public IS TRUE OR v_source.owner_id = v_uid)
            AND (v_target_row.is_public IS TRUE OR v_target_row.owner_id = v_uid)) THEN
      RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
    END IF;
    -- Gatekeepers only link songs they own, both of them; admins link any song.
    IF v_source.owner_id IS DISTINCT FROM v_uid OR v_target_row.owner_id IS DISTINCT FROM v_uid THEN
      RAISE EXCEPTION 'Gatekeepers can only link songs they own' USING ERRCODE = '42501';
    END IF;
  END IF;

  -- For everyone: a public song is never merged into a private one, or the other way round.
  IF coalesce(v_source.is_public, false) <> coalesce(v_target_row.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;

  RETURN v_target;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_assert_can_link_song(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- Titles and aliases without blanks or duplicates (case-insensitive), first spelling wins,
-- and never the song's own title.
CREATE OR REPLACE FUNCTION public.fn_merge_song_names(p_names text[], p_exclude text)
RETURNS text[]
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT coalesce(array_agg(nm ORDER BY ord), '{}')
  FROM (
    SELECT DISTINCT ON (lower(btrim(u.nm))) btrim(u.nm) AS nm, u.ord
    FROM unnest(p_names) WITH ORDINALITY AS u(nm, ord)
    WHERE u.nm IS NOT NULL
      AND btrim(u.nm) <> ''
      AND lower(btrim(u.nm)) IS DISTINCT FROM lower(btrim(coalesce(p_exclude, '')))
    ORDER BY lower(btrim(u.nm)), u.ord
  ) d;
$$;
REVOKE ALL ON FUNCTION public.fn_merge_song_names(text[], text) FROM PUBLIC, anon, authenticated;

-- What a link would move (no checks: callers check first).
CREATE OR REPLACE FUNCTION public.fn_song_link_summary(p_source uuid, p_target uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH s AS (SELECT * FROM public.compositions WHERE id = p_source),
       t AS (SELECT * FROM public.compositions WHERE id = p_target),
       sv AS (SELECT id, catalog_source_id FROM public.song_versions WHERE composition_id = p_source),
       fav_items AS (
         SELECT si.playlist_id, v.composition_id
         FROM public.playlist_items si
         JOIN public.playlists sl ON sl.id = si.playlist_id AND sl.title = 'My Favorites'
         JOIN public.song_versions v ON v.id = si.song_version_id
         WHERE v.composition_id IN (p_source, p_target)
       )
  SELECT jsonb_build_object(
    'source_id', s.id,
    'source_title', s.title,
    'target_id', t.id,
    'target_title', t.title,
    'versions', (SELECT count(*) FROM sv),
    'recordings', (SELECT count(*) FROM public.user_recordings r WHERE r.song_version_id IN (SELECT id FROM sv)),
    'playlist_items', (
      SELECT count(*) FROM public.playlist_items si
      JOIN public.playlists sl ON sl.id = si.playlist_id
      WHERE si.song_version_id IN (SELECT id FROM sv) AND sl.title <> 'My Favorites'
    ),
    'favourites', (SELECT count(DISTINCT playlist_id) FROM fav_items WHERE composition_id = p_source),
    'favourites_merged', (
      SELECT count(*) FROM (
        SELECT playlist_id FROM fav_items GROUP BY playlist_id HAVING count(DISTINCT composition_id) = 2
      ) both_songs
    ),
    'categories_added', (
      SELECT count(*) FROM public.song_category_map m
      WHERE m.song_id = p_source
        AND NOT EXISTS (SELECT 1 FROM public.song_category_map mt WHERE mt.song_id = p_target AND mt.category_id = m.category_id)
    ),
    'aliases_added', to_jsonb(ARRAY(
      SELECT a FROM unnest(public.fn_merge_song_names(t.aliases || s.title || s.aliases, t.title)) AS a
      WHERE lower(a) NOT IN (SELECT lower(btrim(x)) FROM unnest(t.aliases) AS x WHERE x IS NOT NULL)
    )),
    'catalog_slug', CASE
      WHEN s.catalog_slug IS NULL THEN 'none'
      WHEN t.catalog_slug IS NULL THEN 'moved'
      ELSE 'redirect'
    END,
    'catalog_keys_cleared', (
      SELECT count(*) FROM sv
      WHERE sv.catalog_source_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM public.song_versions tv
          WHERE tv.composition_id = p_target AND tv.catalog_source_id = sv.catalog_source_id
        )
    ),
    'translations', (SELECT count(*) FROM public.song_translations tr WHERE tr.composition_id = p_source)
  )
  FROM s, t;
$$;
REVOKE ALL ON FUNCTION public.fn_song_link_summary(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- Link 4. Preview for the confirm dialog: same checks, nothing changes.
CREATE OR REPLACE FUNCTION public.fn_preview_song_link(p_source uuid, p_target uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN public.fn_song_link_summary(p_source, public.fn_assert_can_link_song(p_source, p_target));
END;
$$;
-- Signed-in callers only: the checks need auth.uid() (a service_role call has none and is
-- refused with 42501), so there is no service_role grant. Importers do not merge; they
-- resolve slugs with fn_song_id_for_catalog_slug.
REVOKE ALL ON FUNCTION public.fn_preview_song_link(uuid, uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_preview_song_link(uuid, uuid) TO authenticated;

-- Link 5. The link itself, in one transaction (v3.16: the body lives in fn_link_song_as_version_core, which also closes
-- or re-points open suggestions; fn_link_song_as_version keeps its signature, checks and grants).
CREATE OR REPLACE FUNCTION public.fn_assert_can_review_link(p_source uuid, p_target uuid)
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_target uuid;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
BEGIN
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;

  IF p_source IS NULL OR p_target IS NULL THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT r.new_id INTO v_target FROM public.composition_redirects r WHERE r.old_id = p_target;
  v_target := coalesce(v_target, p_target);

  IF p_source = v_target THEN
    RAISE EXCEPTION 'A song cannot be linked to itself' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  IF NOT FOUND THEN
    IF EXISTS (SELECT 1 FROM public.composition_redirects WHERE old_id = p_source) THEN
      RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
    END IF;
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  IF coalesce(v_source.is_public, false) <> coalesce(v_target_row.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;

  RETURN v_target;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_assert_can_review_link(uuid, uuid) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.fn_link_song_as_version_core(p_source uuid, p_target uuid, p_suggestion uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_target uuid;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
  v_summary jsonb;
  v_first_version uuid;
  v_slug_moves boolean;
  v_sugg public.song_link_suggestions%ROWTYPE;
  v_reviewer text;
BEGIN
  -- A suggestion is decided by a reviewer, who need not own the songs; a direct link keeps the #512 rules.
  v_target := CASE WHEN p_suggestion IS NULL
    THEN public.fn_assert_can_link_song(p_source, p_target)
    ELSE public.fn_assert_can_review_link(p_source, p_target)
  END;

  -- Lock both songs in a stable order, so two links that cross cannot deadlock.
  PERFORM 1 FROM public.compositions WHERE id IN (p_source, v_target) ORDER BY id FOR UPDATE;
  -- A concurrent link may have committed while this one waited for the locks: check again
  -- on the rows as they are now, so the caller hears "already linked", not "not found".
  IF (CASE WHEN p_suggestion IS NULL
        THEN public.fn_assert_can_link_song(p_source, p_target)
        ELSE public.fn_assert_can_review_link(p_source, p_target)
      END) IS DISTINCT FROM v_target THEN
    RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF v_source.id IS NULL OR v_target_row.id IS NULL THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  -- The suggestion being accepted, or the open one for exactly this pair (a direct link closes it too).
  -- Songs are locked first, then the suggestion: decline and withdraw never wait for a song lock.
  IF p_suggestion IS NOT NULL THEN
    SELECT * INTO v_sugg FROM public.song_link_suggestions WHERE id = p_suggestion FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
    END IF;
    IF v_sugg.status <> 'open' THEN
      RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
    END IF;
    -- A reviewer never decides their own suggestion (a gatekeeper's needs another gatekeeper or an admin).
    IF v_sugg.suggested_by IS NOT DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
    END IF;
    -- The wrapper read the row without a lock: it must still be about exactly these two songs (a re-point by another
    -- link, or a swap race, changes it), and both songs must still be public (a suggestion is public songs only).
    IF NOT ((v_sugg.source_id = p_source AND v_sugg.target_id = v_target)
         OR (v_sugg.source_id = v_target AND v_sugg.target_id = p_source)) THEN
      RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
    END IF;
    IF NOT (coalesce(v_source.is_public, false) AND coalesce(v_target_row.is_public, false)) THEN
      RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
    END IF;
  ELSE
    SELECT * INTO v_sugg FROM public.song_link_suggestions
    WHERE status = 'open'
      AND ((source_id = p_source AND target_id = v_target) OR (source_id = v_target AND target_id = p_source))
    FOR UPDATE;
  END IF;

  v_summary := public.fn_song_link_summary(p_source, v_target);
  v_slug_moves := v_source.catalog_slug IS NOT NULL AND v_target_row.catalog_slug IS NULL;

  -- Versions: a catalog key the target already has stays with the target's version.
  UPDATE public.song_versions sv
  SET catalog_source_id = NULL
  WHERE sv.composition_id = p_source
    AND sv.catalog_source_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.song_versions tv
      WHERE tv.composition_id = v_target AND tv.catalog_source_id = sv.catalog_source_id
    );
  -- The moved versions are versions of the target now: an 'original' becomes a 'variant', so the
  -- target's own original stays the first version (lib/songs/versionOrder.ts); translations stay translations.
  UPDATE public.song_versions
  SET composition_id = v_target,
      version_kind = CASE WHEN version_kind = 'original' THEN 'variant' ELSE version_kind END
  WHERE composition_id = p_source;

  -- Categories, views, translations, notifications.
  INSERT INTO public.song_category_map (song_id, category_id)
  SELECT v_target, m.category_id FROM public.song_category_map m WHERE m.song_id = p_source
  ON CONFLICT DO NOTHING;

  INSERT INTO public.song_views (user_id, song_id, viewed_at)
  SELECT sv.user_id, v_target, sv.viewed_at FROM public.song_views sv WHERE sv.song_id = p_source
  ON CONFLICT (user_id, song_id) DO UPDATE
    SET viewed_at = greatest(public.song_views.viewed_at, EXCLUDED.viewed_at);

  -- A language the target already has keeps the target's text; empty fields are filled in.
  UPDATE public.song_translations t
  SET title = coalesce(t.title, s.title),
      lyrics = coalesce(t.lyrics, s.lyrics),
      translator = coalesce(t.translator, s.translator)
  FROM public.song_translations s
  WHERE t.composition_id = v_target AND s.composition_id = p_source AND s.language = t.language;
  UPDATE public.song_translations s
  SET composition_id = v_target
  WHERE s.composition_id = p_source
    AND NOT EXISTS (
      SELECT 1 FROM public.song_translations t WHERE t.composition_id = v_target AND t.language = s.language
    );

  UPDATE public.notifications SET composition_id = v_target WHERE composition_id = p_source;

  -- Suggestions: the one being accepted is done; no other open suggestion may point at the song that goes.
  IF v_sugg.id IS NOT NULL THEN
    IF v_sugg.suggested_by IS NOT DISTINCT FROM auth.uid() THEN
      -- The suggester linked the pair themselves (a direct link, for instance after becoming the owner of both
      -- songs): nobody reviewed it, so it is closed, not "accepted".
      UPDATE public.song_link_suggestions SET status = 'superseded' WHERE id = v_sugg.id;
    ELSE
      UPDATE public.song_link_suggestions
      SET status = 'accepted', reviewed_by = auth.uid(), reviewed_at = now()
      WHERE id = v_sugg.id;
    END IF;
  END IF;
  -- Suggestions that start from the song that goes: the link did the work.
  UPDATE public.song_link_suggestions SET status = 'superseded' WHERE status = 'open' AND source_id = p_source;
  -- Suggestions that point at the song that goes are re-pointed to the song that stays, unless that would
  -- become a self-link, repeat an open pair, or cross a visibility (a suggestion is public songs only); those are
  -- closed.
  UPDATE public.song_link_suggestions s
  SET status = 'superseded'
  WHERE s.status = 'open' AND s.target_id = p_source
    AND (
      s.source_id = v_target
      OR NOT (coalesce(v_source.is_public, false) AND coalesce(v_target_row.is_public, false))
      OR EXISTS (
        SELECT 1 FROM public.song_link_suggestions o
        WHERE o.status = 'open' AND o.id <> s.id
          AND ((o.source_id = s.source_id AND o.target_id = v_target) OR (o.source_id = v_target AND o.target_id = s.source_id))
      )
    );
  UPDATE public.song_link_suggestions
  SET target_id = v_target, target_title = v_target_row.title
  WHERE status = 'open' AND target_id = p_source;

  -- Redirects that led to the source now lead to the target (chains collapse), before the
  -- source is deleted (its redirects would cascade away).
  UPDATE public.composition_redirects SET new_id = v_target WHERE new_id = p_source;

  -- The source goes (the rows still on it are copies of what moved). Its slug is free now.
  DELETE FROM public.compositions WHERE id = p_source;

  INSERT INTO public.composition_redirects (old_id, new_id, catalog_slug)
  VALUES (p_source, v_target, CASE WHEN v_slug_moves THEN NULL ELSE v_source.catalog_slug END);

  UPDATE public.compositions c
  SET aliases = public.fn_merge_song_names(c.aliases || v_source.title || v_source.aliases, c.title),
      authors = public.fn_merge_song_names(c.authors || v_source.authors, NULL),
      original_author = coalesce(nullif(btrim(c.original_author), ''), v_source.original_author),
      catalog_slug = CASE WHEN v_slug_moves THEN v_source.catalog_slug ELSE c.catalog_slug END,
      has_chords = coalesce(c.has_chords, false) OR coalesce(v_source.has_chords, false),
      has_melody = coalesce(c.has_melody, false) OR coalesce(v_source.has_melody, false)
  WHERE c.id = v_target;

  -- Favourites are per song: one item per member, on the target's first version (the one
  -- the heart toggles: original, variants, translations; each oldest first, lib/songs/versionOrder.ts).
  SELECT id INTO v_first_version FROM public.song_versions
  WHERE composition_id = v_target
  ORDER BY CASE version_kind WHEN 'variant' THEN 1 WHEN 'translation' THEN 2 ELSE 0 END, created_at NULLS LAST, id
  LIMIT 1;

  DELETE FROM public.playlist_items si
  USING (
    SELECT i.id, row_number() OVER (PARTITION BY i.playlist_id ORDER BY i.order_index, i.created_at, i.id) AS rn
    FROM public.playlist_items i
    JOIN public.playlists sl ON sl.id = i.playlist_id AND sl.title = 'My Favorites'
    JOIN public.song_versions v ON v.id = i.song_version_id AND v.composition_id = v_target
  ) dup
  WHERE si.id = dup.id AND dup.rn > 1;

  UPDATE public.playlist_items si
  SET song_version_id = v_first_version
  FROM public.playlists sl, public.song_versions v
  WHERE sl.id = si.playlist_id AND sl.title = 'My Favorites'
    AND v.id = si.song_version_id AND v.composition_id = v_target
    AND si.song_version_id <> v_first_version;

  INSERT INTO public.song_link_audit (actor_id, source_id, target_id, source_title, target_title, summary, suggestion_id)
  VALUES (auth.uid(), p_source, v_target, v_source.title, v_target_row.title, v_summary, v_sugg.id);

  -- The member is told in the bell (never the reviewer about their own suggestion). A failed
  -- notification never blocks the link.
  IF v_sugg.id IS NOT NULL AND v_sugg.suggested_by IS NOT NULL AND v_sugg.suggested_by IS DISTINCT FROM auth.uid() THEN
    BEGIN
      SELECT nullif(btrim(full_name), '') INTO v_reviewer FROM public.profiles WHERE id = auth.uid();
      INSERT INTO public.notifications (user_id, actor_id, type, composition_id, metadata)
      VALUES (
        v_sugg.suggested_by, auth.uid(), 'link_suggestion_accepted', v_target,
        jsonb_build_object('source_title', v_source.title, 'target_title', v_target_row.title, 'reviewer_name', v_reviewer)
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'link suggestion notification failed for suggestion %: %', v_sugg.id, SQLERRM;
    END;
  END IF;

  RETURN v_summary;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_link_song_as_version_core(uuid, uuid, uuid) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.fn_link_song_as_version(p_source uuid, p_target uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  RETURN public.fn_link_song_as_version_core(p_source, p_target, NULL);
END;
$$;
-- Signed-in callers only (the checks need auth.uid()): no service_role grant.
REVOKE ALL ON FUNCTION public.fn_link_song_as_version(uuid, uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_link_song_as_version(uuid, uuid) TO authenticated;


-- 7. Suggest. Not for gatekeepers and admins, who link or review instead.
CREATE OR REPLACE FUNCTION public.fn_suggest_song_link(p_source uuid, p_target uuid, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_target uuid;
  v_note text;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
  v_id uuid;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL THEN
    RAISE EXCEPTION 'Sign in to suggest a link' USING ERRCODE = '42501';
  END IF;
  IF v_role = 'admin' THEN
    RAISE EXCEPTION 'You can link or review these songs yourself' USING ERRCODE = '42501';
  END IF;

  IF p_source IS NULL OR p_target IS NULL THEN
    RAISE EXCEPTION 'Pick the song to suggest and the song it belongs to' USING ERRCODE = '22023';
  END IF;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  IF char_length(v_note) > 280 THEN
    RAISE EXCEPTION 'The note is too long' USING ERRCODE = '22023';
  END IF;

  -- A target that was itself linked earlier stands for the song it now lives in.
  SELECT r.new_id INTO v_target FROM public.composition_redirects r WHERE r.old_id = p_target;
  v_target := coalesce(v_target, p_target);

  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  IF NOT FOUND THEN
    -- "Already linked" only when the song it lives in is readable too: no hint about a private song.
    IF EXISTS (
      SELECT 1 FROM public.composition_redirects r JOIN public.compositions c ON c.id = r.new_id
      WHERE r.old_id = p_source AND (c.is_public IS TRUE OR c.owner_id = v_uid)
    ) THEN
      RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
    END IF;
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  -- A song the caller cannot read stays "not found", before anything else is said about the pair.
  IF NOT ((v_source.is_public IS TRUE OR v_source.owner_id = v_uid)
          AND (v_target_row.is_public IS TRUE OR v_target_row.owner_id = v_uid)) THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  IF p_source = v_target THEN
    RAISE EXCEPTION 'A song cannot be linked to itself' USING ERRCODE = '22023';
  END IF;

  -- A gatekeeper who owns both songs can link them directly (#512): no suggestion needed.
  IF v_role = 'gatekeeper' AND v_source.owner_id = v_uid AND v_target_row.owner_id = v_uid THEN
    RAISE EXCEPTION 'You can link or review these songs yourself' USING ERRCODE = '42501';
  END IF;

  IF coalesce(v_source.is_public, false) <> coalesce(v_target_row.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;

  -- One open suggestion per pair, either direction; at most 10 open per member. The advisory lock
  -- makes two parallel sends of the same member count one after the other.
  PERFORM pg_advisory_xact_lock(hashtext('song_link_suggestions:' || v_uid::text));
  IF EXISTS (
    SELECT 1 FROM public.song_link_suggestions
    WHERE status = 'open'
      AND ((source_id = p_source AND target_id = v_target) OR (source_id = v_target AND target_id = p_source))
  ) THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END IF;
  IF (SELECT count(*) FROM public.song_link_suggestions WHERE suggested_by = v_uid AND status = 'open') >= 10 THEN
    RAISE EXCEPTION 'Too many open suggestions' USING ERRCODE = '22023';
  END IF;

  BEGIN
    INSERT INTO public.song_link_suggestions (source_id, target_id, source_title, target_title, suggested_by, note)
    VALUES (p_source, v_target, v_source.title, v_target_row.title, v_uid, v_note)
    RETURNING id INTO v_id;
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END;

  RETURN jsonb_build_object('id', v_id);
END;
$$;
REVOKE ALL ON FUNCTION public.fn_suggest_song_link(uuid, uuid, text) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_suggest_song_link(uuid, uuid, text) TO authenticated;

-- 8. Withdraw: the suggester takes back their own open suggestion.
CREATE OR REPLACE FUNCTION public.fn_withdraw_song_link_suggestion(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Sign in to suggest a link' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.suggested_by IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You can only withdraw your own suggestions' USING ERRCODE = '42501';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  UPDATE public.song_link_suggestions SET status = 'withdrawn' WHERE id = p_id;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_withdraw_song_link_suggestion(uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_withdraw_song_link_suggestion(uuid) TO authenticated;

-- 9. Decline: a reviewer says no, with an optional reason; the member is told.
CREATE OR REPLACE FUNCTION public.fn_decline_song_link_suggestion(p_id uuid, p_reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_reason text;
  v_reviewer text;
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;
  v_reason := nullif(btrim(coalesce(p_reason, '')), '');
  IF char_length(v_reason) > 280 THEN
    RAISE EXCEPTION 'The reason is too long' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  UPDATE public.song_link_suggestions
  SET status = 'declined', decision_note = v_reason, reviewed_by = v_uid, reviewed_at = now()
  WHERE id = p_id;

  -- A lost notification is accepted: the decision stands and the member still sees it under "My suggestions"; the
  -- failure (also a lock timeout or a deadlock inside the subtransaction) is logged as a WARNING, never raised.
  IF v_row.suggested_by IS NOT NULL AND v_row.suggested_by IS DISTINCT FROM v_uid THEN
    BEGIN
      SELECT nullif(btrim(full_name), '') INTO v_reviewer FROM public.profiles WHERE id = v_uid;
      INSERT INTO public.notifications (user_id, actor_id, type, composition_id, metadata)
      VALUES (
        v_row.suggested_by, v_uid, 'link_suggestion_declined', v_row.source_id,
        jsonb_build_object(
          'source_title', v_row.source_title, 'target_title', v_row.target_title,
          'reviewer_name', v_reviewer, 'reason', v_reason
        )
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'link suggestion notification failed for suggestion %: %', p_id, SQLERRM;
    END;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_decline_song_link_suggestion(uuid, text) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_decline_song_link_suggestion(uuid, text) TO authenticated;

-- 10. Preview what accepting would move (the same summary as fn_preview_song_link), without changing anything.
CREATE OR REPLACE FUNCTION public.fn_preview_song_link_suggestion(p_id uuid, p_swap boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
  v_source uuid;
  v_target uuid;
BEGIN
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  -- A reviewer never decides their own suggestion, so they do not preview it either.
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  v_source := CASE WHEN p_swap THEN v_row.target_id ELSE v_row.source_id END;
  v_target := CASE WHEN p_swap THEN v_row.source_id ELSE v_row.target_id END;
  RETURN public.fn_song_link_summary(v_source, public.fn_assert_can_review_link(v_source, v_target));
END;
$$;
REVOKE ALL ON FUNCTION public.fn_preview_song_link_suggestion(uuid, boolean) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_preview_song_link_suggestion(uuid, boolean) TO authenticated;

-- 11. Accept: the reviewer links the songs from the suggestion; with p_swap the suggested target is the
--     song that goes and the source stays ("keep the other title").
CREATE OR REPLACE FUNCTION public.fn_accept_song_link_suggestion(p_id uuid, p_swap boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  -- Before any song check, so the reviewer hears the real reason (the core checks it again under the locks).
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  RETURN public.fn_link_song_as_version_core(
    CASE WHEN p_swap THEN v_row.target_id ELSE v_row.source_id END,
    CASE WHEN p_swap THEN v_row.source_id ELSE v_row.target_id END,
    p_id
  );
END;
$$;
REVOKE ALL ON FUNCTION public.fn_accept_song_link_suggestion(uuid, boolean) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_accept_song_link_suggestion(uuid, boolean) TO authenticated;

-- 12. Reopen: an admin takes a decline back (a decline is reversible, a link is not). The guard rails run
--     again on the stored songs: they may have been linked, deleted or made private since.
CREATE OR REPLACE FUNCTION public.fn_reopen_song_link_suggestion(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
  v_source public.compositions%ROWTYPE;
  v_target public.compositions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Only admins can reopen suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'declined' THEN
    RAISE EXCEPTION 'Only declined suggestions can be reopened' USING ERRCODE = '22023';
  END IF;

  -- Hold both songs while the checks run, so a delete or a visibility change cannot slip in between the checks and
  -- the update (the foreign keys would otherwise null the ids under us, or a private song would be reopened).
  PERFORM 1 FROM public.compositions WHERE id IN (v_row.source_id, v_row.target_id) ORDER BY id FOR KEY SHARE;

  -- A song that was linked or deleted since leaves a NULL id on the row.
  SELECT * INTO v_source FROM public.compositions WHERE id = v_row.source_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v_target FROM public.compositions WHERE id = v_row.target_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  IF coalesce(v_source.is_public, false) <> coalesce(v_target.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.song_link_suggestions o
    WHERE o.status = 'open' AND o.id <> p_id
      AND ((o.source_id = v_row.source_id AND o.target_id = v_row.target_id)
        OR (o.source_id = v_row.target_id AND o.target_id = v_row.source_id))
  ) THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END IF;

  -- The limit of 10 open suggestions per member holds for a reopened one too (same advisory lock as a new one).
  IF v_row.suggested_by IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('song_link_suggestions:' || v_row.suggested_by::text));
    IF (SELECT count(*) FROM public.song_link_suggestions WHERE suggested_by = v_row.suggested_by AND status = 'open') >= 10 THEN
      RAISE EXCEPTION 'Too many open suggestions' USING ERRCODE = '22023';
    END IF;
  END IF;

  -- reviewed_by, reviewed_at and decision_note keep the last decision ("Declined before").
  UPDATE public.song_link_suggestions SET status = 'open', reopened_at = now() WHERE id = p_id;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_reopen_song_link_suggestion(uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_reopen_song_link_suggestion(uuid) TO authenticated;

-- 13. The reviewer's badge: how many open suggestions wait. 0 for everyone else.
CREATE OR REPLACE FUNCTION public.fn_open_song_link_suggestion_count()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT CASE
    WHEN (SELECT role::text FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'gatekeeper')
    THEN (SELECT count(*)::int FROM public.song_link_suggestions WHERE status = 'open' AND suggested_by IS DISTINCT FROM auth.uid())
    ELSE 0
  END;
$$;
REVOKE ALL ON FUNCTION public.fn_open_song_link_suggestion_count() FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_open_song_link_suggestion_count() TO authenticated;

-- 14. A song that is deleted another way (its owner deletes it) closes its open suggestions first, so the
--     "open suggestions keep both songs" check never fails a delete. SECURITY DEFINER: owners have no
--     UPDATE grant on the table.
CREATE OR REPLACE FUNCTION public.fn_close_link_suggestions_on_song_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.song_link_suggestions
  SET status = 'superseded'
  WHERE status = 'open' AND (source_id = OLD.id OR target_id = OLD.id);
  RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_close_link_suggestions_on_song_delete() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS trg_close_link_suggestions_on_song_delete ON public.compositions;
CREATE TRIGGER trg_close_link_suggestions_on_song_delete
  BEFORE DELETE ON public.compositions
  FOR EACH ROW EXECUTE FUNCTION public.fn_close_link_suggestions_on_song_delete();

-- 15. A song that changes visibility closes its open suggestions: a suggestion is public songs only, so a song that goes
--     private must not stay in a reviewer's queue, be re-pointed to another song or be accepted (its title would reach
--     people who cannot read the song). SECURITY DEFINER for the same reason as the delete trigger above.
CREATE OR REPLACE FUNCTION public.fn_close_link_suggestions_on_visibility_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.song_link_suggestions
  SET status = 'superseded'
  WHERE status = 'open' AND (source_id = NEW.id OR target_id = NEW.id);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_close_link_suggestions_on_visibility_change() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS trg_close_link_suggestions_on_visibility_change ON public.compositions;
CREATE TRIGGER trg_close_link_suggestions_on_visibility_change
  AFTER UPDATE OF is_public ON public.compositions
  FOR EACH ROW WHEN (OLD.is_public IS DISTINCT FROM NEW.is_public)
  EXECUTE FUNCTION public.fn_close_link_suggestions_on_visibility_change();

-- Link 6. Importers: the song a catalog slug stands for, also after it was linked away.
CREATE OR REPLACE FUNCTION public.fn_song_id_for_catalog_slug(p_slug text)
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT coalesce(
    (SELECT id FROM public.compositions WHERE catalog_slug = p_slug),
    (SELECT new_id FROM public.composition_redirects WHERE catalog_slug = p_slug)
  );
$$;
REVOKE ALL ON FUNCTION public.fn_song_id_for_catalog_slug(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_song_id_for_catalog_slug(text) TO authenticated, service_role;

-- Global search window filter counts (Story 6.2.25 / G5.8, #570)
CREATE OR REPLACE FUNCTION public.fn_search_filter_counts()
RETURNS TABLE (
  kind text,
  value text,
  label text,
  song_count integer
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT
    'songbook'::text AS kind,
    sb.id AS value,
    COALESCE(NULLIF(btrim(sb.title), ''), NULLIF(btrim(sb.short_name), '')) AS label,
    COUNT(DISTINCT c.id)::integer AS song_count
  FROM public.songbooks sb
  JOIN public.song_version_sources svs ON svs.songbook_id = sb.id
  JOIN public.song_versions sv ON sv.id = svs.song_version_id
  JOIN public.compositions c ON c.id = sv.composition_id
  WHERE COALESCE(NULLIF(btrim(sb.title), ''), NULLIF(btrim(sb.short_name), '')) IS NOT NULL
  GROUP BY sb.id, sb.title, sb.short_name

  UNION ALL

  SELECT
    'language'::text AS kind,
    cat.slug AS value,
    cat.name AS label,
    COUNT(DISTINCT c.id)::integer AS song_count
  FROM public.categories cat
  JOIN public.categories parent ON parent.id = cat.parent_id
  JOIN public.song_category_map scm ON scm.category_id = cat.id
  JOIN public.compositions c ON c.id = scm.song_id
  WHERE (parent.slug = 'languages' OR parent.name = 'Languages')
    AND NULLIF(btrim(cat.slug), '') IS NOT NULL
    AND NULLIF(btrim(cat.name), '') IS NOT NULL
  GROUP BY cat.id, cat.slug, cat.name

  ORDER BY kind, label, value;
$$;

REVOKE ALL ON FUNCTION public.fn_search_filter_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_search_filter_counts() TO anon, authenticated, service_role;

-- Admin audit log and admin_set_user_role (Story 3.6.4, #277, migration 20261205100000_admin_set_user_role.sql)
-- Audit log -------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- 'role_changed' (this story); 'user_suspended' / 'user_reactivated' (Story 3.6.3).
  action text NOT NULL,
  -- role_changed: {"old_role": "...", "new_role": "..."}
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_log_target_created_idx
  ON public.admin_audit_log (target_user_id, created_at DESC);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.admin_audit_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_audit_log TO authenticated;

DROP POLICY IF EXISTS "Admins can read the audit log" ON public.admin_audit_log;
CREATE POLICY "Admins can read the audit log"
ON public.admin_audit_log FOR SELECT
TO authenticated
USING ((SELECT public.fn_is_admin()));

-- Role change -----------------------------------------------------------------------------
-- Returns true when the role changed, false when the user already had that role (nothing is
-- written then). Errors: 42501 not an admin; P0001 own role / last active admin; P0002 no such user.
CREATE OR REPLACE FUNCTION public.admin_set_user_role(target_user uuid, new_role public.user_role)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller uuid := auth.uid();
  old_role public.user_role;
  other_active_admins integer;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  -- Serialise role changes so two admins cannot demote each other at the same moment.
  -- Take the lock before the admin check: each later statement gets a fresh snapshot, so a
  -- caller demoted by a concurrent change is refused once that change commits.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;

  IF caller IS NULL OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can change roles' USING ERRCODE = '42501';
  END IF;

  IF target_user IS NULL OR new_role IS NULL THEN
    RAISE EXCEPTION 'A user and a role are required' USING ERRCODE = '22023';
  END IF;

  -- The legacy musician role is shown on old accounts but can no longer be assigned.
  IF new_role = 'musician' THEN
    RAISE EXCEPTION 'This role can no longer be assigned' USING ERRCODE = '22023';
  END IF;

  IF target_user = caller THEN
    RAISE EXCEPTION 'You cannot change your own role' USING ERRCODE = 'P0001';
  END IF;

  SELECT p.role INTO old_role FROM public.profiles p WHERE p.id = target_user FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002';
  END IF;

  IF old_role IS NOT DISTINCT FROM new_role THEN
    RETURN false;
  END IF;

  IF old_role = 'admin' AND new_role <> 'admin' THEN
    -- "Active" = not suspended. Read through to_jsonb so this also works before the
    -- profiles.status column of Story 3.6.3 exists.
    SELECT count(*) INTO other_active_admins
      FROM public.profiles p
     WHERE p.role = 'admin'
       AND p.id <> target_user
       AND coalesce(to_jsonb(p) ->> 'status', 'active') <> 'suspended';
    IF other_active_admins = 0 THEN
      RAISE EXCEPTION 'At least one active admin is required' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  UPDATE public.profiles SET role = new_role WHERE id = target_user;

  INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
  VALUES (
    caller,
    target_user,
    'role_changed',
    jsonb_build_object('old_role', old_role::text, 'new_role', new_role::text)
  );

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_role(uuid, public.user_role) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(uuid, public.user_role) TO authenticated;

-- 7. SEED DATA (Categories)
with groups as (
  insert into public.categories (name, slug, emoji)
  values ('The Elements', 'the-elements', '🌀'),
    ('Nature', 'nature', '🌿'),
    ('Languages', 'languages', '🗣️'),
    ('Lineage & Tradition', 'lineage-tradition', '🌳'),
    ('Medicine & Healing', 'medicine-healing', '🦅'),
    ('Spiritual Concepts', 'spiritual-concepts', '✨')
  returning id,
    name
)
insert into public.categories (name, slug, emoji, flavour_text, parent_id)
values -- THE ELEMENTS
  (
    'Water',
    'water',
    '💧',
    'Songs dedicated to the water element, rivers, and rain.',
    (
      select id
      from groups
      where name = 'The Elements'
    )
  ),
  (
    'Air',
    'air',
    '🌬️',
    'Songs for the wind, the breath, and the invisible spirit.',
    (
      select id
      from groups
      where name = 'The Elements'
    )
  ),
  (
    'Fire',
    'fire',
    '🔥',
    'Songs for the sacred fire, transformation, and warmth.',
    (
      select id
      from groups
      where name = 'The Elements'
    )
  ),
  (
    'Earth',
    'earth',
    '🌎',
    'Songs for Pachamama and the physical grounding of the earth.',
    (
      select id
      from groups
      where name = 'The Elements'
    )
  ),
  -- NATURE
  (
    'Animales',
    'animales',
    '🐾',
    'Songs dedicated to power animals like the Jaguar and Serpent.',
    (
      select id
      from groups
      where name = 'Nature'
    )
  ),
  (
    'Bird',
    'bird',
    '🦅',
    'Melodies for the winged ones, the Condor, and the Eagle.',
    (
      select id
      from groups
      where name = 'Nature'
    )
  ),
  (
    'Plantas',
    'plantas',
    '🍃',
    'Songs for specific master plants or general botanical spirits.',
    (
      select id
      from groups
      where name = 'Nature'
    )
  ),
  (
    'Moon',
    'moon',
    '🌙',
    'Songs for Mama Quilla and the cycles of the night.',
    (
      select id
      from groups
      where name = 'Nature'
    )
  ),
  (
    'Sun',
    'sun',
    '☀️',
    'Songs for Inti and the light of consciousness.',
    (
      select id
      from groups
      where name = 'Nature'
    )
  ),
  (
    'Mountain',
    'mountain',
    '🏔️',
    'Hymns for the Apus and the sacred heights.',
    (
      select id
      from groups
      where name = 'Nature'
    )
  ),
  (
    'Selva',
    'selva',
    '🌳',
    'Songs emerging from the heart of the jungle.',
    (
      select id
      from groups
      where name = 'Nature'
    )
  ),
  -- LANGUAGES
  (
    'Spanish',
    'spanish',
    '🇪🇸',
    'Songs written or sung in Spanish.',
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'English',
    'english',
    '🇬🇧',
    'Songs written or sung in English.',
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Quechua / Kichwa',
    'quechua-kichwa',
    '🏔️',
    'Traditional Andean songs in the native tongue.',
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Portuguese',
    'portuguese',
    '🇧🇷',
    'Hinos and songs from the Brazilian traditions.',
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Nahuatl',
    'nahuatl',
    '🏹',
    'Ancient songs from the Mexica and Mesoamerican traditions.',
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Huni Kuin',
    'huni-kuin',
    '🐍',
    'Sacred chants in the Hatxa Kuin language.',
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'German',
    'german',
    '🇩🇪',
    null,
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Belarusian',
    'belarusian',
    '🇧🇾',
    null,
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Croatian',
    'croatian',
    '🇭🇷',
    null,
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Italian',
    'italian',
    '🇮🇹',
    null,
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Lithuanian',
    'lithuanian',
    '🇱🇹',
    null,
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Russian',
    'russian',
    '🇷🇺',
    null,
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  (
    'Guaraní',
    'guarani',
    '🏹',
    null,
    (
      select id
      from groups
      where name = 'Languages'
    )
  ),
  -- LINEAGE & TRADITION
  (
    'Andean',
    'andean',
    '🧣',
    'Songs from the high mountains and Q''ero traditions.',
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Amazonian',
    'amazonian',
    '🏹',
    'Songs emerging from the Shipibo and Yawanawa lineages.',
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Native American',
    'native-american',
    '🪶',
    'Songs from Northern traditions and the Red Road.',
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Santo Daime',
    'santo-daime',
    '🌟',
    'Specific religious spiritual lineages from Brazil.',
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Traditional',
    'traditional',
    '📜',
    'Folk songs passed down through oral tradition.',
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Lakota',
    'lakota',
    '🪶',
    null,
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Sacred Pipe',
    'sacred-pipe',
    '💨',
    null,
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Temazcal',
    'temazcal',
    '⛺',
    null,
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Umbanda',
    'umbanda',
    '🌊',
    null,
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  (
    'Camino Rojo',
    'camino-rojo',
    '🔴',
    null,
    (
      select id
      from groups
      where name = 'Lineage & Tradition'
    )
  ),
  -- MEDICINE & HEALING
  (
    'Medicine Songs',
    'medicine-songs',
    '🧪',
    'The broad category for songs used in ceremony.',
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Icaros',
    'icaros',
    '🎶',
    'Healing chants used by maestros during plant ceremonies.',
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Healing / Limpieza',
    'healing-limpieza',
    '🌿',
    'Songs specifically for cleansing the energy field.',
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Protection',
    'protection',
    '🛡️',
    'Songs used to create a sacred container or ward off heavy energy.',
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Opening / Closing',
    'opening-closing',
    '🔑',
    'Songs used for the start or end of a ritual.',
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Ayahuasca',
    'ayahuasca',
    '🍵',
    null,
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Peyote',
    'peyote',
    '🌵',
    null,
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Rapé',
    'rape',
    '🌬️',
    null,
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'San Pedro',
    'san-pedro',
    '🌵',
    null,
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Santa Maria',
    'santa-maria',
    '🌿',
    null,
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  (
    'Tobacco',
    'tobacco',
    '🍂',
    null,
    (
      select id
      from groups
      where name = 'Medicine & Healing'
    )
  ),
  -- SPIRITUAL CONCEPTS
  (
    'Gratitude',
    'gratitude',
    '🙏',
    'Songs of thanks and deep appreciation.',
    (
      select id
      from groups
      where name = 'Spiritual Concepts'
    )
  ),
  (
    'Love / Heart',
    'love-heart',
    '💖',
    'Songs focused on opening the Anahata heart center.',
    (
      select id
      from groups
      where name = 'Spiritual Concepts'
    )
  ),
  (
    'Plegarias',
    'plegarias',
    '🕯️',
    'Devotional prayers and sacred invocations.',
    (
      select id
      from groups
      where name = 'Spiritual Concepts'
    )
  ),
  (
    'Vocalization',
    'vocalization',
    '🗣️',
    'Songs focusing on the power of pure voice and tone.',
    (
      select id
      from groups
      where name = 'Spiritual Concepts'
    )
  ),
  (
    'Women',
    'women',
    '♀️',
    'Songs celebrating the divine feminine and sisterhood.',
    (
      select id
      from groups
      where name = 'Spiritual Concepts'
    )
  );
-- 8. TEST DATA (Mock Users & Songs) - OPTIONAL
-- Run this section to populate the database with test users and songs for development.
-- 8.1 Insert Mock Users (Member, Musician, Admin)
INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at
  )
VALUES (
    '11111111-1111-1111-1111-111111111111',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'member@mock.com',
    '$2y$10$MockHashPassword............',
    now(),
    now(),
    now()
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'musician@mock.com',
    '$2y$10$MockHashPassword............',
    now(),
    now(),
    now()
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'admin@mock.com',
    '$2y$10$MockHashPassword............',
    now(),
    now(),
    now()
  ) ON CONFLICT (id) DO NOTHING;
-- 8.2 Insert Mock Profiles
INSERT INTO public.profiles (id, email, role)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'member@mock.com',
    'member'
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'musician@mock.com',
    'musician'
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'admin@mock.com',
    'admin'
  ) ON CONFLICT (id) DO
UPDATE
SET role = EXCLUDED.role;
-- 8.3 Update/Create Test Songs
-- Ensure 'Victory Song' exists, or create it if not present, then assign to Mock Member
DO $$ BEGIN IF EXISTS (
  SELECT 1
  FROM public.compositions
  WHERE title = 'Victory Song'
) THEN
UPDATE public.compositions
SET title = 'Victory Member Song',
  owner_id = '11111111-1111-1111-1111-111111111111'
WHERE title = 'Victory Song';
END IF;
END $$;
-- 9. Song flags (any version): compositions.has_chords / has_melody are derived in the database
-- (Story 7.1.1 / D1.1, #551; migrations 20261206150000_song_flags_rule.sql and 20261206150100_song_flags_trigger.sql).
-- The flags describe the whole song: true when ANY version has them. The rule mirrors lib/chordProParsing.ts
-- hasChords() and lib/songs/versionFlags.ts versionHasMelody() (parity: testing/unit/tests/lib/songs/songFlagsParity.test.ts):
--   melody = a YouTube / Spotify / SoundCloud link or a melody notation (non-empty);
--   chords = a bracketed chord token ("[Am]", "[C#m7/G#]", an alternative "[A7/C7]"; a bracketed label such as
--            "[Chorus]" is not a chord) or a chords-over-lyrics line (more than half of its tokens are chords,
--            alternatives of plain chords or "|"). Whitespace is the set JavaScript's \s and trim() use.

-- splitAlternativeChords(): "A7/C7" is two chords (play either); "C/E" is one chord with a bass note. Returns the
-- chords (at least two), or null. A bare note as the last part is the bass of the chord before it.
create or replace function public.fn_split_alternative_chords(token text) returns text[]
language plpgsql immutable
set search_path = ''
as $$
declare
  parts text[];
  n integer;
  last_part text;
begin
  if token is null or char_length(token) > 32 or strpos(token, '/') = 0 then
    return null;
  end if;
  parts := string_to_array(token, '/');
  n := cardinality(parts);
  if n < 2 then
    return null;
  end if;
  -- every part a plain chord: root, then chord-quality pieces only (the wider spelling of READABLE_CHORD)
  if exists (
    select 1 from unnest(parts) as p(part)
    where p.part !~ '^[A-G][#b♯♭]?(maj|min|mi|ma|dim|aug|alt|sus|add|m|M|Δ|\^|\+|-|−|°|ø|[0-9]|[#b♯♭(),]|/[0-9])*$'
  ) then
    return null;
  end if;
  last_part := parts[n];
  if last_part ~ '^[A-G][#b♯♭]?$' then
    parts := parts[1:n - 1];
    parts[n - 1] := parts[n - 1] || '/' || last_part;
  end if;
  if cardinality(parts) >= 2 then
    return parts;
  end if;
  return null;
end;
$$;

-- hasChords(): does this ChordPro text carry chords?
create or replace function public.fn_has_chords(content text) returns boolean
language sql immutable
set search_path = ''
as $$
  select exists (
    -- a bracketed chord or alternative; a bracketed label such as "[Chorus]" is not a chord
    select 1
    from regexp_matches(coalesce(content, ''), '\[([^\]\[]*)\]', 'g') as b(m)
    where b.m[1] ~ '^[A-G][#b]?(maj|min|dim|aug|sus|add|m|M|\+|-|°|ø|[0-9]|#|b|\(|\))*(/[A-G][#b]?)?$'
       or b.m[1] ~ '^[A-G][#b♯♭]?(m|min|maj|ma(?=[0-9])|dim|aug|sus|add)?[0-9]*(/[A-G][#b♯♭]?)?$'
       or public.fn_split_alternative_chords(b.m[1]) is not null
  )
  or exists (
    -- a chords-over-lyrics line
    select 1
    from regexp_split_to_table(coalesce(content, ''), E'\n') as raw(line)
    cross join lateral (
      select regexp_replace(raw.line, '^[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+|[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+$', '', 'g') as line
    ) as trimmed
    cross join lateral (
      select array(
        select tok
        from regexp_split_to_table(trimmed.line, '[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+') as t(tok)
        where tok <> '' and tok not like '(%' and tok not like '%)'
      ) as toks
    ) as r
    where trimmed.line <> ''
      and cardinality(r.toks) > 0
      and (
        select count(*) from unnest(r.toks) as x(tok)
        where x.tok ~ '^[A-G][#b♯♭]?(m|min|maj|ma(?=[0-9])|dim|aug|sus|add)?[0-9]*(/[A-G][#b♯♭]?)?$'
           or x.tok = '|'
           or coalesce((
                select bool_and(part ~ '^[A-G][#b♯♭]?(m|min|maj|ma(?=[0-9])|dim|aug|sus|add)?[0-9]*(/[A-G][#b♯♭]?)?$')
                from unnest(public.fn_split_alternative_chords(x.tok)) as a(part)
              ), false)
      ) > cardinality(r.toks) * 0.5
  );
$$;

-- versionHasMelody(): a reference link or a melody notation.
create or replace function public.fn_version_has_melody(
  youtube_url text, spotify_url text, soundcloud_url text, melody_notation text
) returns boolean
language sql immutable
set search_path = ''
as $$
  select coalesce(youtube_url, '') <> '' or coalesce(spotify_url, '') <> ''
      or coalesce(soundcloud_url, '') <> '' or coalesce(melody_notation, '') <> '';
$$;

-- The pure rule helpers run only inside the owner's functions below (no client calls them). fn_has_chords costs
-- CPU on bracket-heavy input, so they are no public RPCs. (Revoked here, not in the rule migration, which PGlite
-- loads without these roles.)
revoke all on function public.fn_has_chords(text) from public, anon, authenticated;
revoke all on function public.fn_split_alternative_chords(text) from public, anon, authenticated;
revoke all on function public.fn_version_has_melody(text, text, text, text) from public, anon, authenticated;

-- One song's flags: true when ANY version has chords / a melody (false for a song without versions).
create or replace function public.fn_song_flags(p_composition_id uuid, out has_chords boolean, out has_melody boolean)
language sql
stable
set search_path = ''
as $$
  select coalesce(bool_or(public.fn_has_chords(v.content_chordpro)), false),
         coalesce(bool_or(public.fn_version_has_melody(v.youtube_url, v.spotify_url, v.soundcloud_url,
                                                       v.melody_notation)), false)
    from public.song_versions v
   where v.composition_id = p_composition_id;
$$;
revoke all on function public.fn_song_flags(uuid) from public, anon, authenticated, service_role;

-- Recompute one song's stored flags. Writes only when a flag differs.
-- Lock the song row first, then compute in a new statement: two transactions writing two versions of one song
-- recompute one after the other, and under READ COMMITTED the second one's next statement sees the first one's
-- committed versions. Computing first and locking only on a change would let a "nothing changes" recompute miss
-- the other transaction's write (stale flags). FOR NO KEY UPDATE, not FOR UPDATE: the version's foreign key takes
-- FOR KEY SHARE on the song, which FOR UPDATE would conflict with (deadlock).
create or replace function public.fn_recompute_song_flags(p_composition_id uuid) returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.compositions where id = p_composition_id for no key update;
  update public.compositions c
     set has_chords = f.has_chords,
         has_melody = f.has_melody
    from public.fn_song_flags(p_composition_id) as f
   where c.id = p_composition_id
     and (c.has_chords is distinct from f.has_chords or c.has_melody is distinct from f.has_melody);
end;
$$;
revoke all on function public.fn_recompute_song_flags(uuid) from public, anon, authenticated, service_role;

-- The flags are derived, never written: an insert or a write of the flags (an older client, an import) gets the
-- values the versions give. SECURITY DEFINER, so the versions count even where row-level security would hide one.
create or replace function public.fn_derive_song_flags() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select f.has_chords, f.has_melody into new.has_chords, new.has_melody
    from public.fn_song_flags(new.id) as f;
  return new;
end;
$$;
revoke all on function public.fn_derive_song_flags() from public, anon, authenticated, service_role;

drop trigger if exists trg_derive_song_flags on public.compositions;
create trigger trg_derive_song_flags
before insert or update of has_chords, has_melody on public.compositions
for each row execute function public.fn_derive_song_flags();

-- SECURITY DEFINER: the person who saves a version may not own the song (a contributor's version on someone
-- else's song), and row-level security would then silently skip the song's update.
create or replace function public.fn_sync_song_flags() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.fn_recompute_song_flags(new.composition_id);
  elsif tg_op = 'UPDATE' and new.composition_id is distinct from old.composition_id then
    -- A move: both songs, in id order, so two opposite moves lock the songs in the same order (no deadlock).
    perform public.fn_recompute_song_flags(least(old.composition_id, new.composition_id));
    perform public.fn_recompute_song_flags(greatest(old.composition_id, new.composition_id));
  else
    perform public.fn_recompute_song_flags(old.composition_id);
  end if;
  return null;
end;
$$;
revoke all on function public.fn_sync_song_flags() from public, anon, authenticated, service_role;

drop trigger if exists trg_sync_song_flags on public.song_versions;
create trigger trg_sync_song_flags
after insert or delete or update of composition_id, content_chordpro, youtube_url, spotify_url, soundcloud_url, melody_notation
on public.song_versions
for each row execute function public.fn_sync_song_flags();

-- Recompute every song once: the versions inserted above this section predate the trigger.
select public.fn_recompute_song_flags(c.id) from public.compositions c;

-- =====================================================================================
-- SUSPEND AND REACTIVATE USERS (v3.20, Story 3.6.3, migration 20261205110000_suspend_reactivate_users.sql).
-- Run after the profiles table, the profile guards and fn_is_admin above.
-- =====================================================================================

-- 1. Status columns -----------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS suspended_at timestamptz,
  ADD COLUMN IF NOT EXISTS suspended_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS suspension_reason text;

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_status_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_status_check CHECK (status IN ('active', 'suspended'));

-- 2. Audit log (same definition as migration 20261205100000_admin_set_user_role.sql) -------------
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- 'role_changed' (Story 3.6.4); 'user_suspended' / 'user_reactivated' (Story 3.6.3).
  action text NOT NULL,
  -- role_changed: {"old_role": "...", "new_role": "..."}; user_suspended: {"reason": "..."}
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_log_target_created_idx
  ON public.admin_audit_log (target_user_id, created_at DESC);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_audit_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_audit_log TO authenticated;

DROP POLICY IF EXISTS "Admins can read the audit log" ON public.admin_audit_log;
CREATE POLICY "Admins can read the audit log"
ON public.admin_audit_log FOR SELECT
TO authenticated
USING ((SELECT public.fn_is_admin()));

-- 5. A suspended admin is no admin (CREATE OR REPLACE keeps the grants) -------------------------
CREATE OR REPLACE FUNCTION public.fn_is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public;

-- 4a. The status fields change only through fn_admin_set_user_suspension --------------------------
-- A separate trigger (not fn_guard_profile_fields) so the two stories stay independent.
CREATE OR REPLACE FUNCTION public.fn_guard_profile_suspension()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  -- API callers run as anon or authenticated. Every other role is a trusted context
  -- (the SECURITY DEFINER function runs as its owner).
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status
    OR NEW.suspended_at IS DISTINCT FROM OLD.suspended_at
    OR NEW.suspended_by IS DISTINCT FROM OLD.suspended_by
    OR NEW.suspension_reason IS DISTINCT FROM OLD.suspension_reason
  THEN
    RAISE EXCEPTION 'This profile field cannot be changed' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_profile_suspension() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_profile_suspension ON public.profiles;
CREATE TRIGGER trg_guard_profile_suspension
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_profile_suspension();

-- 4b. At least one active admin, for every path (also service_role and plain SQL) ----------------
CREATE OR REPLACE FUNCTION public.fn_guard_last_active_admin()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF OLD.role = 'admin' AND OLD.status = 'active'
    AND NOT coalesce(NEW.role = 'admin' AND NEW.status = 'active', false)
  THEN
    -- Serialise, so two admins cannot take each other out at the same moment. Same lock as
    -- admin_set_user_role (Story 3.6.4): a role change and a suspension never race each other.
    PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.role = 'admin' AND p.status = 'active' AND p.id <> OLD.id
    ) THEN
      RAISE EXCEPTION 'At least one active admin is required'
        USING ERRCODE = 'P0001', HINT = 'last_admin';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_last_active_admin() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_last_active_admin ON public.profiles;
CREATE TRIGGER trg_guard_last_active_admin
BEFORE UPDATE OF role, status ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_last_active_admin();

-- 3. Suspend / reactivate -----------------------------------------------------------------------
-- Errors (the `hint` is a stable code the app maps to a message):
--   42501 not_admin | self;  P0001 last_admin | already_suspended | not_suspended | reason_required;
--   P0002 not_found.
-- Reactivation returns the prior suspension metadata so a failed Auth unban can restore it.
CREATE OR REPLACE FUNCTION public.fn_admin_set_user_suspension(
  p_target uuid,
  p_suspend boolean,
  p_reason text DEFAULT NULL,
  p_rollback boolean DEFAULT false,
  p_previous_suspension jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller uuid := auth.uid();
  v_status text;
  v_suspended_at timestamptz;
  v_suspended_by uuid;
  v_suspension_reason text;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_previous_suspension jsonb;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'not_admin';
  END IF;
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF v_caller IS NULL OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can suspend or reactivate users'
      USING ERRCODE = '42501', HINT = 'not_admin';
  END IF;

  IF p_target IS NULL THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;

  IF p_suspend AND p_target = v_caller THEN
    RAISE EXCEPTION 'You cannot suspend your own account'
      USING ERRCODE = '42501', HINT = 'self';
  END IF;

  IF v_reason IS NOT NULL AND char_length(v_reason) > 500 THEN
    RAISE EXCEPTION 'The reason is too long' USING ERRCODE = 'P0001', HINT = 'reason_required';
  END IF;
  IF p_suspend AND v_reason IS NULL THEN
    RAISE EXCEPTION 'A reason is required' USING ERRCODE = 'P0001', HINT = 'reason_required';
  END IF;

  IF p_rollback AND p_suspend AND (
    p_previous_suspension IS NULL
    OR jsonb_typeof(p_previous_suspension) <> 'object'
    OR NOT (
      p_previous_suspension ? 'suspended_at'
      AND p_previous_suspension ? 'suspended_by'
      AND p_previous_suspension ? 'suspension_reason'
    )
    OR nullif(p_previous_suspension->>'suspended_at', '') IS NULL
  ) THEN
    RAISE EXCEPTION 'Previous suspension metadata is required for rollback'
      USING ERRCODE = '22023';
  END IF;

  -- Same lock as admin_set_user_role, taken before any row lock: the "at least one active admin" check
  -- (trigger fn_guard_last_active_admin, inside the UPDATE below) and the update are one transaction.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

  SELECT p.status, p.suspended_at, p.suspended_by, p.suspension_reason
    INTO v_status, v_suspended_at, v_suspended_by, v_suspension_reason
    FROM public.profiles p
   WHERE p.id = p_target
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;

  v_previous_suspension := jsonb_build_object(
    'suspended_at', v_suspended_at,
    'suspended_by', v_suspended_by,
    'suspension_reason', v_suspension_reason
  );

  IF p_suspend THEN
    IF v_status = 'suspended' THEN
      RAISE EXCEPTION 'This user is already suspended'
        USING ERRCODE = 'P0001', HINT = 'already_suspended';
    END IF;

    UPDATE public.profiles
       SET status = 'suspended',
           suspended_at = CASE
             WHEN p_rollback THEN (p_previous_suspension->>'suspended_at')::timestamptz
             ELSE now()
           END,
           suspended_by = CASE
             WHEN p_rollback THEN nullif(p_previous_suspension->>'suspended_by', '')::uuid
             ELSE v_caller
           END,
           suspension_reason = CASE
             WHEN p_rollback THEN p_previous_suspension->>'suspension_reason'
             ELSE v_reason
           END
     WHERE id = p_target;

    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (
      v_caller,
      p_target,
      'user_suspended',
      CASE
        WHEN p_rollback THEN jsonb_build_object(
          'reason', p_previous_suspension->>'suspension_reason',
          'rollback_reason', v_reason
        )
        ELSE jsonb_build_object('reason', v_reason)
      END
    );
  ELSE
    IF v_status <> 'suspended' THEN
      RAISE EXCEPTION 'This user is not suspended'
        USING ERRCODE = 'P0001', HINT = 'not_suspended';
    END IF;

    UPDATE public.profiles
       SET status = 'active',
           suspended_at = NULL,
           suspended_by = NULL,
           suspension_reason = NULL
     WHERE id = p_target;

    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (
      v_caller,
      p_target,
      'user_reactivated',
      CASE WHEN v_reason IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('reason', v_reason) END
    );
  END IF;

  RETURN v_previous_suspension;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_admin_set_user_suspension(uuid, boolean, text, boolean, jsonb)
  FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_admin_set_user_suspension(uuid, boolean, text, boolean, jsonb) TO authenticated;

-- 6. Suspended users cannot write ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_is_suspended()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.status = 'suspended'
  );
$$;

REVOKE ALL ON FUNCTION public.fn_is_suspended() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_is_suspended() TO anon, authenticated, service_role;

-- Adds the three restrictive policies to one table (idempotent). Call it for every new table with RLS.
CREATE OR REPLACE FUNCTION public.fn_suspension_write_guard_policies(p_table regclass)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  EXECUTE format('DROP POLICY IF EXISTS "Suspended accounts cannot insert" ON %s', p_table);
  EXECUTE format('DROP POLICY IF EXISTS "Suspended accounts cannot update" ON %s', p_table);
  EXECUTE format('DROP POLICY IF EXISTS "Suspended accounts cannot delete" ON %s', p_table);
  EXECUTE format(
    'CREATE POLICY "Suspended accounts cannot insert" ON %s AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT (SELECT public.fn_is_suspended()))',
    p_table);
  EXECUTE format(
    'CREATE POLICY "Suspended accounts cannot update" ON %s AS RESTRICTIVE FOR UPDATE TO authenticated USING (NOT (SELECT public.fn_is_suspended())) WITH CHECK (NOT (SELECT public.fn_is_suspended()))',
    p_table);
  EXECUTE format(
    'CREATE POLICY "Suspended accounts cannot delete" ON %s AS RESTRICTIVE FOR DELETE TO authenticated USING (NOT (SELECT public.fn_is_suspended()))',
    p_table);
END;
$$;

REVOKE ALL ON FUNCTION public.fn_suspension_write_guard_policies(regclass) FROM PUBLIC, anon, authenticated;

-- Story 8.1.1 / #707: personal access token metadata. The plaintext token is
-- returned once by the SECURITY DEFINER creator function and is never stored.
CREATE TABLE IF NOT EXISTS public.personal_access_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  token_prefix text NOT NULL,
  scopes text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_used_at timestamptz,
  revoked_at timestamptz,
  CONSTRAINT personal_access_tokens_name_not_empty CHECK (char_length(btrim(name)) > 0),
  CONSTRAINT personal_access_tokens_scopes_valid CHECK (
    cardinality(scopes) > 0
    AND scopes <@ ARRAY['songs:read','library:read','library:write','songs:write']::text[]
  ),
  CONSTRAINT personal_access_tokens_expires_after_created CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS personal_access_tokens_owner_active_idx
  ON public.personal_access_tokens(owner_id, expires_at)
  WHERE revoked_at IS NULL;
ALTER TABLE public.personal_access_tokens ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Members read their own personal access tokens" ON public.personal_access_tokens;
CREATE POLICY "Members read their own personal access tokens"
  ON public.personal_access_tokens FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Admins read every personal access token" ON public.personal_access_tokens;
CREATE POLICY "Admins read every personal access token"
  ON public.personal_access_tokens FOR SELECT TO authenticated
  USING ((SELECT public.fn_is_admin()));
DROP POLICY IF EXISTS "Members revoke their own personal access tokens" ON public.personal_access_tokens;
CREATE POLICY "Members revoke their own personal access tokens"
  ON public.personal_access_tokens FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Admins revoke every personal access token" ON public.personal_access_tokens;
CREATE POLICY "Admins revoke every personal access token"
  ON public.personal_access_tokens FOR UPDATE TO authenticated
  USING ((SELECT public.fn_is_admin()))
  WITH CHECK ((SELECT public.fn_is_admin()));
SELECT public.fn_suspension_write_guard_policies('public.personal_access_tokens');
REVOKE ALL ON TABLE public.personal_access_tokens FROM anon, authenticated, service_role;
GRANT SELECT (id, owner_id, name, token_prefix, scopes, created_at, expires_at, last_used_at, revoked_at)
  ON public.personal_access_tokens TO authenticated;
GRANT UPDATE (revoked_at) ON public.personal_access_tokens TO authenticated;
GRANT ALL ON TABLE public.personal_access_tokens TO service_role;

-- Issue #801, migration 20261206160000_pat_revocation_write_once.sql: revoking a personal access token is write-once and timed by the server.
-- The column grant on revoked_at (#707) only limits which column the API may write, not the value.
-- The trigger fires only when revoked_at changes, so server bookkeeping (last_used_at) is untouched.
CREATE OR REPLACE FUNCTION public.fn_pat_revocation_write_once()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF OLD.revoked_at IS NOT NULL THEN
    RAISE EXCEPTION 'Revocation of a personal access token is final'
      USING ERRCODE = '42501', HINT = 'revocation_is_final';
  END IF;
  NEW.revoked_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_pat_revocation_write_once ON public.personal_access_tokens;
CREATE TRIGGER trg_pat_revocation_write_once
  BEFORE UPDATE ON public.personal_access_tokens
  FOR EACH ROW
  WHEN (NEW.revoked_at IS DISTINCT FROM OLD.revoked_at)
  EXECUTE FUNCTION public.fn_pat_revocation_write_once();

CREATE OR REPLACE FUNCTION public.fn_create_pat(
  p_name text,
  p_scopes text[],
  p_expires_in_days integer
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller uuid := auth.uid();
  v_name text := nullif(btrim(coalesce(p_name, '')), '');
  v_status text;
  v_alphabet text := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  v_random bytea;
  v_plain_token text := 'sfs_pat_';
  v_hash text;
  v_prefix text;
  v_i integer;
  v_active_count integer;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT p.status::text
    INTO v_status
    FROM public.profiles p
   WHERE p.id = v_caller;

  IF NOT FOUND OR v_status IS DISTINCT FROM 'active' OR public.fn_is_suspended() THEN
    RAISE EXCEPTION 'Suspended or inactive accounts cannot create personal access tokens'
      USING ERRCODE = '42501', HINT = 'account_not_active';
  END IF;

  IF v_name IS NULL OR char_length(v_name) > 100 THEN
    RAISE EXCEPTION 'Token name must contain 1 to 100 characters'
      USING ERRCODE = '22023';
  END IF;

  IF p_scopes IS NULL
     OR cardinality(p_scopes) = 0
     OR NOT (p_scopes <@ ARRAY[
       'songs:read',
       'library:read',
       'library:write',
       'songs:write'
     ]::text[])
  THEN
    RAISE EXCEPTION 'Token scopes contain an unknown or empty scope'
      USING ERRCODE = '22023';
  END IF;

  IF p_expires_in_days IS NULL
     OR p_expires_in_days < 1
     OR p_expires_in_days > 365
  THEN
    RAISE EXCEPTION 'Token expiry must be between 1 and 365 days'
      USING ERRCODE = '22023';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('public.personal_access_tokens:' || v_caller::text));

  SELECT count(*)::integer
    INTO v_active_count
    FROM public.personal_access_tokens
   WHERE owner_id = v_caller
     AND revoked_at IS NULL
     AND expires_at > now();

  IF v_active_count >= 10 THEN
    RAISE EXCEPTION 'Maximum of 10 active personal access tokens'
      USING ERRCODE = 'P0001', HINT = 'active_token_limit';
  END IF;

  v_random := extensions.gen_random_bytes(48);
  FOR v_i IN 0..47 LOOP
    v_plain_token := v_plain_token || substring(
      v_alphabet,
      (get_byte(v_random, v_i) % 62) + 1,
      1
    );
  END LOOP;

  v_hash := encode(extensions.digest(v_plain_token, 'sha256'), 'hex');
  v_prefix := substring(v_plain_token FROM 1 FOR 16);

  INSERT INTO public.personal_access_tokens (
    owner_id,
    name,
    token_hash,
    token_prefix,
    scopes,
    expires_at
  ) VALUES (
    v_caller,
    v_name,
    v_hash,
    v_prefix,
    p_scopes,
    now() + make_interval(days => p_expires_in_days)
  );

  RETURN v_plain_token;
END;
$$;
REVOKE ALL ON FUNCTION public.fn_create_pat(text,text[],integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_create_pat(text,text[],integer) TO authenticated;

-- Story 8.1.3 / #709 (migration 20261206120000_pat_token_resolution.sql): the app server resolves a
-- token hash to its owner and scopes with the service role; revoked, expired, suspended or banned -> nothing.
-- A successful lookup records last_used_at, at most once per minute per token.
CREATE OR REPLACE FUNCTION public.fn_resolve_pat(p_token_hash text)
RETURNS TABLE (token_id uuid, owner_id uuid, scopes text[])
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_token_id uuid;
  v_owner_id uuid;
  v_scopes text[];
  v_last_used_at timestamptz;
BEGIN
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN;
  END IF;

  SELECT t.id, t.owner_id, t.scopes, t.last_used_at
    INTO v_token_id, v_owner_id, v_scopes, v_last_used_at
    FROM public.personal_access_tokens t
    JOIN public.profiles p ON p.id = t.owner_id
    JOIN auth.users u ON u.id = t.owner_id
   WHERE t.token_hash = p_token_hash
     AND t.revoked_at IS NULL
     AND t.expires_at > now()
     AND p.status = 'active'
     AND u.deleted_at IS NULL
     AND (u.banned_until IS NULL OR u.banned_until <= now());

  IF NOT FOUND THEN
    RETURN;
  END IF;

  -- Record the use at most once per minute per token, so a busy client does not write a row
  -- on every request.
  IF v_last_used_at IS NULL OR v_last_used_at < now() - interval '1 minute' THEN
    UPDATE public.personal_access_tokens t
       SET last_used_at = now()
     WHERE t.id = v_token_id;
  END IF;

  token_id := v_token_id;
  owner_id := v_owner_id;
  scopes := v_scopes;
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_resolve_pat(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_resolve_pat(text) TO service_role;

-- Story 8.1.3 / #709 (migration 20261206120100_pat_session_guards.sql): a JWT with the claim sfs_pat is a
-- personal access token session. Sensitive functions call fn_refuse_pat_session() first (role changes,
-- suspensions, catalog-edit export/clear, fn_create_pat); token sessions cannot read or change token rows.
CREATE OR REPLACE FUNCTION public.fn_is_pat_session()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT coalesce((SELECT auth.jwt()) ? 'sfs_pat', false);
$$;

REVOKE ALL ON FUNCTION public.fn_is_pat_session() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_is_pat_session() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.fn_refuse_pat_session()
RETURNS void
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
BEGIN
  IF public.fn_is_pat_session() THEN
    RAISE EXCEPTION 'Not allowed with a personal access token'
      USING ERRCODE = '42501', HINT = 'pat_session_refused';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_refuse_pat_session() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_refuse_pat_session() TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Token sessions cannot use personal access tokens" ON public.personal_access_tokens;
CREATE POLICY "Token sessions cannot use personal access tokens"
  ON public.personal_access_tokens
  AS RESTRICTIVE
  FOR ALL TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));

-- Story 8.1.3 / #822 (migration 20261207000000_pat_catalog_write_guard.sql): in the catalog a token session has no
-- more rights than a plain member, and it never deletes a song or a version. Restrictive, writes only; true
-- for a session without the sfs_pat claim.
-- Translations, songbooks and songbook sources: only admins write them, so a token session never does.
DROP POLICY IF EXISTS "Token sessions cannot insert translations" ON public.song_translations;
CREATE POLICY "Token sessions cannot insert translations" ON public.song_translations
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot update translations" ON public.song_translations;
CREATE POLICY "Token sessions cannot update translations" ON public.song_translations
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete translations" ON public.song_translations;
CREATE POLICY "Token sessions cannot delete translations" ON public.song_translations
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

DROP POLICY IF EXISTS "Token sessions cannot insert songbooks" ON public.songbooks;
CREATE POLICY "Token sessions cannot insert songbooks" ON public.songbooks
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot update songbooks" ON public.songbooks;
CREATE POLICY "Token sessions cannot update songbooks" ON public.songbooks
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete songbooks" ON public.songbooks;
CREATE POLICY "Token sessions cannot delete songbooks" ON public.songbooks
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

DROP POLICY IF EXISTS "Token sessions cannot insert version sources" ON public.song_version_sources;
CREATE POLICY "Token sessions cannot insert version sources" ON public.song_version_sources
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot update version sources" ON public.song_version_sources;
CREATE POLICY "Token sessions cannot update version sources" ON public.song_version_sources
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete version sources" ON public.song_version_sources;
CREATE POLICY "Token sessions cannot delete version sources" ON public.song_version_sources
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

-- Songs: a token session writes its owner's songs only (an admin's right to every song does not count), and it
-- never deletes a song: no token tool deletes (Epic 8.1), and a delete takes other members' playlist items and
-- recordings with it.
DROP POLICY IF EXISTS "Token sessions insert only own songs" ON public.compositions;
CREATE POLICY "Token sessions insert only own songs" ON public.compositions
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Token sessions update only own songs" ON public.compositions;
CREATE POLICY "Token sessions update only own songs" ON public.compositions
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR owner_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Token sessions cannot delete songs" ON public.compositions;
CREATE POLICY "Token sessions cannot delete songs" ON public.compositions
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

-- Versions: the same. A version goes on a song of the token's owner; a contributor still changes their own version.
DROP POLICY IF EXISTS "Token sessions insert versions only on own songs" ON public.song_versions;
CREATE POLICY "Token sessions insert versions only on own songs" ON public.song_versions
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    NOT (SELECT public.fn_is_pat_session())
    OR EXISTS (
      SELECT 1 FROM public.compositions c
      WHERE c.id = song_versions.composition_id AND c.owner_id = (SELECT auth.uid())
    )
  );
DROP POLICY IF EXISTS "Token sessions update only own versions" ON public.song_versions;
CREATE POLICY "Token sessions update only own versions" ON public.song_versions
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()) OR contributor_id = (SELECT auth.uid()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()) OR contributor_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Token sessions cannot delete versions" ON public.song_versions;
CREATE POLICY "Token sessions cannot delete versions" ON public.song_versions
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));

-- Category links of a song: on the owner's songs only. There is no update policy on this table.
DROP POLICY IF EXISTS "Token sessions add categories only to own songs" ON public.song_category_map;
CREATE POLICY "Token sessions add categories only to own songs" ON public.song_category_map
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    NOT (SELECT public.fn_is_pat_session())
    OR EXISTS (
      SELECT 1 FROM public.compositions c
      WHERE c.id = song_category_map.song_id AND c.owner_id = (SELECT auth.uid())
    )
  );
DROP POLICY IF EXISTS "Token sessions remove categories only from own songs" ON public.song_category_map;
CREATE POLICY "Token sessions remove categories only from own songs" ON public.song_category_map
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (
    NOT (SELECT public.fn_is_pat_session())
    OR EXISTS (
      SELECT 1 FROM public.compositions c
      WHERE c.id = song_category_map.song_id AND c.owner_id = (SELECT auth.uid())
    )
  );

-- Categories: admins curate them in the browser. What every member may add stays open: the group "Artists" and an
-- artist in it, the same condition as "Users can add artist categories" (a new song creates its artists).
DROP POLICY IF EXISTS "Token sessions insert only artist categories" ON public.categories;
CREATE POLICY "Token sessions insert only artist categories" ON public.categories
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    NOT (SELECT public.fn_is_pat_session())
    OR (parent_id IS NULL AND slug = 'artists' AND name = 'Artists')
    OR (slug LIKE 'artist-%' AND parent_id = (SELECT c.id FROM public.categories c WHERE c.slug = 'artists'))
  );
DROP POLICY IF EXISTS "Token sessions cannot update categories" ON public.categories;
CREATE POLICY "Token sessions cannot update categories" ON public.categories
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
DROP POLICY IF EXISTS "Token sessions cannot delete categories" ON public.categories;
CREATE POLICY "Token sessions cannot delete categories" ON public.categories
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()));
-- End of #822 policies.

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT c.oid::regclass AS tbl
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity
  LOOP
    PERFORM public.fn_suspension_write_guard_policies(t.tbl);
  END LOOP;

  PERFORM public.fn_suspension_write_guard_policies('storage.objects'::regclass);
END;
$$;

-- Story 3.6.2 (#275), migration 20261205120000_admin_invite_users.sql: audit trail of admin actions on users.
create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  target_user_id uuid references public.profiles(id) on delete set null,
  -- 'role_changed', 'user_suspended', 'user_reactivated', 'user_invited', 'user_created'
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_log_target_created_idx on public.admin_audit_log (target_user_id, created_at desc);
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from public, anon, authenticated;
grant select on public.admin_audit_log to authenticated;
grant all on public.admin_audit_log to service_role;
drop policy if exists "Admins can read the audit log" on public.admin_audit_log;
create policy "Admins can read the audit log" on public.admin_audit_log
  for select to authenticated using ((select public.fn_is_admin()));

-- Supabase API roles need privileges on public application tables; RLS remains
-- the authorization boundary. Sensitive tables keep their explicit revocations.
grant usage on schema public to anon, authenticated, service_role;

grant select on public.compositions, public.song_versions,
  public.categories, public.song_category_map,
  public.playlists, public.playlist_items,
  public.songbooks, public.song_version_sources, public.song_translations,
  public.composition_redirects
to anon, authenticated, service_role;

grant insert, update, delete on
  public.compositions,
  public.categories, public.song_category_map,
  public.playlist_items,
  public.songbooks, public.song_version_sources, public.song_translations
to authenticated, service_role;

grant insert, delete on public.playlists to authenticated, service_role;
revoke update on public.playlists from anon, authenticated, service_role;
grant update (title, description, is_public) on public.playlists to authenticated;

grant insert, delete on public.song_versions to authenticated, service_role;
revoke update on public.song_versions from anon, authenticated, service_role;
grant update (
  version_name,
  content_chordpro,
  melody_notation,
  key,
  capo,
  tuning,
  soundcloud_url,
  youtube_url,
  spotify_url,
  beats,
  song_note,
  version_kind
) on public.song_versions to authenticated;

grant select on public.profiles to authenticated, service_role;
grant select (id, role) on public.profiles to anon;
grant update on public.profiles to authenticated;
revoke update (role, email) on public.profiles from authenticated;
grant all privileges on public.profiles to service_role;
grant select on public.recording_shares to anon, authenticated, service_role;
grant select on public.user_recordings to service_role;
revoke select (singer_email) on public.user_recordings from anon, authenticated;
grant insert on public.song_views to authenticated;
revoke update (composition_id) on public.song_versions from anon, authenticated, service_role;
grant all privileges on public.song_versions to service_role;

-- Story 3.6.7 (#674), migration 20261206220000_invite_credited_singer.sql: invite a credited singer by e-mail.
--
-- An owner who credits a singer with an e-mail address that has no account makes the app send ONE
-- invitation e-mail (the app sends it itself; no account is created for the stranger). This migration
-- holds the record of invitations and the narrow functions that decide, atomically, whether one may go out.
-- The mail itself is sent by trusted server code (lib/singers/singerInvite.ts, secret-key client).
--
-- The record `singer_invitations` is private: nobody reaches it through the API (no grants and no permissive
-- policy, not even for the server role; the only policies are the restrictive suspension guards); only the SECURITY DEFINER functions below read and write it. It stores who
-- invited, which address (trimmed, lower-case), for which take and when. Addresses are never logged.

CREATE TABLE IF NOT EXISTS public.singer_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- An account that is deleted takes the invitations it made with it.
  inviter_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  recording_id uuid REFERENCES public.user_recordings(id) ON DELETE SET NULL,
  email_norm text NOT NULL,
  -- The mailbox without a "+tag" (user+1@x and user+2@x are one mailbox): what the 30-day rule compares.
  -- Sending and the member lookup always use the exact address in email_norm.
  email_key text GENERATED ALWAYS AS (regexp_replace(email_norm, '\+[^@]*@', '@')) STORED,
  -- reserved: the mail is being sent, or how it ended is unknown (it blocks the address like a sent one);
  -- sent / failed: the outcome (failed = the server refused it or was never reached); skipped: no mail is configured.
  status text NOT NULL CHECK (status IN ('reserved', 'sent', 'failed', 'linked', 'suppressed', 'skipped')),
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_singer_invitations_email ON public.singer_invitations (email_norm, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_singer_invitations_email_key ON public.singer_invitations (email_key, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_singer_invitations_inviter ON public.singer_invitations (inviter_id, created_at DESC);
-- Deleting a take sets recording_id to null: without an index that would scan the whole table.
CREATE INDEX IF NOT EXISTS idx_singer_invitations_recording ON public.singer_invitations (recording_id) WHERE recording_id IS NOT NULL;

ALTER TABLE public.singer_invitations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.singer_invitations FROM PUBLIC, anon, authenticated, service_role;
SELECT public.fn_suspension_write_guard_policies('public.singer_invitations');

-- When an account is deleted, the records about that person's address go too (the ones they made go through
-- the foreign key above). It runs after the profile is deleted and must never stop the deletion: a failure is
-- only reported as a warning, without the address.
CREATE OR REPLACE FUNCTION public.fn_forget_singer_invitations()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF OLD.email IS NOT NULL THEN
    BEGIN
      DELETE FROM public.singer_invitations
       WHERE email_key = regexp_replace(lower(btrim(OLD.email)), '\+[^@]*@', '@');
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'fn_forget_singer_invitations: clean-up failed (SQLSTATE %)', SQLSTATE;
    END;
  END IF;
  RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_forget_singer_invitations() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_forget_singer_invitations ON public.profiles;
CREATE TRIGGER trg_forget_singer_invitations
  AFTER DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.fn_forget_singer_invitations();

-- Decides what saving a singer's address on a take leads to, and records it. Internal: trusted server
-- code (service_role) only, with the caller's id taken from the verified session, never from the browser.
-- Returns jsonb: {outcome, ...}. `p_can_send` is false when the app has no mail or no site address
-- configured; then nothing is recorded as an invitation.
CREATE OR REPLACE FUNCTION public.fn_process_singer_invite(p_user_id uuid, p_recording_id uuid, p_can_send boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  c_retry_window constant interval := interval '30 days';
  c_daily_limit constant integer := 5;
  v_email text;
  v_key text;
  v_profile uuid;
  v_composition_title text;
  v_owner_name text;
  v_member uuid;
  v_linked boolean;
  v_suspended boolean;
  v_id uuid;
BEGIN
  IF p_user_id IS NULL OR p_recording_id IS NULL THEN
    RETURN jsonb_build_object('outcome', 'none');
  END IF;

  IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user_id AND p.status = 'suspended') THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;

  -- Requests of one member are handled one after the other, and so are requests for one address, so the
  -- limits hold when several arrive at the same moment (a counter that is read and then written would let
  -- them all through). Fixed order: member first, address second, so two requests can never wait for
  -- each other. The locks are released at the end of the transaction.
  PERFORM pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.member:' || p_user_id::text, 0));

  -- An address is not kept for ever: the 30-day rule needs a month, so a record older than a year goes.
  DELETE FROM public.singer_invitations WHERE created_at < now() - interval '1 year';

  SELECT nullif(lower(btrim(ur.singer_email)), ''), ur.singer_profile_id, c.title
    INTO v_email, v_profile, v_composition_title
    FROM public.user_recordings ur
    LEFT JOIN public.song_versions sv ON sv.id = ur.song_version_id
    LEFT JOIN public.compositions c ON c.id = sv.composition_id
   WHERE ur.id = p_recording_id
     AND ur.user_id = p_user_id;

  -- Exactly ONE plain address (letters, digits, the usual signs, dot-separated labels, no quotes, no brackets,
  -- no comma, colon or semicolon). Anything else would be read by a mail library as an address list or as a
  -- name plus an address: it would reach the same mailbox, get round the 30-day rule and carry member-typed
  -- text into the recipient name. The attribution stays saved; it just invites nobody.
  IF NOT FOUND OR v_profile IS NOT NULL OR v_email IS NULL
     OR char_length(v_email) > 254
     OR v_email !~ '^[a-z0-9.!#$%&''*+/=?^_{|}~-]+@[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$' THEN
    RETURN jsonb_build_object('outcome', 'none');
  END IF;

  -- One lock per mailbox (without the +tag), so two requests for user+1@x and user+2@x wait for each other.
  v_key := regexp_replace(v_email, '\+[^@]*@', '@');
  PERFORM pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.address:' || v_key, 0));

  -- At most 5 lookups per member per rolling day, whatever came of them (a failed send and a member link
  -- count too), so nobody can test addresses in bulk. Over the limit nothing is looked up and nothing is
  -- recorded; the attribution is saved all the same.
  IF (SELECT count(*) FROM public.singer_invitations i
       WHERE i.inviter_id = p_user_id AND i.created_at > now() - interval '24 hours') >= c_daily_limit THEN
    RETURN jsonb_build_object('outcome', 'limit');
  END IF;

  -- The address of a suspended account (confirmed or not) is never linked and never mailed (Story 3.6.12).
  -- From here on it is handled like an address that was invited already, so the owner cannot tell.
  v_suspended := EXISTS (
    SELECT 1 FROM auth.users u
      JOIN public.profiles p ON p.id = u.id
     WHERE lower(btrim(u.email)) = v_email
       AND p.status = 'suspended'
  );

  -- An address that belongs to a confirmed member links that member's profile (the same function the
  -- confirmation trigger uses) and sends nothing. The result is the same shape and wording as for any
  -- other address towards the caller; only this server-side outcome differs.
  IF NOT v_suspended THEN
    SELECT u.id INTO v_member
      FROM auth.users u
     WHERE lower(btrim(u.email)) = v_email
       AND u.email_confirmed_at IS NOT NULL
     ORDER BY u.created_at
     LIMIT 1;
  END IF;

  IF v_member IS NOT NULL THEN
    v_linked := true;
    BEGIN
      PERFORM public.fn_link_credited_recordings(v_member);
    EXCEPTION WHEN OTHERS THEN
      -- Never the address in the message: the SQLSTATE and the take only.
      v_linked := false;
      RAISE WARNING 'fn_process_singer_invite: linking take % failed (SQLSTATE %)', p_recording_id, SQLSTATE;
    END;
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
    VALUES (p_user_id, p_recording_id, v_email, CASE WHEN v_linked THEN 'linked' ELSE 'failed' END, now());
    RETURN jsonb_build_object('outcome', 'linked');
  END IF;

  -- The same owner, take and address are not invited again while the first invitation stands. This comes AFTER
  -- the limit and the member lookup: a person who signed up since (or a member who was linked, then removed)
  -- is linked now, not ignored for 30 days, and the lookup stays behind the daily limit.
  IF EXISTS (
    SELECT 1 FROM public.singer_invitations i
     WHERE i.inviter_id = p_user_id AND i.recording_id = p_recording_id AND i.email_norm = v_email
       AND i.created_at > now() - c_retry_window
       AND i.status IN ('sent', 'reserved')
  ) THEN
    RETURN jsonb_build_object('outcome', 'unchanged');
  END IF;

  -- One invitation per mailbox (the address without its +tag) per 30 days, whoever the owner is. A sent invitation counts, and so does a
  -- reserved one however old it is: nobody recorded how its send ended, so the mail may well have gone out,
  -- and one mail too few is better than a second one to a stranger. Only a send that definitely failed
  -- (recorded as failed) frees the address. The attribution is saved either way, and the caller cannot tell
  -- this from any other outcome.
  IF EXISTS (
    SELECT 1 FROM public.singer_invitations i
     WHERE i.email_key = v_key
       AND i.created_at > now() - c_retry_window
       AND i.status IN ('sent', 'reserved')
  ) THEN
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
    VALUES (p_user_id, p_recording_id, v_email, 'suppressed', now());
    RETURN jsonb_build_object('outcome', 'suppressed');
  END IF;

  IF NOT p_can_send THEN
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status)
    VALUES (p_user_id, p_recording_id, v_email, 'skipped');
    RETURN jsonb_build_object('outcome', 'skipped');
  END IF;

  -- Where an unknown address would now be invited, a suspended account's address is only recorded.
  IF v_suspended THEN
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
    VALUES (p_user_id, p_recording_id, v_email, 'suppressed', now());
    RETURN jsonb_build_object('outcome', 'suppressed');
  END IF;

  INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status)
  VALUES (p_user_id, p_recording_id, v_email, 'reserved')
  RETURNING id INTO v_id;

  SELECT nullif(btrim(p.full_name), '') INTO v_owner_name FROM public.profiles p WHERE p.id = p_user_id;

  RETURN jsonb_build_object(
    'outcome', 'reserved',
    'invitation_id', v_id,
    'email', v_email,
    'owner_name', v_owner_name,
    'song_title', v_composition_title
  );
END;
$$;

REVOKE ALL ON FUNCTION public.fn_process_singer_invite(uuid, uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_process_singer_invite(uuid, uuid, boolean) TO service_role;

-- Records how the send ended. Only a reserved invitation can be finished, and only once.
CREATE OR REPLACE FUNCTION public.fn_finish_singer_invite(p_invitation_id uuid, p_sent boolean)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.singer_invitations
     SET status = CASE WHEN p_sent THEN 'sent' ELSE 'failed' END,
         finished_at = now()
   WHERE id = p_invitation_id
     AND status = 'reserved';
$$;

REVOKE ALL ON FUNCTION public.fn_finish_singer_invite(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_finish_singer_invite(uuid, boolean) TO service_role;

-- For the owner's take list: which of these takes (the caller's own, still without a singer profile) have
-- an invitation recorded by THIS owner for the address the take stores now: one that was sent, or one that
-- was suppressed because the address was invited (by anybody) in the last 30 days. Both count, so a take of
-- an address somebody else invited looks exactly like one of a fresh address, and the take list cannot
-- reveal who invited whom. The label stays true: an invitation did go to that address. Read-only; the
-- address itself is not returned.
CREATE OR REPLACE FUNCTION public.own_recording_singer_invited(p_recording_ids uuid[])
RETURNS TABLE (recording_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT ur.id
    FROM public.user_recordings ur
   WHERE ur.id = ANY (p_recording_ids)
     AND ur.user_id = auth.uid()
     AND ur.singer_profile_id IS NULL
     AND ur.singer_email IS NOT NULL
     AND EXISTS (
       SELECT 1 FROM public.singer_invitations i
        WHERE i.inviter_id = auth.uid()
          AND i.status IN ('sent', 'suppressed')
          AND i.email_norm = lower(btrim(ur.singer_email))
     );
$$;

REVOKE ALL ON FUNCTION public.own_recording_singer_invited(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.own_recording_singer_invited(uuid[]) TO authenticated;

-- ── Story 3.6.12 (#847): no new singer links or shares for suspended accounts ──
-- Everything a suspended account has stays visible, and existing singer links and shares stay; only
-- new ones are refused.

-- 1. The singer dialog and the share dialog do not offer a suspended account.
CREATE OR REPLACE FUNCTION public.search_users_for_sharing(search_term text)
RETURNS TABLE (
  id uuid,
  full_name text,
  avatar_url text,
  is_musician boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.id, p.full_name, p.avatar_url, p.role IN ('musician', 'expert')
    FROM public.profiles p
   WHERE auth.uid() IS NOT NULL
     AND p.id <> auth.uid()
     AND p.status = 'active'
     AND char_length(trim(search_term)) >= 2
     AND (
       p.full_name ILIKE ('%' || trim(search_term) || '%')
       OR lower(p.email) = lower(trim(search_term))
     )
   ORDER BY p.full_name NULLS LAST
   LIMIT 10;
$$;
REVOKE ALL ON FUNCTION public.search_users_for_sharing(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_users_for_sharing(text) TO authenticated, service_role;

-- 2. No new link to a suspended account, whoever writes (app, direct API call, server code).
--
-- Used by the guards below. The profile row is locked FOR SHARE, which conflicts with the row lock a
-- suspension takes: a link and a suspension that happen at the same moment run one after the other. Either
-- the link is committed first (it is then an existing link) or the suspension is, and the link is refused.
-- The message names no reason. Only a suspension raises it, so a member who tries the link can infer one.
CREATE OR REPLACE FUNCTION public.fn_require_active_account(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_status text;
BEGIN
  SELECT p.status INTO v_status FROM public.profiles p WHERE p.id = p_user_id FOR SHARE;
  IF v_status = 'suspended' THEN
    RAISE EXCEPTION 'This account cannot be added' USING ERRCODE = '42501', HINT = 'account_unavailable';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_require_active_account(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.fn_guard_singer_link()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.singer_profile_id IS NULL THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    -- Saving the same singer again is not a new link.
    IF NEW.singer_profile_id IS NOT DISTINCT FROM OLD.singer_profile_id THEN
      RETURN NEW;
    END IF;
  ELSIF EXISTS (
    -- An upsert runs this before it finds the existing row.
    SELECT 1 FROM public.user_recordings ur WHERE ur.id = NEW.id AND ur.singer_profile_id = NEW.singer_profile_id
  ) THEN
    RETURN NEW;
  END IF;
  PERFORM public.fn_require_active_account(NEW.singer_profile_id);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_singer_link() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_singer_link ON public.user_recordings;
CREATE TRIGGER trg_guard_singer_link
BEFORE INSERT OR UPDATE OF singer_profile_id ON public.user_recordings
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_singer_link();

CREATE OR REPLACE FUNCTION public.fn_guard_recording_share()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- An existing share stays: writing the same pair again is left to the unique constraint.
  IF EXISTS (
    SELECT 1 FROM public.recording_shares rs
     WHERE rs.recording_id = NEW.recording_id AND rs.shared_with_user_id = NEW.shared_with_user_id
  ) THEN
    RETURN NEW;
  END IF;
  PERFORM public.fn_require_active_account(NEW.shared_with_user_id);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_recording_share() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_recording_share ON public.recording_shares;
CREATE TRIGGER trg_guard_recording_share
BEFORE INSERT OR UPDATE OF recording_id, shared_with_user_id ON public.recording_shares
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_recording_share();

-- ── Story 4.6.10 (#848): the singer is told about linked recordings ──
-- The limit: one such notification per owner and singer per 24 hours, so removing and adding somebody again
-- (or adding them to many recordings one by one) cannot fill their bell. It has its own record because the
-- singer may dismiss notifications. Private: only the trigger and the functions below read and write it.
CREATE TABLE IF NOT EXISTS public.singer_notice_log (
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  singer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  notified_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, singer_id)
);
CREATE INDEX IF NOT EXISTS idx_singer_notice_log_singer ON public.singer_notice_log (singer_id);

ALTER TABLE public.singer_notice_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.singer_notice_log FROM PUBLIC, anon, authenticated, service_role;
SELECT public.fn_suspension_write_guard_policies('public.singer_notice_log');

-- Which recordings a singer has already been told about. A recording is announced to the same singer once:
-- making it private and public again, or removing and setting the singer again, stays quiet. Private.
CREATE TABLE IF NOT EXISTS public.singer_notice_recordings (
  recording_id uuid NOT NULL REFERENCES public.user_recordings(id) ON DELETE CASCADE,
  singer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (recording_id, singer_id)
);
CREATE INDEX IF NOT EXISTS idx_singer_notice_recordings_singer ON public.singer_notice_recordings (singer_id);

ALTER TABLE public.singer_notice_recordings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.singer_notice_recordings FROM PUBLIC, anon, authenticated, service_role;
SELECT public.fn_suspension_write_guard_policies('public.singer_notice_recordings');

-- One place for every way a link comes about: an owner picks the account (app or direct API call) or the
-- confirmation of an address links the recordings that credit it (fn_link_credited_recordings). A statement
-- trigger, so the recordings of one owner that are linked at once give ONE notification.
-- No recording_id and no composition_id: the notification opens the singer's own profile page, and a
-- private recording or song is not pointed at.
CREATE OR REPLACE FUNCTION public.fn_notify_added_as_singer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_ids uuid[];
BEGIN
  -- Only rows whose singer is new, or that are published now. Saving the same again is no change.
  IF TG_OP = 'UPDATE' THEN
    SELECT array_agg(n.id) INTO v_ids
      FROM new_rows n
      JOIN old_rows o ON o.id = n.id
     WHERE n.singer_profile_id IS NOT NULL
       AND (n.singer_profile_id IS DISTINCT FROM o.singer_profile_id
            OR (n.is_public AND n.singer_consent_confirmed
                AND (o.is_public AND o.singer_consent_confirmed) IS NOT TRUE));
  ELSE
    SELECT array_agg(n.id) INTO v_ids FROM new_rows n WHERE n.singer_profile_id IS NOT NULL;
  END IF;

  IF v_ids IS NULL THEN
    RETURN NULL;
  END IF;

  -- Telling the singer is a courtesy: whatever goes wrong here never blocks saving, linking or a
  -- confirmation. The block is a subtransaction, so a failed notification does not use up the day's turn.
  -- The WARNING carries the SQLSTATE only: an error text could contain personal data.
  BEGIN
    WITH linked AS (
      SELECT ur.singer_profile_id AS singer_id,
             ur.user_id AS owner_id,
             count(*)::integer AS recording_count,
             array_agg(ur.id) AS recording_ids,
             CASE WHEN count(DISTINCT sv.composition_id) = 1 THEN (array_agg(sv.composition_id))[1] END AS composition_id
        FROM public.user_recordings ur
        LEFT JOIN public.song_versions sv ON sv.id = ur.song_version_id
       WHERE ur.id = ANY (v_ids)
         -- Nobody is told about their own choice.
         AND ur.singer_profile_id <> ur.user_id
         -- Nothing is sent to a suspended account (a save that keeps such a singer is no new link anyway).
         AND EXISTS (SELECT 1 FROM public.profiles s WHERE s.id = ur.singer_profile_id AND s.status = 'active')
         -- Only what the singer can open at this moment, so what their profile page lists: the read policy on
         -- user_recordings (its owner case cannot occur here). It stands before the turn is taken below.
         AND (
           (ur.is_public = true AND ur.singer_consent_confirmed = true
            AND EXISTS (SELECT 1 FROM public.song_versions osv JOIN public.compositions oc ON oc.id = osv.composition_id
                         WHERE osv.id = ur.song_version_id AND oc.is_public = true))
           OR public.has_recording_share(ur.id, ur.singer_profile_id)
         )
         AND NOT EXISTS (SELECT 1 FROM public.singer_notice_recordings told
                          WHERE told.recording_id = ur.id AND told.singer_id = ur.singer_profile_id)
       GROUP BY ur.singer_profile_id, ur.user_id
    ), due AS (
      -- Takes the turn and checks the limit in one step, so two saves at once give one notification.
      INSERT INTO public.singer_notice_log AS log (owner_id, singer_id)
      SELECT l.owner_id, l.singer_id FROM linked l ORDER BY l.owner_id, l.singer_id
      ON CONFLICT (owner_id, singer_id) DO UPDATE SET notified_at = now()
        WHERE log.notified_at <= now() - interval '24 hours'
      RETURNING log.owner_id, log.singer_id
    ), told AS (
      INSERT INTO public.singer_notice_recordings (recording_id, singer_id)
      SELECT unnest(l.recording_ids), l.singer_id
        FROM linked l
        JOIN due d ON d.owner_id = l.owner_id AND d.singer_id = l.singer_id
      ON CONFLICT DO NOTHING
    )
    INSERT INTO public.notifications (user_id, actor_id, type, metadata)
    SELECT l.singer_id,
           l.owner_id,
           'added_as_singer',
           -- No e-mail address in any text; a missing name or title is left out.
           jsonb_strip_nulls(jsonb_build_object(
             'actor_name', CASE WHEN p.full_name NOT LIKE '%@%' THEN nullif(btrim(p.full_name), '') END,
             'recording_count', l.recording_count,
             -- The song is named when all of these recordings are of one song that the singer may open.
             'song_title', CASE WHEN c.title NOT LIKE '%@%' THEN c.title END
           ))
      FROM linked l
      JOIN due d ON d.owner_id = l.owner_id AND d.singer_id = l.singer_id
      JOIN public.profiles p ON p.id = l.owner_id
      LEFT JOIN public.compositions c
        ON c.id = l.composition_id AND (c.is_public IS TRUE OR c.owner_id = l.singer_id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'fn_notify_added_as_singer failed (SQLSTATE %)', SQLSTATE;
  END;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_notify_added_as_singer() FROM PUBLIC, anon, authenticated;

-- A trigger with transition tables takes one event and no column list.
DROP TRIGGER IF EXISTS trg_notify_added_as_singer ON public.user_recordings;
CREATE TRIGGER trg_notify_added_as_singer
AFTER UPDATE ON public.user_recordings
REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_notify_added_as_singer();

DROP TRIGGER IF EXISTS trg_notify_added_as_singer_on_insert ON public.user_recordings;
CREATE TRIGGER trg_notify_added_as_singer_on_insert
AFTER INSERT ON public.user_recordings
REFERENCING NEW TABLE AS new_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_notify_added_as_singer();
