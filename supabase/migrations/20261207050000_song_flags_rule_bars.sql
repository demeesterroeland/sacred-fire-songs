-- Chore 10.1.16 (#799): the signs of a bar chart are neither chords nor words in the song-flag chord rule.
--
-- public.fn_has_chords counted `|` as a chord, so a line with only `|`, or `| some |`, passed as a line of chords.
-- lib/chordProParsing.ts now leaves out bars (`|`, `||`, `|:`, `:|`), `%`, `N.C.` and a beat `/`, as words in
-- parentheses, and this migration does the same: `| C | G |` and `|: C | % :|` are chord lines, a lone `|` is not. The other two functions are repeated unchanged: the parity test
-- testing/unit/tests/lib/songs/songFlagsParity.test.ts loads the newest migration that defines fn_has_chords on its
-- own, so it must hold every function the test calls. CREATE OR REPLACE keeps the owner and the grants. Migration
-- 20261207050100_song_flags_backfill_bars.sql recomputes the stored flags.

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
        where tok <> '' and tok not like '(%' and tok not like '%)' and tok !~ '^([|:]*\|[|:]*|%|N\.?C\.?|/)$'
      ) as toks
    ) as r
    where trimmed.line <> ''
      and cardinality(r.toks) > 0
      and (
        select count(*) from unnest(r.toks) as x(tok)
        where x.tok ~ '^[A-G][#b♯♭]?(m|min|maj|ma(?=[0-9])|dim|aug|sus|add)?[0-9]*(/[A-G][#b♯♭]?)?$'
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
