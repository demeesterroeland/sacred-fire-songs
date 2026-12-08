-- Story 4.6.12 (#892): no invitation for a recording the singer could not hear.
--
-- 'private' = an address was looked up for a recording that its singer cannot hear: a private song, or a private
-- recording without "let the singer listen". No invitation was sent.
ALTER TABLE public.singer_invitations DROP CONSTRAINT singer_invitations_status_check;
ALTER TABLE public.singer_invitations ADD CONSTRAINT singer_invitations_status_check
  CHECK (status IN ('reserved', 'sent', 'failed', 'linked', 'suppressed', 'skipped', 'private'));

-- As in 20261207060000, with v_can_hear. CREATE OR REPLACE keeps the privileges.
CREATE OR REPLACE FUNCTION public.fn_process_singer_invite(
  p_user_id uuid,
  p_recording_id uuid,
  p_can_send boolean,
  p_separate_aliases boolean DEFAULT false
)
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
  v_can_hear boolean;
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

  SELECT nullif(lower(btrim(ur.singer_email)), ''), ur.singer_profile_id, c.title,
         coalesce(c.is_public, false) AND (ur.singer_can_listen OR (ur.is_public AND ur.singer_consent_confirmed))
    INTO v_email, v_profile, v_composition_title, v_can_hear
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
    -- A recording the singer cannot hear gives one answer for every address, so the owner learns nothing.
    RETURN jsonb_build_object('outcome', CASE WHEN v_can_hear THEN 'linked' ELSE 'private' END);
  END IF;

  -- Nobody is asked to sign up for a recording they could not hear afterwards (Story 4.6.12, #892). The attempt
  -- counts for the day and does not block the address: once the singer may listen, the invitation goes out.
  IF NOT v_can_hear THEN
    INSERT INTO public.singer_invitations (inviter_id, recording_id, email_norm, status, finished_at)
    VALUES (p_user_id, p_recording_id, v_email, 'private', now());
    RETURN jsonb_build_object('outcome', 'private');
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
  -- this from any other outcome that sends nothing. With p_separate_aliases (a test server) the exact address
  -- counts instead of the mailbox.
  IF EXISTS (
    SELECT 1 FROM public.singer_invitations i
     WHERE i.email_key = v_key
       AND (p_separate_aliases IS NOT TRUE OR i.email_norm = v_email)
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

-- As in 20261207070000. 'private' was never an invitation, so admins do not see it, like 'linked'.
CREATE OR REPLACE FUNCTION public.admin_list_singer_invitations(
  p_filter text DEFAULT 'all',
  p_limit integer DEFAULT 50,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  created_at timestamptz,
  inviter_id uuid,
  inviter_name text,
  masked_email text,
  song_title text,
  status text,
  joined boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_filter text := coalesce(p_filter, 'all');
BEGIN
  PERFORM public.fn_refuse_pat_session();
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can see singer invitations' USING ERRCODE = '42501';
  END IF;
  IF v_filter NOT IN ('all', 'sent', 'failed', 'blocked') THEN
    RAISE EXCEPTION 'Unknown filter' USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  SELECT i.id,
         i.created_at,
         i.inviter_id,
         coalesce(nullif(btrim(p.full_name), ''), p.email),
         -- At most two characters and never the whole name: "singer+choir@x" is "si…@x", "abc@x" is "a…@x".
         left(a.name, CASE WHEN length(a.name) > 3 THEN 2 WHEN length(a.name) > 1 THEN 1 ELSE 0 END)
           || '…@' || split_part(i.email_norm, '@', 2),
         c.title,
         i.status,
         EXISTS (
           SELECT 1 FROM auth.users u
            WHERE lower(btrim(u.email)) = i.email_norm
              AND u.email_confirmed_at >= i.created_at
         )
    -- The page is cut first: what follows runs for its rows only, not for every row before it.
    FROM (
      SELECT s.*
        FROM public.singer_invitations s
       WHERE CASE v_filter
               WHEN 'sent' THEN s.status = 'sent'
               WHEN 'failed' THEN s.status IN ('failed', 'reserved', 'skipped')
               WHEN 'blocked' THEN s.status = 'suppressed'
               ELSE s.status NOT IN ('linked', 'private')
             END
       ORDER BY s.created_at DESC, s.id DESC
       LIMIT least(greatest(coalesce(p_limit, 50), 0), 200)
      OFFSET greatest(coalesce(p_offset, 0), 0)
    ) i
   CROSS JOIN LATERAL (SELECT split_part(split_part(i.email_norm, '@', 1), '+', 1) AS name) a
    LEFT JOIN public.profiles p ON p.id = i.inviter_id
    LEFT JOIN public.user_recordings ur ON ur.id = i.recording_id
    LEFT JOIN public.song_versions sv ON sv.id = ur.song_version_id
    LEFT JOIN public.compositions c ON c.id = sv.composition_id
   ORDER BY i.created_at DESC, i.id DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_reveal_singer_invitation(p_invitation_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_email text;
  v_inviter uuid;
BEGIN
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can see singer invitations' USING ERRCODE = '42501';
  END IF;

  SELECT i.email_norm, i.inviter_id INTO v_email, v_inviter
    FROM public.singer_invitations i
   WHERE i.id = p_invitation_id AND i.status NOT IN ('linked', 'private');
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
  VALUES (auth.uid(), v_inviter, 'singer_invitation_address_viewed', jsonb_build_object('invitation_id', p_invitation_id));

  RETURN v_email;
END;
$$;
