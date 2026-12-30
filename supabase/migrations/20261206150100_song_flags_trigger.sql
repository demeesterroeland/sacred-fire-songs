-- Story 7.1.1 (D1.1, #551): the database derives compositions.has_chords / has_melody from the versions.
--
-- A trigger on song_versions recomputes the flags of the song a version belongs to after every insert, delete and
-- relevant update (content, media links, melody notation, or a move to another song: then both songs), and a
-- trigger on compositions derives them again whenever a write sets them. So two people editing two versions at
-- once, seeds and imports can no longer leave the flags wrong, and the client no longer writes them. The rule is
-- public.fn_has_chords / fn_version_has_melody (migration 20261206150000_song_flags_rule.sql).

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

-- Backfill: every song once, with the permanent rule (it now also counts alternative chords such as "[A7/C7]").
select public.fn_recompute_song_flags(c.id) from public.compositions c;
