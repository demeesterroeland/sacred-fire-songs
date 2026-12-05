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
