-- Migration: Admin changes a user's role (Story 3.6.4, issue #277)
-- Date: 2026-12-05
--
-- 1. admin_audit_log: append-only history of admin actions on a user (role changes now,
--    suspensions in Story 3.6.3). Readable by admins only; written only by SECURITY DEFINER
--    functions, never directly through the API.
-- 2. admin_set_user_role(target_user, new_role): the only way an API caller changes a role.
--    It re-checks the caller, refuses a change of the caller's own role, keeps at least one
--    active admin and writes the audit entry in the same transaction as the update.
-- 3. fn_guard_profile_fields: a role can no longer be changed with a plain UPDATE from the API,
--    not even by an admin, so the guards above cannot be bypassed.

-- 1. Audit log -------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- 'role_changed' (this story); 'user_suspended' / 'user_reactivated' (Story 3.6.3).
  action text NOT NULL,
  -- role_changed: {"old_role": "...", "new_role": "..."}
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_log_target_created_idx
  ON public.admin_audit_log (target_user_id, created_at DESC);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.admin_audit_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_audit_log TO authenticated;

DROP POLICY IF EXISTS "Admins can read the audit log" ON public.admin_audit_log;
CREATE POLICY "Admins can read the audit log"
ON public.admin_audit_log FOR SELECT
TO authenticated
USING ((SELECT public.fn_is_admin()));

-- 2. Role change -----------------------------------------------------------------------------
-- Returns true when the role changed, false when the user already had that role (nothing is
-- written then). Errors: 42501 not an admin; P0001 own role / last active admin; P0002 no such user.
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

REVOKE ALL ON FUNCTION public.admin_set_user_role(uuid, public.user_role) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(uuid, public.user_role) TO authenticated;

-- 3. No direct role updates from the API -----------------------------------------------------
-- admin_set_user_role runs as the function owner, which counts as a trusted context here.
CREATE OR REPLACE FUNCTION public.fn_guard_profile_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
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
