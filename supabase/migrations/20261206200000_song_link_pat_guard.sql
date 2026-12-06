-- Migration: song-link functions refuse a personal access token session (Story 8.1.3, issue #808)
-- Date: 2026-12-06
--
-- Owner decision: linking songs and deciding link suggestions merges or reorders catalog songs, so
-- it is done in the browser only. fn_link_song_as_version, fn_accept_song_link_suggestion,
-- fn_decline_song_link_suggestion and fn_reopen_song_link_suggestion now call
-- fn_refuse_pat_session() first (42501 "Not allowed with a personal access token").
--
-- The bodies are those of 20261206170000 (with the suspension check) plus the guard.
-- CREATE OR REPLACE with unchanged signatures: owners and grants stay as they are.

CREATE OR REPLACE FUNCTION public.fn_link_song_as_version(p_source uuid, p_target uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  RETURN public.fn_link_song_as_version_core(p_source, p_target, NULL);
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_accept_song_link_suggestion(p_id uuid, p_swap boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  -- Before any song check, so the reviewer hears the real reason (the core checks it again under the locks).
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  RETURN public.fn_link_song_as_version_core(
    CASE WHEN p_swap THEN v_row.target_id ELSE v_row.source_id END,
    CASE WHEN p_swap THEN v_row.source_id ELSE v_row.target_id END,
    p_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_decline_song_link_suggestion(p_id uuid, p_reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_reason text;
  v_reviewer text;
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'gatekeeper') THEN
    RAISE EXCEPTION 'Only gatekeepers and admins can review suggestions' USING ERRCODE = '42501';
  END IF;
  v_reason := nullif(btrim(coalesce(p_reason, '')), '');
  IF char_length(v_reason) > 280 THEN
    RAISE EXCEPTION 'The reason is too long' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  IF v_row.suggested_by IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You cannot decide your own suggestion' USING ERRCODE = '42501';
  END IF;

  UPDATE public.song_link_suggestions
  SET status = 'declined', decision_note = v_reason, reviewed_by = v_uid, reviewed_at = now()
  WHERE id = p_id;

  -- A lost notification is accepted: the decision stands and the member still sees it under "My suggestions"; the
  -- failure (also a lock timeout or a deadlock inside the subtransaction) is logged as a WARNING, never raised.
  IF v_row.suggested_by IS NOT NULL AND v_row.suggested_by IS DISTINCT FROM v_uid THEN
    BEGIN
      SELECT nullif(btrim(full_name), '') INTO v_reviewer FROM public.profiles WHERE id = v_uid;
      INSERT INTO public.notifications (user_id, actor_id, type, composition_id, metadata)
      VALUES (
        v_row.suggested_by, v_uid, 'link_suggestion_declined', v_row.source_id,
        jsonb_build_object(
          'source_title', v_row.source_title, 'target_title', v_row.target_title,
          'reviewer_name', v_reviewer, 'reason', v_reason
        )
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'link suggestion notification failed for suggestion %: %', p_id, SQLERRM;
    END;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_reopen_song_link_suggestion(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_row public.song_link_suggestions%ROWTYPE;
  v_source public.compositions%ROWTYPE;
  v_target public.compositions%ROWTYPE;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #808).
  PERFORM public.fn_refuse_pat_session();
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Only admins can reopen suggestions' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.status <> 'declined' THEN
    RAISE EXCEPTION 'Only declined suggestions can be reopened' USING ERRCODE = '22023';
  END IF;

  -- Hold both songs while the checks run, so a delete or a visibility change cannot slip in between the checks and
  -- the update (the foreign keys would otherwise null the ids under us, or a private song would be reopened).
  PERFORM 1 FROM public.compositions WHERE id IN (v_row.source_id, v_row.target_id) ORDER BY id FOR KEY SHARE;

  -- A song that was linked or deleted since leaves a NULL id on the row.
  SELECT * INTO v_source FROM public.compositions WHERE id = v_row.source_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v_target FROM public.compositions WHERE id = v_row.target_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  IF coalesce(v_source.is_public, false) <> coalesce(v_target.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.song_link_suggestions o
    WHERE o.status = 'open' AND o.id <> p_id
      AND ((o.source_id = v_row.source_id AND o.target_id = v_row.target_id)
        OR (o.source_id = v_row.target_id AND o.target_id = v_row.source_id))
  ) THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END IF;

  -- The limit of 10 open suggestions per member holds for a reopened one too (same advisory lock as a new one).
  IF v_row.suggested_by IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('song_link_suggestions:' || v_row.suggested_by::text));
    IF (SELECT count(*) FROM public.song_link_suggestions WHERE suggested_by = v_row.suggested_by AND status = 'open') >= 10 THEN
      RAISE EXCEPTION 'Too many open suggestions' USING ERRCODE = '22023';
    END IF;
  END IF;

  -- reviewed_by, reviewed_at and decision_note keep the last decision ("Declined before").
  UPDATE public.song_link_suggestions SET status = 'open', reopened_at = now() WHERE id = p_id;
END;
$$;
