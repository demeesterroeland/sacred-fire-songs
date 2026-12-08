import { z } from 'zod';
import { configuredOrigin } from '@/lib/auth/siteRedirect';
import {
  countPlaylistItems,
  fetchPlaylist,
  fetchPlaylistItems,
  type PlaylistItemRow,
  type PlaylistRow,
} from '@/lib/playlists/queries';
import { fetchSongVersions } from '@/lib/playlists/mutations';
import { songAuthorNames } from '@/lib/songs/authors';
import type { McpCaller, McpTokenCaller } from '../../auth';
import { McpAuthError, toolNotAllowed, toolNotFound } from '../../errors';
import { MCP_PAGE_SIZE, paginate } from '../../pagination';

/** The library tools need a token (their scopes are never given to anonymous callers); this types that. */
export function owner(caller: McpCaller): McpTokenCaller {
  if (caller.kind !== 'token') throw new McpAuthError(401, 'unauthorized', 'authentication required');
  return caller;
}

/** Address of a page in the app: absolute when the server knows its own address (`SITE_URL`). */
export const webLink = (path: string) => `${configuredOrigin(process.env.SITE_URL) ?? ''}${path}`;

export const playlistLink = (id: string) => webLink(`/library/playlists/${id}`);

export const playlistId = z.guid().describe('The id of the playlist, as list_playlists gives it.');

/** Offset cursors: playlists are small and change under the client's own hands. */
export const offsetPage = <Row>(fetch: (count: number, offset: number) => Promise<Row[]>) => ({
  position: z.number().int().min(0).max(1_000_000),
  fetch: (count: number, offset = 0) => fetch(count, offset),
  next: (_last: Row, size: number, offset = 0) => offset + size,
});

export const playlistSummary = (playlist: PlaylistRow, ownerId: string) => ({
  id: playlist.id,
  name: playlist.title,
  description: playlist.description,
  visibility: playlist.is_public ? 'public' : 'private',
  owned_by_me: playlist.owner_id === ownerId,
  url: playlistLink(playlist.id),
});

export function songEntry(item: PlaylistItemRow) {
  const song = item.song_versions?.compositions;
  return {
    song_id: song ? item.song_versions!.composition_id : null,
    version_id: song ? item.song_versions!.id : null,
    title: song?.title ?? null,
    authors: song ? songAuthorNames({ authors: song.authors, originalAuthor: song.original_author }) : [],
  };
}

/** The playlist the caller may open, or "not found" (also for one that exists and is another member's). */
export async function visiblePlaylist(caller: McpTokenCaller, id: string): Promise<PlaylistRow> {
  const playlist = await fetchPlaylist(caller.supabase, caller.ownerId, id);
  if (!playlist) throw toolNotFound('playlist');
  return playlist;
}

/** The caller's own playlist: only its owner changes a playlist through a token, whatever the owner's role. */
export async function ownPlaylist(caller: McpTokenCaller, id: string): Promise<PlaylistRow> {
  const playlist = await visiblePlaylist(caller, id);
  if (playlist.owner_id !== caller.ownerId) {
    throw toolNotAllowed('this playlist belongs to another member and is read-only');
  }
  return playlist;
}

/** What get_playlist and every playlist write answer: the playlist, its link and one page of its songs. */
export async function playlistPage(
  caller: McpTokenCaller,
  playlist: PlaylistRow,
  input: { limit?: number; cursor?: string } = {}
) {
  const [page, songCount] = await Promise.all([
    paginate(input, offsetPage((count, offset) => fetchPlaylistItems(caller.supabase, playlist.id, count, offset))),
    countPlaylistItems(caller.supabase, playlist.id),
  ]);
  return {
    playlist: { ...playlistSummary(playlist, caller.ownerId), song_count: songCount },
    items: page.items.map(songEntry),
    nextCursor: page.nextCursor,
  };
}

export const songIds = z
  .array(z.guid())
  .min(1)
  .max(MCP_PAGE_SIZE.max)
  .describe('Ids of songs (not of versions).');

/** Every version of each song, in the order given and each song once; "not found" before anything is changed. */
export async function songVersions(caller: McpTokenCaller, ids: readonly string[]) {
  const unique = [...new Set(ids)];
  const versions = await Promise.all(unique.map((id) => fetchSongVersions(caller.supabase, id)));
  if (versions.some((list) => list.length === 0)) throw toolNotFound('song');
  return versions.map((list) => list.map((version) => version.id));
}
