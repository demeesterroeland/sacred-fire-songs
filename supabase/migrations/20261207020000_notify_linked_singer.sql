-- Story 4.6.10 (#848): the singer is told in the app when a recording is linked to them.
-- Date: 2026-12-07

-- The new type. One statement replaces the rule, so the table is never without one. Every existing row
-- already satisfies the wider rule; the table is small. An app version that does not know the type still
-- renders the bell.
ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_type_check,
  ADD CONSTRAINT notifications_type_check
  CHECK (type IN ('recording_shared', 'link_suggestion_accepted', 'link_suggestion_declined', 'credited_singer_linked', 'added_as_singer')) NOT VALID;
ALTER TABLE public.notifications VALIDATE CONSTRAINT notifications_type_check;

-- The limit: one such notification per owner and singer per 24 hours, so removing and adding somebody again
-- (or adding them to many recordings one by one) cannot fill their bell. It has its own record because the
-- singer may dismiss notifications. Private: only the trigger and the functions below read and write it.
CREATE TABLE IF NOT EXISTS public.singer_notice_log (
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  singer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  notified_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, singer_id)
);
CREATE INDEX IF NOT EXISTS idx_singer_notice_log_singer ON public.singer_notice_log (singer_id);

ALTER TABLE public.singer_notice_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.singer_notice_log FROM PUBLIC, anon, authenticated, service_role;
SELECT public.fn_suspension_write_guard_policies('public.singer_notice_log');

-- Which recordings a singer has already been told about. A recording is announced to the same singer once:
-- making it private and public again, or removing and setting the singer again, stays quiet. Private.
CREATE TABLE IF NOT EXISTS public.singer_notice_recordings (
  recording_id uuid NOT NULL REFERENCES public.user_recordings(id) ON DELETE CASCADE,
  singer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (recording_id, singer_id)
);
CREATE INDEX IF NOT EXISTS idx_singer_notice_recordings_singer ON public.singer_notice_recordings (singer_id);

ALTER TABLE public.singer_notice_recordings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.singer_notice_recordings FROM PUBLIC, anon, authenticated, service_role;
SELECT public.fn_suspension_write_guard_policies('public.singer_notice_recordings');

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
  -- Only rows whose singer is new, or that are published now. Saving the same again is no change.
  IF TG_OP = 'UPDATE' THEN
    SELECT array_agg(n.id) INTO v_ids
      FROM new_rows n
      JOIN old_rows o ON o.id = n.id
     WHERE n.singer_profile_id IS NOT NULL
       AND (n.singer_profile_id IS DISTINCT FROM o.singer_profile_id
            OR (n.is_public AND n.singer_consent_confirmed
                AND (o.is_public AND o.singer_consent_confirmed) IS NOT TRUE));
  ELSE
    SELECT array_agg(n.id) INTO v_ids FROM new_rows n WHERE n.singer_profile_id IS NOT NULL;
  END IF;

  IF v_ids IS NULL THEN
    RETURN NULL;
  END IF;

  -- Telling the singer is a courtesy: whatever goes wrong here never blocks saving, linking or a
  -- confirmation. The block is a subtransaction, so a failed notification does not use up the day's turn.
  -- The WARNING carries the SQLSTATE only: an error text could contain personal data.
  BEGIN
    WITH linked AS (
      SELECT ur.singer_profile_id AS singer_id,
             ur.user_id AS owner_id,
             count(*)::integer AS recording_count,
             array_agg(ur.id) AS recording_ids,
             CASE WHEN count(DISTINCT sv.composition_id) = 1 THEN (array_agg(sv.composition_id))[1] END AS composition_id
        FROM public.user_recordings ur
        LEFT JOIN public.song_versions sv ON sv.id = ur.song_version_id
       WHERE ur.id = ANY (v_ids)
         -- Nobody is told about their own choice.
         AND ur.singer_profile_id <> ur.user_id
         -- Nothing is sent to a suspended account (a save that keeps such a singer is no new link anyway).
         AND EXISTS (SELECT 1 FROM public.profiles s WHERE s.id = ur.singer_profile_id AND s.status = 'active')
         -- Only what the singer can open at this moment, so what their profile page lists: the read policy on
         -- user_recordings (its owner case cannot occur here). It stands before the turn is taken below.
         AND (
           (ur.is_public = true AND ur.singer_consent_confirmed = true
            AND EXISTS (SELECT 1 FROM public.song_versions osv JOIN public.compositions oc ON oc.id = osv.composition_id
                         WHERE osv.id = ur.song_version_id AND oc.is_public = true))
           OR public.has_recording_share(ur.id, ur.singer_profile_id)
         )
         AND NOT EXISTS (SELECT 1 FROM public.singer_notice_recordings told
                          WHERE told.recording_id = ur.id AND told.singer_id = ur.singer_profile_id)
       GROUP BY ur.singer_profile_id, ur.user_id
    ), due AS (
      -- Takes the turn and checks the limit in one step, so two saves at once give one notification.
      INSERT INTO public.singer_notice_log AS log (owner_id, singer_id)
      SELECT l.owner_id, l.singer_id FROM linked l ORDER BY l.owner_id, l.singer_id
      ON CONFLICT (owner_id, singer_id) DO UPDATE SET notified_at = now()
        WHERE log.notified_at <= now() - interval '24 hours'
      RETURNING log.owner_id, log.singer_id
    ), told AS (
      INSERT INTO public.singer_notice_recordings (recording_id, singer_id)
      SELECT unnest(l.recording_ids), l.singer_id
        FROM linked l
        JOIN due d ON d.owner_id = l.owner_id AND d.singer_id = l.singer_id
      ON CONFLICT DO NOTHING
    )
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
      FROM linked l
      JOIN due d ON d.owner_id = l.owner_id AND d.singer_id = l.singer_id
      JOIN public.profiles p ON p.id = l.owner_id
      LEFT JOIN public.compositions c
        ON c.id = l.composition_id AND (c.is_public IS TRUE OR c.owner_id = l.singer_id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'fn_notify_added_as_singer failed (SQLSTATE %)', SQLSTATE;
  END;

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

-- Giving the credit back (the rollback of an admin-created account, 20261206210000) also takes the singer's
-- own notifications. CREATE OR REPLACE keeps the grants (service_role only).
CREATE OR REPLACE FUNCTION public.fn_restore_credited_recordings(p_user_id uuid, p_email text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET lock_timeout = '2s'
AS $$
DECLARE
  v_restored integer;
BEGIN
  IF p_user_id IS NULL OR nullif(btrim(p_email), '') IS NULL THEN
    RETURN 0;
  END IF;

  UPDATE public.user_recordings ur
     SET singer_profile_id = NULL,
         singer_email = lower(btrim(p_email))
   WHERE ur.singer_profile_id = p_user_id;
  GET DIAGNOSTICS v_restored = ROW_COUNT;

  DELETE FROM public.notifications n
   WHERE n.actor_id = p_user_id
     AND n.type = 'credited_singer_linked';

  -- The account's own "added as singer" notifications, and the record of when they were sent.
  DELETE FROM public.notifications n
   WHERE n.user_id = p_user_id
     AND n.type = 'added_as_singer';
  DELETE FROM public.singer_notice_log l WHERE l.singer_id = p_user_id;
  DELETE FROM public.singer_notice_recordings r WHERE r.singer_id = p_user_id;

  RETURN v_restored;
END;
$$;
