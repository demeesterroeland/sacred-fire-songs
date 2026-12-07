-- Story 3.6.13 (#887): an admin sees the singers that members invited (Story 3.6.7, #674).
--
-- The table singer_invitations stays closed: no grants and no policy for anybody. Admins reach it only through
-- SECURITY DEFINER functions that ask for an active admin and refuse personal access token sessions.
-- These are addresses of people who never signed up, so the list hides most of the address in the database.

-- The invitations, newest first. p_filter: 'all', 'sent', 'failed' (refused by the mail server, not confirmed, or
-- no mail configured) or 'blocked' (held back). An address that already belonged to a member ('linked') was never
-- an invitation and is not listed. `joined`: the address was confirmed by an account after the invitation.
CREATE OR REPLACE FUNCTION public.admin_list_singer_invitations(
  p_filter text DEFAULT 'all',
  p_limit integer DEFAULT 50,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  created_at timestamptz,
  inviter_id uuid,
  inviter_name text,
  masked_email text,
  song_title text,
  status text,
  joined boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_filter text := coalesce(p_filter, 'all');
BEGIN
  PERFORM public.fn_refuse_pat_session();
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can see singer invitations' USING ERRCODE = '42501';
  END IF;
  IF v_filter NOT IN ('all', 'sent', 'failed', 'blocked') THEN
    RAISE EXCEPTION 'Unknown filter' USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  SELECT i.id,
         i.created_at,
         i.inviter_id,
         coalesce(nullif(btrim(p.full_name), ''), p.email),
         -- At most two characters and never the whole name: "singer+choir@x" is "si…@x", "abc@x" is "a…@x".
         left(a.name, CASE WHEN length(a.name) > 3 THEN 2 WHEN length(a.name) > 1 THEN 1 ELSE 0 END)
           || '…@' || split_part(i.email_norm, '@', 2),
         c.title,
         i.status,
         EXISTS (
           SELECT 1 FROM auth.users u
            WHERE lower(btrim(u.email)) = i.email_norm
              AND u.email_confirmed_at >= i.created_at
         )
    FROM public.singer_invitations i
   CROSS JOIN LATERAL (SELECT split_part(split_part(i.email_norm, '@', 1), '+', 1) AS name) a
    LEFT JOIN public.profiles p ON p.id = i.inviter_id
    LEFT JOIN public.user_recordings ur ON ur.id = i.recording_id
    LEFT JOIN public.song_versions sv ON sv.id = ur.song_version_id
    LEFT JOIN public.compositions c ON c.id = sv.composition_id
   WHERE CASE v_filter
           WHEN 'sent' THEN i.status = 'sent'
           WHEN 'failed' THEN i.status IN ('failed', 'reserved', 'skipped')
           WHEN 'blocked' THEN i.status = 'suppressed'
           ELSE i.status <> 'linked'
         END
   ORDER BY i.created_at DESC, i.id DESC
   LIMIT least(greatest(coalesce(p_limit, 50), 0), 200)
  OFFSET greatest(coalesce(p_offset, 0), 0);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_list_singer_invitations(text, integer, integer) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.admin_list_singer_invitations(text, integer, integer) TO authenticated;
