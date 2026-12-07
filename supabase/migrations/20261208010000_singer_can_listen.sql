-- Story 4.6.12 (#892): the singer can hear the recording they are added to.
--
-- Being the singer of a recording gives no right to open it. The owner's choice "let the singer listen" is kept on
-- the recording; as soon as the singer has an account, the database shares the recording with them. Every way of
-- linking (the dialog, an address that is confirmed, trusted server code) goes through the same trigger.

-- false for what exists already: recordings that were credited or linked before are not shared by this change.
ALTER TABLE public.user_recordings ADD COLUMN singer_can_listen boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.user_recordings.singer_can_listen IS
  'The owner lets the singer listen: the recording is shared with singer_profile_id as soon as there is one (#892).';

-- Every column the app reads (RECORDING_COLUMNS in lib/actions/rehearsal.ts): all but singer_email.
GRANT SELECT (
  id, user_id, song_version_id, recording_name, storage_path, position, created_at, file_size_bytes,
  duration_seconds, is_public, singer_consent_confirmed, singer_profile_id, singer_name, singer_can_listen
) ON public.user_recordings TO anon, authenticated;

-- ── The choice ends where it cannot be kept ──
-- A recording of a private song is not shared (the app refuses that by hand too). When such a recording gets its
-- singer, the choice goes off, so the owner sees that the singer cannot listen. A share that exists already stays.
CREATE FUNCTION public.fn_check_singer_can_listen()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.singer_can_listen
     AND NEW.singer_profile_id IS NOT NULL
     AND NOT EXISTS (
       SELECT 1 FROM public.song_versions sv
         JOIN public.compositions c ON c.id = sv.composition_id
        WHERE sv.id = NEW.song_version_id AND c.is_public
     )
     AND NOT public.has_recording_share(NEW.id, NEW.singer_profile_id) THEN
    NEW.singer_can_listen := false;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_check_singer_can_listen() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER trg_check_singer_can_listen
BEFORE INSERT OR UPDATE OF singer_profile_id, singer_can_listen, is_public ON public.user_recordings
FOR EACH ROW EXECUTE FUNCTION public.fn_check_singer_can_listen();

-- ── Sharing with the singer ──
-- Runs after trg_notify_added_as_singer (triggers of one kind fire in the order of their names), so the singer
-- gets one message: "added as singer" for a published recording, "shared with you" for any other.
-- A published recording is not shared: everybody can hear it. It is shared when it becomes private.
-- A failure is not swallowed: the owner must not read "the singer can listen" when that is not so.
CREATE FUNCTION public.fn_share_with_singer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_shared uuid[];
BEGIN
  -- Another singer, no singer, or the choice turned off: the previous singer's share ends. A share made by hand
  -- (the choice was never on) is the owner's own decision and stays.
  IF TG_OP = 'UPDATE' THEN
    DELETE FROM public.recording_shares rs
     USING old_rows o JOIN new_rows n ON n.id = o.id
     WHERE o.singer_can_listen
       AND o.singer_profile_id IS NOT NULL
       AND (n.singer_profile_id IS DISTINCT FROM o.singer_profile_id OR NOT n.singer_can_listen)
       AND rs.recording_id = o.id
       AND rs.shared_with_user_id = o.singer_profile_id;
  END IF;

  WITH shared AS (
    INSERT INTO public.recording_shares (recording_id, shared_with_user_id)
    SELECT n.id, n.singer_profile_id
      FROM new_rows n
     WHERE n.singer_can_listen
       AND n.singer_profile_id IS NOT NULL
       AND n.singer_profile_id <> n.user_id
       AND NOT (n.is_public AND n.singer_consent_confirmed)
       -- The song can have become private after the owner made the choice.
       AND EXISTS (
         SELECT 1 FROM public.song_versions sv
           JOIN public.compositions c ON c.id = sv.composition_id
          WHERE sv.id = n.song_version_id AND c.is_public
       )
       -- A suspended account gets no new share. Leaving it out keeps the save itself possible, for example making
       -- the recording private.
       AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = n.singer_profile_id AND p.status = 'active')
       AND NOT public.has_recording_share(n.id, n.singer_profile_id)
    ON CONFLICT (recording_id, shared_with_user_id) DO NOTHING
    RETURNING recording_id
  )
  SELECT array_agg(s.recording_id) INTO v_shared FROM shared s;

  IF v_shared IS NULL THEN
    RETURN NULL;
  END IF;

  -- The singer of a published recording that becomes private keeps what they had. When they were told about the
  -- recording before, the message of the new share is no news.
  IF TG_OP = 'UPDATE' THEN
    DELETE FROM public.notifications nt
     USING old_rows o
      JOIN new_rows n ON n.id = o.id
      JOIN public.singer_notice_recordings told ON told.recording_id = n.id AND told.singer_id = n.singer_profile_id
     WHERE n.id = ANY (v_shared)
       AND o.singer_profile_id = n.singer_profile_id
       AND o.is_public AND o.singer_consent_confirmed
       AND nt.type = 'recording_shared'
       AND nt.recording_id = n.id
       AND nt.user_id = n.singer_profile_id;
  END IF;

  -- The singer knows these recordings now: publishing them later is no news.
  INSERT INTO public.singer_notice_recordings (recording_id, singer_id)
  SELECT n.id, n.singer_profile_id FROM new_rows n WHERE n.id = ANY (v_shared)
  ON CONFLICT DO NOTHING;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_share_with_singer() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER trg_share_with_singer
AFTER UPDATE ON public.user_recordings
REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_share_with_singer();

CREATE TRIGGER trg_share_with_singer_on_insert
AFTER INSERT ON public.user_recordings
REFERENCING NEW TABLE AS new_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_share_with_singer();

-- ── Ending the share turns the choice off ──
-- The owner stops sharing or the singer removes the recording from their list: without this, the next change to the
-- recording would share it again. When the singer was changed first, the row no longer names them and nothing happens.
CREATE FUNCTION public.fn_singer_share_ended()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.user_recordings ur
     SET singer_can_listen = false
   WHERE ur.id = OLD.recording_id
     AND ur.singer_profile_id = OLD.shared_with_user_id
     AND ur.singer_can_listen;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_singer_share_ended() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER trg_singer_share_ended
AFTER DELETE ON public.recording_shares
FOR EACH ROW EXECUTE FUNCTION public.fn_singer_share_ended();
