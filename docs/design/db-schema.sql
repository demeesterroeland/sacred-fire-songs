-- =============================================================================
-- Sacred Fire Songs: database schema (reference)
--
-- GENERATED FILE. DO NOT EDIT BY HAND.
--
-- Source:     supabase/migrations/ (the only way to install or upgrade a database)
-- Regenerate: npm run db:schema
--             It builds a throwaway local Supabase stack from the migrations and writes this file.
--             Run it whenever a migration changes the schema and commit the result.
-- CI:         the db job generates the file again and fails on any difference.
-- Conflicts:  when a merge conflicts in this file, take either side, merge the migrations,
--             then run `npm run db:schema` again. Never resolve it by hand.
--
-- Shows the final schema, each object once in its current form. It is a reference to read,
-- not an install script: a database is built or upgraded only by running the migrations.
--
-- GRANTS: the default privileges of the platform are left out. Supabase gives new tables, functions and
-- sequences to anon, authenticated and service_role by default, and that default differs between image
-- versions, so it is cleared before the dump: this file shows only the grants and revokes that our
-- migrations make. A real database can give a role more privileges than shown here (for example anon
-- INSERT, UPDATE and DELETE on a table that has a SELECT grant below). Never read a missing
-- GRANT as no access. Row-level security (the policies below) is what protects the rows, not the grants.
-- It does not guard TRUNCATE, REFERENCES, TRIGGER and MAINTAIN: a migration revokes those from anon and
-- authenticated, and supabase/tests/database/api_privileges.test.sql checks it on a real database.
--
-- SCOPE: the schema public, plus our policies and triggers on auth and storage, and the storage buckets and
-- extensions that the migrations create. The other objects of the Supabase-managed schemas are the platform's
-- and are not shown. The build fails when a migration changes anything else there, or adds a schema, a
-- publication or a role.
--
-- NOT CHECKED: role memberships and role settings, revoked default privileges, a dropped schema, publication or
-- role, and objects in other existing schemas (for example extensions). Review a migration that touches these
-- by reading it: this file does not change.
-- Built with PostgreSQL 17 on the local Supabase stack.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Schema public
-- -----------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;

-- -----------------------------------------------------------------------------
-- Type public.user_role
-- -----------------------------------------------------------------------------

CREATE TYPE public.user_role AS ENUM (
    'admin',
    'expert',
    'musician',
    'member',
    'gatekeeper'
);

-- -----------------------------------------------------------------------------
-- Function public.admin_list_singer_invitations(text, integer, integer)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.admin_list_singer_invitations(p_filter text DEFAULT 'all'::text, p_limit integer DEFAULT 50, p_offset integer DEFAULT 0) RETURNS TABLE(id uuid, created_at timestamp with time zone, inviter_id uuid, inviter_name text, masked_email text, song_title text, status text, joined boolean)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.admin_list_singer_invitations(p_filter text, p_limit integer, p_offset integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.admin_list_singer_invitations(p_filter text, p_limit integer, p_offset integer) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.admin_reveal_singer_invitation(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.admin_reveal_singer_invitation(p_invitation_id uuid) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.admin_reveal_singer_invitation(p_invitation_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.admin_reveal_singer_invitation(p_invitation_id uuid) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.admin_set_user_role(uuid, public.user_role)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.admin_set_user_role(target_user uuid, new_role public.user_role) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  caller uuid := auth.uid();
  old_role public.user_role;
  other_active_admins integer;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  -- Serialise role changes so two admins cannot demote each other at the same moment.
  -- Take the lock before the admin check: each later statement gets a fresh snapshot, so a
  -- caller demoted by a concurrent change is refused once that change commits.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;

  IF caller IS NULL OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can change roles' USING ERRCODE = '42501';
  END IF;

  IF target_user IS NULL OR new_role IS NULL THEN
    RAISE EXCEPTION 'A user and a role are required' USING ERRCODE = '22023';
  END IF;

  -- The legacy musician role is shown on old accounts but can no longer be assigned.
  IF new_role = 'musician' THEN
    RAISE EXCEPTION 'This role can no longer be assigned' USING ERRCODE = '22023';
  END IF;

  IF target_user = caller THEN
    RAISE EXCEPTION 'You cannot change your own role' USING ERRCODE = 'P0001';
  END IF;

  SELECT p.role INTO old_role FROM public.profiles p WHERE p.id = target_user FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002';
  END IF;

  IF old_role IS NOT DISTINCT FROM new_role THEN
    RETURN false;
  END IF;

  IF old_role = 'admin' AND new_role <> 'admin' THEN
    -- "Active" = not suspended. Read through to_jsonb so this also works before the
    -- profiles.status column of Story 3.6.3 exists.
    SELECT count(*) INTO other_active_admins
      FROM public.profiles p
     WHERE p.role = 'admin'
       AND p.id <> target_user
       AND coalesce(to_jsonb(p) ->> 'status', 'active') <> 'suspended';
    IF other_active_admins = 0 THEN
      RAISE EXCEPTION 'At least one active admin is required' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  UPDATE public.profiles SET role = new_role WHERE id = target_user;

  INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
  VALUES (
    caller,
    target_user,
    'role_changed',
    jsonb_build_object('old_role', old_role::text, 'new_role', new_role::text)
  );

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_role(target_user uuid, new_role public.user_role) FROM PUBLIC;
GRANT ALL ON FUNCTION public.admin_set_user_role(target_user uuid, new_role public.user_role) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.check_is_subcategory()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.check_is_subcategory() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
begin
  if (select parent_id from public.categories where id = new.category_id) is null then
    raise exception 'Songs can only be linked to subcategories, not parent groups.';
  end if;
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Function public.claim_recording_share_email(uuid, uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.claim_recording_share_email(p_recording_id uuid, p_recipient_id uuid, p_owner_id uuid) RETURNS TABLE(recipient_email text, recipient_name text, actor_name text, song_title text, recording_name text, composition_id uuid)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  WITH claimed AS (
    UPDATE public.recording_shares rs
       SET email_sent_at = now()
     WHERE rs.recording_id = p_recording_id
       AND rs.shared_with_user_id = p_recipient_id
       AND rs.email_sent_at IS NULL
       AND public.is_recording_owner(rs.recording_id, p_owner_id)
    RETURNING rs.recording_id, rs.shared_with_user_id
  )
  SELECT rp.email,
         rp.full_name,
         NULLIF(op.full_name, ''),
         c.title,
         ur.recording_name,
         sv.composition_id
    FROM claimed cl
    JOIN public.profiles rp ON rp.id = cl.shared_with_user_id
    JOIN public.user_recordings ur ON ur.id = cl.recording_id
    JOIN public.profiles op ON op.id = ur.user_id
    JOIN public.song_versions sv ON sv.id = ur.song_version_id
    JOIN public.compositions c ON c.id = sv.composition_id
   WHERE rp.email_notifications;
$$;

REVOKE ALL ON FUNCTION public.claim_recording_share_email(p_recording_id uuid, p_recipient_id uuid, p_owner_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.claim_recording_share_email(p_recording_id uuid, p_recipient_id uuid, p_owner_id uuid) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_accept_song_link_suggestion(uuid, boolean)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_accept_song_link_suggestion(p_id uuid, p_swap boolean DEFAULT false) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  -- Before any song check, so the reviewer hears the real reason (the core checks it again under the locks).
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  RETURN public.fn_link_song_as_version_core(
    CASE WHEN p_swap THEN v_row.target_id ELSE v_row.source_id END,
    CASE WHEN p_swap THEN v_row.source_id ELSE v_row.target_id END,
    p_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.fn_accept_song_link_suggestion(p_id uuid, p_swap boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_accept_song_link_suggestion(p_id uuid, p_swap boolean) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_account_addresses(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_account_addresses(p_user_id uuid) RETURNS text[]
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT coalesce(array_agg(DISTINCT lower(btrim(a.email))), '{}')
    FROM (
      SELECT p.email::text FROM public.profiles p WHERE p.id = p_user_id
      UNION ALL
      SELECT u.email::text FROM auth.users u WHERE u.id = p_user_id
    ) a
   WHERE btrim(a.email) <> '';
$$;

REVOKE ALL ON FUNCTION public.fn_account_addresses(p_user_id uuid) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_admin_set_mcp_switch(boolean)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_admin_set_mcp_switch(p_on boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_was boolean;
BEGIN
  PERFORM public.fn_refuse_pat_session();
  IF auth.uid() IS NULL OR public.fn_is_suspended() OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can switch MCP on or off' USING ERRCODE = '42501', HINT = 'not_allowed';
  END IF;
  IF p_on IS NULL THEN
    RAISE EXCEPTION 'The switch is on or off' USING ERRCODE = '22023';
  END IF;

  -- Locked, so two changes at the same moment record what really happened.
  SELECT s.switched_on INTO v_was FROM public.mcp_settings s WHERE s.id FOR UPDATE;

  INSERT INTO public.mcp_settings (id, switched_on, changed_at, changed_by)
  VALUES (true, p_on, now(), auth.uid())
  ON CONFLICT (id) DO UPDATE
    SET switched_on = excluded.switched_on, changed_at = excluded.changed_at, changed_by = excluded.changed_by;

  -- Without a row the switch counts as on (fn_mcp_switched_on).
  IF p_on <> coalesce(v_was, true) THEN
    INSERT INTO public.admin_audit_log (actor_id, action, details)
    VALUES (auth.uid(), 'mcp_switch_changed', jsonb_build_object('switched_on', p_on));
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_admin_set_mcp_switch(p_on boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_admin_set_mcp_switch(p_on boolean) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_admin_set_user_suspension(uuid, boolean, text, boolean, jsonb)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_admin_set_user_suspension(p_target uuid, p_suspend boolean, p_reason text DEFAULT NULL::text, p_rollback boolean DEFAULT false, p_previous_suspension jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_caller uuid := auth.uid();
  v_status text;
  v_suspended_at timestamptz;
  v_suspended_by uuid;
  v_suspension_reason text;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_previous_suspension jsonb;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'not_admin';
  END IF;
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF v_caller IS NULL OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can suspend or reactivate users'
      USING ERRCODE = '42501', HINT = 'not_admin';
  END IF;

  IF p_target IS NULL THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;

  IF p_suspend AND p_target = v_caller THEN
    RAISE EXCEPTION 'You cannot suspend your own account'
      USING ERRCODE = '42501', HINT = 'self';
  END IF;

  IF v_reason IS NOT NULL AND char_length(v_reason) > 500 THEN
    RAISE EXCEPTION 'The reason is too long' USING ERRCODE = 'P0001', HINT = 'reason_required';
  END IF;
  IF p_suspend AND v_reason IS NULL THEN
    RAISE EXCEPTION 'A reason is required' USING ERRCODE = 'P0001', HINT = 'reason_required';
  END IF;

  IF p_rollback AND p_suspend AND (
    p_previous_suspension IS NULL
    OR jsonb_typeof(p_previous_suspension) <> 'object'
    OR NOT (
      p_previous_suspension ? 'suspended_at'
      AND p_previous_suspension ? 'suspended_by'
      AND p_previous_suspension ? 'suspension_reason'
    )
    OR nullif(p_previous_suspension->>'suspended_at', '') IS NULL
  ) THEN
    RAISE EXCEPTION 'Previous suspension metadata is required for rollback'
      USING ERRCODE = '22023';
  END IF;

  -- Same lock as admin_set_user_role, taken before any row lock: the "at least one active admin" check
  -- (trigger fn_guard_last_active_admin, inside the UPDATE below) and the update are one transaction.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

  SELECT p.status, p.suspended_at, p.suspended_by, p.suspension_reason
    INTO v_status, v_suspended_at, v_suspended_by, v_suspension_reason
    FROM public.profiles p
   WHERE p.id = p_target
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;

  v_previous_suspension := jsonb_build_object(
    'suspended_at', v_suspended_at,
    'suspended_by', v_suspended_by,
    'suspension_reason', v_suspension_reason
  );

  IF p_suspend THEN
    IF v_status = 'suspended' THEN
      RAISE EXCEPTION 'This user is already suspended'
        USING ERRCODE = 'P0001', HINT = 'already_suspended';
    END IF;

    UPDATE public.profiles
       SET status = 'suspended',
           suspended_at = CASE
             WHEN p_rollback THEN (p_previous_suspension->>'suspended_at')::timestamptz
             ELSE now()
           END,
           suspended_by = CASE
             WHEN p_rollback THEN nullif(p_previous_suspension->>'suspended_by', '')::uuid
             ELSE v_caller
           END,
           suspension_reason = CASE
             WHEN p_rollback THEN p_previous_suspension->>'suspension_reason'
             ELSE v_reason
           END
     WHERE id = p_target;

    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (
      v_caller,
      p_target,
      'user_suspended',
      CASE
        WHEN p_rollback THEN jsonb_build_object(
          'reason', p_previous_suspension->>'suspension_reason',
          'rollback_reason', v_reason
        )
        ELSE jsonb_build_object('reason', v_reason)
      END
    );
  ELSE
    IF v_status <> 'suspended' THEN
      RAISE EXCEPTION 'This user is not suspended'
        USING ERRCODE = 'P0001', HINT = 'not_suspended';
    END IF;

    UPDATE public.profiles
       SET status = 'active',
           suspended_at = NULL,
           suspended_by = NULL,
           suspension_reason = NULL
     WHERE id = p_target;

    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (
      v_caller,
      p_target,
      'user_reactivated',
      CASE WHEN v_reason IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('reason', v_reason) END
    );
  END IF;

  RETURN v_previous_suspension;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_admin_set_user_suspension(p_target uuid, p_suspend boolean, p_reason text, p_rollback boolean, p_previous_suspension jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_admin_set_user_suspension(p_target uuid, p_suspend boolean, p_reason text, p_rollback boolean, p_previous_suspension jsonb) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_artist_name_key(text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_artist_name_key(p_name text) RETURNS text
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    SET search_path TO ''
    AS $$
  SELECT lower(btrim(regexp_replace(normalize(p_name, NFC), '\s+', ' ', 'g')));
$$;

COMMENT ON FUNCTION public.fn_artist_name_key(p_name text) IS 'Story 7.1.12 (#751): normalised artist name (NFC, lower case, single spaces, trimmed; accents kept).';

-- -----------------------------------------------------------------------------
-- Function public.fn_artist_slug(text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_artist_slug(p_name text) RETURNS text
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    SET search_path TO ''
    AS $$
  SELECT 'artist-' || coalesce(
    nullif(
      btrim(
        regexp_replace(
          regexp_replace(normalize(lower(p_name), NFD), '[\u0300-\u036f]', '', 'g'),
          '[^a-z0-9]+', '-', 'g'),
        '-'),
      ''),
    left(md5(public.fn_artist_name_key(p_name)), 12)
  );
$$;

COMMENT ON FUNCTION public.fn_artist_slug(p_name text) IS 'Story 7.1.12 (#751): base slug of a new artist (accent-folded; a hash of the normalised name when no Latin letter or digit is left).';

-- -----------------------------------------------------------------------------
-- Function public.fn_assert_can_link_song(uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_assert_can_link_song(p_source uuid, p_target uuid) RETURNS uuid
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_target uuid;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
BEGIN
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can link songs' USING ERRCODE = '42501';
  END IF;

  IF p_source IS NULL OR p_target IS NULL THEN
    RAISE EXCEPTION 'Pick the song to link and the song to link it to' USING ERRCODE = '22023';
  END IF;

  -- A target that was itself linked earlier stands for the song it now lives in.
  SELECT r.new_id INTO v_target FROM public.composition_redirects r WHERE r.old_id = p_target;
  v_target := coalesce(v_target, p_target);

  IF p_source = v_target THEN
    RAISE EXCEPTION 'A song cannot be linked to itself' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  IF NOT FOUND THEN
    IF EXISTS (SELECT 1 FROM public.composition_redirects WHERE old_id = p_source) THEN
      RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
    END IF;
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_role <> 'admin' THEN
    -- A song the gatekeeper cannot read (private, someone else's) stays "not found".
    IF NOT ((v_source.is_public IS TRUE OR v_source.owner_id = v_uid)
            AND (v_target_row.is_public IS TRUE OR v_target_row.owner_id = v_uid)) THEN
      RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
    END IF;
    -- Gatekeepers only link songs they own, both of them; admins link any song.
    IF v_source.owner_id IS DISTINCT FROM v_uid OR v_target_row.owner_id IS DISTINCT FROM v_uid THEN
      RAISE EXCEPTION 'Gatekeepers can only link songs they own' USING ERRCODE = '42501';
    END IF;
  END IF;

  -- For everyone: a public song is never merged into a private one, or the other way round.
  IF coalesce(v_source.is_public, false) <> coalesce(v_target_row.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;

  RETURN v_target;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_assert_can_link_song(p_source uuid, p_target uuid) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_assert_can_review_link(uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_assert_can_review_link(p_source uuid, p_target uuid) RETURNS uuid
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_target uuid;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
BEGIN
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;

  IF p_source IS NULL OR p_target IS NULL THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT r.new_id INTO v_target FROM public.composition_redirects r WHERE r.old_id = p_target;
  v_target := coalesce(v_target, p_target);

  IF p_source = v_target THEN
    RAISE EXCEPTION 'A song cannot be linked to itself' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  IF NOT FOUND THEN
    IF EXISTS (SELECT 1 FROM public.composition_redirects WHERE old_id = p_source) THEN
      RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
    END IF;
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  IF coalesce(v_source.is_public, false) <> coalesce(v_target_row.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;

  RETURN v_target;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_assert_can_review_link(p_source uuid, p_target uuid) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_audit_pat_revocation()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_audit_pat_revocation() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  -- Row-level security lets only the owner and an admin revoke; without a user it is server work.
  IF auth.uid() IS NOT NULL AND auth.uid() <> NEW.owner_id THEN
    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (auth.uid(), NEW.owner_id, 'access_token_revoked', jsonb_build_object('token_id', NEW.id, 'name', NEW.name));
  END IF;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_audit_pat_revocation() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_can_edit_playlist(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_can_edit_playlist(p_playlist_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.playlists s
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE s.id = p_playlist_id
      AND (
        s.owner_id = auth.uid()
        OR (
          NOT public.fn_is_pat_session()
          AND (
            p.role = 'admin'::public.user_role
            OR (s.is_public AND p.role = 'gatekeeper'::public.user_role)
          )
        )
      )
  );
$$;

REVOKE ALL ON FUNCTION public.fn_can_edit_playlist(p_playlist_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_can_edit_playlist(p_playlist_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.fn_can_edit_playlist(p_playlist_id uuid) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_cancel_account_deletion(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_cancel_account_deletion(p_target uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_cancel_account_deletion(p_target uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_cancel_account_deletion(p_target uuid) TO authenticated;
GRANT ALL ON FUNCTION public.fn_cancel_account_deletion(p_target uuid) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_catalog_edits_export()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_catalog_edits_export() RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can export catalog edits' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'songs', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
          'song_id', c.id,
          'catalog_slug', c.catalog_slug,
          'title', c.title,
          'edited_at', c.edited_at,
          'edited_fields', to_jsonb(c.edited_fields),
          'values', (SELECT coalesce(jsonb_object_agg(f, to_jsonb(c) -> f), '{}'::jsonb)
                     FROM unnest(c.edited_fields) AS f)
        ) ORDER BY c.edited_at DESC, c.catalog_slug)
      FROM public.compositions c
      WHERE c.edited_in_app
    ), '[]'::jsonb),
    'versions', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
          'song_id', c.id,
          'version_id', v.id,
          'catalog_slug', c.catalog_slug,
          'catalog_source_id', v.catalog_source_id,
          'title', c.title,
          'version_name', v.version_name,
          'edited_at', v.edited_at,
          'edited_fields', to_jsonb(v.edited_fields),
          'values', (SELECT coalesce(jsonb_object_agg(
                       f, CASE WHEN f = 'composition_id' THEN to_jsonb(c.catalog_slug) ELSE to_jsonb(v) -> f END
                     ), '{}'::jsonb)
                     FROM unnest(v.edited_fields) AS f)
        ) ORDER BY v.edited_at DESC, c.catalog_slug, v.catalog_source_id)
      FROM public.song_versions v
      JOIN public.compositions c ON c.id = v.composition_id
      WHERE v.edited_in_app
    ), '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.fn_catalog_edits_export() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_catalog_edits_export() TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_check_recording_files(integer)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_check_recording_files(p_limit integer) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $_$
  WITH left_behind AS (
    SELECT o.name, CASE WHEN o.metadata ->> 'size' ~ '^[0-9]{1,18}$' THEN (o.metadata ->> 'size')::bigint ELSE 0 END AS bytes, o.created_at
      FROM storage.objects o
     WHERE o.bucket_id = 'rehearsals'
       AND greatest(o.created_at, o.updated_at) < now() - interval '1 day'
       AND o.name !~ '(^|/)\.emptyFolderPlaceholder$'
       AND NOT EXISTS (SELECT 1 FROM public.user_recordings r WHERE r.storage_path = o.name)
  ), listed AS (
    SELECT l.name, l.created_at FROM left_behind l ORDER BY l.created_at, l.name LIMIT greatest(p_limit, 0)
  )
  SELECT jsonb_build_object(
    'files', (SELECT coalesce(jsonb_agg(l.name ORDER BY l.created_at, l.name), '[]'::jsonb) FROM listed l),
    'file_count', (SELECT count(*) FROM left_behind),
    'bytes', (SELECT coalesce(sum(l.bytes), 0) FROM left_behind l),
    'recordings_without_file', (
      SELECT count(*)
        FROM public.user_recordings r
       WHERE r.created_at < now() - interval '1 day'
         AND NOT EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id = 'rehearsals' AND o.name = r.storage_path)
    )
  );
$_$;

REVOKE ALL ON FUNCTION public.fn_check_recording_files(p_limit integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_check_recording_files(p_limit integer) TO service_role;

COMMENT ON FUNCTION public.fn_check_recording_files(p_limit integer) IS 'Audio files older than a day that no recording uses (at most p_limit names, with the full count and size), and how many recordings have no file. Server only (#753).';

-- -----------------------------------------------------------------------------
-- Function public.fn_check_singer_can_listen()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_check_singer_can_listen() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_check_singer_can_listen() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_check_song_manage_access(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_check_song_manage_access(target_song_id uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE is_owner BOOLEAN;
is_admin BOOLEAN;
BEGIN -- Check if user is owner (direct check on compositions, bypassing RLS)
SELECT EXISTS (
    SELECT 1
    FROM public.compositions
    WHERE id = target_song_id
      AND owner_id = auth.uid()
  ) INTO is_owner;
-- Check if user is admin (direct check on profiles, bypassing RLS)
SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  ) INTO is_admin;
RETURN (
  is_owner
  OR is_admin
);
END;
$$;

GRANT ALL ON FUNCTION public.fn_check_song_manage_access(target_song_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.fn_check_song_manage_access(target_song_id uuid) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_clear_catalog_edit(text, uuid, timestamp with time zone)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_clear_catalog_edit(p_kind text, p_id uuid, p_edited_at timestamp with time zone) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  cleared integer;
  marked boolean;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can clear catalog edits' USING ERRCODE = '42501';
  END IF;

  IF p_kind = 'song' THEN
    UPDATE public.compositions
       SET edited_in_app = false, edited_at = NULL, edited_fields = '{}'
     WHERE id = p_id AND edited_in_app AND edited_at = p_edited_at;
    GET DIAGNOSTICS cleared = ROW_COUNT;
    IF cleared = 0 THEN
      SELECT edited_in_app INTO marked FROM public.compositions WHERE id = p_id;
    END IF;
  ELSIF p_kind = 'version' THEN
    UPDATE public.song_versions
       SET edited_in_app = false, edited_at = NULL, edited_fields = '{}'
     WHERE id = p_id AND edited_in_app AND edited_at = p_edited_at;
    GET DIAGNOSTICS cleared = ROW_COUNT;
    IF cleared = 0 THEN
      SELECT edited_in_app INTO marked FROM public.song_versions WHERE id = p_id;
    END IF;
  ELSE
    RAISE EXCEPTION 'Unknown kind %', p_kind USING ERRCODE = '22023';
  END IF;

  IF cleared > 0 THEN
    RETURN 'cleared';
  END IF;
  RETURN CASE WHEN coalesce(marked, false) THEN 'changed' ELSE 'not_marked' END;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_clear_catalog_edit(p_kind text, p_id uuid, p_edited_at timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_clear_catalog_edit(p_kind text, p_id uuid, p_edited_at timestamp with time zone) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_close_link_suggestions_on_song_delete()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_close_link_suggestions_on_song_delete() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  UPDATE public.song_link_suggestions
  SET status = 'superseded'
  WHERE status = 'open' AND (source_id = OLD.id OR target_id = OLD.id);
  RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_close_link_suggestions_on_song_delete() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_close_link_suggestions_on_visibility_change()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_close_link_suggestions_on_visibility_change() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  UPDATE public.song_link_suggestions
  SET status = 'superseded'
  WHERE status = 'open' AND (source_id = NEW.id OR target_id = NEW.id);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_close_link_suggestions_on_visibility_change() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_create_pat(text, text[], integer)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_create_pat(p_name text, p_scopes text[], p_expires_in_days integer) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_caller uuid := auth.uid();
  v_name text := nullif(btrim(coalesce(p_name, '')), '');
  v_status text;
  v_alphabet text := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  v_random bytea;
  v_plain_token text := 'sfs_pat_';
  v_hash text;
  v_prefix text;
  v_i integer;
  v_active_count integer;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT p.status::text
    INTO v_status
    FROM public.profiles p
   WHERE p.id = v_caller;

  IF NOT FOUND OR v_status IS DISTINCT FROM 'active' OR public.fn_is_suspended() THEN
    RAISE EXCEPTION 'Suspended or inactive accounts cannot create personal access tokens'
      USING ERRCODE = '42501', HINT = 'account_not_active';
  END IF;

  IF v_name IS NULL OR char_length(v_name) > 100 THEN
    RAISE EXCEPTION 'Token name must contain 1 to 100 characters'
      USING ERRCODE = '22023';
  END IF;

  IF p_scopes IS NULL
     OR cardinality(p_scopes) = 0
     OR NOT (p_scopes <@ ARRAY[
       'songs:read',
       'library:read',
       'library:write',
       'songs:write'
     ]::text[])
  THEN
    RAISE EXCEPTION 'Token scopes contain an unknown or empty scope'
      USING ERRCODE = '22023';
  END IF;

  IF p_expires_in_days IS NULL
     OR p_expires_in_days < 1
     OR p_expires_in_days > 365
  THEN
    RAISE EXCEPTION 'Token expiry must be between 1 and 365 days'
      USING ERRCODE = '22023';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('public.personal_access_tokens:' || v_caller::text));

  SELECT count(*)::integer
    INTO v_active_count
    FROM public.personal_access_tokens
   WHERE owner_id = v_caller
     AND revoked_at IS NULL
     AND expires_at > now();

  IF v_active_count >= 10 THEN
    RAISE EXCEPTION 'Maximum of 10 active personal access tokens'
      USING ERRCODE = 'P0001', HINT = 'active_token_limit';
  END IF;

  v_random := extensions.gen_random_bytes(48);
  FOR v_i IN 0..47 LOOP
    v_plain_token := v_plain_token || substring(
      v_alphabet,
      (get_byte(v_random, v_i) % 62) + 1,
      1
    );
  END LOOP;

  v_hash := encode(extensions.digest(v_plain_token, 'sha256'), 'hex');
  v_prefix := substring(v_plain_token FROM 1 FOR 16);

  INSERT INTO public.personal_access_tokens (
    owner_id,
    name,
    token_hash,
    token_prefix,
    scopes,
    expires_at
  ) VALUES (
    v_caller,
    v_name,
    v_hash,
    v_prefix,
    p_scopes,
    now() + make_interval(days => p_expires_in_days)
  );

  RETURN v_plain_token;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_create_pat(p_name text, p_scopes text[], p_expires_in_days integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_create_pat(p_name text, p_scopes text[], p_expires_in_days integer) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_decline_song_link_suggestion(uuid, text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_decline_song_link_suggestion(p_id uuid, p_reason text DEFAULT NULL::text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_reason text;
  v_reviewer text;
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;
  v_reason := nullif(btrim(coalesce(p_reason, '')), '');
  IF char_length(v_reason) > 280 THEN
    RAISE EXCEPTION 'The reason is too long' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  UPDATE public.song_link_suggestions
  SET status = 'declined', decision_note = v_reason, reviewed_by = v_uid, reviewed_at = now()
  WHERE id = p_id;

  -- A lost notification is accepted: the decision stands and the member still sees it under "My suggestions"; the
  -- failure (also a lock timeout or a deadlock inside the subtransaction) is logged as a WARNING, never raised.
  IF v_row.suggested_by IS NOT NULL AND v_row.suggested_by IS DISTINCT FROM v_uid THEN
    BEGIN
      SELECT nullif(btrim(full_name), '') INTO v_reviewer FROM public.profiles WHERE id = v_uid;
      INSERT INTO public.notifications (user_id, actor_id, type, composition_id, metadata)
      VALUES (
        v_row.suggested_by, v_uid, 'link_suggestion_declined', v_row.source_id,
        jsonb_build_object(
          'source_title', v_row.source_title, 'target_title', v_row.target_title,
          'reviewer_name', v_reviewer, 'reason', v_reason
        )
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'link suggestion notification failed for suggestion %: %', p_id, SQLERRM;
    END;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_decline_song_link_suggestion(p_id uuid, p_reason text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_decline_song_link_suggestion(p_id uuid, p_reason text) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_derive_song_flags()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_derive_song_flags() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
begin
  select f.has_chords, f.has_melody into new.has_chords, new.has_melody
    from public.fn_song_flags(new.id) as f;
  return new;
end;
$$;

REVOKE ALL ON FUNCTION public.fn_derive_song_flags() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_ensure_artist_categories(text[])
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_ensure_artist_categories(p_names text[]) RETURNS uuid[]
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  v_parent uuid;
  v_raw text;
  v_name text;
  v_slug text;
  v_id uuid;
  v_attempt integer;
  v_ids uuid[] := ARRAY[]::uuid[];
BEGIN
  IF p_names IS NULL OR cardinality(p_names) = 0 THEN
    RETURN v_ids;
  END IF;

  SELECT id INTO v_parent FROM public.categories WHERE slug = 'artists';
  IF v_parent IS NULL THEN
    INSERT INTO public.categories (name, slug, emoji, parent_id)
    VALUES ('Artists', 'artists', '👤', NULL)
    ON CONFLICT DO NOTHING;
    SELECT id INTO v_parent FROM public.categories WHERE slug = 'artists';
  END IF;

  FOREACH v_raw IN ARRAY p_names LOOP
    v_name := btrim(regexp_replace(normalize(coalesce(v_raw, ''), NFC), '\s+', ' ', 'g'));
    CONTINUE WHEN v_name = '';

    SELECT id INTO v_id
    FROM public.categories
    WHERE parent_id = v_parent
      AND public.fn_artist_name_key(name) = public.fn_artist_name_key(v_name)
    ORDER BY created_at NULLS LAST, id
    LIMIT 1;

    IF v_id IS NULL THEN
      -- The slug: the base slug, or the first free "<base>-2", "<base>-3", ... when another artist
      -- ("Jose" for "José") already has it.
      v_attempt := 1;
      LOOP
        v_slug := public.fn_artist_slug(v_name) || CASE WHEN v_attempt > 1 THEN '-' || v_attempt ELSE '' END;

        INSERT INTO public.categories (name, slug, emoji, parent_id)
        VALUES (v_name, v_slug, '👤', v_parent)
        ON CONFLICT DO NOTHING
        RETURNING id INTO v_id;
        EXIT WHEN v_id IS NOT NULL;

        -- Nothing inserted: a concurrent save created this artist in the meantime, or the slug is taken.
        SELECT id INTO v_id
        FROM public.categories
        WHERE parent_id = v_parent
          AND public.fn_artist_name_key(name) = public.fn_artist_name_key(v_name)
        ORDER BY created_at NULLS LAST, id
        LIMIT 1;
        EXIT WHEN v_id IS NOT NULL OR v_attempt >= 100;

        v_attempt := v_attempt + 1;
      END LOOP;
    END IF;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'The artist "%" could not be saved', v_name USING ERRCODE = 'P0001', HINT = 'sfs_artist_not_saved';
    END IF;

    v_ids := v_ids || v_id;
    v_id := NULL;
  END LOOP;

  RETURN v_ids;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_ensure_artist_categories(p_names text[]) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_ensure_artist_categories(p_names text[]) TO authenticated;
GRANT ALL ON FUNCTION public.fn_ensure_artist_categories(p_names text[]) TO service_role;

COMMENT ON FUNCTION public.fn_ensure_artist_categories(p_names text[]) IS 'Story 7.1.12 (#751): find or create the artist sub-categories for the given names (in order, blanks skipped); raises instead of dropping a name.';

-- -----------------------------------------------------------------------------
-- Function public.fn_finish_account_deletion(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_finish_account_deletion(p_user_id uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_finish_account_deletion(p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_finish_account_deletion(p_user_id uuid) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_finish_singer_invite(uuid, boolean)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_finish_singer_invite(p_invitation_id uuid, p_sent boolean) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  UPDATE public.singer_invitations
     SET status = CASE WHEN p_sent THEN 'sent' ELSE 'failed' END,
         finished_at = now()
   WHERE id = p_invitation_id
     AND status = 'reserved';
$$;

REVOKE ALL ON FUNCTION public.fn_finish_singer_invite(p_invitation_id uuid, p_sent boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_finish_singer_invite(p_invitation_id uuid, p_sent boolean) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_forget_singer_invitations()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_forget_singer_invitations() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_forget_singer_invitations() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_catalog_slug()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_catalog_slug() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  sets_key boolean;
BEGIN
  -- API callers run as anon or authenticated. Every other role (service_role, the
  -- database owner) is a trusted importer context.
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    sets_key := NEW.catalog_slug IS NOT NULL;
  ELSE
    sets_key := NEW.catalog_slug IS DISTINCT FROM OLD.catalog_slug;
  END IF;

  IF sets_key THEN
    -- An admin's personal access token session does not curate the catalog (#822).
    PERFORM public.fn_refuse_pat_session();
  END IF;
  IF sets_key AND NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can set the catalog slug' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_catalog_slug() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_catalog_source_id()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_catalog_source_id() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  sets_key boolean;
BEGIN
  -- API callers run as anon or authenticated. Every other role (service_role, the
  -- database owner) is a trusted importer context.
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  -- Updates are already refused by the column privileges (catalog_source_id has no
  -- UPDATE grant); the check also covers them should such a grant ever be added.
  IF TG_OP = 'INSERT' THEN
    sets_key := NEW.catalog_source_id IS NOT NULL;
  ELSE
    sets_key := NEW.catalog_source_id IS DISTINCT FROM OLD.catalog_source_id;
  END IF;

  IF sets_key THEN
    -- An admin's personal access token session does not curate the catalog (#822).
    PERFORM public.fn_refuse_pat_session();
  END IF;
  IF sets_key AND NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can set the catalog source id' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_catalog_source_id() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_deletion_pending()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_deletion_pending() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.account_deletions d WHERE d.user_id = NEW.id) THEN
    RAISE EXCEPTION 'This account is being deleted' USING ERRCODE = 'P0001', HINT = 'deletion_pending';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_deletion_pending() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_last_active_admin()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_last_active_admin() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF OLD.role = 'admin' AND OLD.status = 'active'
    AND NOT coalesce(NEW.role = 'admin' AND NEW.status = 'active', false)
  THEN
    -- Serialise, so two admins cannot take each other out at the same moment. Same lock as
    -- admin_set_user_role (Story 3.6.4): a role change and a suspension never race each other.
    PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.role = 'admin' AND p.status = 'active' AND p.id <> OLD.id
    ) THEN
      RAISE EXCEPTION 'At least one active admin is required'
        USING ERRCODE = 'P0001', HINT = 'last_admin';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_last_active_admin() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_pat_song_visibility()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_pat_song_visibility() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  changes_visibility boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    changes_visibility := NEW.is_public IS TRUE;
  ELSE
    changes_visibility := NEW.is_public IS DISTINCT FROM OLD.is_public;
  END IF;
  IF changes_visibility THEN
    PERFORM public.fn_refuse_pat_session();
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_pat_song_visibility() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_profile_fields()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_profile_fields() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  -- API callers run as anon or authenticated. Every other role is a trusted context.
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
    OR NEW.email IS DISTINCT FROM OLD.email
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'This profile field cannot be changed' USING ERRCODE = '42501';
  END IF;

  -- Roles change through admin_set_user_role only (guards and audit log), not by UPDATE.
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'This profile field cannot be changed' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_profile_fields() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_profile_suspension()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_profile_suspension() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  -- API callers run as anon or authenticated. Every other role is a trusted context
  -- (the SECURITY DEFINER function runs as its owner).
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status
    OR NEW.suspended_at IS DISTINCT FROM OLD.suspended_at
    OR NEW.suspended_by IS DISTINCT FROM OLD.suspended_by
    OR NEW.suspension_reason IS DISTINCT FROM OLD.suspension_reason
  THEN
    RAISE EXCEPTION 'This profile field cannot be changed' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_profile_suspension() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_public_take()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_public_take() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_composition_is_public boolean;
BEGIN
  IF COALESCE(NEW.is_public, false) AND NOT COALESCE(NEW.singer_consent_confirmed, false) THEN
    RAISE EXCEPTION 'A public take requires singer consent'
      USING ERRCODE = '23514';
  END IF;

  IF COALESCE(NEW.is_public, false) THEN
    SELECT c.is_public
      INTO v_composition_is_public
      FROM public.song_versions sv
      JOIN public.compositions c ON c.id = sv.composition_id
      WHERE sv.id = NEW.song_version_id;

    IF COALESCE(v_composition_is_public, false) = false THEN
      RAISE EXCEPTION 'A take can only be public on a public composition'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_guard_public_take() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_guard_public_take() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_recording_share()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_recording_share() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_guard_recording_share() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_guard_singer_link()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_guard_singer_link() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_guard_singer_link() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_has_chords(text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_has_chords(content text) RETURNS boolean
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $_$
  select exists (
    -- a bracketed chord or alternative; a bracketed label such as "[Chorus]" is not a chord
    select 1
    from regexp_matches(coalesce(content, ''), '\[([^\]\[]*)\]', 'g') as b(m)
    where b.m[1] ~ '^[A-G][#b]?(maj|min|dim|aug|sus|add|m|M|\+|-|°|ø|[0-9]|#|b|\(|\))*(/[A-G][#b]?)?$'
       or b.m[1] ~ '^[A-G][#b♯♭]?(m|min|maj|ma(?=[0-9])|dim|aug|sus|add)?[0-9]*(/[A-G][#b♯♭]?)?$'
       or public.fn_split_alternative_chords(b.m[1]) is not null
  )
  or exists (
    -- a chords-over-lyrics line
    select 1
    from regexp_split_to_table(coalesce(content, ''), E'\n') as raw(line)
    cross join lateral (
      select regexp_replace(raw.line, '^[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+|[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+$', '', 'g') as line
    ) as trimmed
    cross join lateral (
      select array(
        select tok
        from regexp_split_to_table(trimmed.line, '[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+') as t(tok)
        where tok <> '' and tok not like '(%' and tok not like '%)' and tok !~ '^([|:]*\|[|:]*|%|N\.?C\.?|/)$'
      ) as toks
    ) as r
    where trimmed.line <> ''
      and cardinality(r.toks) > 0
      and (
        select count(*) from unnest(r.toks) as x(tok)
        where x.tok ~ '^[A-G][#b♯♭]?(m|min|maj|ma(?=[0-9])|dim|aug|sus|add)?[0-9]*(/[A-G][#b♯♭]?)?$'
           or coalesce((
                select bool_and(part ~ '^[A-G][#b♯♭]?(m|min|maj|ma(?=[0-9])|dim|aug|sus|add)?[0-9]*(/[A-G][#b♯♭]?)?$')
                from unnest(public.fn_split_alternative_chords(x.tok)) as a(part)
              ), false)
      ) > cardinality(r.toks) * 0.5
  );
$_$;

REVOKE ALL ON FUNCTION public.fn_has_chords(content text) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_hide_public_takes_when_composition_private()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_hide_public_takes_when_composition_private() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  IF OLD.is_public = true AND NOT (NEW.is_public IS TRUE) THEN
    UPDATE public.user_recordings ur
    SET is_public = false
    FROM public.song_versions sv
    WHERE sv.composition_id = NEW.id
      AND ur.song_version_id = sv.id
      AND ur.is_public = true;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_hide_public_takes_when_composition_private() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_hide_public_takes_when_composition_private() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_is_admin()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_is_admin() RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
  );
END;
$$;

GRANT ALL ON FUNCTION public.fn_is_admin() TO authenticated;
GRANT ALL ON FUNCTION public.fn_is_admin() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_is_pat_session()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_is_pat_session() RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
  SELECT coalesce((SELECT auth.jwt()) ? 'sfs_pat', false);
$$;

REVOKE ALL ON FUNCTION public.fn_is_pat_session() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_is_pat_session() TO anon;
GRANT ALL ON FUNCTION public.fn_is_pat_session() TO authenticated;
GRANT ALL ON FUNCTION public.fn_is_pat_session() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_is_suspended()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_is_suspended() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.status = 'suspended'
  );
$$;

REVOKE ALL ON FUNCTION public.fn_is_suspended() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_is_suspended() TO anon;
GRANT ALL ON FUNCTION public.fn_is_suspended() TO authenticated;
GRANT ALL ON FUNCTION public.fn_is_suspended() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_link_credited_recordings(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_link_credited_recordings(p_user_id uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    SET lock_timeout TO '2s'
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

REVOKE ALL ON FUNCTION public.fn_link_credited_recordings(p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_link_credited_recordings(p_user_id uuid) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_link_song_as_version(uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_link_song_as_version(p_source uuid, p_target uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  RETURN public.fn_link_song_as_version_core(p_source, p_target, NULL);
END;
$$;

REVOKE ALL ON FUNCTION public.fn_link_song_as_version(p_source uuid, p_target uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_link_song_as_version(p_source uuid, p_target uuid) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_link_song_as_version_core(uuid, uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_link_song_as_version_core(p_source uuid, p_target uuid, p_suggestion uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_target uuid;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
  v_summary jsonb;
  v_first_version uuid;
  v_slug_moves boolean;
  v_sugg public.song_link_suggestions%ROWTYPE;
  v_reviewer text;
BEGIN
  -- A suggestion is decided by a reviewer, who need not own the songs; a direct link keeps the #512 rules.
  v_target := CASE WHEN p_suggestion IS NULL
    THEN public.fn_assert_can_link_song(p_source, p_target)
    ELSE public.fn_assert_can_review_link(p_source, p_target)
  END;

  -- Lock both songs in a stable order, so two links that cross cannot deadlock.
  PERFORM 1 FROM public.compositions WHERE id IN (p_source, v_target) ORDER BY id FOR UPDATE;
  -- A concurrent link may have committed while this one waited for the locks: check again
  -- on the rows as they are now, so the caller hears "already linked", not "not found".
  IF (CASE WHEN p_suggestion IS NULL
        THEN public.fn_assert_can_link_song(p_source, p_target)
        ELSE public.fn_assert_can_review_link(p_source, p_target)
      END) IS DISTINCT FROM v_target THEN
    RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF v_source.id IS NULL OR v_target_row.id IS NULL THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  -- The suggestion being accepted, or the open one for exactly this pair (a direct link closes it too).
  -- Songs are locked first, then the suggestion: decline and withdraw never wait for a song lock.
  IF p_suggestion IS NOT NULL THEN
    SELECT * INTO v_sugg FROM public.song_link_suggestions WHERE id = p_suggestion FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
    END IF;
    IF v_sugg.status <> 'open' THEN
      RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
    END IF;
    -- A reviewer never decides their own suggestion (a gatekeeper's needs another gatekeeper or an admin).
    IF v_sugg.suggested_by IS NOT DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
    END IF;
    -- The wrapper read the row without a lock: it must still be about exactly these two songs (a re-point by another
    -- link, or a swap race, changes it), and both songs must still be public (a suggestion is public songs only).
    IF NOT ((v_sugg.source_id = p_source AND v_sugg.target_id = v_target)
         OR (v_sugg.source_id = v_target AND v_sugg.target_id = p_source)) THEN
      RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
    END IF;
    IF NOT (coalesce(v_source.is_public, false) AND coalesce(v_target_row.is_public, false)) THEN
      RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
    END IF;
  ELSE
    SELECT * INTO v_sugg FROM public.song_link_suggestions
    WHERE status = 'open'
      AND ((source_id = p_source AND target_id = v_target) OR (source_id = v_target AND target_id = p_source))
    FOR UPDATE;
  END IF;

  v_summary := public.fn_song_link_summary(p_source, v_target);
  v_slug_moves := v_source.catalog_slug IS NOT NULL AND v_target_row.catalog_slug IS NULL;

  -- Versions: a catalog key the target already has stays with the target's version.
  UPDATE public.song_versions sv
  SET catalog_source_id = NULL
  WHERE sv.composition_id = p_source
    AND sv.catalog_source_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.song_versions tv
      WHERE tv.composition_id = v_target AND tv.catalog_source_id = sv.catalog_source_id
    );
  -- The moved versions are versions of the target now: an 'original' becomes a 'variant', so the
  -- target's own original stays the first version (lib/songs/versionOrder.ts); translations stay translations.
  UPDATE public.song_versions
  SET composition_id = v_target,
      version_kind = CASE WHEN version_kind = 'original' THEN 'variant' ELSE version_kind END
  WHERE composition_id = p_source;

  -- Categories, views, translations, notifications.
  INSERT INTO public.song_category_map (song_id, category_id)
  SELECT v_target, m.category_id FROM public.song_category_map m WHERE m.song_id = p_source
  ON CONFLICT DO NOTHING;

  INSERT INTO public.song_views (user_id, song_id, viewed_at)
  SELECT sv.user_id, v_target, sv.viewed_at FROM public.song_views sv WHERE sv.song_id = p_source
  ON CONFLICT (user_id, song_id) DO UPDATE
    SET viewed_at = greatest(public.song_views.viewed_at, EXCLUDED.viewed_at);

  -- A language the target already has keeps the target's text; empty fields are filled in.
  UPDATE public.song_translations t
  SET title = coalesce(t.title, s.title),
      lyrics = coalesce(t.lyrics, s.lyrics),
      translator = coalesce(t.translator, s.translator)
  FROM public.song_translations s
  WHERE t.composition_id = v_target AND s.composition_id = p_source AND s.language = t.language;
  UPDATE public.song_translations s
  SET composition_id = v_target
  WHERE s.composition_id = p_source
    AND NOT EXISTS (
      SELECT 1 FROM public.song_translations t WHERE t.composition_id = v_target AND t.language = s.language
    );

  UPDATE public.notifications SET composition_id = v_target WHERE composition_id = p_source;

  -- Suggestions: the one being accepted is done; no other open suggestion may point at the song that goes.
  IF v_sugg.id IS NOT NULL THEN
    IF v_sugg.suggested_by IS NOT DISTINCT FROM auth.uid() THEN
      -- The suggester linked the pair themselves (a direct link, for instance after becoming the owner of both
      -- songs): nobody reviewed it, so it is closed, not "accepted".
      UPDATE public.song_link_suggestions SET status = 'superseded' WHERE id = v_sugg.id;
    ELSE
      UPDATE public.song_link_suggestions
      SET status = 'accepted', reviewed_by = auth.uid(), reviewed_at = now()
      WHERE id = v_sugg.id;
    END IF;
  END IF;
  -- Suggestions that start from the song that goes: the link did the work.
  UPDATE public.song_link_suggestions SET status = 'superseded' WHERE status = 'open' AND source_id = p_source;
  -- Suggestions that point at the song that goes are re-pointed to the song that stays, unless that would
  -- become a self-link, repeat an open pair, or cross a visibility (a suggestion is public songs only); those are
  -- closed.
  UPDATE public.song_link_suggestions s
  SET status = 'superseded'
  WHERE s.status = 'open' AND s.target_id = p_source
    AND (
      s.source_id = v_target
      OR NOT (coalesce(v_source.is_public, false) AND coalesce(v_target_row.is_public, false))
      OR EXISTS (
        SELECT 1 FROM public.song_link_suggestions o
        WHERE o.status = 'open' AND o.id <> s.id
          AND ((o.source_id = s.source_id AND o.target_id = v_target) OR (o.source_id = v_target AND o.target_id = s.source_id))
      )
    );
  UPDATE public.song_link_suggestions
  SET target_id = v_target, target_title = v_target_row.title
  WHERE status = 'open' AND target_id = p_source;

  -- Redirects that led to the source now lead to the target (chains collapse), before the
  -- source is deleted (its redirects would cascade away).
  UPDATE public.composition_redirects SET new_id = v_target WHERE new_id = p_source;

  -- The source goes (the rows still on it are copies of what moved). Its slug is free now.
  DELETE FROM public.compositions WHERE id = p_source;

  INSERT INTO public.composition_redirects (old_id, new_id, catalog_slug)
  VALUES (p_source, v_target, CASE WHEN v_slug_moves THEN NULL ELSE v_source.catalog_slug END);

  UPDATE public.compositions c
  SET aliases = public.fn_merge_song_names(c.aliases || v_source.title || v_source.aliases, c.title),
      authors = public.fn_merge_song_names(c.authors || v_source.authors, NULL),
      original_author = coalesce(nullif(btrim(c.original_author), ''), v_source.original_author),
      catalog_slug = CASE WHEN v_slug_moves THEN v_source.catalog_slug ELSE c.catalog_slug END,
      has_chords = coalesce(c.has_chords, false) OR coalesce(v_source.has_chords, false),
      has_melody = coalesce(c.has_melody, false) OR coalesce(v_source.has_melody, false)
  WHERE c.id = v_target;

  -- Favourites are per song: one item per member, on the target's first version (the one
  -- the heart toggles: original, variants, translations; each oldest first, lib/songs/versionOrder.ts).
  SELECT id INTO v_first_version FROM public.song_versions
  WHERE composition_id = v_target
  ORDER BY CASE version_kind WHEN 'variant' THEN 1 WHEN 'translation' THEN 2 ELSE 0 END, created_at NULLS LAST, id
  LIMIT 1;

  DELETE FROM public.playlist_items si
  USING (
    SELECT i.id, row_number() OVER (PARTITION BY i.playlist_id ORDER BY i.order_index, i.created_at, i.id) AS rn
    FROM public.playlist_items i
    JOIN public.playlists sl ON sl.id = i.playlist_id AND sl.title = 'My Favorites'
    JOIN public.song_versions v ON v.id = i.song_version_id AND v.composition_id = v_target
  ) dup
  WHERE si.id = dup.id AND dup.rn > 1;

  UPDATE public.playlist_items si
  SET song_version_id = v_first_version
  FROM public.playlists sl, public.song_versions v
  WHERE sl.id = si.playlist_id AND sl.title = 'My Favorites'
    AND v.id = si.song_version_id AND v.composition_id = v_target
    AND si.song_version_id <> v_first_version;

  INSERT INTO public.song_link_audit (actor_id, source_id, target_id, source_title, target_title, summary, suggestion_id)
  VALUES (auth.uid(), p_source, v_target, v_source.title, v_target_row.title, v_summary, v_sugg.id);

  -- The member is told in the bell (never the reviewer about their own suggestion). A failed
  -- notification never blocks the link.
  IF v_sugg.id IS NOT NULL AND v_sugg.suggested_by IS NOT NULL AND v_sugg.suggested_by IS DISTINCT FROM auth.uid() THEN
    BEGIN
      SELECT nullif(btrim(full_name), '') INTO v_reviewer FROM public.profiles WHERE id = auth.uid();
      INSERT INTO public.notifications (user_id, actor_id, type, composition_id, metadata)
      VALUES (
        v_sugg.suggested_by, auth.uid(), 'link_suggestion_accepted', v_target,
        jsonb_build_object('source_title', v_source.title, 'target_title', v_target_row.title, 'reviewer_name', v_reviewer)
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'link suggestion notification failed for suggestion %: %', v_sugg.id, SQLERRM;
    END;
  END IF;

  RETURN v_summary;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_link_song_as_version_core(p_source uuid, p_target uuid, p_suggestion uuid) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_mcp_switched_on()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_mcp_switched_on() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT coalesce((SELECT s.switched_on FROM public.mcp_settings s), true);
$$;

REVOKE ALL ON FUNCTION public.fn_mcp_switched_on() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_mcp_switched_on() TO anon;
GRANT ALL ON FUNCTION public.fn_mcp_switched_on() TO authenticated;
GRANT ALL ON FUNCTION public.fn_mcp_switched_on() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_merge_song_names(text[], text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_merge_song_names(p_names text[], p_exclude text) RETURNS text[]
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $$
  SELECT coalesce(array_agg(nm ORDER BY ord), '{}')
  FROM (
    SELECT DISTINCT ON (lower(btrim(u.nm))) btrim(u.nm) AS nm, u.ord
    FROM unnest(p_names) WITH ORDINALITY AS u(nm, ord)
    WHERE u.nm IS NOT NULL
      AND btrim(u.nm) <> ''
      AND lower(btrim(u.nm)) IS DISTINCT FROM lower(btrim(coalesce(p_exclude, '')))
    ORDER BY lower(btrim(u.nm)), u.ord
  ) d;
$$;

REVOKE ALL ON FUNCTION public.fn_merge_song_names(p_names text[], p_exclude text) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_notify_added_as_singer()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_notify_added_as_singer() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_notify_added_as_singer() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_notify_recording_shared()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_notify_recording_shared() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_owner uuid;
  v_owner_name text;
  v_recording_name text;
  v_composition uuid;
  v_song_title text;
BEGIN
  BEGIN
    SELECT ur.user_id, ur.recording_name, sv.composition_id, c.title,
           NULLIF(p.full_name, '')
      INTO v_owner, v_recording_name, v_composition, v_song_title, v_owner_name
      FROM public.user_recordings ur
      JOIN public.song_versions sv ON sv.id = ur.song_version_id
      JOIN public.compositions c ON c.id = sv.composition_id
      LEFT JOIN public.profiles p ON p.id = ur.user_id
     WHERE ur.id = NEW.recording_id;

    INSERT INTO public.notifications (user_id, actor_id, type, recording_id, composition_id, metadata)
    VALUES (
      NEW.shared_with_user_id, v_owner, 'recording_shared', NEW.recording_id, v_composition,
      jsonb_build_object(
        'actor_name', v_owner_name,
        'song_title', v_song_title,
        'recording_name', v_recording_name
      )
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'fn_notify_recording_shared failed for share %: %', NEW.id, SQLERRM;
  END;
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- Function public.fn_on_auth_user_email_confirmed()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_on_auth_user_email_confirmed() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    SET lock_timeout TO '2s'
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

REVOKE ALL ON FUNCTION public.fn_on_auth_user_email_confirmed() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_open_song_link_suggestion_count()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_open_song_link_suggestion_count() RETURNS integer
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT CASE
    WHEN (SELECT role::text FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'gatekeeper')
    THEN (SELECT count(*)::int FROM public.song_link_suggestions WHERE status = 'open' AND suggested_by IS DISTINCT FROM auth.uid())
    ELSE 0
  END;
$$;

REVOKE ALL ON FUNCTION public.fn_open_song_link_suggestion_count() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_open_song_link_suggestion_count() TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_pat_revocation_write_once()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_pat_revocation_write_once() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF OLD.revoked_at IS NOT NULL THEN
    RAISE EXCEPTION 'Revocation of a personal access token is final'
      USING ERRCODE = '42501', HINT = 'revocation_is_final';
  END IF;
  NEW.revoked_at := now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- Function public.fn_preview_song_link(uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_preview_song_link(p_source uuid, p_target uuid) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  RETURN public.fn_song_link_summary(p_source, public.fn_assert_can_link_song(p_source, p_target));
END;
$$;

REVOKE ALL ON FUNCTION public.fn_preview_song_link(p_source uuid, p_target uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_preview_song_link(p_source uuid, p_target uuid) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_preview_song_link_suggestion(uuid, boolean)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_preview_song_link_suggestion(p_id uuid, p_swap boolean DEFAULT false) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
  v_source uuid;
  v_target uuid;
BEGIN
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  -- A reviewer never decides their own suggestion, so they do not preview it either.
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  v_source := CASE WHEN p_swap THEN v_row.target_id ELSE v_row.source_id END;
  v_target := CASE WHEN p_swap THEN v_row.source_id ELSE v_row.target_id END;
  RETURN public.fn_song_link_summary(v_source, public.fn_assert_can_review_link(v_source, v_target));
END;
$$;

REVOKE ALL ON FUNCTION public.fn_preview_song_link_suggestion(p_id uuid, p_swap boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_preview_song_link_suggestion(p_id uuid, p_swap boolean) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_process_singer_invite(uuid, uuid, boolean, boolean)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_process_singer_invite(p_user_id uuid, p_recording_id uuid, p_can_send boolean, p_separate_aliases boolean DEFAULT false) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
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
$_$;

REVOKE ALL ON FUNCTION public.fn_process_singer_invite(p_user_id uuid, p_recording_id uuid, p_can_send boolean, p_separate_aliases boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_process_singer_invite(p_user_id uuid, p_recording_id uuid, p_can_send boolean, p_separate_aliases boolean) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_recompute_song_flags(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_recompute_song_flags(p_composition_id uuid) RETURNS void
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
begin
  perform 1 from public.compositions where id = p_composition_id for no key update;
  update public.compositions c
     set has_chords = f.has_chords,
         has_melody = f.has_melody
    from public.fn_song_flags(p_composition_id) as f
   where c.id = p_composition_id
     and (c.has_chords is distinct from f.has_chords or c.has_melody is distinct from f.has_melody);
end;
$$;

REVOKE ALL ON FUNCTION public.fn_recompute_song_flags(p_composition_id uuid) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_refuse_pat_session()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_refuse_pat_session() RETURNS void
    LANGUAGE plpgsql STABLE
    SET search_path TO ''
    AS $$
BEGIN
  IF public.fn_is_pat_session() THEN
    RAISE EXCEPTION 'Not allowed with a personal access token'
      USING ERRCODE = '42501', HINT = 'pat_session_refused';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_refuse_pat_session() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_refuse_pat_session() TO anon;
GRANT ALL ON FUNCTION public.fn_refuse_pat_session() TO authenticated;
GRANT ALL ON FUNCTION public.fn_refuse_pat_session() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_refuse_pat_while_mcp_off()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_refuse_pat_while_mcp_off() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  IF NOT public.fn_mcp_switched_on() THEN
    RAISE EXCEPTION 'MCP is switched off' USING ERRCODE = 'P0001', HINT = 'mcp_switched_off';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_refuse_pat_while_mcp_off() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_remove_recording_share_notification()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_remove_recording_share_notification() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  DELETE FROM public.notifications
   WHERE user_id = OLD.shared_with_user_id
     AND recording_id = OLD.recording_id
     AND type = 'recording_shared';
  RETURN OLD;
END;
$$;

-- -----------------------------------------------------------------------------
-- Function public.fn_reopen_song_link_suggestion(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_reopen_song_link_suggestion(p_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
  v_source public.compositions%ROWTYPE;
  v_target public.compositions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Only admins can reopen suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'declined' THEN
    RAISE EXCEPTION 'Only declined suggestions can be reopened' USING ERRCODE = '22023';
  END IF;

  -- Hold both songs while the checks run, so a delete or a visibility change cannot slip in between the checks and
  -- the update (the foreign keys would otherwise null the ids under us, or a private song would be reopened).
  PERFORM 1 FROM public.compositions WHERE id IN (v_row.source_id, v_row.target_id) ORDER BY id FOR KEY SHARE;

  -- A song that was linked or deleted since leaves a NULL id on the row.
  SELECT * INTO v_source FROM public.compositions WHERE id = v_row.source_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v_target FROM public.compositions WHERE id = v_row.target_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  IF coalesce(v_source.is_public, false) <> coalesce(v_target.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.song_link_suggestions o
    WHERE o.status = 'open' AND o.id <> p_id
      AND ((o.source_id = v_row.source_id AND o.target_id = v_row.target_id)
        OR (o.source_id = v_row.target_id AND o.target_id = v_row.source_id))
  ) THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END IF;

  -- The limit of 10 open suggestions per member holds for a reopened one too (same advisory lock as a new one).
  IF v_row.suggested_by IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('song_link_suggestions:' || v_row.suggested_by::text));
    IF (SELECT count(*) FROM public.song_link_suggestions WHERE suggested_by = v_row.suggested_by AND status = 'open') >= 10 THEN
      RAISE EXCEPTION 'Too many open suggestions' USING ERRCODE = '22023';
    END IF;
  END IF;

  -- reviewed_by, reviewed_at and decision_note keep the last decision ("Declined before").
  UPDATE public.song_link_suggestions SET status = 'open', reopened_at = now() WHERE id = p_id;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_reopen_song_link_suggestion(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_reopen_song_link_suggestion(p_id uuid) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_reorder_playlist_items(uuid, uuid[])
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_reorder_playlist_items(p_playlist_id uuid, p_item_ids uuid[]) RETURNS void
    LANGUAGE sql
    SET search_path TO ''
    AS $$
  UPDATE public.playlist_items i
     SET order_index = wanted.position - 1
    FROM unnest(p_item_ids) WITH ORDINALITY AS wanted(id, position)
   WHERE i.id = wanted.id
     AND i.playlist_id = p_playlist_id;
$$;

REVOKE ALL ON FUNCTION public.fn_reorder_playlist_items(p_playlist_id uuid, p_item_ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_reorder_playlist_items(p_playlist_id uuid, p_item_ids uuid[]) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_request_account_deletion(uuid, text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_request_account_deletion(p_target uuid, p_confirm_email text) RETURNS timestamp with time zone
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_request_account_deletion(p_target uuid, p_confirm_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_request_account_deletion(p_target uuid, p_confirm_email text) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_require_active_account(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_require_active_account(p_user_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_require_active_account(p_user_id uuid) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_resolve_pat(text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_resolve_pat(p_token_hash text) RETURNS TABLE(token_id uuid, owner_id uuid, scopes text[])
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
DECLARE
  v_token_id uuid;
  v_owner_id uuid;
  v_scopes text[];
  v_last_used_at timestamptz;
BEGIN
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN;
  END IF;

  SELECT t.id, t.owner_id, t.scopes, t.last_used_at
    INTO v_token_id, v_owner_id, v_scopes, v_last_used_at
    FROM public.personal_access_tokens t
    JOIN public.profiles p ON p.id = t.owner_id
    JOIN auth.users u ON u.id = t.owner_id
   WHERE t.token_hash = p_token_hash
     AND t.revoked_at IS NULL
     AND t.expires_at > now()
     AND p.status = 'active'
     AND u.deleted_at IS NULL
     AND (u.banned_until IS NULL OR u.banned_until <= now());

  IF NOT FOUND THEN
    RETURN;
  END IF;

  -- Record the use at most once per minute per token, so a busy client does not write a row
  -- on every request.
  IF v_last_used_at IS NULL OR v_last_used_at < now() - interval '1 minute' THEN
    UPDATE public.personal_access_tokens t
       SET last_used_at = now()
     WHERE t.id = v_token_id;
  END IF;

  token_id := v_token_id;
  owner_id := v_owner_id;
  scopes := v_scopes;
  RETURN NEXT;
END;
$_$;

REVOKE ALL ON FUNCTION public.fn_resolve_pat(p_token_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_resolve_pat(p_token_hash text) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_restore_credited_recordings(uuid, text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_restore_credited_recordings(p_user_id uuid, p_email text) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    SET lock_timeout TO '2s'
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

REVOKE ALL ON FUNCTION public.fn_restore_credited_recordings(p_user_id uuid, p_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_restore_credited_recordings(p_user_id uuid, p_email text) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_search_filter_counts()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_search_filter_counts() RETURNS TABLE(kind text, value text, label text, song_count integer)
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
  SELECT
    'songbook'::text AS kind,
    sb.id AS value,
    COALESCE(NULLIF(btrim(sb.title), ''), NULLIF(btrim(sb.short_name), '')) AS label,
    COUNT(DISTINCT c.id)::integer AS song_count
  FROM public.songbooks sb
  JOIN public.song_version_sources svs ON svs.songbook_id = sb.id
  JOIN public.song_versions sv ON sv.id = svs.song_version_id
  JOIN public.compositions c ON c.id = sv.composition_id
  WHERE COALESCE(NULLIF(btrim(sb.title), ''), NULLIF(btrim(sb.short_name), '')) IS NOT NULL
  GROUP BY sb.id, sb.title, sb.short_name

  UNION ALL

  SELECT
    'language'::text AS kind,
    cat.slug AS value,
    cat.name AS label,
    COUNT(DISTINCT c.id)::integer AS song_count
  FROM public.categories cat
  JOIN public.categories parent ON parent.id = cat.parent_id
  JOIN public.song_category_map scm ON scm.category_id = cat.id
  JOIN public.compositions c ON c.id = scm.song_id
  WHERE (parent.slug = 'languages' OR parent.name = 'Languages')
    AND NULLIF(btrim(cat.slug), '') IS NOT NULL
    AND NULLIF(btrim(cat.name), '') IS NOT NULL
  GROUP BY cat.id, cat.slug, cat.name

  ORDER BY kind, label, value;
$$;

REVOKE ALL ON FUNCTION public.fn_search_filter_counts() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_search_filter_counts() TO anon;
GRANT ALL ON FUNCTION public.fn_search_filter_counts() TO authenticated;
GRANT ALL ON FUNCTION public.fn_search_filter_counts() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_share_with_singer()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_share_with_singer() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

  -- Several recordings of one owner at once (an address that is confirmed): one message with the number, which opens
  -- the singer's profile page, instead of one message for each. A message never blocks the save or a confirmation.
  BEGIN
    WITH several AS (
      SELECT n.user_id AS owner_id, n.singer_profile_id AS singer_id, array_agg(n.id) AS recording_ids,
             CASE WHEN count(DISTINCT sv.composition_id) = 1 THEN (array_agg(sv.composition_id))[1] END AS composition_id
        FROM new_rows n
        JOIN public.song_versions sv ON sv.id = n.song_version_id
       WHERE n.id = ANY (v_shared)
         AND EXISTS (SELECT 1 FROM public.notifications nt
                      WHERE nt.type = 'recording_shared' AND nt.recording_id = n.id AND nt.user_id = n.singer_profile_id)
       GROUP BY n.user_id, n.singer_profile_id
      HAVING count(*) > 1
    ), replaced AS (
      DELETE FROM public.notifications nt
       USING several s
       WHERE nt.type = 'recording_shared'
         AND nt.user_id = s.singer_id
         AND nt.recording_id = ANY (s.recording_ids)
    )
    INSERT INTO public.notifications (user_id, actor_id, type, metadata)
    SELECT s.singer_id, s.owner_id, 'added_as_singer',
           jsonb_strip_nulls(jsonb_build_object(
             'actor_name', CASE WHEN p.full_name NOT LIKE '%@%' THEN nullif(btrim(p.full_name), '') END,
             'recording_count', cardinality(s.recording_ids),
             'song_title', CASE WHEN c.title NOT LIKE '%@%' THEN c.title END
           ))
      FROM several s
      JOIN public.profiles p ON p.id = s.owner_id
      LEFT JOIN public.compositions c ON c.id = s.composition_id;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'fn_share_with_singer: grouping the messages failed (SQLSTATE %)', SQLSTATE;
  END;

  -- The singer knows these recordings now: publishing them later is no news.
  INSERT INTO public.singer_notice_recordings (recording_id, singer_id)
  SELECT n.id, n.singer_profile_id FROM new_rows n WHERE n.id = ANY (v_shared)
  ON CONFLICT DO NOTHING;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_share_with_singer() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_singer_share_ended()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_singer_share_ended() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.fn_singer_share_ended() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_song_flags(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_song_flags(p_composition_id uuid, OUT has_chords boolean, OUT has_melody boolean) RETURNS record
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
  select coalesce(bool_or(public.fn_has_chords(v.content_chordpro)), false),
         coalesce(bool_or(public.fn_version_has_melody(v.youtube_url, v.spotify_url, v.soundcloud_url,
                                                       v.melody_notation)), false)
    from public.song_versions v
   where v.composition_id = p_composition_id;
$$;

REVOKE ALL ON FUNCTION public.fn_song_flags(p_composition_id uuid, OUT has_chords boolean, OUT has_melody boolean) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_song_id_for_catalog_slug(text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_song_id_for_catalog_slug(p_slug text) RETURNS uuid
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
  SELECT coalesce(
    (SELECT id FROM public.compositions WHERE catalog_slug = p_slug),
    (SELECT new_id FROM public.composition_redirects WHERE catalog_slug = p_slug)
  );
$$;

REVOKE ALL ON FUNCTION public.fn_song_id_for_catalog_slug(p_slug text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_song_id_for_catalog_slug(p_slug text) TO authenticated;
GRANT ALL ON FUNCTION public.fn_song_id_for_catalog_slug(p_slug text) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_song_link_summary(uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_song_link_summary(p_source uuid, p_target uuid) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  WITH s AS (SELECT * FROM public.compositions WHERE id = p_source),
       t AS (SELECT * FROM public.compositions WHERE id = p_target),
       sv AS (SELECT id, catalog_source_id FROM public.song_versions WHERE composition_id = p_source),
       fav_items AS (
         SELECT si.playlist_id, v.composition_id
         FROM public.playlist_items si
         JOIN public.playlists sl ON sl.id = si.playlist_id AND sl.title = 'My Favorites'
         JOIN public.song_versions v ON v.id = si.song_version_id
         WHERE v.composition_id IN (p_source, p_target)
       )
  SELECT jsonb_build_object(
    'source_id', s.id,
    'source_title', s.title,
    'target_id', t.id,
    'target_title', t.title,
    'versions', (SELECT count(*) FROM sv),
    'recordings', (SELECT count(*) FROM public.user_recordings r WHERE r.song_version_id IN (SELECT id FROM sv)),
    'playlist_items', (
      SELECT count(*) FROM public.playlist_items si
      JOIN public.playlists sl ON sl.id = si.playlist_id
      WHERE si.song_version_id IN (SELECT id FROM sv) AND sl.title <> 'My Favorites'
    ),
    'favourites', (SELECT count(DISTINCT playlist_id) FROM fav_items WHERE composition_id = p_source),
    'favourites_merged', (
      SELECT count(*) FROM (
        SELECT playlist_id FROM fav_items GROUP BY playlist_id HAVING count(DISTINCT composition_id) = 2
      ) both_songs
    ),
    'categories_added', (
      SELECT count(*) FROM public.song_category_map m
      WHERE m.song_id = p_source
        AND NOT EXISTS (SELECT 1 FROM public.song_category_map mt WHERE mt.song_id = p_target AND mt.category_id = m.category_id)
    ),
    'aliases_added', to_jsonb(ARRAY(
      SELECT a FROM unnest(public.fn_merge_song_names(t.aliases || s.title || s.aliases, t.title)) AS a
      WHERE lower(a) NOT IN (SELECT lower(btrim(x)) FROM unnest(t.aliases) AS x WHERE x IS NOT NULL)
    )),
    'catalog_slug', CASE
      WHEN s.catalog_slug IS NULL THEN 'none'
      WHEN t.catalog_slug IS NULL THEN 'moved'
      ELSE 'redirect'
    END,
    'catalog_keys_cleared', (
      SELECT count(*) FROM sv
      WHERE sv.catalog_source_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM public.song_versions tv
          WHERE tv.composition_id = p_target AND tv.catalog_source_id = sv.catalog_source_id
        )
    ),
    'translations', (SELECT count(*) FROM public.song_translations tr WHERE tr.composition_id = p_source)
  )
  FROM s, t;
$$;

REVOKE ALL ON FUNCTION public.fn_song_link_summary(p_source uuid, p_target uuid) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_split_alternative_chords(text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_split_alternative_chords(token text) RETURNS text[]
    LANGUAGE plpgsql IMMUTABLE
    SET search_path TO ''
    AS $_$
declare
  parts text[];
  n integer;
  last_part text;
begin
  if token is null or char_length(token) > 32 or strpos(token, '/') = 0 then
    return null;
  end if;
  parts := string_to_array(token, '/');
  n := cardinality(parts);
  if n < 2 then
    return null;
  end if;
  -- every part a plain chord: root, then chord-quality pieces only (the wider spelling of READABLE_CHORD)
  if exists (
    select 1 from unnest(parts) as p(part)
    where p.part !~ '^[A-G][#b♯♭]?(maj|min|mi|ma|dim|aug|alt|sus|add|m|M|Δ|\^|\+|-|−|°|ø|[0-9]|[#b♯♭(),]|/[0-9])*$'
  ) then
    return null;
  end if;
  last_part := parts[n];
  if last_part ~ '^[A-G][#b♯♭]?$' then
    parts := parts[1:n - 1];
    parts[n - 1] := parts[n - 1] || '/' || last_part;
  end if;
  if cardinality(parts) >= 2 then
    return parts;
  end if;
  return null;
end;
$_$;

REVOKE ALL ON FUNCTION public.fn_split_alternative_chords(token text) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_start_due_account_deletions()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_start_due_account_deletions() RETURNS SETOF uuid
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO ''
    AS $$
  UPDATE public.account_deletions d
     SET started_at = coalesce(d.started_at, now())
   WHERE d.delete_after <= now()
  RETURNING d.user_id;
$$;

REVOKE ALL ON FUNCTION public.fn_start_due_account_deletions() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_start_due_account_deletions() TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.fn_suggest_song_link(uuid, uuid, text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_suggest_song_link(p_source uuid, p_target uuid, p_note text DEFAULT NULL::text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_target uuid;
  v_note text;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
  v_id uuid;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL THEN
    RAISE EXCEPTION 'Sign in to suggest a link' USING ERRCODE = '42501';
  END IF;
  IF v_role = 'admin' THEN
    RAISE EXCEPTION 'You can link or review these songs yourself' USING ERRCODE = '42501';
  END IF;

  IF p_source IS NULL OR p_target IS NULL THEN
    RAISE EXCEPTION 'Pick the song to suggest and the song it belongs to' USING ERRCODE = '22023';
  END IF;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  IF char_length(v_note) > 280 THEN
    RAISE EXCEPTION 'The note is too long' USING ERRCODE = '22023';
  END IF;

  -- A target that was itself linked earlier stands for the song it now lives in.
  SELECT r.new_id INTO v_target FROM public.composition_redirects r WHERE r.old_id = p_target;
  v_target := coalesce(v_target, p_target);

  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  IF NOT FOUND THEN
    -- "Already linked" only when the song it lives in is readable too: no hint about a private song.
    IF EXISTS (
      SELECT 1 FROM public.composition_redirects r JOIN public.compositions c ON c.id = r.new_id
      WHERE r.old_id = p_source AND (c.is_public IS TRUE OR c.owner_id = v_uid)
    ) THEN
      RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
    END IF;
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  -- A song the caller cannot read stays "not found", before anything else is said about the pair.
  IF NOT ((v_source.is_public IS TRUE OR v_source.owner_id = v_uid)
          AND (v_target_row.is_public IS TRUE OR v_target_row.owner_id = v_uid)) THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  IF p_source = v_target THEN
    RAISE EXCEPTION 'A song cannot be linked to itself' USING ERRCODE = '22023';
  END IF;

  -- A gatekeeper who owns both songs can link them directly (#512): no suggestion needed.
  IF v_role = 'gatekeeper' AND v_source.owner_id = v_uid AND v_target_row.owner_id = v_uid THEN
    RAISE EXCEPTION 'You can link or review these songs yourself' USING ERRCODE = '42501';
  END IF;

  IF coalesce(v_source.is_public, false) <> coalesce(v_target_row.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;

  -- One open suggestion per pair, either direction; at most 10 open per member. The advisory lock
  -- makes two parallel sends of the same member count one after the other.
  PERFORM pg_advisory_xact_lock(hashtext('song_link_suggestions:' || v_uid::text));
  IF EXISTS (
    SELECT 1 FROM public.song_link_suggestions
    WHERE status = 'open'
      AND ((source_id = p_source AND target_id = v_target) OR (source_id = v_target AND target_id = p_source))
  ) THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END IF;
  IF (SELECT count(*) FROM public.song_link_suggestions WHERE suggested_by = v_uid AND status = 'open') >= 10 THEN
    RAISE EXCEPTION 'Too many open suggestions' USING ERRCODE = '22023';
  END IF;

  BEGIN
    INSERT INTO public.song_link_suggestions (source_id, target_id, source_title, target_title, suggested_by, note)
    VALUES (p_source, v_target, v_source.title, v_target_row.title, v_uid, v_note)
    RETURNING id INTO v_id;
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END;

  RETURN jsonb_build_object('id', v_id);
END;
$$;

REVOKE ALL ON FUNCTION public.fn_suggest_song_link(p_source uuid, p_target uuid, p_note text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_suggest_song_link(p_source uuid, p_target uuid, p_note text) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.fn_suspension_write_guard_policies(regclass)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_suspension_write_guard_policies(p_table regclass) RETURNS void
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  EXECUTE format('DROP POLICY IF EXISTS "Suspended accounts cannot insert" ON %s', p_table);
  EXECUTE format('DROP POLICY IF EXISTS "Suspended accounts cannot update" ON %s', p_table);
  EXECUTE format('DROP POLICY IF EXISTS "Suspended accounts cannot delete" ON %s', p_table);
  EXECUTE format(
    'CREATE POLICY "Suspended accounts cannot insert" ON %s AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT (SELECT public.fn_is_suspended()))',
    p_table);
  EXECUTE format(
    'CREATE POLICY "Suspended accounts cannot update" ON %s AS RESTRICTIVE FOR UPDATE TO authenticated USING (NOT (SELECT public.fn_is_suspended())) WITH CHECK (NOT (SELECT public.fn_is_suspended()))',
    p_table);
  EXECUTE format(
    'CREATE POLICY "Suspended accounts cannot delete" ON %s AS RESTRICTIVE FOR DELETE TO authenticated USING (NOT (SELECT public.fn_is_suspended()))',
    p_table);
END;
$$;

REVOKE ALL ON FUNCTION public.fn_suspension_write_guard_policies(p_table regclass) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_sync_song_flags()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_sync_song_flags() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
begin
  if tg_op = 'INSERT' then
    perform public.fn_recompute_song_flags(new.composition_id);
  elsif tg_op = 'UPDATE' and new.composition_id is distinct from old.composition_id then
    -- A move: both songs, in id order, so two opposite moves lock the songs in the same order (no deadlock).
    perform public.fn_recompute_song_flags(least(old.composition_id, new.composition_id));
    perform public.fn_recompute_song_flags(greatest(old.composition_id, new.composition_id));
  else
    perform public.fn_recompute_song_flags(old.composition_id);
  end if;
  return null;
end;
$$;

REVOKE ALL ON FUNCTION public.fn_sync_song_flags() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_track_catalog_edit()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_track_catalog_edit() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  new_row jsonb;
  old_row jsonb;
  changed text[] := '{}';
  col text;
  i integer;
BEGIN
  -- API callers never write the markers themselves.
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.edited_in_app := false;
      NEW.edited_at := NULL;
      NEW.edited_fields := '{}';
    ELSE
      NEW.edited_in_app := OLD.edited_in_app;
      NEW.edited_at := OLD.edited_at;
      NEW.edited_fields := OLD.edited_fields;
    END IF;
  END IF;

  -- Only updates by a signed-in app user count.
  IF TG_OP <> 'UPDATE' OR coalesce(auth.role(), '') <> 'authenticated' THEN
    RETURN NEW;
  END IF;

  -- Only catalog rows count: the key before or after the write, so removing it is marked too.
  IF TG_ARGV[0] = 'catalog_slug' THEN
    IF NEW.catalog_slug IS NULL AND OLD.catalog_slug IS NULL THEN
      RETURN NEW;
    END IF;
  ELSIF TG_ARGV[0] = 'catalog_source_id' THEN
    IF NEW.catalog_source_id IS NULL AND OLD.catalog_source_id IS NULL THEN
      RETURN NEW;
    END IF;
  ELSE
    RAISE EXCEPTION 'Unknown catalog key %', TG_ARGV[0] USING ERRCODE = '22023';
  END IF;

  new_row := to_jsonb(NEW);
  old_row := to_jsonb(OLD);
  FOR i IN 0 .. TG_NARGS - 1 LOOP
    col := TG_ARGV[i];
    IF (new_row -> col) IS DISTINCT FROM (old_row -> col) THEN
      changed := changed || col;
    END IF;
  END LOOP;

  IF cardinality(changed) = 0 THEN
    RETURN NEW;
  END IF;

  NEW.edited_in_app := true;
  NEW.edited_at := now();
  NEW.edited_fields := ARRAY(
    SELECT DISTINCT f FROM unnest(OLD.edited_fields || changed) AS f ORDER BY f
  );
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_track_catalog_edit() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_version_has_melody(text, text, text, text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_version_has_melody(youtube_url text, spotify_url text, soundcloud_url text, melody_notation text) RETURNS boolean
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $$
  select coalesce(youtube_url, '') <> '' or coalesce(spotify_url, '') <> ''
      or coalesce(soundcloud_url, '') <> '' or coalesce(melody_notation, '') <> '';
$$;

REVOKE ALL ON FUNCTION public.fn_version_has_melody(youtube_url text, spotify_url text, soundcloud_url text, melody_notation text) FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.fn_withdraw_song_link_suggestion(uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.fn_withdraw_song_link_suggestion(p_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Sign in to suggest a link' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.suggested_by IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You can only withdraw your own suggestions' USING ERRCODE = '42501';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  UPDATE public.song_link_suggestions SET status = 'withdrawn' WHERE id = p_id;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_withdraw_song_link_suggestion(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_withdraw_song_link_suggestion(p_id uuid) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.handle_new_user()
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'member'::public.user_role);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- Function public.has_recording_share(uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.has_recording_share(p_recording_id uuid, p_user_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.recording_shares
    WHERE recording_id = p_recording_id
    AND shared_with_user_id = p_user_id
  );
$$;

-- -----------------------------------------------------------------------------
-- Function public.is_recording_owner(uuid, uuid)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.is_recording_owner(p_recording_id uuid, p_user_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_recordings
    WHERE id = p_recording_id
    AND user_id = p_user_id
  );
$$;

-- -----------------------------------------------------------------------------
-- Function public.own_recording_singer_emails(uuid[])
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.own_recording_singer_emails(p_recording_ids uuid[]) RETURNS TABLE(recording_id uuid, singer_email text)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT ur.id, ur.singer_email
    FROM public.user_recordings ur
   WHERE ur.id = ANY (p_recording_ids)
     AND ur.user_id = auth.uid()
     AND ur.singer_email IS NOT NULL;
$$;

REVOKE ALL ON FUNCTION public.own_recording_singer_emails(p_recording_ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION public.own_recording_singer_emails(p_recording_ids uuid[]) TO authenticated;
GRANT ALL ON FUNCTION public.own_recording_singer_emails(p_recording_ids uuid[]) TO service_role;

-- -----------------------------------------------------------------------------
-- Function public.own_recording_singer_invited(uuid[])
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.own_recording_singer_invited(p_recording_ids uuid[]) RETURNS TABLE(recording_id uuid)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.own_recording_singer_invited(p_recording_ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION public.own_recording_singer_invited(p_recording_ids uuid[]) TO authenticated;

-- -----------------------------------------------------------------------------
-- Function public.search_users_for_sharing(text)
-- -----------------------------------------------------------------------------

CREATE FUNCTION public.search_users_for_sharing(search_term text) RETURNS TABLE(id uuid, full_name text, avatar_url text, is_musician boolean)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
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

REVOKE ALL ON FUNCTION public.search_users_for_sharing(search_term text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.search_users_for_sharing(search_term text) TO authenticated;
GRANT ALL ON FUNCTION public.search_users_for_sharing(search_term text) TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.account_deletions
-- -----------------------------------------------------------------------------

CREATE TABLE public.account_deletions (
    user_id uuid NOT NULL,
    requested_by uuid,
    by_member boolean NOT NULL,
    requested_at timestamp with time zone DEFAULT now() NOT NULL,
    delete_after timestamp with time zone DEFAULT (now() + '14 days'::interval) NOT NULL,
    was_suspended boolean NOT NULL,
    started_at timestamp with time zone
);

ALTER TABLE ONLY public.account_deletions
    ADD CONSTRAINT account_deletions_pkey PRIMARY KEY (user_id);

ALTER TABLE ONLY public.account_deletions
    ADD CONSTRAINT account_deletions_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.account_deletions
    ADD CONSTRAINT account_deletions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX account_deletions_requested_by_idx ON public.account_deletions USING btree (requested_by);

ALTER TABLE public.account_deletions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read account deletions" ON public.account_deletions FOR SELECT TO authenticated USING (( SELECT public.fn_is_admin() AS fn_is_admin));

CREATE POLICY "Suspended accounts cannot delete" ON public.account_deletions AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.account_deletions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.account_deletions AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

GRANT SELECT ON TABLE public.account_deletions TO authenticated;
GRANT SELECT ON TABLE public.account_deletions TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.admin_audit_log
-- -----------------------------------------------------------------------------

CREATE TABLE public.admin_audit_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_id uuid,
    target_user_id uuid,
    action text NOT NULL,
    details jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.admin_audit_log
    ADD CONSTRAINT admin_audit_log_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.admin_audit_log
    ADD CONSTRAINT admin_audit_log_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.admin_audit_log
    ADD CONSTRAINT admin_audit_log_target_user_id_fkey FOREIGN KEY (target_user_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE INDEX admin_audit_log_target_created_idx ON public.admin_audit_log USING btree (target_user_id, created_at DESC);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read the audit log" ON public.admin_audit_log FOR SELECT TO authenticated USING (( SELECT public.fn_is_admin() AS fn_is_admin));

CREATE POLICY "Suspended accounts cannot delete" ON public.admin_audit_log AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.admin_audit_log AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.admin_audit_log AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

GRANT SELECT ON TABLE public.admin_audit_log TO authenticated;
GRANT ALL ON TABLE public.admin_audit_log TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.categories
-- -----------------------------------------------------------------------------

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    emoji text,
    flavour_text text,
    parent_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    icon_name text
);

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_slug_key UNIQUE (slug);

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.categories(id);

CREATE UNIQUE INDEX categories_artist_name_key ON public.categories USING btree (parent_id, public.fn_artist_name_key(name)) WHERE (slug ~~ 'artist-%'::text);

CREATE INDEX idx_categories_parent_id ON public.categories USING btree (parent_id);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can delete categories" ON public.categories FOR DELETE TO authenticated USING (public.fn_is_admin());

CREATE POLICY "Admins can insert categories" ON public.categories FOR INSERT TO authenticated WITH CHECK (public.fn_is_admin());

CREATE POLICY "Admins can update categories" ON public.categories FOR UPDATE TO authenticated USING (public.fn_is_admin()) WITH CHECK (public.fn_is_admin());

CREATE POLICY "Allow public read access" ON public.categories FOR SELECT USING (true);

CREATE POLICY "Suspended accounts cannot delete" ON public.categories AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.categories AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.categories AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete categories" ON public.categories AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot update categories" ON public.categories AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions insert only artist categories" ON public.categories AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR ((parent_id IS NULL) AND (slug = 'artists'::text) AND (name = 'Artists'::text)) OR ((slug ~~ 'artist-%'::text) AND (parent_id = ( SELECT c.id
   FROM public.categories c
  WHERE (c.slug = 'artists'::text))))));

CREATE POLICY "Users can add artist categories" ON public.categories FOR INSERT TO authenticated WITH CHECK ((((parent_id IS NULL) AND (slug = 'artists'::text) AND (name = 'Artists'::text)) OR ((slug ~~ 'artist-%'::text) AND (parent_id = ( SELECT c.id
   FROM public.categories c
  WHERE (c.slug = 'artists'::text))))));

GRANT SELECT ON TABLE public.categories TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.categories TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.categories TO service_role;

COMMENT ON COLUMN public.categories.icon_name IS 'Lucide icon component name (e.g., Waves, Leaf). If null, falls back to emoji.';

-- -----------------------------------------------------------------------------
-- Table public.composition_redirects
-- -----------------------------------------------------------------------------

CREATE TABLE public.composition_redirects (
    old_id uuid NOT NULL,
    new_id uuid NOT NULL,
    catalog_slug text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT composition_redirects_catalog_slug_check CHECK (((catalog_slug <> ''::text) AND (catalog_slug = btrim(catalog_slug)))),
    CONSTRAINT composition_redirects_not_self CHECK ((old_id <> new_id))
);

ALTER TABLE ONLY public.composition_redirects
    ADD CONSTRAINT composition_redirects_catalog_slug_key UNIQUE (catalog_slug);

ALTER TABLE ONLY public.composition_redirects
    ADD CONSTRAINT composition_redirects_pkey PRIMARY KEY (old_id);

ALTER TABLE ONLY public.composition_redirects
    ADD CONSTRAINT composition_redirects_new_id_fkey FOREIGN KEY (new_id) REFERENCES public.compositions(id) ON DELETE CASCADE;

CREATE INDEX idx_composition_redirects_new_id ON public.composition_redirects USING btree (new_id);

ALTER TABLE public.composition_redirects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Song redirects follow the target song" ON public.composition_redirects FOR SELECT TO authenticated, anon USING ((EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE (c.id = composition_redirects.new_id))));

CREATE POLICY "Suspended accounts cannot delete" ON public.composition_redirects AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.composition_redirects AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.composition_redirects AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

GRANT SELECT ON TABLE public.composition_redirects TO anon;
GRANT SELECT ON TABLE public.composition_redirects TO authenticated;
GRANT SELECT ON TABLE public.composition_redirects TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.compositions
-- -----------------------------------------------------------------------------

CREATE TABLE public.compositions (
    id uuid DEFAULT extensions.uuid_generate_v4() NOT NULL,
    title text NOT NULL,
    original_author text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    owner_id uuid,
    is_public boolean DEFAULT true,
    has_chords boolean DEFAULT false,
    has_melody boolean DEFAULT false,
    catalog_slug text,
    aliases text[] DEFAULT '{}'::text[] NOT NULL,
    authors text[] DEFAULT '{}'::text[] NOT NULL,
    edited_in_app boolean DEFAULT false NOT NULL,
    edited_at timestamp with time zone,
    edited_fields text[] DEFAULT '{}'::text[] NOT NULL,
    CONSTRAINT compositions_catalog_slug_check CHECK (((catalog_slug <> ''::text) AND (catalog_slug = btrim(catalog_slug))))
);

ALTER TABLE ONLY public.compositions
    ADD CONSTRAINT compositions_catalog_slug_key UNIQUE (catalog_slug);

ALTER TABLE ONLY public.compositions
    ADD CONSTRAINT compositions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.compositions
    ADD CONSTRAINT compositions_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id);

CREATE INDEX idx_compositions_edited_in_app ON public.compositions USING btree (edited_at DESC) WHERE edited_in_app;

CREATE INDEX idx_compositions_is_public_true ON public.compositions USING btree (created_at DESC) WHERE (is_public = true);

CREATE INDEX idx_compositions_owner_id ON public.compositions USING btree (owner_id);

CREATE INDEX idx_compositions_title_alphabetical ON public.compositions USING btree (title);

CREATE TRIGGER trg_close_link_suggestions_on_song_delete BEFORE DELETE ON public.compositions FOR EACH ROW EXECUTE FUNCTION public.fn_close_link_suggestions_on_song_delete();

CREATE TRIGGER trg_close_link_suggestions_on_visibility_change AFTER UPDATE OF is_public ON public.compositions FOR EACH ROW WHEN ((old.is_public IS DISTINCT FROM new.is_public)) EXECUTE FUNCTION public.fn_close_link_suggestions_on_visibility_change();

CREATE TRIGGER trg_derive_song_flags BEFORE INSERT OR UPDATE OF has_chords, has_melody ON public.compositions FOR EACH ROW EXECUTE FUNCTION public.fn_derive_song_flags();

CREATE TRIGGER trg_guard_catalog_slug BEFORE INSERT OR UPDATE ON public.compositions FOR EACH ROW EXECUTE FUNCTION public.fn_guard_catalog_slug();

CREATE TRIGGER trg_guard_pat_song_visibility BEFORE INSERT OR UPDATE ON public.compositions FOR EACH ROW EXECUTE FUNCTION public.fn_guard_pat_song_visibility();

CREATE TRIGGER trg_hide_public_takes_when_composition_private AFTER UPDATE OF is_public ON public.compositions FOR EACH ROW EXECUTE FUNCTION public.fn_hide_public_takes_when_composition_private();

CREATE TRIGGER trg_track_catalog_edit BEFORE INSERT OR UPDATE ON public.compositions FOR EACH ROW EXECUTE FUNCTION public.fn_track_catalog_edit('catalog_slug', 'title', 'original_author', 'aliases', 'authors');

ALTER TABLE public.compositions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all songs" ON public.compositions TO authenticated USING ((( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role));

CREATE POLICY "Admins can update all songs" ON public.compositions FOR UPDATE TO authenticated USING ((( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role));

CREATE POLICY "Authenticated users can view appropriate songs" ON public.compositions FOR SELECT TO authenticated USING (((is_public = true) OR (owner_id = ( SELECT auth.uid() AS uid)) OR (( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role)));

CREATE POLICY "Owners can manage their songs" ON public.compositions TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Owners can update their songs" ON public.compositions FOR UPDATE TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Owners can view their own songs" ON public.compositions FOR SELECT TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Public songs are viewable by everyone" ON public.compositions FOR SELECT USING ((is_public = true));

CREATE POLICY "Suspended accounts cannot delete" ON public.compositions AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.compositions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.compositions AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete songs" ON public.compositions AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions insert only own songs" ON public.compositions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (owner_id = ( SELECT auth.uid() AS uid))));

CREATE POLICY "Token sessions update only own songs" ON public.compositions AS RESTRICTIVE FOR UPDATE TO authenticated USING (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (owner_id = ( SELECT auth.uid() AS uid)))) WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (owner_id = ( SELECT auth.uid() AS uid))));

GRANT SELECT ON TABLE public.compositions TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.compositions TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.compositions TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.mcp_settings
-- -----------------------------------------------------------------------------

CREATE TABLE public.mcp_settings (
    id boolean DEFAULT true NOT NULL,
    switched_on boolean DEFAULT true NOT NULL,
    changed_at timestamp with time zone,
    changed_by uuid,
    CONSTRAINT mcp_settings_id_check CHECK (id)
);

ALTER TABLE ONLY public.mcp_settings
    ADD CONSTRAINT mcp_settings_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.mcp_settings
    ADD CONSTRAINT mcp_settings_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.mcp_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Suspended accounts cannot delete" ON public.mcp_settings AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.mcp_settings AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.mcp_settings AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

-- -----------------------------------------------------------------------------
-- Table public.notifications
-- -----------------------------------------------------------------------------

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    actor_id uuid,
    type text NOT NULL,
    recording_id uuid,
    composition_id uuid,
    metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
    read_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT notifications_type_check CHECK ((type = ANY (ARRAY['recording_shared'::text, 'link_suggestion_accepted'::text, 'link_suggestion_declined'::text, 'credited_singer_linked'::text, 'added_as_singer'::text])))
);

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_composition_id_fkey FOREIGN KEY (composition_id) REFERENCES public.compositions(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_recording_id_fkey FOREIGN KEY (recording_id) REFERENCES public.user_recordings(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX idx_notifications_user_created ON public.notifications USING btree (user_id, created_at DESC);

CREATE INDEX idx_notifications_user_unread ON public.notifications USING btree (user_id) WHERE (read_at IS NULL);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Suspended accounts cannot delete" ON public.notifications AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.notifications AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.notifications AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Users can delete own notifications" ON public.notifications FOR DELETE TO authenticated USING ((user_id = auth.uid()));

CREATE POLICY "Users can read own notifications" ON public.notifications FOR SELECT TO authenticated USING ((user_id = auth.uid()));

CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE TO authenticated USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));

GRANT SELECT,DELETE ON TABLE public.notifications TO authenticated;

GRANT UPDATE(read_at) ON TABLE public.notifications TO authenticated;

-- -----------------------------------------------------------------------------
-- Table public.personal_access_tokens
-- -----------------------------------------------------------------------------

CREATE TABLE public.personal_access_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_id uuid NOT NULL,
    name text NOT NULL,
    token_hash text NOT NULL,
    token_prefix text NOT NULL,
    scopes text[] NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    last_used_at timestamp with time zone,
    revoked_at timestamp with time zone,
    CONSTRAINT personal_access_tokens_expires_after_created CHECK ((expires_at > created_at)),
    CONSTRAINT personal_access_tokens_name_not_empty CHECK ((char_length(btrim(name)) > 0)),
    CONSTRAINT personal_access_tokens_scopes_valid CHECK (((cardinality(scopes) > 0) AND (scopes <@ ARRAY['songs:read'::text, 'library:read'::text, 'library:write'::text, 'songs:write'::text])))
);

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_token_hash_key UNIQUE (token_hash);

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX personal_access_tokens_owner_active_idx ON public.personal_access_tokens USING btree (owner_id, expires_at) WHERE (revoked_at IS NULL);

CREATE TRIGGER trg_pat_refused_while_mcp_off BEFORE INSERT ON public.personal_access_tokens FOR EACH ROW EXECUTE FUNCTION public.fn_refuse_pat_while_mcp_off();

CREATE TRIGGER trg_pat_revocation_audit AFTER UPDATE ON public.personal_access_tokens FOR EACH ROW WHEN (((old.revoked_at IS NULL) AND (new.revoked_at IS NOT NULL))) EXECUTE FUNCTION public.fn_audit_pat_revocation();

CREATE TRIGGER trg_pat_revocation_write_once BEFORE UPDATE ON public.personal_access_tokens FOR EACH ROW WHEN ((new.revoked_at IS DISTINCT FROM old.revoked_at)) EXECUTE FUNCTION public.fn_pat_revocation_write_once();

ALTER TABLE public.personal_access_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read every personal access token" ON public.personal_access_tokens FOR SELECT TO authenticated USING (( SELECT public.fn_is_admin() AS fn_is_admin));

CREATE POLICY "Admins revoke every personal access token" ON public.personal_access_tokens FOR UPDATE TO authenticated USING (( SELECT public.fn_is_admin() AS fn_is_admin)) WITH CHECK (( SELECT public.fn_is_admin() AS fn_is_admin));

CREATE POLICY "Members read their own personal access tokens" ON public.personal_access_tokens FOR SELECT TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Members revoke their own personal access tokens" ON public.personal_access_tokens FOR UPDATE TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Suspended accounts cannot delete" ON public.personal_access_tokens AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.personal_access_tokens AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.personal_access_tokens AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot use personal access tokens" ON public.personal_access_tokens AS RESTRICTIVE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session))) WITH CHECK ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

GRANT ALL ON TABLE public.personal_access_tokens TO service_role;

GRANT SELECT(created_at) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(expires_at) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(id) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(last_used_at) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(name) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(owner_id) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(revoked_at),UPDATE(revoked_at) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(scopes) ON TABLE public.personal_access_tokens TO authenticated;

GRANT SELECT(token_prefix) ON TABLE public.personal_access_tokens TO authenticated;

-- -----------------------------------------------------------------------------
-- Table public.playlist_items
-- -----------------------------------------------------------------------------

CREATE TABLE public.playlist_items (
    id uuid DEFAULT extensions.uuid_generate_v4() NOT NULL,
    playlist_id uuid NOT NULL,
    song_version_id uuid NOT NULL,
    order_index integer NOT NULL,
    transposition_override integer,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE ONLY public.playlist_items
    ADD CONSTRAINT playlist_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.playlist_items
    ADD CONSTRAINT playlist_items_playlist_id_fkey FOREIGN KEY (playlist_id) REFERENCES public.playlists(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.playlist_items
    ADD CONSTRAINT playlist_items_song_version_id_fkey FOREIGN KEY (song_version_id) REFERENCES public.song_versions(id) ON DELETE CASCADE;

CREATE INDEX idx_playlist_items_playlist_id ON public.playlist_items USING btree (playlist_id);

CREATE INDEX idx_playlist_items_song_version_id ON public.playlist_items USING btree (song_version_id);

ALTER TABLE public.playlist_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Editors can delete playlist items" ON public.playlist_items FOR DELETE TO authenticated USING (public.fn_can_edit_playlist(playlist_id));

CREATE POLICY "Editors can insert playlist items" ON public.playlist_items FOR INSERT TO authenticated WITH CHECK (public.fn_can_edit_playlist(playlist_id));

CREATE POLICY "Editors can update playlist items" ON public.playlist_items FOR UPDATE TO authenticated USING (public.fn_can_edit_playlist(playlist_id)) WITH CHECK (public.fn_can_edit_playlist(playlist_id));

CREATE POLICY "Guests can read items of public playlists" ON public.playlist_items FOR SELECT TO anon USING ((EXISTS ( SELECT 1
   FROM public.playlists s
  WHERE ((s.id = playlist_items.playlist_id) AND (s.is_public = true)))));

CREATE POLICY "Suspended accounts cannot delete" ON public.playlist_items AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.playlist_items AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.playlist_items AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Users can read items of visible playlists" ON public.playlist_items FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM public.playlists s
  WHERE ((s.id = playlist_items.playlist_id) AND ((s.is_public = true) OR (s.owner_id = ( SELECT auth.uid() AS uid)) OR ( SELECT public.fn_is_admin() AS fn_is_admin))))));

GRANT SELECT ON TABLE public.playlist_items TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.playlist_items TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.playlist_items TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.playlists
-- -----------------------------------------------------------------------------

CREATE TABLE public.playlists (
    id uuid DEFAULT extensions.uuid_generate_v4() NOT NULL,
    owner_id uuid NOT NULL,
    title text NOT NULL,
    description text,
    is_public boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE ONLY public.playlists
    ADD CONSTRAINT playlists_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.playlists
    ADD CONSTRAINT playlists_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX idx_playlists_is_public_true ON public.playlists USING btree (created_at DESC) WHERE (is_public = true);

CREATE INDEX idx_playlists_owner_id ON public.playlists USING btree (owner_id);

ALTER TABLE public.playlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and Gatekeepers can update public playlists" ON public.playlists FOR UPDATE TO authenticated USING (((is_public = true) AND (( SELECT (profiles.role)::text AS role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = ANY (ARRAY['admin'::text, 'gatekeeper'::text])))) WITH CHECK (((is_public = true) AND (( SELECT (profiles.role)::text AS role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = ANY (ARRAY['admin'::text, 'gatekeeper'::text]))));

CREATE POLICY "Admins can view all playlists" ON public.playlists FOR SELECT TO authenticated USING (public.fn_is_admin());

CREATE POLICY "Owners can delete playlists" ON public.playlists FOR DELETE TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Owners can insert playlists" ON public.playlists FOR INSERT TO authenticated WITH CHECK ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Owners can update playlists" ON public.playlists FOR UPDATE TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Owners can view their playlists" ON public.playlists FOR SELECT TO authenticated USING ((owner_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Public playlists visible" ON public.playlists FOR SELECT USING ((is_public = true));

CREATE POLICY "Suspended accounts cannot delete" ON public.playlists AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.playlists AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.playlists AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete playlists" ON public.playlists AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions update only own playlists" ON public.playlists AS RESTRICTIVE FOR UPDATE TO authenticated USING (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (owner_id = ( SELECT auth.uid() AS uid)))) WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (owner_id = ( SELECT auth.uid() AS uid))));

GRANT SELECT ON TABLE public.playlists TO anon;
GRANT SELECT,INSERT,DELETE ON TABLE public.playlists TO authenticated;
GRANT SELECT,INSERT,DELETE ON TABLE public.playlists TO service_role;

GRANT UPDATE(description) ON TABLE public.playlists TO authenticated;

GRANT UPDATE(is_public) ON TABLE public.playlists TO authenticated;

GRANT UPDATE(title) ON TABLE public.playlists TO authenticated;

-- -----------------------------------------------------------------------------
-- Table public.profiles
-- -----------------------------------------------------------------------------

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    email text NOT NULL,
    role public.user_role DEFAULT 'member'::public.user_role,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    full_name text,
    avatar_url text,
    last_seen_at timestamp with time zone,
    email_notifications boolean DEFAULT true NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    suspended_at timestamp with time zone,
    suspended_by uuid,
    suspension_reason text,
    invited_at timestamp with time zone,
    CONSTRAINT profiles_status_check CHECK ((status = ANY (ARRAY['active'::text, 'suspended'::text])))
);

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_email_key UNIQUE (email);

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_suspended_by_fkey FOREIGN KEY (suspended_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE TRIGGER trg_forget_singer_invitations AFTER DELETE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.fn_forget_singer_invitations();

CREATE TRIGGER trg_guard_deletion_pending BEFORE UPDATE OF status ON public.profiles FOR EACH ROW WHEN (((old.status = 'suspended'::text) AND (new.status <> 'suspended'::text))) EXECUTE FUNCTION public.fn_guard_deletion_pending();

CREATE TRIGGER trg_guard_last_active_admin BEFORE UPDATE OF role, status ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.fn_guard_last_active_admin();

CREATE TRIGGER trg_guard_profile_fields BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.fn_guard_profile_fields();

CREATE TRIGGER trg_guard_profile_suspension BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.fn_guard_profile_suspension();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read all profiles" ON public.profiles FOR SELECT TO authenticated USING (public.fn_is_admin());

CREATE POLICY "Admins can update profiles" ON public.profiles FOR UPDATE TO authenticated USING (public.fn_is_admin()) WITH CHECK (public.fn_is_admin());

CREATE POLICY "Suspended accounts cannot delete" ON public.profiles AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.profiles AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.profiles AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions update only own profile" ON public.profiles AS RESTRICTIVE FOR UPDATE TO authenticated USING (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (id = ( SELECT auth.uid() AS uid)))) WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (id = ( SELECT auth.uid() AS uid))));

CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING ((id = auth.uid()));

CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING ((id = auth.uid())) WITH CHECK ((id = auth.uid()));

CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));

GRANT SELECT,UPDATE ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

GRANT SELECT(id) ON TABLE public.profiles TO anon;

GRANT SELECT(role) ON TABLE public.profiles TO anon;

-- -----------------------------------------------------------------------------
-- Table public.recording_shares
-- -----------------------------------------------------------------------------

CREATE TABLE public.recording_shares (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    recording_id uuid NOT NULL,
    shared_with_user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    email_sent_at timestamp with time zone
);

ALTER TABLE ONLY public.recording_shares
    ADD CONSTRAINT recording_shares_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.recording_shares
    ADD CONSTRAINT uq_recording_shares UNIQUE (recording_id, shared_with_user_id);

ALTER TABLE ONLY public.recording_shares
    ADD CONSTRAINT recording_shares_recording_id_fkey FOREIGN KEY (recording_id) REFERENCES public.user_recordings(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.recording_shares
    ADD CONSTRAINT recording_shares_shared_with_user_id_fkey FOREIGN KEY (shared_with_user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX idx_recording_shares_recording ON public.recording_shares USING btree (recording_id);

CREATE INDEX idx_recording_shares_user ON public.recording_shares USING btree (shared_with_user_id);

CREATE TRIGGER trg_guard_recording_share BEFORE INSERT OR UPDATE OF recording_id, shared_with_user_id ON public.recording_shares FOR EACH ROW EXECUTE FUNCTION public.fn_guard_recording_share();

CREATE TRIGGER trg_notify_recording_shared AFTER INSERT ON public.recording_shares FOR EACH ROW EXECUTE FUNCTION public.fn_notify_recording_shared();

CREATE TRIGGER trg_remove_recording_share_notification AFTER DELETE ON public.recording_shares FOR EACH ROW EXECUTE FUNCTION public.fn_remove_recording_share_notification();

CREATE TRIGGER trg_singer_share_ended AFTER DELETE ON public.recording_shares FOR EACH ROW EXECUTE FUNCTION public.fn_singer_share_ended();

ALTER TABLE public.recording_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow owners and recipients to delete shares" ON public.recording_shares FOR DELETE TO authenticated USING (((shared_with_user_id = auth.uid()) OR public.is_recording_owner(recording_id, auth.uid())));

CREATE POLICY "Allow owners and recipients to read shares" ON public.recording_shares FOR SELECT TO authenticated USING (((shared_with_user_id = auth.uid()) OR public.is_recording_owner(recording_id, auth.uid())));

CREATE POLICY "Allow owners to insert shares" ON public.recording_shares FOR INSERT TO authenticated WITH CHECK (public.is_recording_owner(recording_id, auth.uid()));

CREATE POLICY "Suspended accounts cannot delete" ON public.recording_shares AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.recording_shares AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.recording_shares AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete" ON public.recording_shares AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot insert" ON public.recording_shares AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot update" ON public.recording_shares AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.recording_shares TO authenticated;
GRANT SELECT ON TABLE public.recording_shares TO anon;
GRANT SELECT ON TABLE public.recording_shares TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.singer_invitations
-- -----------------------------------------------------------------------------

CREATE TABLE public.singer_invitations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    inviter_id uuid,
    recording_id uuid,
    email_norm text NOT NULL,
    email_key text GENERATED ALWAYS AS (regexp_replace(email_norm, '\+[^@]*@'::text, '@'::text)) STORED,
    status text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    finished_at timestamp with time zone,
    CONSTRAINT singer_invitations_status_check CHECK ((status = ANY (ARRAY['reserved'::text, 'sent'::text, 'failed'::text, 'linked'::text, 'suppressed'::text, 'skipped'::text, 'private'::text])))
);

ALTER TABLE ONLY public.singer_invitations
    ADD CONSTRAINT singer_invitations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.singer_invitations
    ADD CONSTRAINT singer_invitations_inviter_id_fkey FOREIGN KEY (inviter_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.singer_invitations
    ADD CONSTRAINT singer_invitations_recording_id_fkey FOREIGN KEY (recording_id) REFERENCES public.user_recordings(id) ON DELETE SET NULL;

CREATE INDEX idx_singer_invitations_email ON public.singer_invitations USING btree (email_norm, created_at DESC);

CREATE INDEX idx_singer_invitations_email_key ON public.singer_invitations USING btree (email_key, created_at DESC);

CREATE INDEX idx_singer_invitations_inviter ON public.singer_invitations USING btree (inviter_id, created_at DESC);

CREATE INDEX idx_singer_invitations_recording ON public.singer_invitations USING btree (recording_id) WHERE (recording_id IS NOT NULL);

ALTER TABLE public.singer_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Suspended accounts cannot delete" ON public.singer_invitations AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.singer_invitations AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.singer_invitations AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

-- -----------------------------------------------------------------------------
-- Table public.singer_notice_log
-- -----------------------------------------------------------------------------

CREATE TABLE public.singer_notice_log (
    owner_id uuid NOT NULL,
    singer_id uuid NOT NULL,
    notified_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.singer_notice_log
    ADD CONSTRAINT singer_notice_log_pkey PRIMARY KEY (owner_id, singer_id);

ALTER TABLE ONLY public.singer_notice_log
    ADD CONSTRAINT singer_notice_log_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.singer_notice_log
    ADD CONSTRAINT singer_notice_log_singer_id_fkey FOREIGN KEY (singer_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX idx_singer_notice_log_singer ON public.singer_notice_log USING btree (singer_id);

ALTER TABLE public.singer_notice_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Suspended accounts cannot delete" ON public.singer_notice_log AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.singer_notice_log AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.singer_notice_log AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

-- -----------------------------------------------------------------------------
-- Table public.singer_notice_recordings
-- -----------------------------------------------------------------------------

CREATE TABLE public.singer_notice_recordings (
    recording_id uuid NOT NULL,
    singer_id uuid NOT NULL
);

ALTER TABLE ONLY public.singer_notice_recordings
    ADD CONSTRAINT singer_notice_recordings_pkey PRIMARY KEY (recording_id, singer_id);

ALTER TABLE ONLY public.singer_notice_recordings
    ADD CONSTRAINT singer_notice_recordings_recording_id_fkey FOREIGN KEY (recording_id) REFERENCES public.user_recordings(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.singer_notice_recordings
    ADD CONSTRAINT singer_notice_recordings_singer_id_fkey FOREIGN KEY (singer_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX idx_singer_notice_recordings_singer ON public.singer_notice_recordings USING btree (singer_id);

ALTER TABLE public.singer_notice_recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Suspended accounts cannot delete" ON public.singer_notice_recordings AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.singer_notice_recordings AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.singer_notice_recordings AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

-- -----------------------------------------------------------------------------
-- Table public.song_category_map
-- -----------------------------------------------------------------------------

CREATE TABLE public.song_category_map (
    song_id uuid NOT NULL,
    category_id uuid NOT NULL
);

ALTER TABLE ONLY public.song_category_map
    ADD CONSTRAINT song_category_map_pkey PRIMARY KEY (song_id, category_id);

ALTER TABLE ONLY public.song_category_map
    ADD CONSTRAINT song_category_map_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.song_category_map
    ADD CONSTRAINT song_category_map_song_id_fkey FOREIGN KEY (song_id) REFERENCES public.compositions(id) ON DELETE CASCADE;

CREATE INDEX idx_song_category_map_category_id ON public.song_category_map USING btree (category_id);

CREATE TRIGGER trg_check_subcategory BEFORE INSERT OR UPDATE ON public.song_category_map FOR EACH ROW EXECUTE FUNCTION public.check_is_subcategory();

ALTER TABLE public.song_category_map ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners/Admins can delete song categories" ON public.song_category_map FOR DELETE TO authenticated USING (public.fn_check_song_manage_access(song_id));

CREATE POLICY "Owners/Admins can insert song categories" ON public.song_category_map FOR INSERT TO authenticated WITH CHECK (public.fn_check_song_manage_access(song_id));

CREATE POLICY "Public read access for song_category_map" ON public.song_category_map FOR SELECT USING (true);

CREATE POLICY "Suspended accounts cannot delete" ON public.song_category_map AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.song_category_map AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.song_category_map AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions add categories only to own songs" ON public.song_category_map AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE ((c.id = song_category_map.song_id) AND (c.owner_id = ( SELECT auth.uid() AS uid)))))));

CREATE POLICY "Token sessions remove categories only from own songs" ON public.song_category_map AS RESTRICTIVE FOR DELETE TO authenticated USING (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE ((c.id = song_category_map.song_id) AND (c.owner_id = ( SELECT auth.uid() AS uid)))))));

GRANT SELECT ON TABLE public.song_category_map TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.song_category_map TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.song_category_map TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.song_link_audit
-- -----------------------------------------------------------------------------

CREATE TABLE public.song_link_audit (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_id uuid,
    source_id uuid NOT NULL,
    target_id uuid NOT NULL,
    source_title text NOT NULL,
    target_title text NOT NULL,
    summary jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    suggestion_id uuid
);

ALTER TABLE ONLY public.song_link_audit
    ADD CONSTRAINT song_link_audit_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.song_link_audit
    ADD CONSTRAINT song_link_audit_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.song_link_audit
    ADD CONSTRAINT song_link_audit_suggestion_id_fkey FOREIGN KEY (suggestion_id) REFERENCES public.song_link_suggestions(id) ON DELETE SET NULL;

CREATE INDEX idx_song_link_audit_created ON public.song_link_audit USING btree (created_at DESC);

ALTER TABLE public.song_link_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Gatekeepers and admins read the song link audit" ON public.song_link_audit FOR SELECT TO authenticated USING ((( SELECT (profiles.role)::text AS role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = ANY (ARRAY['admin'::text, 'gatekeeper'::text])));

CREATE POLICY "Suspended accounts cannot delete" ON public.song_link_audit AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.song_link_audit AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.song_link_audit AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

GRANT SELECT ON TABLE public.song_link_audit TO authenticated;

-- -----------------------------------------------------------------------------
-- Table public.song_link_suggestions
-- -----------------------------------------------------------------------------

CREATE TABLE public.song_link_suggestions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    source_id uuid,
    target_id uuid,
    source_title text NOT NULL,
    target_title text NOT NULL,
    suggested_by uuid,
    note text,
    status text DEFAULT 'open'::text NOT NULL,
    decision_note text,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    reopened_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT song_link_suggestions_decided CHECK (((status <> ALL (ARRAY['accepted'::text, 'declined'::text])) OR (reviewed_at IS NOT NULL))),
    CONSTRAINT song_link_suggestions_decision_note_check CHECK (((decision_note IS NULL) OR (char_length(decision_note) <= 280))),
    CONSTRAINT song_link_suggestions_not_self CHECK ((source_id <> target_id)),
    CONSTRAINT song_link_suggestions_note_check CHECK (((note IS NULL) OR (char_length(note) <= 280))),
    CONSTRAINT song_link_suggestions_open_has_songs CHECK (((status <> 'open'::text) OR ((source_id IS NOT NULL) AND (target_id IS NOT NULL)))),
    CONSTRAINT song_link_suggestions_status_check CHECK ((status = ANY (ARRAY['open'::text, 'accepted'::text, 'declined'::text, 'withdrawn'::text, 'superseded'::text])))
);

ALTER TABLE ONLY public.song_link_suggestions
    ADD CONSTRAINT song_link_suggestions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.song_link_suggestions
    ADD CONSTRAINT song_link_suggestions_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.song_link_suggestions
    ADD CONSTRAINT song_link_suggestions_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.compositions(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.song_link_suggestions
    ADD CONSTRAINT song_link_suggestions_suggested_by_fkey FOREIGN KEY (suggested_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.song_link_suggestions
    ADD CONSTRAINT song_link_suggestions_target_id_fkey FOREIGN KEY (target_id) REFERENCES public.compositions(id) ON DELETE SET NULL;

CREATE INDEX idx_song_link_suggestions_member ON public.song_link_suggestions USING btree (suggested_by, created_at DESC);

CREATE INDEX idx_song_link_suggestions_queue ON public.song_link_suggestions USING btree (status, created_at);

CREATE INDEX idx_song_link_suggestions_source ON public.song_link_suggestions USING btree (source_id) WHERE (status = 'open'::text);

CREATE INDEX idx_song_link_suggestions_target ON public.song_link_suggestions USING btree (target_id) WHERE (status = 'open'::text);

CREATE UNIQUE INDEX uq_song_link_suggestions_open_pair ON public.song_link_suggestions USING btree (LEAST(source_id, target_id), GREATEST(source_id, target_id)) WHERE (status = 'open'::text);

ALTER TABLE public.song_link_suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read their own link suggestions" ON public.song_link_suggestions FOR SELECT TO authenticated USING ((suggested_by = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Reviewers read every link suggestion" ON public.song_link_suggestions FOR SELECT TO authenticated USING ((( SELECT (profiles.role)::text AS role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = ANY (ARRAY['admin'::text, 'gatekeeper'::text])));

CREATE POLICY "Suspended accounts cannot delete" ON public.song_link_suggestions AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.song_link_suggestions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.song_link_suggestions AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

GRANT SELECT ON TABLE public.song_link_suggestions TO authenticated;

-- -----------------------------------------------------------------------------
-- Table public.song_translations
-- -----------------------------------------------------------------------------

CREATE TABLE public.song_translations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    composition_id uuid NOT NULL,
    language text NOT NULL,
    title text,
    lyrics text,
    translator text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT song_translations_language_check CHECK (((language = lower(language)) AND (language ~ '^[a-z]{2,3}(-[a-z0-9]{1,8})*$'::text)))
);

ALTER TABLE ONLY public.song_translations
    ADD CONSTRAINT song_translations_composition_id_language_key UNIQUE (composition_id, language);

ALTER TABLE ONLY public.song_translations
    ADD CONSTRAINT song_translations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.song_translations
    ADD CONSTRAINT song_translations_composition_id_fkey FOREIGN KEY (composition_id) REFERENCES public.compositions(id) ON DELETE CASCADE;

ALTER TABLE public.song_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage translations" ON public.song_translations TO authenticated USING (( SELECT public.fn_is_admin() AS fn_is_admin)) WITH CHECK (( SELECT public.fn_is_admin() AS fn_is_admin));

CREATE POLICY "Suspended accounts cannot delete" ON public.song_translations AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.song_translations AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.song_translations AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete translations" ON public.song_translations AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot insert translations" ON public.song_translations AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot update translations" ON public.song_translations AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Translations follow song privacy" ON public.song_translations FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE (c.id = song_translations.composition_id))));

GRANT SELECT ON TABLE public.song_translations TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.song_translations TO authenticated;
GRANT ALL ON TABLE public.song_translations TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.song_version_sources
-- -----------------------------------------------------------------------------

CREATE TABLE public.song_version_sources (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    song_version_id uuid NOT NULL,
    songbook_id text NOT NULL,
    original_title text,
    page text,
    source_file text,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.song_version_sources
    ADD CONSTRAINT song_version_sources_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.song_version_sources
    ADD CONSTRAINT song_version_sources_song_version_id_songbook_id_key UNIQUE (song_version_id, songbook_id);

ALTER TABLE ONLY public.song_version_sources
    ADD CONSTRAINT song_version_sources_song_version_id_fkey FOREIGN KEY (song_version_id) REFERENCES public.song_versions(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.song_version_sources
    ADD CONSTRAINT song_version_sources_songbook_id_fkey FOREIGN KEY (songbook_id) REFERENCES public.songbooks(id) ON UPDATE CASCADE ON DELETE RESTRICT;

CREATE INDEX idx_song_version_sources_songbook_id ON public.song_version_sources USING btree (songbook_id);

CREATE UNIQUE INDEX song_version_sources_one_primary ON public.song_version_sources USING btree (song_version_id) WHERE is_primary;

ALTER TABLE public.song_version_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage version sources" ON public.song_version_sources TO authenticated USING (( SELECT public.fn_is_admin() AS fn_is_admin)) WITH CHECK (( SELECT public.fn_is_admin() AS fn_is_admin));

CREATE POLICY "Suspended accounts cannot delete" ON public.song_version_sources AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.song_version_sources AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.song_version_sources AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete version sources" ON public.song_version_sources AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot insert version sources" ON public.song_version_sources AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot update version sources" ON public.song_version_sources AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Version sources follow version privacy" ON public.song_version_sources FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.song_versions v
  WHERE (v.id = song_version_sources.song_version_id))));

GRANT SELECT ON TABLE public.song_version_sources TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.song_version_sources TO authenticated;
GRANT ALL ON TABLE public.song_version_sources TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.song_versions
-- -----------------------------------------------------------------------------

CREATE TABLE public.song_versions (
    id uuid DEFAULT extensions.uuid_generate_v4() NOT NULL,
    composition_id uuid NOT NULL,
    version_name text DEFAULT 'Standard'::text,
    content_chordpro text NOT NULL,
    melody_notation text,
    key text,
    capo integer DEFAULT 0,
    soundcloud_url text,
    contributor_id uuid,
    vote_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    youtube_url text,
    spotify_url text,
    tuning text DEFAULT 'Standard'::text,
    catalog_source_id text,
    version_kind text DEFAULT 'original'::text NOT NULL,
    beats text,
    song_note text,
    edited_in_app boolean DEFAULT false NOT NULL,
    edited_at timestamp with time zone,
    edited_fields text[] DEFAULT '{}'::text[] NOT NULL,
    CONSTRAINT song_versions_catalog_source_id_check CHECK (((catalog_source_id <> ''::text) AND (catalog_source_id = btrim(catalog_source_id)))),
    CONSTRAINT song_versions_version_kind_check CHECK ((version_kind = ANY (ARRAY['original'::text, 'variant'::text, 'translation'::text])))
);

ALTER TABLE ONLY public.song_versions
    ADD CONSTRAINT song_versions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.song_versions
    ADD CONSTRAINT song_versions_composition_id_fkey FOREIGN KEY (composition_id) REFERENCES public.compositions(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.song_versions
    ADD CONSTRAINT song_versions_contributor_id_fkey FOREIGN KEY (contributor_id) REFERENCES public.profiles(id);

CREATE INDEX idx_song_versions_composition_id ON public.song_versions USING btree (composition_id);

CREATE INDEX idx_song_versions_contributor_id ON public.song_versions USING btree (contributor_id);

CREATE INDEX idx_song_versions_edited_in_app ON public.song_versions USING btree (edited_at DESC) WHERE edited_in_app;

CREATE UNIQUE INDEX song_versions_composition_catalog_source_key ON public.song_versions USING btree (composition_id, catalog_source_id);

CREATE TRIGGER trg_guard_catalog_source_id BEFORE INSERT OR UPDATE ON public.song_versions FOR EACH ROW EXECUTE FUNCTION public.fn_guard_catalog_source_id();

CREATE TRIGGER trg_sync_song_flags AFTER INSERT OR DELETE OR UPDATE OF composition_id, content_chordpro, youtube_url, spotify_url, soundcloud_url, melody_notation ON public.song_versions FOR EACH ROW EXECUTE FUNCTION public.fn_sync_song_flags();

CREATE TRIGGER trg_track_catalog_edit BEFORE INSERT OR UPDATE ON public.song_versions FOR EACH ROW EXECUTE FUNCTION public.fn_track_catalog_edit('catalog_source_id', 'version_name', 'content_chordpro', 'melody_notation', 'key', 'capo', 'tuning', 'soundcloud_url', 'youtube_url', 'spotify_url', 'version_kind', 'beats', 'song_note', 'composition_id');

ALTER TABLE public.song_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can update all versions" ON public.song_versions FOR UPDATE TO authenticated USING ((( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role));

CREATE POLICY "Allow contributors and admins to delete versions" ON public.song_versions FOR DELETE TO authenticated USING (((contributor_id = ( SELECT auth.uid() AS uid)) OR (( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role)));

CREATE POLICY "Allow contributors and admins to update versions" ON public.song_versions FOR UPDATE TO authenticated USING (((contributor_id = ( SELECT auth.uid() AS uid)) OR (( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role))) WITH CHECK (((contributor_id = ( SELECT auth.uid() AS uid)) OR (( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role)));

CREATE POLICY "Authenticated users can view appropriate versions" ON public.song_versions FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE ((c.id = song_versions.composition_id) AND ((c.is_public = true) OR (c.owner_id = ( SELECT auth.uid() AS uid)) OR (( SELECT profiles.role
           FROM public.profiles
          WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'admin'::public.user_role))))));

CREATE POLICY "Contributors can update their versions" ON public.song_versions FOR UPDATE TO authenticated USING ((contributor_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Owners can view their own song versions" ON public.song_versions FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE ((c.id = song_versions.composition_id) AND (c.owner_id = ( SELECT auth.uid() AS uid))))));

CREATE POLICY "Respect composition privacy for versions" ON public.song_versions FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE ((c.id = song_versions.composition_id) AND (c.is_public = true)))));

CREATE POLICY "Song managers can insert versions" ON public.song_versions FOR INSERT TO authenticated WITH CHECK (((contributor_id = ( SELECT auth.uid() AS uid)) AND public.fn_check_song_manage_access(composition_id)));

CREATE POLICY "Suspended accounts cannot delete" ON public.song_versions AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.song_versions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.song_versions AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete versions" ON public.song_versions AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions insert versions only on own songs" ON public.song_versions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (EXISTS ( SELECT 1
   FROM public.compositions c
  WHERE ((c.id = song_versions.composition_id) AND (c.owner_id = ( SELECT auth.uid() AS uid)))))));

CREATE POLICY "Token sessions update only own versions" ON public.song_versions AS RESTRICTIVE FOR UPDATE TO authenticated USING (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (contributor_id = ( SELECT auth.uid() AS uid)))) WITH CHECK (((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)) OR (contributor_id = ( SELECT auth.uid() AS uid))));

GRANT SELECT ON TABLE public.song_versions TO anon;
GRANT SELECT,INSERT,DELETE ON TABLE public.song_versions TO authenticated;
GRANT ALL ON TABLE public.song_versions TO service_role;

GRANT UPDATE(beats) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(capo) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(content_chordpro) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(key) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(melody_notation) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(song_note) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(soundcloud_url) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(spotify_url) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(tuning) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(version_kind) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(version_name) ON TABLE public.song_versions TO authenticated;

GRANT UPDATE(youtube_url) ON TABLE public.song_versions TO authenticated;

COMMENT ON COLUMN public.song_versions.soundcloud_url IS 'Renamed from audio_url (v2.3)';

COMMENT ON COLUMN public.song_versions.spotify_url IS 'Added v2.3';

COMMENT ON COLUMN public.song_versions.tuning IS 'Guitar tuning for this version (e.g., Standard, Drop D)';

COMMENT ON COLUMN public.song_versions.youtube_url IS 'Video ID or URL for YouTube embed';

-- -----------------------------------------------------------------------------
-- Table public.song_views
-- -----------------------------------------------------------------------------

CREATE TABLE public.song_views (
    id uuid DEFAULT extensions.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    song_id uuid NOT NULL,
    viewed_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.song_views
    ADD CONSTRAINT song_views_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.song_views
    ADD CONSTRAINT song_views_user_id_song_id_key UNIQUE (user_id, song_id);

ALTER TABLE ONLY public.song_views
    ADD CONSTRAINT song_views_song_id_fkey FOREIGN KEY (song_id) REFERENCES public.compositions(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.song_views
    ADD CONSTRAINT song_views_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX idx_song_views_user_viewed ON public.song_views USING btree (user_id, viewed_at DESC);

ALTER TABLE public.song_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Suspended accounts cannot delete" ON public.song_views AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.song_views AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.song_views AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Users can read own song views" ON public.song_views FOR SELECT USING ((auth.uid() = user_id));

CREATE POLICY "Users can update own song views" ON public.song_views FOR UPDATE USING ((auth.uid() = user_id));

CREATE POLICY "Users can upsert own song views" ON public.song_views FOR INSERT WITH CHECK ((auth.uid() = user_id));

GRANT SELECT,INSERT ON TABLE public.song_views TO authenticated;

GRANT UPDATE(song_id) ON TABLE public.song_views TO authenticated;

GRANT UPDATE(user_id) ON TABLE public.song_views TO authenticated;

GRANT UPDATE(viewed_at) ON TABLE public.song_views TO authenticated;

-- -----------------------------------------------------------------------------
-- Table public.songbooks
-- -----------------------------------------------------------------------------

CREATE TABLE public.songbooks (
    id text NOT NULL,
    title text NOT NULL,
    short_name text,
    compiler text,
    community text,
    year integer,
    languages text[] DEFAULT '{}'::text[] NOT NULL,
    attribution text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT songbooks_id_check CHECK (((id <> ''::text) AND (id = btrim(id)))),
    CONSTRAINT songbooks_year_check CHECK (((year >= 1) AND (year <= 9999)))
);

ALTER TABLE ONLY public.songbooks
    ADD CONSTRAINT songbooks_pkey PRIMARY KEY (id);

ALTER TABLE public.songbooks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage songbooks" ON public.songbooks TO authenticated USING (( SELECT public.fn_is_admin() AS fn_is_admin)) WITH CHECK (( SELECT public.fn_is_admin() AS fn_is_admin));

CREATE POLICY "Songbooks are readable with a readable version" ON public.songbooks FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.song_version_sources s
  WHERE (s.songbook_id = songbooks.id))));

CREATE POLICY "Suspended accounts cannot delete" ON public.songbooks AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.songbooks AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.songbooks AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete songbooks" ON public.songbooks AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot insert songbooks" ON public.songbooks AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot update songbooks" ON public.songbooks AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

GRANT SELECT ON TABLE public.songbooks TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.songbooks TO authenticated;
GRANT ALL ON TABLE public.songbooks TO service_role;

-- -----------------------------------------------------------------------------
-- Table public.user_recordings
-- -----------------------------------------------------------------------------

CREATE TABLE public.user_recordings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    song_version_id uuid NOT NULL,
    recording_name text NOT NULL,
    storage_path text NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    file_size_bytes bigint DEFAULT 0,
    duration_seconds integer DEFAULT 0,
    is_public boolean DEFAULT false NOT NULL,
    singer_consent_confirmed boolean DEFAULT false NOT NULL,
    singer_profile_id uuid,
    singer_name text,
    singer_email text,
    singer_can_listen boolean DEFAULT false NOT NULL,
    CONSTRAINT user_recordings_path_in_owner_folder CHECK ((starts_with(storage_path, ((user_id)::text || '/'::text)) AND (storage_path !~ '(^|/)\.\.?(/|$)'::text) AND (storage_path !~ '[\\%?#[:cntrl:]]'::text))),
    CONSTRAINT user_recordings_public_requires_consent CHECK (((NOT is_public) OR singer_consent_confirmed))
);

ALTER TABLE ONLY public.user_recordings
    ADD CONSTRAINT user_recordings_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.user_recordings
    ADD CONSTRAINT user_recordings_storage_path_key UNIQUE (storage_path);

ALTER TABLE ONLY public.user_recordings
    ADD CONSTRAINT user_recordings_singer_profile_id_fkey FOREIGN KEY (singer_profile_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.user_recordings
    ADD CONSTRAINT user_recordings_song_version_id_fkey FOREIGN KEY (song_version_id) REFERENCES public.song_versions(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.user_recordings
    ADD CONSTRAINT user_recordings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

CREATE INDEX idx_user_recordings_credited_email ON public.user_recordings USING btree (lower(btrim(singer_email))) WHERE ((singer_profile_id IS NULL) AND (singer_email IS NOT NULL));

CREATE INDEX idx_user_recordings_public ON public.user_recordings USING btree (song_version_id) WHERE (is_public = true);

CREATE INDEX idx_user_recordings_singer ON public.user_recordings USING btree (singer_profile_id) WHERE (singer_profile_id IS NOT NULL);

CREATE TRIGGER trg_check_singer_can_listen BEFORE INSERT OR UPDATE OF singer_profile_id, singer_can_listen, is_public ON public.user_recordings FOR EACH ROW EXECUTE FUNCTION public.fn_check_singer_can_listen();

CREATE TRIGGER trg_guard_public_take BEFORE INSERT OR UPDATE OF is_public, song_version_id, singer_consent_confirmed ON public.user_recordings FOR EACH ROW EXECUTE FUNCTION public.fn_guard_public_take();

CREATE TRIGGER trg_guard_singer_link BEFORE INSERT OR UPDATE OF singer_profile_id ON public.user_recordings FOR EACH ROW EXECUTE FUNCTION public.fn_guard_singer_link();

CREATE TRIGGER trg_notify_added_as_singer AFTER UPDATE ON public.user_recordings REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.fn_notify_added_as_singer();

CREATE TRIGGER trg_notify_added_as_singer_on_insert AFTER INSERT ON public.user_recordings REFERENCING NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.fn_notify_added_as_singer();

CREATE TRIGGER trg_share_with_singer AFTER UPDATE ON public.user_recordings REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.fn_share_with_singer();

CREATE TRIGGER trg_share_with_singer_on_insert AFTER INSERT ON public.user_recordings REFERENCING NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.fn_share_with_singer();

ALTER TABLE public.user_recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public to read public recordings" ON public.user_recordings FOR SELECT TO anon USING (((is_public = true) AND (singer_consent_confirmed = true) AND (EXISTS ( SELECT 1
   FROM (public.song_versions sv
     JOIN public.compositions c ON ((c.id = sv.composition_id)))
  WHERE ((sv.id = user_recordings.song_version_id) AND (c.is_public = true))))));

CREATE POLICY "Allow users to delete their own recordings" ON public.user_recordings FOR DELETE TO authenticated USING ((auth.uid() = user_id));

CREATE POLICY "Allow users to insert their own recordings" ON public.user_recordings FOR INSERT TO authenticated WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Allow users to read accessible recordings" ON public.user_recordings FOR SELECT TO authenticated USING (((auth.uid() = user_id) OR ((is_public = true) AND (singer_consent_confirmed = true) AND (EXISTS ( SELECT 1
   FROM (public.song_versions sv
     JOIN public.compositions c ON ((c.id = sv.composition_id)))
  WHERE ((sv.id = user_recordings.song_version_id) AND (c.is_public = true))))) OR public.has_recording_share(id, auth.uid())));

CREATE POLICY "Allow users to update their own recordings" ON public.user_recordings FOR UPDATE TO authenticated USING ((auth.uid() = user_id));

CREATE POLICY "Suspended accounts cannot delete" ON public.user_recordings AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON public.user_recordings AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON public.user_recordings AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete" ON public.user_recordings AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot insert" ON public.user_recordings AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot update" ON public.user_recordings AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

GRANT INSERT,DELETE,UPDATE ON TABLE public.user_recordings TO authenticated;
GRANT SELECT ON TABLE public.user_recordings TO service_role;

GRANT SELECT("position") ON TABLE public.user_recordings TO anon;
GRANT SELECT("position") ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(created_at) ON TABLE public.user_recordings TO anon;
GRANT SELECT(created_at) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(duration_seconds) ON TABLE public.user_recordings TO anon;
GRANT SELECT(duration_seconds) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(file_size_bytes) ON TABLE public.user_recordings TO anon;
GRANT SELECT(file_size_bytes) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(id) ON TABLE public.user_recordings TO anon;
GRANT SELECT(id) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(is_public) ON TABLE public.user_recordings TO anon;
GRANT SELECT(is_public) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(recording_name) ON TABLE public.user_recordings TO anon;
GRANT SELECT(recording_name) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(singer_can_listen) ON TABLE public.user_recordings TO anon;
GRANT SELECT(singer_can_listen) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(singer_consent_confirmed) ON TABLE public.user_recordings TO anon;
GRANT SELECT(singer_consent_confirmed) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(singer_name) ON TABLE public.user_recordings TO anon;
GRANT SELECT(singer_name) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(singer_profile_id) ON TABLE public.user_recordings TO anon;
GRANT SELECT(singer_profile_id) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(song_version_id) ON TABLE public.user_recordings TO anon;
GRANT SELECT(song_version_id) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(storage_path) ON TABLE public.user_recordings TO anon;
GRANT SELECT(storage_path) ON TABLE public.user_recordings TO authenticated;

GRANT SELECT(user_id) ON TABLE public.user_recordings TO anon;
GRANT SELECT(user_id) ON TABLE public.user_recordings TO authenticated;

COMMENT ON COLUMN public.user_recordings.singer_can_listen IS 'The owner lets the singer listen: the recording is shared with singer_profile_id as soon as there is one (#892).';

COMMENT ON CONSTRAINT user_recordings_path_in_owner_folder ON public.user_recordings IS 'The audio file is in the folder of the owner (<user id>/...), without "." or ".." segments, also not in a hidden form (#753).';

-- -----------------------------------------------------------------------------
-- View public.category_details
-- -----------------------------------------------------------------------------

CREATE VIEW public.category_details WITH (security_invoker='true') AS
 SELECT child.id AS subcategory_id,
    child.name AS subcategory_name,
    child.slug AS subcategory_slug,
    child.emoji AS subcategory_emoji,
    child.flavour_text,
    parent.name AS parent_group_name,
    parent.emoji AS parent_emoji,
    concat(child.emoji, ' ', child.name, ' (', parent.emoji, ' ', parent.name, ')') AS full_display_name
   FROM (public.categories child
     JOIN public.categories parent ON ((child.parent_id = parent.id)))
  WHERE (child.parent_id IS NOT NULL);

-- -----------------------------------------------------------------------------
-- View public.public_profiles
-- -----------------------------------------------------------------------------

CREATE VIEW public.public_profiles WITH (security_invoker='false', security_barrier='true') AS
 SELECT id,
    full_name,
    avatar_url,
    (role = ANY (ARRAY['musician'::public.user_role, 'expert'::public.user_role])) AS is_musician,
        CASE
            WHEN (( SELECT auth.uid() AS uid) IS NULL) THEN NULL::public.user_role
            ELSE role
        END AS role
   FROM public.profiles;

GRANT SELECT ON TABLE public.public_profiles TO service_role;
GRANT SELECT ON TABLE public.public_profiles TO anon;
GRANT SELECT ON TABLE public.public_profiles TO authenticated;

-- -----------------------------------------------------------------------------
-- View public.song_with_categories
-- -----------------------------------------------------------------------------

CREATE VIEW public.song_with_categories WITH (security_invoker='true') AS
 SELECT s.id AS song_id,
    s.title,
    jsonb_agg(jsonb_build_object('category', cd.subcategory_name, 'emoji', cd.subcategory_emoji, 'parent', cd.parent_group_name)) AS categories
   FROM ((public.compositions s
     JOIN public.song_category_map scm ON ((s.id = scm.song_id)))
     JOIN public.category_details cd ON ((scm.category_id = cd.subcategory_id)))
  GROUP BY s.id, s.title;

-- -----------------------------------------------------------------------------
-- Managed table auth.users
-- -----------------------------------------------------------------------------

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER on_auth_user_created_link_recordings AFTER INSERT ON auth.users FOR EACH ROW WHEN ((new.email_confirmed_at IS NOT NULL)) EXECUTE FUNCTION public.fn_on_auth_user_email_confirmed();

CREATE TRIGGER on_auth_user_email_confirmed_link_recordings AFTER UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW WHEN (((old.email_confirmed_at IS NULL) AND (new.email_confirmed_at IS NOT NULL))) EXECUTE FUNCTION public.fn_on_auth_user_email_confirmed();

-- -----------------------------------------------------------------------------
-- Managed table storage.objects
-- -----------------------------------------------------------------------------

CREATE POLICY "Allow authenticated users to delete their own avatars" ON storage.objects FOR DELETE TO authenticated USING (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

CREATE POLICY "Allow authenticated users to delete their own rehearsals" ON storage.objects FOR DELETE TO authenticated USING (((bucket_id = 'rehearsals'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

CREATE POLICY "Allow authenticated users to read accessible rehearsals" ON storage.objects FOR SELECT TO authenticated USING (((bucket_id = 'rehearsals'::text) AND (((storage.foldername(name))[1] = (auth.uid())::text) OR (EXISTS ( SELECT 1
   FROM ((public.user_recordings ur
     JOIN public.song_versions sv ON ((sv.id = ur.song_version_id)))
     JOIN public.compositions c ON ((c.id = sv.composition_id)))
  WHERE ((ur.storage_path = objects.name) AND (((ur.is_public = true) AND (ur.singer_consent_confirmed = true) AND (c.is_public = true)) OR public.has_recording_share(ur.id, auth.uid()))))))));

CREATE POLICY "Allow authenticated users to update their own avatars" ON storage.objects FOR UPDATE TO authenticated USING (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

CREATE POLICY "Allow authenticated users to update their own rehearsals" ON storage.objects FOR UPDATE TO authenticated USING (((bucket_id = 'rehearsals'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

CREATE POLICY "Allow authenticated users to upload avatars" ON storage.objects FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

CREATE POLICY "Allow authenticated users to upload rehearsals" ON storage.objects FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'rehearsals'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

CREATE POLICY "Allow public read access to avatars" ON storage.objects FOR SELECT USING ((bucket_id = 'avatars'::text));

CREATE POLICY "Allow public to read public rehearsals" ON storage.objects FOR SELECT TO anon USING (((bucket_id = 'rehearsals'::text) AND (EXISTS ( SELECT 1
   FROM ((public.user_recordings ur
     JOIN public.song_versions sv ON ((sv.id = ur.song_version_id)))
     JOIN public.compositions c ON ((c.id = sv.composition_id)))
  WHERE ((ur.storage_path = objects.name) AND (ur.is_public = true) AND (ur.singer_consent_confirmed = true) AND (c.is_public = true))))));

CREATE POLICY "Suspended accounts cannot delete" ON storage.objects AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot insert" ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Suspended accounts cannot update" ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended))) WITH CHECK ((NOT ( SELECT public.fn_is_suspended() AS fn_is_suspended)));

CREATE POLICY "Token sessions cannot delete" ON storage.objects AS RESTRICTIVE FOR DELETE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot insert" ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

CREATE POLICY "Token sessions cannot update" ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated USING ((NOT ( SELECT public.fn_is_pat_session() AS fn_is_pat_session)));

-- -----------------------------------------------------------------------------
-- Storage buckets created by the migrations (rows of storage.buckets)
-- -----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES ('avatars', 'avatars', true, NULL, NULL);
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES ('rehearsals', 'rehearsals', false, 26214400, '{audio/webm,audio/mp4,audio/mpeg,audio/mp3,audio/ogg,audio/wav,audio/x-m4a,audio/m4a,audio/aac,audio/flac,audio/opus}');
