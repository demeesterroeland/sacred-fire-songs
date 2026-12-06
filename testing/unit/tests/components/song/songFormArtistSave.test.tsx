// @vitest-environment jsdom
// Story 7.1.12 / D1.5 (#751): the song form saves the artists before anything else, so an artist that cannot be
// saved stops the save with nothing written, and the reason is shown in the reader's language (RTL, L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import SongForm from '@/components/song/SongForm';
import { DICTIONARIES } from '@/lib/i18n';
import { ArtistNotSavedError } from '@/lib/songs/artistUtils';

const dict = DICTIONARIES.en as Record<string, string>;
const hoisted = vi.hoisted(() => ({
  calls: [] as { table: string; op: string }[],
  mutationFn: null as null | ((data: unknown) => Promise<unknown>),
  onError: null as null | ((error: Error) => void),
}));

vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => dict[k] ?? k }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false }) }));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useMutation: (options: { mutationFn: (data: unknown) => Promise<unknown>; onError: (error: Error) => void }) => {
    hoisted.mutationFn = options.mutationFn;
    hoisted.onError = options.onError;
    return { mutate: vi.fn(), isPending: false };
  },
}));
vi.mock('@/components/song/CategorySelector', () => ({ default: () => null }));
vi.mock('@/components/song/ArtistTagInput', () => ({ ArtistTagInput: () => null }));
// The database refuses the artist.
vi.mock('@/lib/songs/artistUtils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/songs/artistUtils')>();
  return { ...actual, ensureArtistCategoryIds: vi.fn(async () => Promise.reject(new actual.ArtistNotSavedError())) };
});
// A recording stand-in for the Supabase query builder: every write is logged, every chain resolves.
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: (table: string) => {
      const ops: string[] = [];
      const chain: unknown = new Proxy(() => undefined, {
        get: (_target, prop: string) => {
          if (prop === 'then') {
            return (resolve: (v: unknown) => void) =>
              resolve({ data: ops.includes('single') ? { id: 'c1' } : ops.includes('update') ? [{ id: 'row' }] : [], error: null });
          }
          return () => {
            ops.push(prop);
            if (['insert', 'update', 'delete', 'upsert'].includes(prop)) hoisted.calls.push({ table, op: prop });
            return chain;
          };
        },
      });
      return chain;
    },
  }),
}));

afterEach(() => {
  cleanup();
  hoisted.calls.length = 0;
  hoisted.mutationFn = null;
  hoisted.onError = null;
});

const formData = (author: string) => ({
  title: 'Morning Sun',
  author,
  content: '[Am]La la',
  categoryIds: [],
  key: '',
  capo: '',
  tuning: '',
  youtubeLink: '',
  spotifyLink: '',
  soundcloudLink: '',
  melodyNotation: '',
  isPublic: true,
});

describe('SongForm — an artist that cannot be saved', () => {
  it('stops a new song before anything is written', async () => {
    render(<SongForm mode="create" />);
    await expect(hoisted.mutationFn!(formData('José, A_B'))).rejects.toBeInstanceOf(ArtistNotSavedError);
    expect(hoisted.calls).toEqual([]);
  });

  it('stops an edit before the version, the song or its categories change', async () => {
    render(<SongForm mode="edit" songId="s1" versionId="v1" initialData={formData('Jose')} />);
    await expect(hoisted.mutationFn!(formData('José'))).rejects.toBeInstanceOf(ArtistNotSavedError);
    expect(hoisted.calls).toEqual([]);
  });

  it('says so in the reader’s language', () => {
    render(<SongForm mode="create" />);
    act(() => hoisted.onError!(new ArtistNotSavedError()));
    expect(dict['errors.artistNotSaved']).toMatch(/\S/);
    expect(screen.getByText(new RegExp(dict['errors.artistNotSaved'] ?? 'errors.artistNotSaved'))).toBeTruthy();
  });
});
