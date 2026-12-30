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
-- The message names no reason. Only a suspension raises it, so a member who tries the link can infer one.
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

-- 4. Inviting a credited singer (20261206220000). The only change: a suspended account's address is
-- treated as an address that is not invited again. CREATE OR REPLACE keeps the grants (service_role only).
CREATE OR REPLACE FUNCTION public.fn_process_singer_invite(p_user_id uuid, p_recording_id uuid, p_can_send boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  c_retry_window constant interval := interval '30 days';
  c_daily_limit constant integer := 5;
  v_email text;
  v_key text;
  v_profile uuid;
  v_composition_title text;
  v_owner_name text;
  v_member uuid;
  v_linked boolean;
  v_suspended boolean;
  v_id uuid;
BEGIN
  IF p_user_id IS NULL OR p_recording_id IS NULL THEN
    RETURN jsonb_build_object('outcome', 'none');
  END IF;

  IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user_id AND p.status = 'suspended') THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;

  -- Requests of one member are handled one after the other, and so are requests for one address, so the
  -- limits hold when several arrive at the same moment (a counter that is read and then written would let
  -- them all through). Fixed order: member first, address second, so two requests can never wait for
  -- each other. The locks are released at the end of the transaction.
  PERFORM pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.member:' || p_user_id::text, 0));

  -- An address is not kept for ever: the 30-day rule needs a month, so a record older than a year goes.
  DELETE FROM public.singer_invitations WHERE created_at < now() - interval '1 year';

  SELECT nullif(lower(btrim(ur.singer_email)), ''), ur.singer_profile_id, c.title
    INTO v_email, v_profile, v_composition_title
    FROM public.user_recordings ur
    LEFT JOIN public.song_versions sv ON sv.id = ur.song_version_id
    LEFT JOIN public.compositions c ON c.id = sv.composition_id
   WHERE ur.id = p_recording_id
     AND ur.user_id = p_user_id;

  -- Exactly ONE plain address (letters, digits, the usual signs, dot-separated labels, no quotes, no brackets,
  -- no comma, colon or semicolon). Anything else would be read by a mail library as an address list or as a
  -- name plus an address: it would reach the same mailbox, get round the 30-day rule and carry member-typed
  -- text into the recipient name. The attribution stays saved; it just invites nobody.
  IF NOT FOUND OR v_profile IS NOT NULL OR v_email IS NULL
     OR char_length(v_email) > 254
     OR v_email !~ '^[a-z0-9.!#$%&''*+/=?^_{|}~-]+@[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$' THEN
    RETURN jsonb_build_object('outcome', 'none');
  END IF;

  -- One lock per mailbox (without the +tag), so two requests for user+1@x and user+2@x wait for each other.
  v_key := regexp_replace(v_email, '\+[^@]*@', '@');
  PERFORM pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.address:' || v_key, 0));

  -- At most 5 lookups per member per rolling day, whatever came of them (a failed send and a member link
  -- count too), so nobody can test addresses in bulk. Over the limit nothing is looked up and nothing is
  -- recorded; the attribution is saved all the same.
  IF (SELECT count(*) FROM public.singer_invitations i
       WHERE i.inviter_id = p_user_id AND i.created_at > now() - interval '24 hours') >= c_daily_limit THEN
    RETURN jsonb_build_object('outcome', 'limit');
  END IF;

  -- The address of a suspended account (confirmed or not) is never linked and never mailed (Story 3.6.12).
  -- From here on it is handled like an address that was invited already, so the owner cannot tell.
  v_suspended := EXISTS (
    SELECT 1 FROM auth.users u
      JOIN public.profiles p ON p.id = u.id
     WHERE lower(btrim(u.email)) = v_email
       AND p.status = 'suspended'
  );

  -- An address that belongs to a confirmed member links that member's profile (the same function the
  -- confirmation trigger uses) and sends nothing. The result is the same shape and wording as for any
  -- other address towards the caller; only this server-side outcome differs.
  IF NOT v_suspended THEN
    SELECT u.id INTO v_member
      FROM auth.users u
     WHERE lower(btrim(u.email)) = v_email
       AND u.email_confirmed_at IS NOT NULL
     ORDER BY u.created_at
     LIMIT 1;
  END IF;

  IF v_member IS NOT NULL THEN
    v_linked := true;
    BEGIN
      PERFORM public.fn_link_credited_recordings(v_member);
    EXCEPTION WHEN OTHERS THEN
      -- Never the address in the message: the SQLSTATE and the take only.
      v_linked := false;
      RAISE WARNING 'fn_process_singer_invite: linking take % failed (SQLSTATE %)', p_recording_id, SQLSTATE;
    END;
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
    VALUES (p_user_id, p_recording_id, v_email, CASE WHEN v_linked THEN 'linked' ELSE 'failed' END, now());
    RETURN jsonb_build_object('outcome', 'linked');
  END IF;

  -- The same owner, take and address are not invited again while the first invitation stands. This comes AFTER
  -- the limit and the member lookup: a person who signed up since (or a member who was linked, then removed)
  -- is linked now, not ignored for 30 days, and the lookup stays behind the daily limit.
  IF EXISTS (
    SELECT 1 FROM public.singer_invitations i
     WHERE i.inviter_id = p_user_id AND i.recording_id = p_recording_id AND i.email_norm = v_email
       AND i.created_at > now() - c_retry_window
       AND i.status IN ('sent', 'reserved')
  ) THEN
    RETURN jsonb_build_object('outcome', 'unchanged');
  END IF;

  -- One invitation per mailbox (the address without its +tag) per 30 days, whoever the owner is. A sent invitation counts, and so does a
  -- reserved one however old it is: nobody recorded how its send ended, so the mail may well have gone out,
  -- and one mail too few is better than a second one to a stranger. Only a send that definitely failed
  -- (recorded as failed) frees the address. The attribution is saved either way, and the caller cannot tell
  -- this from any other outcome.
  IF EXISTS (
    SELECT 1 FROM public.singer_invitations i
     WHERE i.email_key = v_key
       AND i.created_at > now() - c_retry_window
       AND i.status IN ('sent', 'reserved')
  ) THEN
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
    VALUES (p_user_id, p_recording_id, v_email, 'suppressed', now());
    RETURN jsonb_build_object('outcome', 'suppressed');
  END IF;

  IF NOT p_can_send THEN
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status)
    VALUES (p_user_id, p_recording_id, v_email, 'skipped');
    RETURN jsonb_build_object('outcome', 'skipped');
  END IF;

  -- Where an unknown address would now be invited, a suspended account's address is only recorded.
  IF v_suspended THEN
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
    VALUES (p_user_id, p_recording_id, v_email, 'suppressed', now());
    RETURN jsonb_build_object('outcome', 'suppressed');
  END IF;

  INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status)
  VALUES (p_user_id, p_recording_id, v_email, 'reserved')
  RETURNING id INTO v_id;

  SELECT nullif(btrim(p.full_name), '') INTO v_owner_name FROM public.profiles p WHERE p.id = p_user_id;

  RETURN jsonb_build_object(
    'outcome', 'reserved',
    'invitation_id', v_id,
    'email', v_email,
    'owner_name', v_owner_name,
    'song_title', v_composition_title
  );
END;
$$;
