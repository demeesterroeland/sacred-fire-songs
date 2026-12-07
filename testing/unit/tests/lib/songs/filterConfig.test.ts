// Chore 9.1.12 (#694): what the song list shows for each filter, and when "filters are active".
// Sources: testing/bdd/features/songs/song.feature ("Category filter is OR, tag filter is AND", "Status filter
// distinguishes drafts"), the comments in lib/songs/filterConfig.ts and its caller hooks/useSongsFilter.ts.
import { describe, expect, it } from 'vitest';
import { executeFilter } from '@/lib/declarative-filter/engine';
import { isDraftActive, songFilterConfig, type SongFilterState } from '@/lib/songs/filterConfig';
import type { Song } from '@/lib/songUtils';

const category = (slug: string, parentSlug: string) => ({ id: slug, name: slug, slug, parent: parentSlug, parentSlug });

const song = (title: string, over: Partial<Song> = {}): Song =>
  ({ id: title, title, author: 'Traditional', content: '', isPublic: true, hasChords: false, hasMelody: false, categories: [], ...over }) as Song;

const SONGS = [
  song('River', { categories: [category('water', 'the-elements'), category('healing', 'themes')], hasChords: true }),
  song('Rain', { categories: [category('water', 'the-elements')], hasMelody: true }),
  song('Flame', { categories: [category('fire', 'the-elements')], isPublic: false }),
  song('Heart', { categories: [category('healing', 'themes')], hasChords: true, hasMelody: true }),
  song('Untagged'),
];
const ALL = SONGS.map((s) => s.title);

/** The titles the song list shows for these choices. */
const listed = (state: Partial<SongFilterState>) =>
  executeFilter(SONGS, songFilterConfig, { status: 'all', ...state }).filteredItems.map((s) => s.title);

/** The state of the song list before anything is chosen (the main fields of `defaultState` in useSongsFilter). */
const UNTOUCHED: SongFilterState = {
  status: 'all',
  search: '',
  category: undefined,
  tags: [],
  chords: false,
  melody: false,
  artist: '',
};

describe('the song list without filters', () => {
  it('lists every song, drafts and untagged songs included', () => {
    expect(listed(UNTOUCHED)).toEqual(ALL);
  });

  it('lists every song when the link carries no filter at all', () => {
    expect(listed({})).toEqual(ALL);
  });
});

describe('category and tag filters', () => {
  it('a category keeps the songs with any tag under it', () => {
    expect(listed({ category: 'the-elements' })).toEqual(['River', 'Rain', 'Flame']);
    expect(listed({ category: 'themes' })).toEqual(['River', 'Heart']);
  });

  it('one tag keeps the songs carrying that tag', () => {
    expect(listed({ tags: ['water'] })).toEqual(['River', 'Rain']);
  });

  it('two tags keep only the songs carrying both', () => {
    expect(listed({ tags: ['water', 'healing'] })).toEqual(['River']);
  });

  it('a category and a tag narrow the list together', () => {
    expect(listed({ category: 'themes', tags: ['water'] })).toEqual(['River']);
  });
});

describe('chords and melody filters', () => {
  it('"Chords" keeps only the songs with chords', () => {
    expect(listed({ chords: true })).toEqual(['River', 'Heart']);
  });

  it('"Melody" keeps only the songs with a melody', () => {
    expect(listed({ melody: true })).toEqual(['Rain', 'Heart']);
  });

  it('both together keep the songs that have both', () => {
    expect(listed({ chords: true, melody: true })).toEqual(['Heart']);
  });
});

describe('status filter', () => {
  it('"draft" returns only the private songs', () => {
    expect(listed({ status: 'draft' })).toEqual(['Flame']);
  });

  it('"public" returns only the public songs', () => {
    expect(listed({ status: 'public' })).toEqual(['River', 'Rain', 'Heart', 'Untagged']);
  });
});

describe('search box', () => {
  it('keeps the songs that match the text', () => {
    expect(listed({ search: 'flam' })).toEqual(['Flame']);
  });

  it('a search of only spaces hides nothing', () => {
    expect(listed({ search: '   ' })).toEqual(ALL);
  });
});

describe('"filters are active" (offers Clear all)', () => {
  it('is off for the untouched list', () => {
    expect(isDraftActive(UNTOUCHED)).toBe(false);
  });

  it.each<[string, Partial<SongFilterState>]>([
    ['a category', { category: 'themes' }],
    ['a tag', { tags: ['water'] }],
    ['a search text', { search: 'river' }],
    ['drafts only', { status: 'draft' }],
    ['public only', { status: 'public' }],
    ['Chords', { chords: true }],
    ['Melody', { melody: true }],
    ['My recordings', { myRecordings: true }],
    ['Favorites', { favorites: true }],
    ['My songs', { mine: true }],
    ['New', { new: true }],
    ['an author', { artist: 'Danit' }],
  ])('is on with %s chosen', (_choice, over) => {
    expect(isDraftActive({ ...UNTOUCHED, ...over })).toBe(true);
  });
});
