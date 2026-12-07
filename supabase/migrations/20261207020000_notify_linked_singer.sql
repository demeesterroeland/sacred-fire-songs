-- Story 4.6.10 (#848): the singer is told in the app when a recording is linked to them.
-- Date: 2026-12-07

-- The new type. One statement, so the table is never without the rule, and the old rows are checked
-- without blocking readers. An app version that does not know the type still renders the bell.
ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_type_check,
  ADD CONSTRAINT notifications_type_check
  CHECK (type IN ('recording_shared', 'link_suggestion_accepted', 'link_suggestion_declined', 'credited_singer_linked', 'added_as_singer')) NOT VALID;
ALTER TABLE public.notifications VALIDATE CONSTRAINT notifications_type_check;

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
  -- Only rows whose singer is new. Saving the same singer again is no change.
  IF TG_OP = 'UPDATE' THEN
    SELECT array_agg(n.id) INTO v_ids
      FROM new_rows n
      JOIN old_rows o ON o.id = n.id
     WHERE n.singer_profile_id IS NOT NULL
       AND n.singer_profile_id IS DISTINCT FROM o.singer_profile_id;
  ELSE
    SELECT array_agg(n.id) INTO v_ids FROM new_rows n WHERE n.singer_profile_id IS NOT NULL;
  END IF;

  IF v_ids IS NULL THEN
    RETURN NULL;
  END IF;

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
    FROM (
      SELECT ur.singer_profile_id AS singer_id,
             ur.user_id AS owner_id,
             count(*)::integer AS recording_count,
             CASE WHEN count(DISTINCT sv.composition_id) = 1 THEN (array_agg(sv.composition_id))[1] END AS composition_id
        FROM public.user_recordings ur
        LEFT JOIN public.song_versions sv ON sv.id = ur.song_version_id
       WHERE ur.id = ANY (v_ids)
         -- Nobody is told about their own choice.
         AND ur.singer_profile_id <> ur.user_id
       GROUP BY ur.singer_profile_id, ur.user_id
    ) l
    JOIN public.profiles p ON p.id = l.owner_id
    LEFT JOIN public.compositions c
      ON c.id = l.composition_id AND (c.is_public IS TRUE OR c.owner_id = l.singer_id);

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
