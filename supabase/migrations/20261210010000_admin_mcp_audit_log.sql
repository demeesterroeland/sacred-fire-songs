-- Migration: what an admin does with access tokens and the MCP switch goes in the audit log (Epic 8.1, #681)
-- Date: 2026-12-10
--
-- 1. A revoke of another member's token: `access_token_revoked`, target = the owner. Written by a trigger, so it
--    holds for every way such a revoke happens. A revoke of an own token is not an admin action.
-- 2. A change of the global MCP switch: `mcp_switch_changed`, without a target. Asking for the position the switch
--    already has is no change.

CREATE FUNCTION public.fn_audit_pat_revocation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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

REVOKE ALL ON FUNCTION public.fn_audit_pat_revocation() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER trg_pat_revocation_audit
  AFTER UPDATE ON public.personal_access_tokens
  FOR EACH ROW
  WHEN (OLD.revoked_at IS NULL AND NEW.revoked_at IS NOT NULL)
  EXECUTE FUNCTION public.fn_audit_pat_revocation();

CREATE OR REPLACE FUNCTION public.fn_admin_set_mcp_switch(p_on boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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
