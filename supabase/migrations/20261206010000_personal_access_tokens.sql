CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE public.personal_access_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  token_prefix text NOT NULL,
  scopes text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_used_at timestamptz,
  revoked_at timestamptz,
  CONSTRAINT personal_access_tokens_name_not_empty
    CHECK (char_length(btrim(name)) > 0),
  CONSTRAINT personal_access_tokens_scopes_valid
    CHECK (
      cardinality(scopes) > 0
      AND scopes <@ ARRAY[
        'songs:read',
        'library:read',
        'library:write',
        'songs:write'
      ]::text[]
    ),
  CONSTRAINT personal_access_tokens_expires_after_created
    CHECK (expires_at > created_at)
);

CREATE INDEX personal_access_tokens_owner_active_idx
  ON public.personal_access_tokens(owner_id, expires_at)
  WHERE revoked_at IS NULL;

ALTER TABLE public.personal_access_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members read their own personal access tokens" ON public.personal_access_tokens;
CREATE POLICY "Members read their own personal access tokens"
  ON public.personal_access_tokens
  FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admins read every personal access token" ON public.personal_access_tokens;
CREATE POLICY "Admins read every personal access token"
  ON public.personal_access_tokens
  FOR SELECT TO authenticated
  USING ((SELECT public.fn_is_admin()));

DROP POLICY IF EXISTS "Members revoke their own personal access tokens" ON public.personal_access_tokens;
CREATE POLICY "Members revoke their own personal access tokens"
  ON public.personal_access_tokens
  FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admins revoke every personal access token" ON public.personal_access_tokens;
CREATE POLICY "Admins revoke every personal access token"
  ON public.personal_access_tokens
  FOR UPDATE TO authenticated
  USING ((SELECT public.fn_is_admin()))
  WITH CHECK ((SELECT public.fn_is_admin()));

SELECT public.fn_suspension_write_guard_policies('public.personal_access_tokens');

REVOKE ALL ON TABLE public.personal_access_tokens FROM anon, authenticated, service_role;
GRANT SELECT (
  id,
  owner_id,
  name,
  token_prefix,
  scopes,
  created_at,
  expires_at,
  last_used_at,
  revoked_at
) ON public.personal_access_tokens TO authenticated;
GRANT UPDATE (revoked_at) ON public.personal_access_tokens TO authenticated;
GRANT ALL ON TABLE public.personal_access_tokens TO service_role;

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

REVOKE ALL ON FUNCTION public.fn_create_pat(text, text[], integer)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_create_pat(text, text[], integer)
  TO authenticated;
