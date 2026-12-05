-- Story 3.6.2 (#275): an admin invites or creates a user with a role.
--
-- 1. profiles.invited_at: set by the server action (secret-key client) when an admin invites or creates
--    the account. While `last_seen_at` is empty the users list shows the status "Invited".
-- 2. admin_audit_log: who did what to whom, written by trusted server code (service role) only; admins
--    read it. The table is shared with the other admin user actions (role change, suspend), which add
--    their own `action` values (`role_changed`, `user_suspended`, `user_reactivated`; here `user_invited`,
--    `user_created`). Same columns, RLS, policy and grants as the role-change migration, so the order
--    they land in does not matter (every statement is idempotent).

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS invited_at timestamptz;

CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- 'role_changed' (Story 3.6.4); 'user_suspended' / 'user_reactivated' (Story 3.6.3);
  -- 'user_invited' / 'user_created' (this story).
  action text NOT NULL,
  -- role_changed: {"old_role": "...", "new_role": "..."}; user_invited / user_created: {"role": "...", "email": "..."}
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_log_target_created_idx
  ON public.admin_audit_log (target_user_id, created_at DESC);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.admin_audit_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_audit_log TO authenticated;
GRANT ALL ON public.admin_audit_log TO service_role;

DROP POLICY IF EXISTS "Admins can read the audit log" ON public.admin_audit_log;
CREATE POLICY "Admins can read the audit log"
ON public.admin_audit_log FOR SELECT
TO authenticated
USING ((SELECT public.fn_is_admin()));
