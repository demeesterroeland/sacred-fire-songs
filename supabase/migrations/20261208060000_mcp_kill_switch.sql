-- Migration: global MCP switch (Story 8.1.9, #915)
-- Date: 2026-12-08
--
-- An admin switches MCP off for everyone to respond to abuse. It comes on top of the server env
-- `MCP_ENABLED`: it can only take MCP away. While it is off, /api/mcp answers 503
-- (lib/mcp/handler.ts) and no personal access token can be created. Tokens are kept and still listed
-- and revoked.

CREATE TABLE public.mcp_settings (
  -- One row: the primary key allows only `true`.
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  switched_on boolean NOT NULL DEFAULT true,
  changed_at timestamptz,
  changed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL
);

INSERT INTO public.mcp_settings DEFAULT VALUES;

ALTER TABLE public.mcp_settings ENABLE ROW LEVEL SECURITY;

-- Read and written by the functions below only.
REVOKE ALL ON TABLE public.mcp_settings FROM PUBLIC, anon, authenticated, service_role;

SELECT public.fn_suspension_write_guard_policies('public.mcp_settings');

-- The endpoint asks on every request, also for a caller without a token; the answer is one boolean.
CREATE FUNCTION public.fn_mcp_switched_on()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT coalesce((SELECT s.switched_on FROM public.mcp_settings s), true);
$$;

REVOKE ALL ON FUNCTION public.fn_mcp_switched_on() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_mcp_switched_on() TO anon, authenticated, service_role;

CREATE FUNCTION public.fn_admin_set_mcp_switch(p_on boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM public.fn_refuse_pat_session();
  IF auth.uid() IS NULL OR public.fn_is_suspended() OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can switch MCP on or off' USING ERRCODE = '42501', HINT = 'not_allowed';
  END IF;
  IF p_on IS NULL THEN
    RAISE EXCEPTION 'The switch is on or off' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.mcp_settings (id, switched_on, changed_at, changed_by)
  VALUES (true, p_on, now(), auth.uid())
  ON CONFLICT (id) DO UPDATE
    SET switched_on = excluded.switched_on, changed_at = excluded.changed_at, changed_by = excluded.changed_by;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_admin_set_mcp_switch(boolean) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_admin_set_mcp_switch(boolean) TO authenticated;

-- No new token while MCP is off. A trigger, so it holds for fn_create_pat and for any later way to create one.
CREATE FUNCTION public.fn_refuse_pat_while_mcp_off()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.fn_mcp_switched_on() THEN
    RAISE EXCEPTION 'MCP is switched off' USING ERRCODE = 'P0001', HINT = 'mcp_switched_off';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_refuse_pat_while_mcp_off() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER trg_pat_refused_while_mcp_off
  BEFORE INSERT ON public.personal_access_tokens
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_refuse_pat_while_mcp_off();
