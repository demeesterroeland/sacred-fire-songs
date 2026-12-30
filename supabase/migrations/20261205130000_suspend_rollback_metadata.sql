-- Auth updates can fail after the database transaction committed. Return the prior suspension
-- metadata from reactivation so the application can restore it if lifting the Auth ban fails.
DROP FUNCTION IF EXISTS public.fn_admin_set_user_suspension(uuid, boolean, text);

CREATE FUNCTION public.fn_admin_set_user_suspension(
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

  -- Keep the lock order shared with the last-active-admin role guard.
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

REVOKE ALL ON FUNCTION public.fn_admin_set_user_suspension(uuid, boolean, text, boolean, jsonb)
  FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_admin_set_user_suspension(uuid, boolean, text, boolean, jsonb)
  TO authenticated;
