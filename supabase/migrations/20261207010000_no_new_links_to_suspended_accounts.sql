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
