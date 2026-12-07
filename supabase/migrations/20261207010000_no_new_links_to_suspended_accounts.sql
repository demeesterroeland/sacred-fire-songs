-- Story 3.6.12 (#847): no new singer links and no new shares for a suspended account.
-- Date: 2026-12-07
--
-- Everything a suspended account has stays visible, and existing singer links and shares stay; only
-- new ones are refused.

-- 1. The singer dialog and the share dialog do not offer a suspended account.
CREATE OR REPLACE FUNCTION public.search_users_for_sharing(search_term text)
RETURNS TABLE (
  id uuid,
  full_name text,
  avatar_url text,
  is_musician boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.id, p.full_name, p.avatar_url, p.role IN ('musician', 'expert')
    FROM public.profiles p
   WHERE auth.uid() IS NOT NULL
     AND p.id <> auth.uid()
     AND p.status = 'active'
     AND char_length(trim(search_term)) >= 2
     AND (
       p.full_name ILIKE ('%' || trim(search_term) || '%')
       OR lower(p.email) = lower(trim(search_term))
     )
   ORDER BY p.full_name NULLS LAST
   LIMIT 10;
$$;

-- 2. No new link to a suspended account, whoever writes (app, direct API call, server code).
--
-- Used by the guards below. The profile row is locked FOR SHARE, which conflicts with the row lock a
-- suspension takes: a link and a suspension that happen at the same moment run one after the other. Either
-- the link is committed first (it is then an existing link) or the suspension is, and the link is refused.
-- The message does not say why the account cannot be added.
CREATE OR REPLACE FUNCTION public.fn_require_active_account(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_status text;
BEGIN
  SELECT p.status INTO v_status FROM public.profiles p WHERE p.id = p_user_id FOR SHARE;
  IF v_status = 'suspended' THEN
    RAISE EXCEPTION 'This account cannot be added' USING ERRCODE = '42501', HINT = 'account_unavailable';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_require_active_account(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.fn_guard_singer_link()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.singer_profile_id IS NULL THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    -- Saving the same singer again is not a new link.
    IF NEW.singer_profile_id IS NOT DISTINCT FROM OLD.singer_profile_id THEN
      RETURN NEW;
    END IF;
  ELSIF EXISTS (
    -- An upsert runs this before it finds the existing row.
    SELECT 1 FROM public.user_recordings ur WHERE ur.id = NEW.id AND ur.singer_profile_id = NEW.singer_profile_id
  ) THEN
    RETURN NEW;
  END IF;
  PERFORM public.fn_require_active_account(NEW.singer_profile_id);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_singer_link() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_singer_link ON public.user_recordings;
CREATE TRIGGER trg_guard_singer_link
BEFORE INSERT OR UPDATE OF singer_profile_id ON public.user_recordings
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_singer_link();

CREATE OR REPLACE FUNCTION public.fn_guard_recording_share()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- An existing share stays: writing the same pair again is left to the unique constraint.
  IF EXISTS (
    SELECT 1 FROM public.recording_shares rs
     WHERE rs.recording_id = NEW.recording_id AND rs.shared_with_user_id = NEW.shared_with_user_id
  ) THEN
    RETURN NEW;
  END IF;
  PERFORM public.fn_require_active_account(NEW.shared_with_user_id);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_recording_share() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_recording_share ON public.recording_shares;
CREATE TRIGGER trg_guard_recording_share
BEFORE INSERT OR UPDATE OF recording_id, shared_with_user_id ON public.recording_shares
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_recording_share();

-- 3. Crediting by e-mail address. The linking function (20261206210000) leaves a suspended account alone.
-- The only changes: the account's status is read with the same FOR SHARE lock as the guards, and a
-- suspended account returns 0. The takes keep the typed address, so they can be linked after reactivation.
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
  v_status text;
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

  SELECT nullif(btrim(p.full_name), ''), p.status
    INTO v_profile_name, v_status
    FROM public.profiles p
   WHERE p.id = p_user_id
     FOR SHARE;

  IF v_status = 'suspended' THEN
    RETURN 0;
  END IF;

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
