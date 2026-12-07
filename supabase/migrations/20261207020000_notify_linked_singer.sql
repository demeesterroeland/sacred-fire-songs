-- Story 4.6.10 (#848): the singer is told in the app when a recording is linked to them.
-- Date: 2026-12-07

-- The new type. One statement, so the table is never without the rule, and the old rows are checked
-- without blocking readers. An app version that does not know the type still renders the bell.
ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_type_check,
  ADD CONSTRAINT notifications_type_check
  CHECK (type IN ('recording_shared', 'link_suggestion_accepted', 'link_suggestion_declined', 'credited_singer_linked', 'added_as_singer')) NOT VALID;
ALTER TABLE public.notifications VALIDATE CONSTRAINT notifications_type_check;

-- No recording_id and no composition_id: the notification opens the singer's own profile page, and a
-- private recording or song is not pointed at.
CREATE OR REPLACE FUNCTION public.fn_notify_added_as_singer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.singer_profile_id IS NULL OR NEW.singer_profile_id IS NOT DISTINCT FROM OLD.singer_profile_id THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (user_id, actor_id, type, metadata)
  SELECT NEW.singer_profile_id,
         NEW.user_id,
         'added_as_singer',
         jsonb_build_object('actor_name', p.full_name, 'recording_count', 1, 'song_title', c.title)
    FROM public.profiles p
    LEFT JOIN public.song_versions sv ON sv.id = NEW.song_version_id
    LEFT JOIN public.compositions c ON c.id = sv.composition_id
   WHERE p.id = NEW.user_id;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_notify_added_as_singer() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_notify_added_as_singer ON public.user_recordings;
CREATE TRIGGER trg_notify_added_as_singer
AFTER UPDATE OF singer_profile_id ON public.user_recordings
FOR EACH ROW EXECUTE FUNCTION public.fn_notify_added_as_singer();
