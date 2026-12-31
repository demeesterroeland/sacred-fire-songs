/**
 * Rows for tests of the offline library store (Story 4.3.3, #359), in the shape the sync engine writes them:
 * what PostgREST returns for the song page, plus the extra columns named in the story. Shared by Vitest and Cucumber.
 */
import type { LibraryBatch, StoredSong } from '@/lib/offline/libraryStore';

export const USER_A = 'aaaaaaaa-0000-4000-8000-000000000001';
export const USER_B = 'bbbbbbbb-0000-4000-8000-000000000002';

const book = (id: string, title: string, compiler: string) => ({
  id,
  title,
  short_name: title.replace('Songbook ', 'SB '),
  compiler,
});

/** A song with an original, a variant from another book and a Dutch translation; the versions are stored out of order. */
export const RIVER_SONG: StoredSong = {
  id: 'song-river',
  title: 'River Song',
  original_author: 'Author One',
  authors: ['Author One'],
  aliases: ['The River'],
  catalog_slug: 'river-song',
  owner_id: USER_A,
  is_public: true,
  has_chords: true,
  has_melody: false,
  created_at: '2026-10-01T10:00:00Z',
  song_versions: [
    {
      id: 'river-variant',
      version_name: 'Variant',
      version_kind: 'variant',
      created_at: '2026-10-01T10:00:00Z',
      content_chordpro: '[G]River variant',
      melody_notation: null,
      key: 'G',
      capo: 2,
      tuning: 'Drop D',
      beats: '4',
      song_note: null,
      catalog_source_id: 'src-2',
      youtube_url: null,
      spotify_url: null,
      soundcloud_url: null,
      song_version_sources: [
        { id: 'svs-2', is_primary: true, original_title: 'Big River', page: '12', songbooks: book('book-b', 'Songbook B', 'Compiler B') },
      ],
    },
    {
      id: 'river-original',
      version_name: 'Original',
      version_kind: 'original',
      created_at: '2026-10-02T10:00:00Z',
      content_chordpro: '[Em]River original',
      melody_notation: null,
      key: 'Em',
      capo: 0,
      tuning: null,
      beats: '8y4',
      song_note: 'Slowly',
      catalog_source_id: 'src-1',
      youtube_url: 'https://youtu.be/example',
      spotify_url: null,
      soundcloud_url: null,
      song_version_sources: [
        { id: 'svs-1', is_primary: true, original_title: null, page: '38', songbooks: book('book-a', 'Songbook A', 'Compiler A') },
      ],
    },
  ],
  song_translations: [
    { id: 'tr-1', language: 'nl', title: 'Rivierlied', lyrics: 'De rivier', translator: 'Translator One' },
  ],
  song_category_map: [
    { categories: { name: 'Spanish', slug: 'spanish', parent: { name: 'Languages', slug: 'languages' } } },
  ],
};

/** A newer private song with one version and nothing optional. */
export const DRAFT_SONG: StoredSong = {
  id: 'song-draft',
  title: 'Draft Song',
  original_author: null,
  authors: [],
  aliases: [],
  catalog_slug: null,
  owner_id: USER_A,
  is_public: false,
  has_chords: false,
  has_melody: false,
  created_at: '2026-11-01T10:00:00Z',
  song_versions: [
    { id: 'draft-original', version_kind: 'original', created_at: '2026-11-01T10:00:00Z', key: null, content_chordpro: 'Draft words', melody_notation: null, song_version_sources: [] },
  ],
  song_translations: [],
  song_category_map: [],
};

/** Everything a full sync writes for user A. Items and playlists are out of order on purpose. */
export const FULL_BATCH: LibraryBatch = {
  songs: [RIVER_SONG, DRAFT_SONG],
  songbooks: [
    { id: 'book-a', title: 'Songbook A', short_name: 'SB A', compiler: 'Compiler A', community: 'Community A', year: 1999, languages: ['es'], attribution: 'With permission' },
    { id: 'book-b', title: 'Songbook B', short_name: 'SB B', compiler: 'Compiler B', community: null, year: null, languages: [], attribution: null },
  ],
  categories: [
    { id: 'cat-lang', name: 'Languages', slug: 'languages', parent_id: null },
    { id: 'cat-es', name: 'Spanish', slug: 'spanish', parent_id: 'cat-lang' },
  ],
  playlists: [
    {
      id: 'pl-old', title: 'Old Evening', description: null, is_public: false, owner_id: USER_A, created_at: '2026-10-05T10:00:00Z',
      items: [],
    },
    {
      id: 'pl-moon', title: 'Full Moon', description: 'By the fire', is_public: false, owner_id: USER_A, created_at: '2026-11-05T10:00:00Z',
      items: [
        { id: 'item-2', song_version_id: 'draft-original', composition_id: 'song-draft', order_index: 1, transposition_override: null },
        { id: 'item-1', song_version_id: 'river-variant', composition_id: 'song-river', order_index: 0, transposition_override: -2 },
      ],
    },
    {
      id: 'pl-fav', title: 'My Favorites', description: null, is_public: false, owner_id: USER_A, created_at: '2026-10-01T10:00:00Z',
      items: [],
    },
  ],
  favoriteIds: ['song-river'],
  recentlyViewedIds: ['song-draft', 'song-river'],
};
