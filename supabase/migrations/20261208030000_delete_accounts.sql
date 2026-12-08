-- Story 3.6.14 (#912): delete a user account, by an admin or by the member.
--
-- 1. A request blocks the account at once (a suspension, Story 3.6.3) and sets a date 14 days ahead.
-- 2. Until that date an admin can undo it, and a member who asked for it themselves, with the link in their e-mail.
-- 3. After that date the server removes the person's files and then calls fn_finish_account_deletion, which does
--    everything in the database in one transaction.

CREATE TABLE public.account_deletions (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  -- The member, or the admin who deletes the member. That admin gets the public playlists.
  requested_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- Kept apart from requested_by, which becomes NULL when that admin is deleted.
  by_member boolean NOT NULL,
  requested_at timestamptz NOT NULL DEFAULT now(),
  delete_after timestamptz NOT NULL DEFAULT now() + interval '14 days',
  -- An account that was suspended before the request stays suspended after an undo.
  was_suspended boolean NOT NULL,
  -- Set when the server starts to remove the files. From then on there is no undo.
  started_at timestamptz
);

CREATE INDEX account_deletions_requested_by_idx ON public.account_deletions (requested_by);

ALTER TABLE public.account_deletions ENABLE ROW LEVEL SECURITY;

-- Written by the functions below only.
REVOKE ALL ON TABLE public.account_deletions FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON TABLE public.account_deletions TO authenticated, service_role;

CREATE POLICY "Admins can read account deletions" ON public.account_deletions
  FOR SELECT TO authenticated USING ((SELECT public.fn_is_admin()));

SELECT public.fn_suspension_write_guard_policies('public.account_deletions');

-- The addresses of an account, in lower case: of the sign-in account and of the profile. They differ when the address
-- was changed in the sign-in service only.
CREATE FUNCTION public.fn_account_addresses(p_user_id uuid)
RETURNS text[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT coalesce(array_agg(DISTINCT lower(btrim(a.email))), '{}')
    FROM (
      SELECT p.email::text FROM public.profiles p WHERE p.id = p_user_id
      UNION ALL
      SELECT u.email::text FROM auth.users u WHERE u.id = p_user_id
    ) a
   WHERE btrim(a.email) <> '';
$$;

REVOKE ALL ON FUNCTION public.fn_account_addresses(uuid) FROM PUBLIC, anon, authenticated, service_role;

-- Ask for a deletion. p_confirm_email is what the person typed: it must be an address of the account.
CREATE FUNCTION public.fn_request_account_deletion(p_target uuid, p_confirm_email text)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller uuid := auth.uid();
  v_profile public.profiles%ROWTYPE;
  v_delete_after timestamptz;
BEGIN
  PERFORM public.fn_refuse_pat_session();
  IF v_caller IS NULL OR public.fn_is_suspended()
    OR NOT (coalesce(p_target = v_caller, false) OR public.fn_is_admin())
  THEN
    RAISE EXCEPTION 'You cannot delete this account' USING ERRCODE = '42501', HINT = 'not_allowed';
  END IF;

  -- Same lock as a role change and a suspension, taken before any row lock.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

  SELECT * INTO v_profile FROM public.profiles p WHERE p.id = p_target FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;
  IF EXISTS (SELECT 1 FROM public.account_deletions d WHERE d.user_id = p_target) THEN
    RAISE EXCEPTION 'This account is already being deleted' USING ERRCODE = 'P0001', HINT = 'already_requested';
  END IF;
  IF NOT lower(btrim(coalesce(p_confirm_email, ''))) = ANY (public.fn_account_addresses(p_target)) THEN
    RAISE EXCEPTION 'The typed address is not the address of this account'
      USING ERRCODE = 'P0001', HINT = 'confirmation';
  END IF;

  IF v_profile.status <> 'suspended' THEN
    -- trg_guard_last_active_admin refuses the last active admin (hint last_admin).
    UPDATE public.profiles
       SET status = 'suspended', suspended_at = now(), suspended_by = v_caller, suspension_reason = NULL
     WHERE id = p_target;
  END IF;

  INSERT INTO public.account_deletions (user_id, requested_by, by_member, was_suspended)
  VALUES (p_target, v_caller, p_target = v_caller, v_profile.status = 'suspended')
  RETURNING delete_after INTO v_delete_after;

  INSERT INTO public.admin_audit_log (actor_id, target_user_id, action)
  VALUES (v_caller, p_target, 'account_deletion_requested');

  RETURN v_delete_after;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_request_account_deletion(uuid, text) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_request_account_deletion(uuid, text) TO authenticated;

-- Undo a deletion that has not started yet: an admin, or the server for a member who asked for it themselves (they
-- cannot sign in, so the server has checked the link in their e-mail). What an admin asked for, only an admin undoes.
CREATE FUNCTION public.fn_cancel_account_deletion(p_target uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_by_server boolean := auth.uid() IS NULL AND coalesce(auth.role() = 'service_role', false);
  v_deletion public.account_deletions%ROWTYPE;
BEGIN
  PERFORM public.fn_refuse_pat_session();
  IF NOT v_by_server AND (public.fn_is_suspended() OR NOT public.fn_is_admin()) THEN
    RAISE EXCEPTION 'Only admins can undo a deletion' USING ERRCODE = '42501', HINT = 'not_allowed';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

  SELECT * INTO v_deletion FROM public.account_deletions d WHERE d.user_id = p_target FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'This account is not being deleted' USING ERRCODE = 'P0002', HINT = 'not_requested';
  END IF;
  IF v_by_server AND NOT v_deletion.by_member THEN
    RAISE EXCEPTION 'Only admins can undo this deletion' USING ERRCODE = '42501', HINT = 'not_allowed';
  END IF;
  IF v_deletion.started_at IS NOT NULL THEN
    RAISE EXCEPTION 'The deletion has already started' USING ERRCODE = 'P0001', HINT = 'started';
  END IF;

  -- First the row: trg_guard_deletion_pending refuses to activate an account that has one.
  DELETE FROM public.account_deletions WHERE user_id = p_target;
  IF NOT v_deletion.was_suspended THEN
    UPDATE public.profiles
       SET status = 'active', suspended_at = NULL, suspended_by = NULL, suspension_reason = NULL
     WHERE id = p_target;
  END IF;

  INSERT INTO public.admin_audit_log (actor_id, target_user_id, action)
  VALUES (coalesce(auth.uid(), p_target), p_target, 'account_deletion_cancelled');
END;
$$;

REVOKE ALL ON FUNCTION public.fn_cancel_account_deletion(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_cancel_account_deletion(uuid) TO authenticated, service_role;

-- An account that is being deleted stays blocked: the undo above is the only way back.
CREATE FUNCTION public.fn_guard_deletion_pending()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.account_deletions d WHERE d.user_id = NEW.id) THEN
    RAISE EXCEPTION 'This account is being deleted' USING ERRCODE = 'P0001', HINT = 'deletion_pending';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_deletion_pending() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_guard_deletion_pending
  BEFORE UPDATE OF status ON public.profiles
  FOR EACH ROW
  WHEN (OLD.status = 'suspended' AND NEW.status <> 'suspended')
  EXECUTE FUNCTION public.fn_guard_deletion_pending();

-- The accounts whose date has passed, marked as started. A run that stopped halfway gets them again.
CREATE FUNCTION public.fn_start_due_account_deletions()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.account_deletions d
     SET started_at = coalesce(d.started_at, now())
   WHERE d.delete_after <= now()
  RETURNING d.user_id;
$$;

REVOKE ALL ON FUNCTION public.fn_start_due_account_deletions() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_start_due_account_deletions() TO service_role;

-- Delete one started account for good. The server has removed the files before it calls this. True when the account
-- was deleted, false when there was nothing (left) to delete.
CREATE FUNCTION public.fn_finish_account_deletion(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_deletion public.account_deletions%ROWTYPE;
  v_new_owner uuid;
  v_addresses text[] := public.fn_account_addresses(p_user_id);
BEGIN
  -- The admin who gets the playlists stays an active admin until the end of this transaction.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

  SELECT * INTO v_deletion
    FROM public.account_deletions d
   WHERE d.user_id = p_user_id AND d.started_at IS NOT NULL AND d.delete_after <= now()
   FOR UPDATE;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  -- Songs and versions stay, without the person.
  UPDATE public.compositions SET owner_id = NULL WHERE owner_id = p_user_id;
  UPDATE public.song_versions SET contributor_id = NULL WHERE contributor_id = p_user_id;

  -- Public playlists go to the admin who deleted the member, otherwise to the active admin with the oldest account.
  -- Private ones go with the profile. So does "My Favorites", public or not: the app finds somebody's Favorites by
  -- that title, so the admin would get a second one.
  SELECT p.id INTO v_new_owner
    FROM public.profiles p
   WHERE p.role = 'admin' AND p.status = 'active' AND p.id <> p_user_id
   ORDER BY (p.id = v_deletion.requested_by) IS TRUE DESC, p.created_at, p.id
   LIMIT 1;
  IF v_new_owner IS NULL THEN
    RAISE EXCEPTION 'No active admin to take over the playlists' USING ERRCODE = 'P0001', HINT = 'last_admin';
  END IF;
  UPDATE public.playlists
     SET owner_id = v_new_owner
   WHERE owner_id = p_user_id AND is_public AND title <> 'My Favorites';

  -- Recordings of others in which the person sings, linked to the account or credited by address: no name, and
  -- private. The consent goes too, so publishing it again asks for it. The person's own recordings go with the profile.
  UPDATE public.user_recordings
     SET singer_profile_id = NULL,
         singer_name = NULL,
         singer_email = NULL,
         singer_can_listen = false,
         is_public = false,
         singer_consent_confirmed = false
   WHERE user_id <> p_user_id
     AND (singer_profile_id = p_user_id OR lower(btrim(singer_email)) = ANY (v_addresses));

  -- Messages to others: without the name. "This singer has an account now" is no longer true, so it goes.
  DELETE FROM public.notifications WHERE actor_id = p_user_id AND type = 'credited_singer_linked';
  UPDATE public.notifications SET metadata = metadata - 'actor_name' - 'reviewer_name' WHERE actor_id = p_user_id;

  -- The audit log keeps that something happened, not to whom: older entries can hold the address or a reason.
  UPDATE public.admin_audit_log SET details = '{}'::jsonb WHERE target_user_id = p_user_id;
  INSERT INTO public.admin_audit_log (actor_id, action, details)
  VALUES (
    CASE WHEN NOT v_deletion.by_member THEN v_deletion.requested_by END,
    'account_deleted',
    jsonb_build_object('by_member', v_deletion.by_member)
  );

  -- The log of the sign-in service holds the address in every entry.
  DELETE FROM auth.audit_log_entries e
   WHERE e.payload->>'actor_id' = p_user_id::text
      OR e.payload->'traits'->>'user_id' = p_user_id::text
      OR lower(e.payload->>'actor_username') = ANY (v_addresses)
      OR lower(e.payload->'traits'->>'user_email') = ANY (v_addresses);

  -- The profile and everything that belongs to it goes with the sign-in account.
  DELETE FROM auth.users WHERE id = p_user_id;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_finish_account_deletion(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_finish_account_deletion(uuid) TO service_role;
