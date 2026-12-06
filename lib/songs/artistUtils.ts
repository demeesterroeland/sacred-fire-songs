/**
 * Sacred Fire Songs - Artist & Multi-Author Utilities
 */

import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Creates a URL-friendly slug from an artist name.
 */
export function slugifyArtist(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Parses an author string (e.g. "Herbert Quinteros, Cari El" or "Herbert Quinteros / Cari El")
 * into a clean array of individual artist names.
 */
export function parseArtists(authorStr?: string | null): string[] {
  if (!authorStr || !authorStr.trim()) {
    return [];
  }

  // Split on commas, slashes, or ' & ' / ' and '
  const rawList = authorStr.split(/[,/]|(?:\s+&(?:amp;)?\s+)|(?:\s+and\s+)/i);
  const result: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawList) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lowerKey = trimmed.toLowerCase();
    if (!seen.has(lowerKey)) {
      seen.add(lowerKey);
      result.push(trimmed);
    }
  }

  return result;
}

/**
 * Formats an array of artist names into a canonical comma-separated string for persistence.
 */
export function formatArtists(artists: string[]): string {
  if (!artists || artists.length === 0) {
    return '';
  }
  const clean = artists.map((a) => a.trim()).filter(Boolean);
  return Array.from(new Set(clean)).join(', ');
}

/**
 * Sorts tag/artist suggestions:
 * 1. Primary sort: song_count descending (most popular first)
 * 2. Secondary sort: Alphabetical ascending by name
 */
export function sortTagSuggestions<T extends { song_count?: number; name: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const countA = a.song_count ?? 0;
    const countB = b.song_count ?? 0;
    if (countB !== countA) {
      return countB - countA;
    }
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
}

/** Error code of a save that could not save every artist (shown as `errors.artistNotSaved`). */
export const ARTIST_NOT_SAVED = 'sfs_artist_not_saved';

/** An artist could not be found or created: the save stops instead of dropping the artist (Story 7.1.12, #751). */
export class ArtistNotSavedError extends Error {
  readonly code = ARTIST_NOT_SAVED;
  constructor(readonly cause?: unknown) {
    super(ARTIST_NOT_SAVED);
    this.name = 'ArtistNotSavedError';
  }
}

/**
 * Finds or creates the artist sub-categories (under "Artists") for the given names and returns their ids, one per
 * non-empty name, in order. The database does the work in one call (`fn_ensure_artist_categories`): names match
 * literally, ignoring only case and spacing, and a new artist whose slug is taken gets a free suffixed slug.
 * Rejects with an {@link ArtistNotSavedError} when the database refused an artist (hint `sfs_artist_not_saved`) or
 * returned fewer ids than names: an artist is never dropped. Any other error is rejected unchanged.
 */
export async function ensureArtistCategoryIds(
  supabase: SupabaseClient,
  artistNames: string[]
): Promise<string[]> {
  const names = (artistNames ?? []).map((name) => name.trim()).filter(Boolean);
  if (names.length === 0) return [];

  const { data, error } = await supabase.rpc('fn_ensure_artist_categories', { p_names: names });
  if (error) {
    // Only the database's own refusal of an artist is an unsaved artist; an expired session, a refused write or a
    // network failure keeps its own error, so the form can explain it.
    if ((error as { hint?: unknown }).hint === ARTIST_NOT_SAVED) throw new ArtistNotSavedError(error);
    throw error;
  }
  if (!Array.isArray(data) || data.length !== names.length || data.some((id) => typeof id !== 'string' || !id)) {
    throw new ArtistNotSavedError(data);
  }
  return data as string[];
}
