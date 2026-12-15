-- Migration: reorder a playlist in one transaction (Epic 8.1, #681)
-- Date: 2026-12-10
--
-- The app and the MCP tool sent one update per item (up to 500 requests), so a failure halfway left a mixed
-- order. This is one statement. SECURITY INVOKER: row-level security of playlist_items decides, as for those
-- updates (fn_can_edit_playlist, with its rule for access token sessions, and the suspension write guard).
-- An item that is not of the playlist, or that the caller may not change, keeps its place.

CREATE FUNCTION public.fn_reorder_playlist_items(p_playlist_id uuid, p_item_ids uuid[])
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  UPDATE public.playlist_items i
     SET order_index = wanted.position - 1
    FROM unnest(p_item_ids) WITH ORDINALITY AS wanted(id, position)
   WHERE i.id = wanted.id
     AND i.playlist_id = p_playlist_id;
$$;

REVOKE ALL ON FUNCTION public.fn_reorder_playlist_items(uuid, uuid[]) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.fn_reorder_playlist_items(uuid, uuid[]) TO authenticated;
