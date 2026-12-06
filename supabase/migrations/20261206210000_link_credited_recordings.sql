-- Story 3.6.8 (#675): recordings that credit a singer by e-mail are linked to the singer's profile
-- once that e-mail address is confirmed.

CREATE INDEX IF NOT EXISTS idx_user_recordings_credited_email
  ON public.user_recordings (lower(btrim(singer_email)))
  WHERE singer_profile_id IS NULL AND singer_email IS NOT NULL;

CREATE OR REPLACE FUNCTION public.fn_link_credited_recordings(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_email text;
  v_linked integer;
BEGIN
  SELECT lower(btrim(u.email))
    INTO v_email
    FROM auth.users u
   WHERE u.id = p_user_id
     AND u.email_confirmed_at IS NOT NULL;

  IF v_email IS NULL OR v_email = '' THEN
    RETURN 0;
  END IF;

  UPDATE public.user_recordings ur
     SET singer_profile_id = p_user_id,
         singer_email = NULL
   WHERE ur.singer_profile_id IS NULL
     AND ur.singer_email IS NOT NULL
     AND lower(btrim(ur.singer_email)) = v_email;
  GET DIAGNOSTICS v_linked = ROW_COUNT;

  RETURN v_linked;
END;
$$;

-- Internal: no API role can call it. The trigger below runs it as the function owner; trusted
-- server code (service_role) may call it, e.g. when a credited singer is invited (#674).
REVOKE ALL ON FUNCTION public.fn_link_credited_recordings(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_link_credited_recordings(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.fn_on_auth_user_email_confirmed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM public.fn_link_credited_recordings(NEW.id);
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
