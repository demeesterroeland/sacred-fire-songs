/**
 * The offline library on this device (Story 4.3.3, #359; Epic 4.3, #357): one IndexedDB database that holds the text
 * library of ONE signed-in user, for reading without a connection.
 *
 * Written only by the sync engine (Story 4.3.4), read only by the offline shell and the offline state of the app;
 * online pages never import it. No React and no Supabase calls in here.
 */
import type { CompositionRow } from '@/lib/songs/queries';
import type { VersionSourceRow } from '@/lib/songs/versionSources';

export const LIBRARY_DB_NAME = 'sfs-offline-library';
/** Raise it whenever a stored shape changes: a copy of another version is thrown away and synced again. */
export const LIBRARY_SCHEMA_VERSION = 1;

/** A version as the song page reads it (`SONG_SELECT`), plus `catalog_source_id`. */
export type StoredSongVersion = NonNullable<CompositionRow['song_versions']>[number] & {
  id: string;
  version_name?: string | null;
  capo?: number | null;
  tuning?: string | null;
  beats?: string | null;
  song_note?: string | null;
  catalog_source_id?: string | null;
  youtube_url?: string | null;
  spotify_url?: string | null;
  soundcloud_url?: string | null;
  song_version_sources?: VersionSourceRow[] | null;
};

export interface StoredTranslation {
  id: string;
  language: string;
  title?: string | null;
  lyrics?: string | null;
  translator?: string | null;
}

/** The detail row of a song (`SONG_SELECT` with `id`, `created_at` and `catalog_slug`); list cards are mapped from it. */
export type StoredSong = Omit<CompositionRow, 'song_versions' | 'song_translations'> & {
  catalog_slug?: string | null;
  song_versions: StoredSongVersion[] | null;
  song_translations: StoredTranslation[] | null;
};

export interface StoredSongbook {
  id: string;
  title: string;
  short_name?: string | null;
  compiler?: string | null;
  community?: string | null;
  year?: number | null;
  languages?: string[] | null;
  attribution?: string | null;
}

export interface StoredCategory {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
}

export interface StoredPlaylist {
  id: string;
  title: string;
  description: string | null;
  is_public: boolean | null;
  owner_id: string;
  created_at: string;
}

/** A playlist item points at a version; `composition_id` is the song of that version. */
export interface StoredPlaylistItem {
  id: string;
  song_version_id: string;
  composition_id: string;
  order_index: number;
  transposition_override: number | null;
}

export interface LibraryMeta {
  ownerUserId: string;
  displayName: string | null;
  role: string | null;
  /** When the last full sync finished; null while there is no complete copy. */
  syncedAt: string | null;
  schemaVersion: number;
  songCount: number;
  bytesApprox: number;
}

/** What one write stores. Rows are added or replaced by id; a list of ids replaces the stored list. */
export interface LibraryBatch {
  songs?: StoredSong[];
  songbooks?: StoredSongbook[];
  categories?: StoredCategory[];
  /** A playlist replaces its stored version together with all its items. */
  playlists?: (StoredPlaylist & { items: StoredPlaylistItem[] })[];
  favoriteIds?: string[];
  /** Newest first. */
  recentlyViewedIds?: string[];
  displayName?: string | null;
  role?: string | null;
  /** Set by the last batch of a sync: from then on the copy counts as complete. */
  syncedAt?: string;
}

export interface OfflineLibrary {
  /** True when there is no complete copy for this user yet. */
  readonly needsFullSync: boolean;
  writeBatch(batch: LibraryBatch): Promise<void>;
  getMeta(): Promise<LibraryMeta | null>;
  getFavoriteIds(): Promise<string[]>;
  close(): void;
}

/** Opens the library for this user. */
export async function openLibrary(userId: string): Promise<OfflineLibrary> {
  throw new Error(`not implemented: openLibrary(${userId})`);
}
