-- Story 7.1.1 (D1.1, #551): the database derives compositions.has_chords / has_melody from the versions.
--
-- A trigger on song_versions recomputes the flags of the song a version belongs to after every insert, delete and
-- relevant update (content, media links, melody notation, or a move to another song: then both songs). So two
-- people editing two versions at once, seeds and imports can no longer leave the flags wrong, and the client no
-- longer writes them. The rule is public.fn_has_chords / fn_version_has_melody (migration
-- 20261206150000_song_flags_rule.sql).

-- Recompute one song's flags: true when ANY version has chords / a melody. Writes only when a flag differs.
create or replace function public.fn_recompute_song_flags(p_composition_id uuid) returns void
language sql
set search_path = ''
as $$
  update public.compositions c
     set has_chords = f.has_chords,
         has_melody = f.has_melody
    from (
      select coalesce(bool_or(public.fn_has_chords(v.content_chordpro)), false) as has_chords,
             coalesce(bool_or(public.fn_version_has_melody(v.youtube_url, v.spotify_url, v.soundcloud_url,
                                                           v.melody_notation)), false) as has_melody
        from public.song_versions v
       where v.composition_id = p_composition_id
    ) as f
   where c.id = p_composition_id
     and (c.has_chords is distinct from f.has_chords or c.has_melody is distinct from f.has_melody);
$$;
revoke all on function public.fn_recompute_song_flags(uuid) from public, anon, authenticated, service_role;

-- SECURITY DEFINER: the person who saves a version may not own the song (a contributor's version on someone
-- else's song), and row-level security would then silently skip the song's update.
create or replace function public.fn_sync_song_flags() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op <> 'INSERT' then
    perform public.fn_recompute_song_flags(old.composition_id);
  end if;
  if tg_op = 'INSERT' or (tg_op = 'UPDATE' and new.composition_id is distinct from old.composition_id) then
    perform public.fn_recompute_song_flags(new.composition_id);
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

-- Backfill: every song once, with the permanent rule (it now also counts alternative chords such as "[A7/C7]").
select public.fn_recompute_song_flags(c.id) from public.compositions c;
