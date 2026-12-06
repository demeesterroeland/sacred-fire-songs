-- Migration: personal access token → session bridge, token resolution (Story 8.1.3, #709)
-- Date: 2026-12-06
--
-- fn_resolve_pat(token_hash): the app server (lib/mcp/auth.ts) hashes the `sfs_pat_…` bearer token
-- (sha256, hex) and calls this function with the service role. It returns the token id, owner and
-- scopes only when the token is not revoked, not expired, and its owner still has an active profile
-- and no Auth ban. The owner is re-checked on every request; the role is never part of the answer
-- (row-level security reads it from profiles). This is the only service-role call of the bridge:
-- every read and write after it runs with a short-lived JWT of the owner (role authenticated).
-- A successful lookup records last_used_at, at most once per minute per token.

CREATE OR REPLACE FUNCTION public.fn_resolve_pat(p_token_hash text)
RETURNS TABLE (token_id uuid, owner_id uuid, scopes text[])
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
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
$$;

REVOKE ALL ON FUNCTION public.fn_resolve_pat(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_resolve_pat(text) TO service_role;
