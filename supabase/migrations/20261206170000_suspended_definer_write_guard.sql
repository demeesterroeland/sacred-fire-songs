-- Migration: a suspended account cannot write through database functions (issue #717, Story 3.6.3)
-- Date: 2026-12-06
--
-- The restrictive "Suspended accounts" policies of 20261205110000 do not apply inside SECURITY
-- DEFINER functions. Every such function that writes and that "authenticated" can execute now
-- refuses a suspended caller itself (42501), so an access token that is still valid (up to one hour
-- after the suspension) no longer writes. This includes the functions that write only through a
-- helper (fn_link_song_as_version, fn_accept_song_link_suggestion). fn_create_pat already checked.
-- The two admin functions were closed through fn_is_admin() already; they check explicitly so that
-- one rule holds for all. A @seed scenario fails when a new writing function lacks the check.
--
-- CREATE OR REPLACE with unchanged signatures: owners and grants stay as they are.

CREATE OR REPLACE FUNCTION public.fn_link_song_as_version(p_source uuid, p_target uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  RETURN public.fn_link_song_as_version_core(p_source, p_target, NULL);
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_suggest_song_link(p_source uuid, p_target uuid, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_target uuid;
  v_note text;
  v_source public.compositions%ROWTYPE;
  v_target_row public.compositions%ROWTYPE;
  v_id uuid;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  SELECT role::text INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_uid IS NULL OR v_role IS NULL THEN
    RAISE EXCEPTION 'Sign in to suggest a link' USING ERRCODE = '42501';
  END IF;
  IF v_role = 'admin' THEN
    RAISE EXCEPTION 'You can link or review these songs yourself' USING ERRCODE = '42501';
  END IF;

  IF p_source IS NULL OR p_target IS NULL THEN
    RAISE EXCEPTION 'Pick the song to suggest and the song it belongs to' USING ERRCODE = '22023';
  END IF;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  IF char_length(v_note) > 280 THEN
    RAISE EXCEPTION 'The note is too long' USING ERRCODE = '22023';
  END IF;

  -- A target that was itself linked earlier stands for the song it now lives in.
  SELECT r.new_id INTO v_target FROM public.composition_redirects r WHERE r.old_id = p_target;
  v_target := coalesce(v_target, p_target);

  SELECT * INTO v_source FROM public.compositions WHERE id = p_source;
  IF NOT FOUND THEN
    -- "Already linked" only when the song it lives in is readable too: no hint about a private song.
    IF EXISTS (
      SELECT 1 FROM public.composition_redirects r JOIN public.compositions c ON c.id = r.new_id
      WHERE r.old_id = p_source AND (c.is_public IS TRUE OR c.owner_id = v_uid)
    ) THEN
      RAISE EXCEPTION 'This song is already linked to another song' USING ERRCODE = '22023';
    END IF;
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v_target_row FROM public.compositions WHERE id = v_target;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  -- A song the caller cannot read stays "not found", before anything else is said about the pair.
  IF NOT ((v_source.is_public IS TRUE OR v_source.owner_id = v_uid)
          AND (v_target_row.is_public IS TRUE OR v_target_row.owner_id = v_uid)) THEN
    RAISE EXCEPTION 'Song not found' USING ERRCODE = 'P0002';
  END IF;

  IF p_source = v_target THEN
    RAISE EXCEPTION 'A song cannot be linked to itself' USING ERRCODE = '22023';
  END IF;

  -- A gatekeeper who owns both songs can link them directly (#512): no suggestion needed.
  IF v_role = 'gatekeeper' AND v_source.owner_id = v_uid AND v_target_row.owner_id = v_uid THEN
    RAISE EXCEPTION 'You can link or review these songs yourself' USING ERRCODE = '42501';
  END IF;

  IF coalesce(v_source.is_public, false) <> coalesce(v_target_row.is_public, false) THEN
    RAISE EXCEPTION 'Both songs must be public, or both private' USING ERRCODE = '22023';
  END IF;
  IF NOT coalesce(v_source.is_public, false) THEN
    RAISE EXCEPTION 'Only public songs can be suggested' USING ERRCODE = '22023';
  END IF;

  -- One open suggestion per pair, either direction; at most 10 open per member. The advisory lock
  -- makes two parallel sends of the same member count one after the other.
  PERFORM pg_advisory_xact_lock(hashtext('song_link_suggestions:' || v_uid::text));
  IF EXISTS (
    SELECT 1 FROM public.song_link_suggestions
    WHERE status = 'open'
      AND ((source_id = p_source AND target_id = v_target) OR (source_id = v_target AND target_id = p_source))
  ) THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END IF;
  IF (SELECT count(*) FROM public.song_link_suggestions WHERE suggested_by = v_uid AND status = 'open') >= 10 THEN
    RAISE EXCEPTION 'Too many open suggestions' USING ERRCODE = '22023';
  END IF;

  BEGIN
    INSERT INTO public.song_link_suggestions (source_id, target_id, source_title, target_title, suggested_by, note)
    VALUES (p_source, v_target, v_source.title, v_target_row.title, v_uid, v_note)
    RETURNING id INTO v_id;
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'This suggestion already exists' USING ERRCODE = '23505';
  END;

  RETURN jsonb_build_object('id', v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_withdraw_song_link_suggestion(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.song_link_suggestions%ROWTYPE;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Sign in to suggest a link' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_row FROM public.song_link_suggestions WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Suggestion not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_row.suggested_by IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'You can only withdraw your own suggestions' USING ERRCODE = '42501';
  END IF;
  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'This suggestion was already decided' USING ERRCODE = '22023';
  END IF;
  UPDATE public.song_link_suggestions SET status = 'withdrawn' WHERE id = p_id;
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

CREATE OR REPLACE FUNCTION public.fn_clear_catalog_edit(p_kind text, p_id uuid, p_edited_at timestamptz) RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  cleared integer;
  marked boolean;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can clear catalog edits' USING ERRCODE = '42501';
  END IF;

  IF p_kind = 'song' THEN
    UPDATE public.compositions
       SET edited_in_app = false, edited_at = NULL, edited_fields = '{}'
     WHERE id = p_id AND edited_in_app AND edited_at = p_edited_at;
    GET DIAGNOSTICS cleared = ROW_COUNT;
    IF cleared = 0 THEN
      SELECT edited_in_app INTO marked FROM public.compositions WHERE id = p_id;
    END IF;
  ELSIF p_kind = 'version' THEN
    UPDATE public.song_versions
       SET edited_in_app = false, edited_at = NULL, edited_fields = '{}'
     WHERE id = p_id AND edited_in_app AND edited_at = p_edited_at;
    GET DIAGNOSTICS cleared = ROW_COUNT;
    IF cleared = 0 THEN
      SELECT edited_in_app INTO marked FROM public.song_versions WHERE id = p_id;
    END IF;
  ELSE
    RAISE EXCEPTION 'Unknown kind %', p_kind USING ERRCODE = '22023';
  END IF;

  IF cleared > 0 THEN
    RETURN 'cleared';
  END IF;
  RETURN CASE WHEN coalesce(marked, false) THEN 'changed' ELSE 'not_marked' END;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_user_role(target_user uuid, new_role public.user_role)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller uuid := auth.uid();
  old_role public.user_role;
  other_active_admins integer;
BEGIN
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  -- Serialise role changes so two admins cannot demote each other at the same moment.
  -- Take the lock before the admin check: each later statement gets a fresh snapshot, so a
  -- caller demoted by a concurrent change is refused once that change commits.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'account_suspended';
  END IF;

  IF caller IS NULL OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can change roles' USING ERRCODE = '42501';
  END IF;

  IF target_user IS NULL OR new_role IS NULL THEN
    RAISE EXCEPTION 'A user and a role are required' USING ERRCODE = '22023';
  END IF;

  -- The legacy musician role is shown on old accounts but can no longer be assigned.
  IF new_role = 'musician' THEN
    RAISE EXCEPTION 'This role can no longer be assigned' USING ERRCODE = '22023';
  END IF;

  IF target_user = caller THEN
    RAISE EXCEPTION 'You cannot change your own role' USING ERRCODE = 'P0001';
  END IF;

  SELECT p.role INTO old_role FROM public.profiles p WHERE p.id = target_user FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002';
  END IF;

  IF old_role IS NOT DISTINCT FROM new_role THEN
    RETURN false;
  END IF;

  IF old_role = 'admin' AND new_role <> 'admin' THEN
    -- "Active" = not suspended. Read through to_jsonb so this also works before the
    -- profiles.status column of Story 3.6.3 exists.
    SELECT count(*) INTO other_active_admins
      FROM public.profiles p
     WHERE p.role = 'admin'
       AND p.id <> target_user
       AND coalesce(to_jsonb(p) ->> 'status', 'active') <> 'suspended';
    IF other_active_admins = 0 THEN
      RAISE EXCEPTION 'At least one active admin is required' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  UPDATE public.profiles SET role = new_role WHERE id = target_user;

  INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
  VALUES (
    caller,
    target_user,
    'role_changed',
    jsonb_build_object('old_role', old_role::text, 'new_role', new_role::text)
  );

  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_admin_set_user_suspension(
  p_target uuid,
  p_suspend boolean,
  p_reason text DEFAULT NULL,
  p_rollback boolean DEFAULT false,
  p_previous_suspension jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller uuid := auth.uid();
  v_status text;
  v_suspended_at timestamptz;
  v_suspended_by uuid;
  v_suspension_reason text;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_previous_suspension jsonb;
BEGIN
  IF public.fn_is_suspended() THEN
    RAISE EXCEPTION 'This account is suspended' USING ERRCODE = '42501', HINT = 'not_admin';
  END IF;
  -- A personal access token session never reaches this function (Story 8.1.3, #709).
  PERFORM public.fn_refuse_pat_session();
  IF v_caller IS NULL OR NOT public.fn_is_admin() THEN
    RAISE EXCEPTION 'Only admins can suspend or reactivate users'
      USING ERRCODE = '42501', HINT = 'not_admin';
  END IF;

  IF p_target IS NULL THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;

  IF p_suspend AND p_target = v_caller THEN
    RAISE EXCEPTION 'You cannot suspend your own account'
      USING ERRCODE = '42501', HINT = 'self';
  END IF;

  IF v_reason IS NOT NULL AND char_length(v_reason) > 500 THEN
    RAISE EXCEPTION 'The reason is too long' USING ERRCODE = 'P0001', HINT = 'reason_required';
  END IF;
  IF p_suspend AND v_reason IS NULL THEN
    RAISE EXCEPTION 'A reason is required' USING ERRCODE = 'P0001', HINT = 'reason_required';
  END IF;

  IF p_rollback AND p_suspend AND (
    p_previous_suspension IS NULL
    OR jsonb_typeof(p_previous_suspension) <> 'object'
    OR NOT (
      p_previous_suspension ? 'suspended_at'
      AND p_previous_suspension ? 'suspended_by'
      AND p_previous_suspension ? 'suspension_reason'
    )
    OR nullif(p_previous_suspension->>'suspended_at', '') IS NULL
  ) THEN
    RAISE EXCEPTION 'Previous suspension metadata is required for rollback'
      USING ERRCODE = '22023';
  END IF;

  -- Same lock as admin_set_user_role, taken before any row lock: the "at least one active admin" check
  -- (trigger fn_guard_last_active_admin, inside the UPDATE below) and the update are one transaction.
  PERFORM pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

  SELECT p.status, p.suspended_at, p.suspended_by, p.suspension_reason
    INTO v_status, v_suspended_at, v_suspended_by, v_suspension_reason
    FROM public.profiles p
   WHERE p.id = p_target
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found' USING ERRCODE = 'P0002', HINT = 'not_found';
  END IF;

  v_previous_suspension := jsonb_build_object(
    'suspended_at', v_suspended_at,
    'suspended_by', v_suspended_by,
    'suspension_reason', v_suspension_reason
  );

  IF p_suspend THEN
    IF v_status = 'suspended' THEN
      RAISE EXCEPTION 'This user is already suspended'
        USING ERRCODE = 'P0001', HINT = 'already_suspended';
    END IF;

    UPDATE public.profiles
       SET status = 'suspended',
           suspended_at = CASE
             WHEN p_rollback THEN (p_previous_suspension->>'suspended_at')::timestamptz
             ELSE now()
           END,
           suspended_by = CASE
             WHEN p_rollback THEN nullif(p_previous_suspension->>'suspended_by', '')::uuid
             ELSE v_caller
           END,
           suspension_reason = CASE
             WHEN p_rollback THEN p_previous_suspension->>'suspension_reason'
             ELSE v_reason
           END
     WHERE id = p_target;

    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (
      v_caller,
      p_target,
      'user_suspended',
      CASE
        WHEN p_rollback THEN jsonb_build_object(
          'reason', p_previous_suspension->>'suspension_reason',
          'rollback_reason', v_reason
        )
        ELSE jsonb_build_object('reason', v_reason)
      END
    );
  ELSE
    IF v_status <> 'suspended' THEN
      RAISE EXCEPTION 'This user is not suspended'
        USING ERRCODE = 'P0001', HINT = 'not_suspended';
    END IF;

    UPDATE public.profiles
       SET status = 'active',
           suspended_at = NULL,
           suspended_by = NULL,
           suspension_reason = NULL
     WHERE id = p_target;

    INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
    VALUES (
      v_caller,
      p_target,
      'user_reactivated',
      CASE WHEN v_reason IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('reason', v_reason) END
    );
  END IF;

  RETURN v_previous_suspension;
END;
$$;
