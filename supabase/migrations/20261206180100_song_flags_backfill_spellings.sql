-- Chore 9.1.13 (#695, review of PR #802): recompute every song's flags with the rule of
-- 20261206180000_song_flags_rule_spellings.sql. A song whose only chords are written with ♭/♯ or `ma7` (`[B♭]`, `Cma7`)
-- had has_chords = false until now. Idempotent: fn_recompute_song_flags writes only when a flag differs.
-- Songs in id order, the same lock order as the trigger (no deadlock with a concurrent save).
select public.fn_recompute_song_flags(c.id) from public.compositions c order by c.id;
