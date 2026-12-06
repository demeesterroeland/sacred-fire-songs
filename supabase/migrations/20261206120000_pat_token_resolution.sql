-- Migration: personal access token → session bridge, token resolution (Story 8.1.3, #709)
-- Date: 2026-12-06
--
-- fn_resolve_pat(token_hash): the app server (lib/mcp/auth.ts) hashes the `sfs_pat_…` bearer token
-- (sha256, hex) and calls this function with the service role. It returns the token id, owner and
-- scopes only when the token is not revoked, not expired, and its owner still has an active profile
-- and no Auth ban. The owner is re-checked on every request; the role is never part of the answer
-- (row-level security reads it from profiles). This is the only service-role call of the bridge:
-- every read and write after it runs with a short-lived JWT of the owner (role authenticated).

CREATE OR REPLACE FUNCTION public.fn_resolve_pat(p_token_hash text)
RETURNS TABLE (token_id uuid, owner_id uuid, scopes text[])
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT t.id, t.owner_id, t.scopes
    FROM public.personal_access_tokens t
    JOIN public.profiles p ON p.id = t.owner_id
    JOIN auth.users u ON u.id = t.owner_id
   WHERE t.token_hash = p_token_hash
     AND t.revoked_at IS NULL
     AND t.expires_at > now()
     AND p.status = 'active'
     AND u.deleted_at IS NULL
     AND (u.banned_until IS NULL OR u.banned_until <= now());
END;
$$;

REVOKE ALL ON FUNCTION public.fn_resolve_pat(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_resolve_pat(text) TO service_role;
