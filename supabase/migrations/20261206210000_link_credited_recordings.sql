-- Story 3.6.8 (#675): recordings that credit a singer by e-mail are linked to the singer's profile
-- once that e-mail address is confirmed.

CREATE INDEX IF NOT EXISTS idx_user_recordings_credited_email
  ON public.user_recordings (lower(btrim(singer_email)))
  WHERE singer_profile_id IS NULL AND singer_email IS NOT NULL;

-- The bell shows it. Each owner gets one per singer, whatever the number of recordings.
-- It carries the name the owner typed and a count, never an e-mail address.
ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE public.notifications
  ADD CONSTRAINT notifications_type_check
  CHECK (type IN ('recording_shared', 'link_suggestion_accepted', 'link_suggestion_declined', 'credited_singer_linked'));

-- Links every recording that credits the (confirmed) e-mail address of this user to this user's
-- profile and tells each owner once. Returns the number of recordings linked.
--   * Only a confirmed address counts: the address is read from auth.users, never passed in.
--   * Only recordings without a singer profile are touched; a take that already has one stays as it is.
--   * Nothing but singer_profile_id and singer_email changes: singer_name, is_public and
--     singer_consent_confirmed are not touched, so linking neither publishes a take nor counts as consent.
--   * A failure while notifying is reported as a WARNING and does not undo the links.
-- Internal: called by the trigger below and by trusted server code, never through the API.
CREATE OR REPLACE FUNCTION public.fn_link_credited_recordings(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
-- A locked take must not hold a confirmation up (the lock wait raises 55P03, which the trigger's handler catches).
SET lock_timeout = '2s'
AS $$
DECLARE
  v_email text;
  v_profile_name text;
  v_linked integer;
  v_owners jsonb;
BEGIN
  SELECT lower(btrim(u.email))
    INTO v_email
    FROM auth.users u
   WHERE u.id = p_user_id
     AND u.email_confirmed_at IS NOT NULL;

  IF v_email IS NULL OR v_email = '' THEN
    RETURN 0;
  END IF;

  SELECT nullif(btrim(p.full_name), '') INTO v_profile_name FROM public.profiles p WHERE p.id = p_user_id;

  WITH linked AS (
    UPDATE public.user_recordings ur
       SET singer_profile_id = p_user_id,
           singer_email = NULL
     WHERE ur.singer_profile_id IS NULL
       AND ur.singer_email IS NOT NULL
       AND lower(btrim(ur.singer_email)) = v_email
    RETURNING ur.id, ur.user_id, ur.song_version_id, ur.singer_name, ur.created_at
  ), per_owner AS (
    SELECT l.user_id,
           count(*)::integer AS recording_count,
           (array_agg(l.id ORDER BY l.created_at, l.id))[1] AS recording_id,
           (array_agg(sv.composition_id ORDER BY l.created_at, l.id))[1] AS composition_id,
           (array_agg(nullif(btrim(l.singer_name), '') ORDER BY l.created_at, l.id)
              FILTER (WHERE nullif(btrim(l.singer_name), '') IS NOT NULL AND l.singer_name NOT LIKE '%@%'))[1] AS singer_name
      FROM linked l
      LEFT JOIN public.song_versions sv ON sv.id = l.song_version_id
     GROUP BY l.user_id
  )
  SELECT coalesce(sum(po.recording_count), 0)::integer,
         coalesce(jsonb_agg(to_jsonb(po)), '[]'::jsonb)
    INTO v_linked, v_owners
    FROM per_owner po;

  IF v_linked > 0 THEN
    BEGIN
      INSERT INTO public.notifications (user_id, actor_id, type, recording_id, composition_id, metadata)
      SELECT o.user_id,
             p_user_id,
             'credited_singer_linked',
             o.recording_id,
             o.composition_id,
             jsonb_build_object(
               'singer_name', coalesce(o.singer_name, CASE WHEN v_profile_name LIKE '%@%' THEN NULL ELSE v_profile_name END, ''),
               'recording_count', o.recording_count
             )
        FROM jsonb_to_recordset(v_owners)
             AS o(user_id uuid, recording_id uuid, composition_id uuid, singer_name text, recording_count integer)
       WHERE o.user_id <> p_user_id;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'fn_link_credited_recordings: notifying the owners failed (SQLSTATE %)', SQLSTATE;
    END;
  END IF;

  RETURN v_linked;
END;
$$;

-- Internal: no API role can call it. The trigger below runs it as the function owner; trusted
-- server code (service_role) may call it, e.g. when a credited singer is invited (#674).
REVOKE ALL ON FUNCTION public.fn_link_credited_recordings(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_link_credited_recordings(uuid) TO service_role;

-- Gives the credit back when an account that was just linked is removed again (the rollback of an
-- admin-created account whose later steps failed): the address goes back on the takes that were linked
-- to it, the profile is cleared and the owners' notifications about that account go. Internal, for trusted
-- server code only. Deliberately not a trigger on profile deletion: that would write back the address of
-- someone who deleted their own account.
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

  RETURN v_restored;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_restore_credited_recordings(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_restore_credited_recordings(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.fn_on_auth_user_email_confirmed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET lock_timeout = '2s'
AS $$
BEGIN
  -- Linking is a convenience: whatever goes wrong here must never block a sign-up or a confirmation.
  -- The block is a subtransaction, so a failure leaves no half-done link. The WARNING carries the
  -- SQLSTATE and the account id only: the error text could contain an address.
  BEGIN
    PERFORM public.fn_link_credited_recordings(NEW.id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'link credited recordings failed for account % (SQLSTATE %)', NEW.id, SQLSTATE;
  END;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_on_auth_user_email_confirmed() FROM PUBLIC, anon, authenticated;

-- AFTER INSERT triggers fire in name order: this one must sort after on_auth_user_created
-- (handle_new_user), which creates the profile the recordings are linked to.
DROP TRIGGER IF EXISTS on_auth_user_created_link_recordings ON auth.users;
CREATE TRIGGER on_auth_user_created_link_recordings
AFTER INSERT ON auth.users
FOR EACH ROW
WHEN (NEW.email_confirmed_at IS NOT NULL)
EXECUTE FUNCTION public.fn_on_auth_user_email_confirmed();

DROP TRIGGER IF EXISTS on_auth_user_email_confirmed_link_recordings ON auth.users;
CREATE TRIGGER on_auth_user_email_confirmed_link_recordings
AFTER UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW
WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
EXECUTE FUNCTION public.fn_on_auth_user_email_confirmed();
