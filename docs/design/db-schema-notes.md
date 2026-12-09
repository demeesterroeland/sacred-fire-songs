# Database schema reference: notes and history

**Version:** 1.1 | **Date:** Dec 8, 2026 | **Issue:** #821 | **Epic:** 9.1 (#682)

## Changelog

| Version | Date | Change |
| :--- | :--- | :--- |
| 1.0 | Dec 6, 2026 | First version: what the hand-kept `db-schema.sql` carried that a generated file cannot (explanations, change history and the changelog fragments that were still pending when the file became generated, #821). |
| 1.1 | Dec 8, 2026 | Story 8.1.7 (#713): note on the token session limits of migration `20261208050000_pat_member_limits.sql`. |

## 1. What this is

`docs/design/db-schema.sql` is **generated** from `supabase/migrations/` with `npm run db:schema` (#821). It shows the final schema, each object once in its current form, grouped per table, and it carries no version header and no changelog: the migrations are the history (`git log -- supabase/migrations`), and each migration file explains itself.

A dump keeps the text of function bodies, but not the `--` comments that stood between statements. This file keeps what the hand-kept version said and the dump drops. Nothing here is read by a tool.

* **Section 2** lists the explanations of the hand-kept file that are not inside a function body. Where one is worth keeping next to the object, it should become a `COMMENT ON` statement in a later migration (the dump then carries it). That is a follow-up: #821 adds no migration.
* **Section 3** is the change history of the hand-kept file (versions 2.4 to 3.24) that stood in its header.
* **Section 4** holds the text of the changelog fragments that targeted the file and were still pending when it became generated. Fragments that also targeted another file keep that other target.

## 2. Explanations from the hand-kept file

Each note stood as `--` comment lines in front of the statement named in its heading (a column note is listed as "near" the column line). Heading-only comments ("-- PLAYLISTS") and notes about the history of a column ("Added v2.3") are left out.

### near `catalog_slug text unique`

> Songbook catalog data (v3.8, Story 6.2.1): stable external id, other titles, every author.
> original_author stays the display text.

### near `edited_in_app boolean not null default false,`

> Catalog songs corrected in the app (v3.10, Story 6.2.21): set by trg_track_catalog_edit.

### near `catalog_source_id text`

> Songbook catalog data (v3.8, Story 6.2.1): key and capo above hold the per-book values.

### near `edited_in_app boolean not null default false,`

> Catalog versions corrected in the app (v3.10, Story 6.2.21): set by trg_track_catalog_edit.

### table songbooks

> SONGBOOKS (v3.8, Story 6.2.1): one row per source book, keyed by its external id

### table song_version_sources

> SONG VERSION SOURCES (v3.8): the songbooks a version was printed in. A songbook that a
> source cites cannot be deleted (on delete restrict): delete the sources first.

### table song_translations

> SONG TRANSLATIONS (v3.8): one translation per song and language

### near `language text not null constraint song_translation`

> Lowercase BCP 47-style tag ('nl', 'pt-br'), so one language has one spelling.

### function is_recording_owner

> Recording sharing helpers (security definer to avoid RLS recursion between
> user_recordings and recording_shares policies)

### function fn_guard_profile_fields

> id, email and created_at change only in a trusted server context (service role,
> auth triggers). role changes there or through admin_set_user_role (admins only; no direct
> UPDATE from the API). A trigger is used because admin and member share the authenticated database role.

### near `revoke all on public.profiles from anon;`

> anon has no row access and no privilege on the email column. id and role stay
> granted because row-level policies on other tables look up the caller's role.

### view public_profiles

> Runs with the owner's rights, so it lists only fields that are safe for anyone.
> Privileges are replaced because a simple view is writable by default.

### near `select id, full_name, avatar_url, (role in ('music`

> role is NULL for a guest: every signed-in member sees every role (Story 6.1.38).

### policy "Public songs are viewable by everyone"

> Compositions SELECT mirrors migrations 20260128175700 / 20260128175900: guests (anon) see public songs only;
> signed-in users also see their own songs, admins see all.

### function fn_artist_name_key

> Story 7.1.12 / D1.5 (#751, migration 20261206140000): artist find-or-create on song save.
> The artist identity: one Unicode form (NFC, migration 20261206190000), lower case, one space between words, no
>    surrounding spaces. Accents are kept: "José" and "Jose" are two artists. Not the rule of the artist filter and
>    the Artists page (lib/songs/authors.ts, artistIndex.ts, filterConfig.ts), which ignore accents.

### function fn_artist_slug

> The base slug of a new artist: "artist-" and the name in lower case without accents, words joined by "-"
> (same as slugifyArtist in lib/songs/artistUtils.ts). A name without Latin letters or digits ("Иван") gets
> a stable hash of its normalised name instead of an empty slug.

### index categories_artist_name_key

> One artist per normalised name under a parent.

### function fn_ensure_artist_categories

> Find or create the artist sub-categories for a song's artist names, in input order. Runs as the caller
>    (SECURITY INVOKER): the policy "Users can add artist categories" decides who may create one. A name that
>    cannot be saved raises an error; it is never dropped.

### policy "Owners can manage their songs"

> Compositions: Authenticated creation
> Compositions: Authenticated creation, Owner Edit, Admin Edit
> (The mock-mode "Allow public insert/update/delete compositions" policies were dropped by migration 20260128175900.)
> create policy "Authenticated users can create compositions" on public.compositions for insert to authenticated with check ((select auth.role()) = 'authenticated');

### function fn_check_song_manage_access

> create policy "Admins can delete songs" on public.compositions for delete to authenticated using ((select role from public.profiles where id = (select auth.uid())) = 'admin');
> Song Versions: Strict contributor check + Admin Override
> create policy "Users can insert versions" on public.song_versions for insert with check ((select auth.uid()) = contributor_id);

### near `revoke update on public.song_versions from anon, a`

> A version stays on its song and keeps its contributor.

### near `revoke update on public.playlists from anon, authe`

> A policy cannot compare a row with its previous value, so column privileges keep owner_id fixed.

### function fn_can_edit_playlist

> Playlist Items Policies
> Read: parent playlist is public, or the caller owns it, or the caller is admin.
> Write: caller owns the parent playlist, or is admin, or is gatekeeper and the
> parent playlist is public. Checked for the old and the new row.

### policy "Allow public to read public rehearsals"

> Rehearsal audio follows the same public-take audience rule.

### function search_users_for_sharing

> User lookup for sharing and attribution: a name, or a complete e-mail address. It never
> returns an address.

### near `revoke select on public.user_recordings from anon,`

> user_recordings.singer_email (an unregistered singer's address) is not selectable through the
> API: every other column is. A new user_recordings column must be added to this list.

### function own_recording_singer_emails

> The owner reads the singer addresses of their own takes.

### table notifications

> NOTIFICATIONS inbox (Story 4.6.6). Display text is rendered client-side from `type`
>    and the `metadata` snapshot, so it follows the reader's locale.

### near `DROP POLICY IF EXISTS "Users can read own notifica`

> Recipients read, mark read and dismiss their own notifications. There is no
> INSERT policy: rows are only created by the SECURITY DEFINER trigger below.

### near `REVOKE ALL ON public.notifications FROM anon, auth`

> Supabase grants ALL on new public tables by default; narrow it so recipients
> can only flip `read_at`.

### function fn_notify_recording_shared

> Create a notification when a recording is shared. Errors are swallowed
>    (logged as WARNING) so a notification failure never blocks the share.

### function fn_remove_recording_share_notification

> Revoking a share removes its notification so no dead link stays behind.

### function claim_recording_share_email

> One transactional email per share. The app server (secret key, never a user's
>    session) claims the share for its owner (sets email_sent_at) and gets the
>    recipient's details back only when the claim succeeds and the recipient has not
>    opted out. This keeps the email idempotent and owner-only.

### near ``

> Songbook data model (v3.8, Story 6.2.1, migration 20261111150000_songbook_data_model.sql).
> Readable when the song is readable (the subqueries run with the caller's row-level
> security), written by admins only. Importers may also use service_role.

### function fn_guard_catalog_slug

> Catalog keys are set by importers and admins only. Song owners may insert and update
> their songs and versions, so without these guards a member could pre-claim a
> catalog_slug (or a catalog_source_id) that an importer later needs.

### index idx_compositions_edited_in_app

> Catalog songs and versions corrected in the app (v3.10, Story 6.2.21, migration
> 20261112160000_protect_catalog_app_edits.sql). trg_track_catalog_edit marks a row with a catalog key
> (catalog_slug / catalog_source_id) when a signed-in app user (JWT role 'authenticated', also through a
> SECURITY DEFINER function) changes a tracked column; importers (service_role) and data migrations do not
> mark. API callers cannot set or clear the markers. fn_catalog_edits_export() and fn_clear_catalog_edit()
> are for signed-in admins only (not the service role); the clear function only clears the edit the admin
> downloaded (review of PR #540, v3.10). Importer contract: docs/guides/importing-songbooks.md.

### function fn_track_catalog_edit

> Trigger: TG_ARGV[0] is the catalog key column (tracked too), the other arguments the
> tracked columns.

### function fn_catalog_edits_export

> Export (admins only): every marked song and version with its catalog keys and the current
> values of its edited fields. A key is null when it was removed in the app; a moved version
> gives the catalog_slug of its new song as the value of composition_id, not the internal id.

### function fn_clear_catalog_edit

> Clear a marker (admins only), once the external catalog has taken the correction over.
> p_kind is 'song' or 'version'; p_edited_at is the edited_at the admin downloaded, so a
> correction made after the download stays marked. Returns 'cleared', 'changed' (still marked,
> corrected again since p_edited_at) or 'not_marked' (nothing to clear).

### near `REVOKE ALL ON public.songbooks, public.song_versio`

> Privileges: guests read; signed-in users read and (admins only, by policy) write.

### near ``

> Admins also read songbooks no version cites yet, through the policy below.

### table composition_redirects

> LINK A SONG AS A VERSION OF ANOTHER SONG (v3.9, Story 6.2.9, migration 20261112120000_link_song_as_version.sql).
> fn_link_song_as_version moves the source song's versions, categories, views, translations and notifications
> to the target in one transaction, merges aliases, authors and favourites, keeps the catalog slug reachable,
> deletes the source, leaves a redirect (chains collapse) and an audit row. fn_preview_song_link: same checks, no change.
> Who: admins link any song; gatekeepers only songs they own (source AND target). Both songs must be public or both
> private, for everyone. The function runs as its owner, so the admin-only catalog guards do not fire: a gatekeeper's
> link deliberately moves catalog keys, whose values only ever come from the source song (see the migration header).
> Link 1. Redirects: old song id -> the song it was linked into

### near `catalog_slug text UNIQUE`

> The source's catalog slug when the target kept its own (an importer resolves it here).

### near `DROP POLICY IF EXISTS "Song redirects are readable`

> A redirect is readable exactly when its target song is (the compositions policies of the
> caller apply inside EXISTS): a guest never learns that a private song took over an old id.

### table song_link_suggestions

> Link 1b. Suggestions (v3.16, Story 6.2.26, migration 20261124150000_song_link_suggestions.sql): members suggest that a
> song is a version of another song, gatekeepers and admins review EVERY suggestion (also on songs they own neither)
> and link or decline. Written only by the fn_*_song_link_suggestion functions below; public songs only; one open
> suggestion per pair in either direction; at most 10 open per member; note and reason at most 280 characters.

### index uq_song_link_suggestions_open_pair

> One open suggestion per pair of songs, in either direction.

### near `DROP POLICY IF EXISTS "Members read their own link`

> A member reads their own suggestions (any status); gatekeepers and admins read all of them.

### near `suggestion_id uuid REFERENCES public.song_link_sug`

> The suggestion an accepted link came from (Story 6.2.26).

### function fn_merge_song_names

> Titles and aliases without blanks or duplicates (case-insensitive), first spelling wins,
> and never the song's own title.

### function fn_song_link_summary

> What a link would move (no checks: callers check first).

### near `REVOKE ALL ON FUNCTION public.fn_preview_song_link`

> Signed-in callers only: the checks need auth.uid() (a service_role call has none and is
> refused with 42501), so there is no service_role grant. Importers do not merge; they
> resolve slugs with fn_song_id_for_catalog_slug.

### near `REVOKE ALL ON FUNCTION public.fn_link_song_as_vers`

> Signed-in callers only (the checks need auth.uid()): no service_role grant.

### function fn_preview_song_link_suggestion

> 10. Preview what accepting would move (the same summary as fn_preview_song_link), without changing anything.

### function fn_accept_song_link_suggestion

> 11. Accept: the reviewer links the songs from the suggestion; with p_swap the suggested target is the
>     song that goes and the source stays ("keep the other title").

### function fn_reopen_song_link_suggestion

> 12. Reopen: an admin takes a decline back (a decline is reversible, a link is not). The guard rails run
>     again on the stored songs: they may have been linked, deleted or made private since.

### function fn_open_song_link_suggestion_count

> 13. The reviewer's badge: how many open suggestions wait. 0 for everyone else.

### function fn_close_link_suggestions_on_song_delete

> 14. A song that is deleted another way (its owner deletes it) closes its open suggestions first, so the
>     "open suggestions keep both songs" check never fails a delete. SECURITY DEFINER: owners have no
>     UPDATE grant on the table.

### function fn_close_link_suggestions_on_visibility_change

> 15. A song that changes visibility closes its open suggestions: a suggestion is public songs only, so a song that goes
>     private must not stay in a reviewer's queue, be re-pointed to another song or be accepted (its title would reach
>     people who cannot read the song). SECURITY DEFINER for the same reason as the delete trigger above.

### function fn_search_filter_counts

> Global search window filter counts (Story 6.2.25 / G5.8, #570)

### table admin_audit_log

> Admin audit log and admin_set_user_role (Story 3.6.4, #277, migration 20261205100000_admin_set_user_role.sql)
> Audit log -------------------------------------------------------------------------------

### near `action text NOT NULL,`

> 'role_changed' (this story); 'user_suspended' / 'user_reactivated' (Story 3.6.3).

### near `details jsonb NOT NULL DEFAULT '{}'::jsonb,`

> role_changed: {"old_role": "...", "new_role": "..."}

### function admin_set_user_role

> Role change -----------------------------------------------------------------------------
> Returns true when the role changed, false when the user already had that role (nothing is
> written then). Errors: 42501 not an admin; P0001 own role / last active admin; P0002 no such user.

### near `(`

> LINEAGE & TRADITION

### near `(`

> MEDICINE & HEALING

### near `INSERT INTO public.profiles (id, email, role)`

> 8.2 Insert Mock Profiles

### near `DO $$ BEGIN IF EXISTS (`

> 8.3 Update/Create Test Songs
> Ensure 'Victory Song' exists, or create it if not present, then assign to Mock Member

### function fn_split_alternative_chords

> splitAlternativeChords(): "A7/C7" is two chords (play either); "C/E" is one chord with a bass note. Returns the
> chords (at least two), or null. A bare note as the last part is the bass of the chord before it.

### function fn_has_chords

> hasChords(): does this ChordPro text carry chords?

### function fn_version_has_melody

> versionHasMelody(): a reference link or a melody notation.

### near `revoke all on function public.fn_has_chords(text)`

> The pure rule helpers run only inside the owner's functions below (no client calls them). fn_has_chords costs
> CPU on bracket-heavy input, so they are no public RPCs. (Revoked here, not in the rule migration, which PGlite
> loads without these roles.)

### function fn_song_flags

> One song's flags: true when ANY version has chords / a melody (false for a song without versions).

### function fn_recompute_song_flags

> Recompute one song's stored flags. Writes only when a flag differs.
> Lock the song row first, then compute in a new statement: two transactions writing two versions of one song
> recompute one after the other, and under READ COMMITTED the second one's next statement sees the first one's
> committed versions. Computing first and locking only on a change would let a "nothing changes" recompute miss
> the other transaction's write (stale flags). FOR NO KEY UPDATE, not FOR UPDATE: the version's foreign key takes
> FOR KEY SHARE on the song, which FOR UPDATE would conflict with (deadlock).

### function fn_derive_song_flags

> The flags are derived, never written: an insert or a write of the flags (an older client, an import) gets the
> values the versions give. SECURITY DEFINER, so the versions count even where row-level security would hide one.

### function fn_sync_song_flags

> SECURITY DEFINER: the person who saves a version may not own the song (a contributor's version on someone
> else's song), and row-level security would then silently skip the song's update.

### near `select public.fn_recompute_song_flags(c.id) from p`

> Recompute every song once: the versions inserted above this section predate the trigger.

### near ``

> =====================================================================================
> SUSPEND AND REACTIVATE USERS (v3.20, Story 3.6.3, migration 20261205110000_suspend_reactivate_users.sql).
> Run after the profiles table, the profile guards and fn_is_admin above.
> =====================================================================================

### near `action text NOT NULL,`

> 'role_changed' (Story 3.6.4); 'user_suspended' / 'user_reactivated' (Story 3.6.3).

### near `details jsonb NOT NULL DEFAULT '{}'::jsonb,`

> role_changed: {"old_role": "...", "new_role": "..."}; user_suspended: {"reason": "..."}

### function fn_guard_profile_suspension

> 4a. The status fields change only through fn_admin_set_user_suspension --------------------------
> A separate trigger (not fn_guard_profile_fields) so the two stories stay independent.

### function fn_guard_last_active_admin

> 4b. At least one active admin, for every path (also service_role and plain SQL) ----------------

### function fn_suspension_write_guard_policies

> Adds the three restrictive policies to one table (idempotent). Call it for every new table with RLS.

### table personal_access_tokens

> Story 8.1.1 / #707: personal access token metadata. The plaintext token is
> returned once by the SECURITY DEFINER creator function and is never stored.

### function fn_pat_revocation_write_once

> Issue #801, migration 20261206160000_pat_revocation_write_once.sql: revoking a personal access token is write-once and timed by the server.
> The column grant on revoked_at (#707) only limits which column the API may write, not the value.
> The trigger fires only when revoked_at changes, so server bookkeeping (last_used_at) is untouched.

### function fn_resolve_pat

> Story 8.1.3 / #709 (migration 20261206120000_pat_token_resolution.sql): the app server resolves a
> token hash to its owner and scopes with the service role; revoked, expired, suspended or banned -> nothing.
> A successful lookup records last_used_at, at most once per minute per token.

### function fn_is_pat_session

> Story 8.1.3 / #709 (migration 20261206120100_pat_session_guards.sql): a JWT with the claim sfs_pat is a
> personal access token session. Sensitive functions call fn_refuse_pat_session() first (role changes,
> suspensions, catalog-edit export/clear, fn_create_pat); token sessions cannot read or change token rows.

### table admin_audit_log

> Story 3.6.2 (#275), migration 20261205120000_admin_invite_users.sql: audit trail of admin actions on users.

### near `action text not null,`

> 'role_changed', 'user_suspended', 'user_reactivated', 'user_invited', 'user_created'

### near `grant usage on schema public to anon, authenticate`

> Supabase API roles need privileges on public application tables; RLS remains
> the authorization boundary. Sensitive tables keep their explicit revocations.

### policies "Token sessions cannot ..." (#822, migration 20261207000000_pat_catalog_write_guard.sql)

> Story 8.1.3 / #822 (migration 20261207000000_pat_catalog_write_guard.sql): in the catalog a token session has no
> more rights than a plain member, and it never deletes a song or a version. Restrictive, writes only; true
> for a session without the sfs_pat claim.
>
> Translations, songbooks and songbook sources: only admins write them, so a token session never does.
>
> Songs: a token session writes its owner's songs only (an admin's right to every song does not count), and it
> never deletes a song: no token tool deletes (Epic 8.1), and a delete takes other members' playlist items and
> recordings with it.
>
> Versions: the same. A version goes on a song of the token's owner; a contributor still changes their own version.
>
> Category links of a song: on the owner's songs only. There is no update policy on this table.
>
> Categories: admins curate them in the browser. What every member may add stays open: the group "Artists" and an
> artist in it, the same condition as "Users can add artist categories" (a new song creates its artists).

### policies "Token sessions ..." and trigger `trg_guard_pat_song_visibility` (#713, migration 20261208050000_pat_member_limits.sql)

> Owner decisions of Dec 8, 2026: a token session never has an admin's or gatekeeper's rights over another member
> (playlists, profiles), never publishes or unpublishes a song and never writes recordings, their shares or stored
> files. Every restrictive policy is true for a session without the sfs_pat claim.

## 3. History of the hand-kept file (versions 2.4 to 3.24)

Verbatim from the header of `db-schema.sql` before it became generated. Newest first.

* (v3.24: Story 7.1.8 / D5.1 (#558), migration 20261206010100_take_public_consent_invariants.sql: existing inconsistent public takes are repaired, user_recordings gains a consent CHECK constraint and insert/update/composition guards, making a composition private automatically hides its public takes, and signed-in/guest table and storage read policies require consent plus a public composition.)
* (v3.23: review fixes of PR #679 in migration 20261205120000_admin_invite_users.sql: admin_audit_log is now defined exactly like the role-change migration (revoke all from public, anon, authenticated; grant select to authenticated; no extra created_at index; the explicit grant all to service_role is kept, which Supabase grants by default anyway); audit actions are named user_invited / user_created.)
* (v3.22: an admin invites or creates a user with a role, Story 3.6.2 (#275), migration 20261205120000_admin_invite_users.sql: profiles.invited_at (set by the server when an admin invites or creates the account; with no last_seen_at the users list shows "Invited") and the table admin_audit_log (actor_id, target_user_id, action, details; admins read, nobody writes through the API, the server writes with the service role; shared with the role-change and suspend actions).)
* (v3.21: admin suspends and reactivates a user account, Story 3.6.3 (#276), migration 20261205110000_suspend_reactivate_users.sql: profiles.status ('active' | 'suspended') with suspended_at, suspended_by and suspension_reason; table admin_audit_log (admins read; nobody writes through the API; also created by the role-change migration with the same definition); SECURITY DEFINER fn_admin_set_user_suspension(target, suspend, reason) for active admins (no self-suspension, a reason is required, audit entry in the same transaction); triggers trg_guard_profile_suspension (the status fields change only through that function) and trg_guard_last_active_admin ("At least one active admin is required", for every path); fn_is_admin() is false for a suspended admin; fn_is_suspended() and fn_suspension_write_guard_policies() add restrictive INSERT / UPDATE / DELETE policies on every table with row-level security and on storage.objects, so a suspended user cannot write through RLS with an access token that is still valid (SECURITY DEFINER functions bypass RLS: the ones that write check fn_is_suspended() themselves since migration 20261206170000_suspended_definer_write_guard.sql, issue #717). The Auth ban itself is set by the app server with the secret key).
* (v3.20: an admin changes a user's role, Story 3.6.4 (#277), migration 20261205100000_admin_set_user_role.sql: table admin_audit_log (admins read, nobody writes through the API) and the SECURITY DEFINER function admin_set_user_role(target_user, new_role) (admin only, never the caller's own role, at least one other active admin, audit entry in the same transaction); fn_guard_profile_fields now refuses every role UPDATE from the API, admins included).
* (v3.19: review fixes of PR #669 in migration 20261124180000_gatekeepers_suggest_links.sql: fn_preview_song_link_suggestion refuses a reviewer previewing their own suggestion; fn_accept_song_link_suggestion checks it before any song check; a direct link by the suggester closes their own suggestion as superseded, not accepted).
* (v3.18: gatekeepers suggest too (owner decision on PR #658): fn_suggest_song_link refuses an admin, and a gatekeeper only when they own both songs; a reviewer never decides their own suggestion (fn_link_song_as_version_core and fn_decline_song_link_suggestion raise 42501 "You cannot decide your own suggestion"); fn_open_song_link_suggestion_count does not count the caller's own open suggestions).
* (v3.17: review fixes of #598 in migration 20261124150000_song_link_suggestions.sql: trigger trg_close_link_suggestions_on_visibility_change closes the open suggestions of a song whose visibility changes; fn_link_song_as_version_core re-checks that a suggestion still names exactly the two songs and that both are public, and re-points no suggestion across a visibility; fn_suggest_song_link checks readability before "already linked" / "itself" and says "already linked" only when the song it lives in is readable; fn_reopen_song_link_suggestion holds both songs (FOR KEY SHARE) and enforces the limit of 10 open per member).
* (v3.16: members suggest a song as a version of another song, Story 6.2.26 (#598), migration 20261124150000_song_link_suggestions.sql: table song_link_suggestions (read by the suggester; gatekeepers and admins read all; nobody writes through the API) with the SECURITY DEFINER functions fn_suggest_song_link, fn_withdraw_song_link_suggestion, fn_decline_song_link_suggestion, fn_preview_song_link_suggestion, fn_accept_song_link_suggestion, fn_reopen_song_link_suggestion and fn_open_song_link_suggestion_count, the reviewer check fn_assert_can_review_link (no ownership rule: a gatekeeper reviews every suggestion), and the trigger fn_close_link_suggestions_on_song_delete; the body of fn_link_song_as_version moves into fn_link_song_as_version_core (no API grants) which also accepts, re-points or supersedes suggestions; song_link_audit.suggestion_id; notifications.type also allows link_suggestion_accepted and link_suggestion_declined).
* (v3.15: setlist renamed to playlist, #573, migration 20261124120000_rename_setlist_to_playlist.sql: tables playlists / playlist_items, column playlist_items.playlist_id, function fn_can_edit_playlist(p_playlist_id), the 12 RLS policies, the indexes and constraints, and the bodies of fn_song_link_summary / fn_link_song_as_version; the rows, ids, access rules and grants are unchanged and no compatibility views are kept; the script also gains the three playlist indexes idx_playlists_owner_id, idx_playlist_items_playlist_id and idx_playlist_items_song_version_id that migration 20260130030000 created but the script lacked. Older changelog lines below keep the names of their time).
* (v3.14: merge of origin/develop into feat/ux-v3; the fresh-install schema already includes the role column from migration 20261113120000_public_profiles_role.sql; no additional schema changes).
* (v3.13: previous merge sync; the schema of v3.12 is added to v3.11, nothing else changes).
* (v3.12: public_profiles gains role (NULL for a guest), Story 6.1.38, migration 20261113120000_public_profiles_role.sql; develop 3.9).
* (v3.12: global search window songbook and language filter counts, Story 6.2.25 (#570), migration 20261113140000_search_filter_counts.sql: read-only SECURITY INVOKER function fn_search_filter_counts() returning (kind, value, label, song_count) for visible songbooks via song_version_sources and language categories under the Languages group via song_category_map JOIN compositions so RLS filters unreadable private songs; executable by anon, authenticated, and service_role).
* (v3.11: catalog songs and versions corrected in the app, Story 6.2.21 (#524), migration 20261112160000_protect_catalog_app_edits.sql: compositions and song_versions gain edited_in_app / edited_at / edited_fields, set by trigger trg_track_catalog_edit when a signed-in app user (JWT role authenticated, also through a SECURITY DEFINER function) changes a tracked column of a row with a catalog key; importers (service_role) and data migrations do not mark, and API callers cannot set or clear the markers; admin-only fn_catalog_edits_export() and fn_clear_catalog_edit(). Review of PR #540 (Nov 13, 2026): removing a catalog key in the app counts; the export gives a moved version's new song slug; fn_clear_catalog_edit(kind, id, edited_at) returns 'cleared' / 'changed' / 'not_marked' and leaves a correction made after the download marked; the service role may not execute either function and reads and clears markers with plain SQL; re-check: the service role may not execute fn_track_catalog_edit() either).
* (v3.10: link a song as a version of another song, Story 6.2.9, migration 20261112120000_link_song_as_version.sql: tables composition_redirects (old song id -> target, readable exactly when the target song is; keeps the source's catalog slug when the target kept its own) and song_link_audit (gatekeepers and admins read, nobody writes through the API); SECURITY DEFINER functions fn_link_song_as_version and fn_preview_song_link (signed-in callers only, no service_role grant: the checks need auth.uid(), importers resolve slugs with fn_song_id_for_catalog_slug instead; admins link any song, gatekeepers only songs they own, source and target; both songs public or both private, for everyone; a deliberate bypass of the admin-only catalog guards, the keys only ever come from the source song), helpers fn_assert_can_link_song, fn_song_link_summary, fn_merge_song_names, and fn_song_id_for_catalog_slug for importers).
* (v3.9: migration 20261112140000_translation_versions_to_translations.sql moves the interim song_versions rows with version_kind = 'translation' to song_translations, Story 6.2.13 (#516). It changes data only: the schema is unchanged and a fresh install has no such rows, so this script needs nothing from it. Review of PR #535: the migration also keeps versions with chords in another key/capo/tuning or blank lyrics, appends moved takes after the original's and reports dropped sources; the re-check also keeps versions with their own melody, note, beats, media link or votes, or lyrics-only in another key that a playlist transposes, and reports the contributor.)
* (v3.8: songbook data model, Story 6.2.1, migration 20261111150000_songbook_data_model.sql: compositions.catalog_slug / aliases / authors; song_versions.catalog_source_id / version_kind / beats / song_note, unique per song and catalog source; new tables songbooks, song_version_sources and song_translations, readable when their song is readable and written by admins only. Review round on PR #527: triggers trg_guard_catalog_slug / trg_guard_catalog_source_id let only trusted roles and admins set the catalog keys; keys without surrounding spaces; lowercase translation languages; a cited songbook cannot be deleted (on delete restrict)).
* (v3.7: share e-mails are claimed by the server only, migration 20261111120000_share_email_server_claim.sql: claim_recording_share_email takes the owner as a parameter and only service_role may execute it).
* (v3.6: profile e-mail privacy, migration 20261110120000_profile_email_privacy.sql: public_profiles gains is_musician; the three profile read policies for singers and share partners are gone; search_users_for_sharing matches a name or an exact address and returns no address; user_recordings.singer_email is no longer selectable, the owner reads it with own_recording_singer_emails(); notifications and share e-mails name the sharer by name only).
* (v3.5: back-merge of release 1.7.1 from main: the access rules of migrations 20261106120000, 20261106130000 and 20261106140000 (public_profiles view, fn_can_edit_setlist, fn_guard_profile_fields, song and version read/write rules), compositions.is_public, profiles.last_seen_at and song_views; combined with the develop line below).
* (v3.4: the chord rule of the recompute at the end of the script counts a bracketed chord token ("[Am]"), not a bracketed word that starts with A-G ("[Chorus]"), and uses the same whitespace set as JavaScript (leading BOM, U+0085); migration 20261106180000_recompute_song_flags.sql, review round on PR #474, M6).
* (v3.3: compositions.has_chords / has_melody are declared in the table and recomputed for every song at the end of the script (true when ANY version has chords / a melody, the rule of lib/songs/versionFlags.ts); migration 20261106180000_recompute_song_flags.sql; UX v2 validation 1, fix 7).
* (v3.2: compositions SELECT/ALL policies now mirror the migrations (anon sees is_public = true only; owner/admin policies); the superseded "Public compositions are viewable by everyone" USING (true) and mock-mode public insert/update/delete policies are gone; Story 6.1.28, #412).
* (v3.1: Anon (guest) reads of public takes now also require singer_consent_confirmed; UXD-2, Story 6.1.26).
* (v3.0: Added notifications inbox with share triggers and profiles.email_notifications opt-out).
* (v2.9: Added is_recording_owner / has_recording_share security definer helpers to prevent RLS recursion).
* (v2.8: Added recording_shares, singer attribution, public recording visibility, and consent confirmation).
* (main v3.0: Song and version read and write rules now match the migrations).
* (main v2.9: Write rules for profile fields, categories, playlist owner and song versions; fn_guard_profile_fields, fn_check_song_manage_access).
* (main v2.8: Profile and playlist item access rules, public_profiles view, fn_can_edit_setlist; installs without errors again: added missing columns, song_views, new-user trigger).
* (v2.7: Added Guaraní and Camino Rojo categories).
* (v2.6: Added partial indexes for is_public and alphabetical title index).
* (v2.4: Added tuning to song_versions).

## 4. Changelog fragments that were pending

These fragments named `docs/design/db-schema.sql` as their file. They were no longer needed once the file was generated (the migration of each change is in `supabase/migrations/`). Their text is kept here, in file-name order, with the date they carried.

### `276-suspension-rollback.md` (2026-12-05)

Story 3.6.3 (#276) review fix: treat thrown Auth errors as failures, return the prior suspension metadata from reactivation, restore it if Auth unban fails, and record the rollback reason separately in the audit details.

### `551-song-flags-review-schema.md` (2026-12-06)

Review of PR #792 (#551), section 9: fn_recompute_song_flags is plpgsql and locks the song row (FOR NO KEY UPDATE) before it recomputes, so two transactions writing two versions of one song no longer leave stale flags; fn_sync_song_flags recomputes the two songs of a move in id order; EXECUTE on fn_has_chords, fn_split_alternative_chords and fn_version_has_melody is revoked from public, anon and authenticated; fn_has_chords writes its whitespace class as \u escapes instead of raw invisible characters.

### `551-song-flags-trigger.md` (2026-12-06)

Story 7.1.1 / D1.1 (#551), migrations 20261206150000_song_flags_rule.sql and 20261206150100_song_flags_trigger.sql: compositions.has_chords / has_melody are derived in the database. Section 9 replaces the pg_temp chord helper with the permanent functions fn_has_chords, fn_split_alternative_chords (alternative chords such as "[A7/C7]" now count, like hasChords()) and fn_version_has_melody, plus fn_song_flags and fn_recompute_song_flags (no API grants); trigger trg_sync_song_flags (SECURITY DEFINER, after insert / delete / content, media or composition_id update on song_versions) recomputes the song's flags (both songs on a move), and trigger trg_derive_song_flags (before insert / update of the flags on compositions) replaces any written value with the derived one. Every song is recomputed once at the end of the section.

### `558-take-public-consent.md` (2026-12-06)

Story 7.1.8 / D5.1 (#558): public takes now require recorded consent and a public composition, with database repair and triggers that hide public takes when a composition becomes private.

### `674-invite-credited-singer-schema.md` (2026-12-06)

Story 3.6.7 (#674): table `singer_invitations` (private: row-level security, no permissive policy, no grants) and the functions `fn_process_singer_invite`, `fn_finish_singer_invite` and `own_recording_singer_invited` (migration `20261206220000_invite_credited_singer.sql`).

Review fixes (#842): one plain address only; the mailbox without its `+tag` for the 30-day rule (`email_key`); the member lookup before `unchanged`; the owner's own `suppressed` record counts for the status; a `reserved` record blocks the address for 30 days; records about an address and by an account are deleted with the account (`fn_forget_singer_invitations`, `ON DELETE CASCADE`); an index on `recording_id`.

### `675-link-credited-recordings-schema.md` (2026-12-06)

Story 3.6.8 (#675): recordings that credit a singer by e-mail are linked to the profile once the address is confirmed (`fn_link_credited_recordings`, two triggers on `auth.users`, index on the normalised address); notifications gain the type `credited_singer_linked`.

### `695-song-flags-spellings.md` (2026-12-06)

Chore #695 (review of PR #802): `public.fn_has_chords` also counts chords written with ♭/♯ and `ma7` (`[B♭]`, `[Cma7]`, `F♯m  B♭` above the lyrics), as `hasChords()` does; migrations `20261206180000_song_flags_rule_spellings.sql` and `20261206180100_song_flags_backfill_spellings.sql` (backfill of the stored flags).

### `707-personal-access-tokens-db.md` (2026-12-06)

Issue #707: added personal access token metadata storage, SHA-256-only creation RPC, RLS, suspension guards and admin/member revoke boundaries.

### `709-pat-session-bridge-db.md` (2026-12-06)

Story 8.1.3 (#709), migrations 20261206120000_pat_token_resolution.sql and 20261206120100_pat_session_guards.sql: `fn_resolve_pat(token_hash)` (SECURITY DEFINER, service role only) resolves a live token of an active, unbanned owner to its id, owner and scopes and records `last_used_at` at most once per minute; `fn_is_pat_session()` / `fn_refuse_pat_session()` detect and refuse a JWT carrying the `sfs_pat` claim; `admin_set_user_role`, `fn_admin_set_user_suspension`, `fn_catalog_edits_export`, `fn_clear_catalog_edit` and `fn_create_pat` call the guard first; the restrictive policy "Token sessions cannot use personal access tokens" hides and locks token rows from a token session. `fn_create_pat` in this file matches its migration again (it had lost the `account_not_active` hint).

### `717-suspended-definer-write-guard.md` (2026-12-06)

Issue #717 (Story 3.6.3): the SECURITY DEFINER functions that write (`fn_suggest_song_link`, `fn_withdraw_song_link_suggestion`, `fn_decline_song_link_suggestion`, `fn_accept_song_link_suggestion`, `fn_reopen_song_link_suggestion`, `fn_link_song_as_version`, `fn_clear_catalog_edit`, `admin_set_user_role`, `fn_admin_set_user_suspension`) refuse a suspended account with 42501 through `fn_is_suspended()`; the header comment no longer names this as a gap.

### `725-db-schema-grants.md` (2026-12-05)

Issue #725: the fresh-install schema restores targeted Supabase API table, column and service-role grants so migrations, pgTAP and seeded BDD behavior stay aligned.

### `751-artist-creation.md` (2026-12-06)

Story 7.1.12 / D1.5 (#751), migration `20261206140000_artist_find_or_create.sql`: `fn_artist_name_key(text)` (normalised artist name: lower case, single spaces, trimmed, accents kept), `fn_artist_slug(text)` (accent-folded base slug, hash fallback for names without Latin letters), unique index `categories_artist_name_key` on `(parent_id, fn_artist_name_key(name)) WHERE slug LIKE 'artist-%'` (existing duplicates merged first) and `fn_ensure_artist_categories(text[]) → uuid[]` (SECURITY INVOKER; literal find-or-create with a `-2`, `-3` slug suffix on collision; raises instead of dropping a name; authenticated and service_role only). The song form saves the artists first and shows `errors.artistNotSaved` when one cannot be saved.

### `751-artist-review-followups.md` (2026-12-06)

Story 7.1.12 review follow-up (#751), migration `20261206190000_artist_name_nfc.sql`: `fn_artist_name_key` and `fn_ensure_artist_categories` normalise names to Unicode NFC (NFC and NFD spellings are one artist; existing twins merged, song links and sub-categories moved to the oldest). The client reports only the hint `sfs_artist_not_saved` as an unsaved artist and passes other errors through. Corrected: artist matching keeps accents, the artist filter does not.

### `781-unique-migration-version.md` (2026-12-06)

Migration of Story 7.1.8 (#558) renamed to `20261206010100_take_public_consent_invariants.sql`: it shared version `20261206010000` with the personal access tokens migration (#707), which broke `supabase db reset`.

### `801-pat-revoke-write-once.md` (2026-12-06)

Issue #801: revoking a personal access token is write-once and timed by the server (trigger `fn_pat_revocation_write_once`, migration `20261206160000_pat_revocation_write_once.sql`).

### `808-song-link-pat-guard-db.md` (2026-12-06)

Story 8.1.3 (#808), migration 20261206200000_song_link_pat_guard.sql: `fn_link_song_as_version`, `fn_accept_song_link_suggestion`, `fn_decline_song_link_suggestion` and `fn_reopen_song_link_suggestion` call `fn_refuse_pat_session()` first, before the suspension check; owners, grants and search_path are unchanged.

### `822-pat-catalog-writes-db.md` (2026-12-06)

Story 8.1.3 (#822), migration 20261207000000_pat_catalog_write_guard.sql: restrictive INSERT / UPDATE / DELETE policies "Token sessions ..." on compositions, song_versions, song_category_map, categories, song_translations, songbooks and song_version_sources; `fn_guard_catalog_slug` and `fn_guard_catalog_source_id` call `fn_refuse_pat_session()` when a catalog key changes. Browser sessions and reading are unchanged.
