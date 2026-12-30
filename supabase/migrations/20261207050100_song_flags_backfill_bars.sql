-- Chore 10.1.16 (#799): recompute every song's flags with the rule of 20261207050000_song_flags_rule_bars.sql.
-- A song whose only "chord lines" were bars (`|`, `| some |`) had has_chords = true until now. Idempotent:
-- fn_recompute_song_flags writes only when a flag differs.
-- Songs in id order, the same lock order as the trigger (no deadlock with a concurrent save).
select public.fn_recompute_song_flags(c.id) from public.compositions c order by c.id;
