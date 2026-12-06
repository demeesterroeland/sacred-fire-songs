-- Issue #801: revoking a personal access token is write-once and timed by the server.
-- The column grant on revoked_at (#707) only limits which column the API may write, not the value.
-- The trigger fires only when revoked_at changes, so server bookkeeping (last_used_at) is untouched.
CREATE OR REPLACE FUNCTION public.fn_pat_revocation_write_once()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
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

DROP TRIGGER IF EXISTS trg_pat_revocation_write_once ON public.personal_access_tokens;
CREATE TRIGGER trg_pat_revocation_write_once
  BEFORE UPDATE ON public.personal_access_tokens
  FOR EACH ROW
  WHEN (NEW.revoked_at IS DISTINCT FROM OLD.revoked_at)
  EXECUTE FUNCTION public.fn_pat_revocation_write_once();
