-- Recently viewed stays empty on a fresh database (#813): 20261205235900_ci_database_grants.sql gives
-- authenticated only INSERT on song_views. The app upserts the row on every opening
-- (app/actions/recordSongView.ts, ON CONFLICT (user_id, song_id) DO UPDATE) and reads the history
-- (lib/songs/serverQueries.ts). The row-level policies of 20260322000001_create_song_views.sql limit
-- both to the caller's own rows. UPDATE covers the columns the upsert sets, not id. anon gets nothing.
GRANT SELECT ON public.song_views TO authenticated;
GRANT UPDATE (user_id, song_id, viewed_at) ON public.song_views TO authenticated;
