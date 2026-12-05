-- Migration: Admin suspends and reactivates a user account (Story 3.6.3, issue #276)
-- Date: 2026-12-05
--
-- 1. profiles.status ('active' | 'suspended') with suspended_at / suspended_by / suspension_reason.
--    A suspended user keeps every song, version, recording and playlist; nothing is deleted.
-- 2. admin_audit_log: created here too (same definition as the role-change migration, so the
--    order in which the two stories land does not matter). Suspensions are written as
--    'user_suspended' / 'user_reactivated' with the reason in details.
-- 3. fn_admin_set_user_suspension(target, suspend, reason): the only way an API caller changes the
--    status. It re-checks the caller is an active admin, refuses a self-suspension, and writes the
--    audit entry in the same transaction as the update.
-- 4. Guards that hold for every path, not only the function above:
--      - fn_guard_profile_suspension: the status fields cannot be changed by a plain UPDATE from the
--        API (anon / authenticated), not even by an admin.
--      - fn_guard_last_active_admin: an active admin cannot be suspended or demoted while no other
--        active admin remains ("At least one active admin is required").
-- 5. fn_is_admin() is false for a suspended admin, so RLS stops treating them as an admin.
-- 6. A suspended user cannot write, even with an access token that is still valid (up to one hour;
--    the Auth ban already makes the Auth server refuse the token, so the app stops at once, but
--    PostgREST only checks the token's signature). Restrictive INSERT / UPDATE / DELETE policies on
--    every table with row-level security, and on storage. Reads stay as they are; the songs, versions
--    and playlists of a suspended user remain visible to everyone who could see them.
--    A table created later needs the same three policies (see fn_suspension_write_guard_policies;
--    a @seed scenario fails when one is missing).
--    Known gap until the token expires: older SECURITY DEFINER functions that write bypass RLS and
--    do not check the status yet (song-link suggestions, fn_clear_catalog_edit); follow-up issue.
-- The Supabase Auth ban (auth.admin.updateUserById ban_duration) is applied by the Server Action.

-- 1. Status columns -----------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS suspended_at timestamptz,
  ADD COLUMN IF NOT EXISTS suspended_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS suspension_reason text;

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_status_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_status_check CHECK (status IN ('active', 'suspended'));

-- 2. Audit log (same definition as migration 20261205100000_admin_set_user_role.sql) -------------
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- 'role_changed' (Story 3.6.4); 'user_suspended' / 'user_reactivated' (Story 3.6.3).
  action text NOT NULL,
  -- role_changed: {"old_role": "...", "new_role": "..."}; user_suspended: {"reason": "..."}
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

-- 5. A suspended admin is no admin (CREATE OR REPLACE keeps the grants) -------------------------
CREATE OR REPLACE FUNCTION public.fn_is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public;

-- 4a. The status fields change only through fn_admin_set_user_suspension --------------------------
-- A separate trigger (not fn_guard_profile_fields) so the two stories stay independent.
CREATE OR REPLACE FUNCTION public.fn_guard_profile_suspension()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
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

REVOKE ALL ON FUNCTION public.fn_guard_profile_suspension() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_profile_suspension ON public.profiles;
CREATE TRIGGER trg_guard_profile_suspension
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_profile_suspension();

-- 4b. At least one active admin, for every path (also service_role and plain SQL) ----------------
CREATE OR REPLACE FUNCTION public.fn_guard_last_active_admin()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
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

REVOKE ALL ON FUNCTION public.fn_guard_last_active_admin() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_last_active_admin ON public.profiles;
CREATE TRIGGER trg_guard_last_active_admin
BEFORE UPDATE OF role, status ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_guard_last_active_admin();

-- 3. Suspend / reactivate -----------------------------------------------------------------------
-- Errors (the `hint` is a stable code the app maps to a message):
--   42501 not_admin | self;  P0001 last_admin | already_suspended | not_suspended | reason_required;
--   P0002 not_found.
-- Reactivation takes an optional reason, kept in the audit entry only.
CREATE OR REPLACE FUNCTION public.fn_admin_set_user_suspension(
  p_target uuid,
  p_suspend boolean,
  p_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller uuid := auth.uid();
  v_status text;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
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

  -- Same lock as admin_set_user_role, taken before any row lock: the "at least one active admin" check
  -- (trigger fn_guard_last_active_admin, inside the UPDATE below) and the update are one transaction.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

  SELECT p.status INTO v_status FROM public.profiles p WHERE p.id = p_target FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;

  IF p_suspend THEN
    IF v_status = 'suspended' THEN
      RAISE EXCEPTION 'This user is already suspended'
        USING ERRCODE = 'P0001', HINT = 'already_suspended';
    END IF;

    -- fn_guard_last_active_admin refuses the update when this is the last active admin.
    UPDATE public.profiles
       SET status = 'suspended',
           suspended_at = now(),
           suspended_by = v_caller,
           suspension_reason = v_reason
     WHERE id = p_target;

    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (v_caller, p_target, 'user_suspended', jsonb_build_object('reason', v_reason));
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
END;
$$;

REVOKE ALL ON FUNCTION public.fn_admin_set_user_suspension(uuid, boolean, text)
  FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_admin_set_user_suspension(uuid, boolean, text) TO authenticated;

-- 6. Suspended users cannot write ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_is_suspended()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.status = 'suspended'
  );
$$;

REVOKE ALL ON FUNCTION public.fn_is_suspended() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_is_suspended() TO anon, authenticated, service_role;

-- Adds the three restrictive policies to one table (idempotent). Call it for every new table with RLS.
CREATE OR REPLACE FUNCTION public.fn_suspension_write_guard_policies(p_table regclass)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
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

REVOKE ALL ON FUNCTION public.fn_suspension_write_guard_policies(regclass) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT c.oid::regclass AS tbl
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity
  LOOP
    PERFORM public.fn_suspension_write_guard_policies(t.tbl);
  END LOOP;

  PERFORM public.fn_suspension_write_guard_policies('storage.objects'::regclass);
END;
$$;
