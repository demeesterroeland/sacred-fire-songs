-- Story 7.1.1 (D1.1, #551): the song-flag rule as permanent SQL functions.
--
-- compositions.has_chords / has_melody mean "ANY version has chords / a melody source". Until now the browser
-- computed them (components/song/SongForm.tsx) and the one-off migration 20261106180000_recompute_song_flags.sql
-- carried a pg_temp copy of the chord rule. This migration promotes that copy to public functions, brought up to
-- date with lib/chordProParsing.ts hasChords() (alternative chords such as "A7/C7", Story 6.2.16 / #519).
-- Migration 20261206150100_song_flags_trigger.sql uses them in a trigger, so the database derives the flags.
--
-- The TypeScript rule stays (the reader uses versionHasChords for the version on screen); testing/unit/tests/lib/songs/songFlagsParity.test.ts feeds one
-- fixture list to both and expects the same answers. Pure functions only (no table access), so the test can load
-- this file into an in-memory Postgres.
--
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
        where x.tok ~ '^[A-G][#b]?(m|min|maj|dim|aug|sus|add)?[0-9]*(/[A-G][#b]?)?$'
           or x.tok = '|'
           or coalesce((
                select bool_and(part ~ '^[A-G][#b]?(m|min|maj|dim|aug|sus|add)?[0-9]*(/[A-G][#b]?)?$')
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
