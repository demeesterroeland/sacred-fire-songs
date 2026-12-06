-- Story 3.6.7 (#674): invite a credited singer by e-mail.
--
-- An owner who credits a singer with an e-mail address that has no account makes the app send ONE
-- invitation e-mail (the app sends it itself; no account is created for the stranger). This migration
-- holds the record of invitations and the narrow functions that decide, atomically, whether one may go out.
-- The mail itself is sent by trusted server code (lib/singers/singerInvite.ts, secret-key client).
--
-- The record `singer_invitations` is private: nobody reaches it through the API (no grants and no permissive
-- policy, not even for the server role; the only policies are the restrictive suspension guards); only the SECURITY DEFINER functions below read and write it. It stores who
-- invited, which address (trimmed, lower-case), for which take and when. Addresses are never logged.

CREATE TABLE IF NOT EXISTS public.singer_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- An account that is deleted takes the invitations it made with it.
  inviter_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  recording_id uuid REFERENCES public.user_recordings(id) ON DELETE SET NULL,
  email_norm text NOT NULL,
  -- The mailbox without a "+tag" (user+1@x and user+2@x are one mailbox): what the 30-day rule compares.
  -- Sending and the member lookup always use the exact address in email_norm.
  email_key text GENERATED ALWAYS AS (regexp_replace(email_norm, '\+[^@]*@', '@')) STORED,
  -- reserved: the mail is being sent, or how it ended is unknown (it blocks the address like a sent one);
  -- sent / failed: the outcome (failed = the server refused it or was never reached); skipped: no mail is configured.
  status text NOT NULL CHECK (status IN ('reserved', 'sent', 'failed', 'linked', 'suppressed', 'skipped')),
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_singer_invitations_email ON public.singer_invitations (email_norm, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_singer_invitations_email_key ON public.singer_invitations (email_key, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_singer_invitations_inviter ON public.singer_invitations (inviter_id, created_at DESC);
-- Deleting a take sets recording_id to null: without an index that would scan the whole table.
CREATE INDEX IF NOT EXISTS idx_singer_invitations_recording ON public.singer_invitations (recording_id) WHERE recording_id IS NOT NULL;

ALTER TABLE public.singer_invitations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.singer_invitations FROM PUBLIC, anon, authenticated, service_role;
SELECT public.fn_suspension_write_guard_policies('public.singer_invitations');

-- When an account is deleted, the records about that person's address go too (the ones they made go through
-- the foreign key above). It runs after the profile is deleted and must never stop the deletion: a failure is
-- only reported as a warning, without the address.
CREATE OR REPLACE FUNCTION public.fn_forget_singer_invitations()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF OLD.email IS NOT NULL THEN
    BEGIN
      DELETE FROM public.singer_invitations
       WHERE email_key = regexp_replace(lower(btrim(OLD.email)), '\+[^@]*@', '@');
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'fn_forget_singer_invitations: clean-up failed (SQLSTATE %)', SQLSTATE;
    END;
  END IF;
  RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_forget_singer_invitations() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_forget_singer_invitations ON public.profiles;
CREATE TRIGGER trg_forget_singer_invitations
  AFTER DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.fn_forget_singer_invitations();

-- Decides what saving a singer's address on a take leads to, and records it. Internal: trusted server
-- code (service_role) only, with the caller's id taken from the verified session, never from the browser.
-- Returns jsonb: {outcome, ...}. `p_can_send` is false when the app has no mail or no site address
-- configured; then nothing is recorded as an invitation.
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

  -- An address that belongs to a confirmed member links that member's profile (the same function the
  -- confirmation trigger uses) and sends nothing. The result is the same shape and wording as for any
  -- other address towards the caller; only this server-side outcome differs.
  SELECT u.id INTO v_member
    FROM auth.users u
   WHERE lower(btrim(u.email)) = v_email
     AND u.email_confirmed_at IS NOT NULL
   ORDER BY u.created_at
   LIMIT 1;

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

REVOKE ALL ON FUNCTION public.fn_process_singer_invite(uuid, uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_process_singer_invite(uuid, uuid, boolean) TO service_role;

-- Records how the send ended. Only a reserved invitation can be finished, and only once.
CREATE OR REPLACE FUNCTION public.fn_finish_singer_invite(p_invitation_id uuid, p_sent boolean)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.singer_invitations
     SET status = CASE WHEN p_sent THEN 'sent' ELSE 'failed' END,
         finished_at = now()
   WHERE id = p_invitation_id
     AND status = 'reserved';
$$;

REVOKE ALL ON FUNCTION public.fn_finish_singer_invite(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_finish_singer_invite(uuid, boolean) TO service_role;

-- For the owner's take list: which of these takes (the caller's own, still without a singer profile) have
-- an invitation recorded by THIS owner for the address the take stores now: one that was sent, or one that
-- was suppressed because the address was invited (by anybody) in the last 30 days. Both count, so a take of
-- an address somebody else invited looks exactly like one of a fresh address, and the take list cannot
-- reveal who invited whom. The label stays true: an invitation did go to that address. Read-only; the
-- address itself is not returned.
CREATE OR REPLACE FUNCTION public.own_recording_singer_invited(p_recording_ids uuid[])
RETURNS TABLE (recording_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT ur.id
    FROM public.user_recordings ur
   WHERE ur.id = ANY (p_recording_ids)
     AND ur.user_id = auth.uid()
     AND ur.singer_profile_id IS NULL
     AND ur.singer_email IS NOT NULL
     AND EXISTS (
       SELECT 1 FROM public.singer_invitations i
        WHERE i.inviter_id = auth.uid()
          AND i.status IN ('sent', 'suppressed')
          AND i.email_norm = lower(btrim(ur.singer_email))
     );
$$;

REVOKE ALL ON FUNCTION public.own_recording_singer_invited(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.own_recording_singer_invited(uuid[]) TO authenticated;
