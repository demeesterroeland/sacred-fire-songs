// Stub for the red commit of #962 (replaced by the green commit).
import type { Song } from '@/lib/songUtils';

export const GUEST_SONGS_TAG = '';
export const GUEST_SONGS_REVALIDATE_SECONDS = 0;
export interface PublicSongCounts { total: number; chords: number; melody: number }

export async function loadPublicSongs(_client: unknown): Promise<Song[]> { return []; }
export async function loadPublicSongCounts(_client: unknown): Promise<PublicSongCounts> { return { total: 0, chords: 0, melody: 0 }; }
export async function getGuestSongs(): Promise<Song[]> { return []; }
export async function getPublicSongCounts(): Promise<PublicSongCounts> { return { total: 0, chords: 0, melody: 0 }; }
export function invalidateGuestSongs(): void {}
