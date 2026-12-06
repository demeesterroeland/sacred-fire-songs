-- Migration: personal access token → session bridge, token sessions refused (Story 8.1.3, #709)
-- Date: 2026-12-06
--
-- A request made with a personal access token runs with a short-lived JWT of the token owner
-- (role authenticated) that carries the extra claim `sfs_pat: { id, scopes }` (lib/mcp/auth.ts).
-- Row-level security treats it exactly like the owner's browser session. On top of that:
--
-- 1. fn_is_pat_session(): true when the current JWT carries `sfs_pat`.
-- 2. fn_refuse_pat_session(): raises 42501 "Not allowed with a personal access token" (hint
--    pat_session_refused) in a token session. Sensitive functions call it first, so a token never
--    escalates, not even an admin's token with every scope: role changes (admin_set_user_role),
--    suspensions (fn_admin_set_user_suspension), the catalog-edit export and clear
--    (fn_catalog_edits_export, fn_clear_catalog_edit) and token creation (fn_create_pat).
--    There is no account-deletion function yet; when one is added it must call the guard too.
-- 3. personal_access_tokens: a restrictive policy hides and locks every token row from a token
--    session, so a token can neither list nor revoke tokens.

CREATE OR REPLACE FUNCTION public.fn_is_pat_session()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT coalesce((SELECT auth.jwt()) ? 'sfs_pat', false);
$$;

REVOKE ALL ON FUNCTION public.fn_is_pat_session() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_is_pat_session() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.fn_refuse_pat_session()
RETURNS void
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
BEGIN
  IF public.fn_is_pat_session() THEN
    RAISE EXCEPTION 'Not allowed with a personal access token'
      USING ERRCODE = '42501', HINT = 'pat_session_refused';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_refuse_pat_session() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_refuse_pat_session() TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Token sessions cannot use personal access tokens" ON public.personal_access_tokens;
CREATE POLICY "Token sessions cannot use personal access tokens"
  ON public.personal_access_tokens
  AS RESTRICTIVE
  FOR ALL TO authenticated
  USING (NOT (SELECT public.fn_is_pat_session()))
  WITH CHECK (NOT (SELECT public.fn_is_pat_session()));

-- The sensitive functions below are unchanged except for the guard as their first statement.
-- CREATE OR REPLACE keeps their grants.

-- admin_set_user_role -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_set_user_role(target_user uuid, new_role public.user_role)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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

-- fn_admin_set_user_suspension --------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_admin_set_user_suspension(
  p_target uuid,
  p_suspend boolean,
  p_reason text DEFAULT NULL,
  p_rollback boolean DEFAULT false,
  p_previous_suspension jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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

-- fn_catalog_edits_export -------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_catalog_edits_export() RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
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

-- fn_clear_catalog_edit ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_clear_catalog_edit(p_kind text, p_id uuid, p_edited_at timestamptz) RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  cleared integer;
  marked boolean;
BEGIN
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

-- fn_create_pat -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_create_pat(
  p_name text,
  p_scopes text[],
  p_expires_in_days integer
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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
