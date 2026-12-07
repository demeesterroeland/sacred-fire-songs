-- Story 3.6.12 (#847): no new singer links and no new shares for a suspended account.
-- Date: 2026-12-07
--
-- Everything a suspended account has stays visible, and existing singer links and shares stay; only
-- new ones are refused.

-- 1. The singer dialog and the share dialog do not offer a suspended account.
CREATE OR REPLACE FUNCTION public.search_users_for_sharing(search_term text)
RETURNS TABLE (
  id uuid,
  full_name text,
  avatar_url text,
  is_musician boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.id, p.full_name, p.avatar_url, p.role IN ('musician', 'expert')
    FROM public.profiles p
   WHERE auth.uid() IS NOT NULL
     AND p.id <> auth.uid()
     AND p.status = 'active'
     AND char_length(trim(search_term)) >= 2
     AND (
       p.full_name ILIKE ('%' || trim(search_term) || '%')
       OR lower(p.email) = lower(trim(search_term))
     )
   ORDER BY p.full_name NULLS LAST
   LIMIT 10;
$$;
