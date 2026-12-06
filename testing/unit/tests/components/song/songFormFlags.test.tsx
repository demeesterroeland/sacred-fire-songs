// @vitest-environment jsdom
// Story 7.1.1 (D1.1, #551): the database derives compositions.has_chords / has_melody from the versions
// (trigger trg_sync_song_flags), so the Add/Edit form neither writes the flags nor reads the other versions
// to compute them (RTL, L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import SongForm from '@/components/song/SongForm';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
const hoisted = vi.hoisted(() => ({
  calls: [] as { table: string; op: string; args: unknown[] }[],
  mutationFn: null as null | ((data: unknown) => Promise<unknown>),
}));

vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => dict[k] ?? k }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false }) }));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useMutation: (options: { mutationFn: (data: unknown) => Promise<unknown> }) => {
    hoisted.mutationFn = options.mutationFn;
    return { mutate: vi.fn(), isPending: false };
  },
}));
vi.mock('@/components/song/CategorySelector', () => ({ default: () => null }));
// Shows the names the input was given, so the prefill can be asserted.
vi.mock('@/components/song/ArtistTagInput', () => ({
  ArtistTagInput: ({ selectedArtists }: { selectedArtists: string[] }) => (
    <div data-testid="artist-input">{selectedArtists.join('|')}</div>
  ),
}));
vi.mock('@/lib/songs/artistUtils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/songs/artistUtils')>()),
  ensureArtistCategoryIds: vi.fn(async () => []),
}));
// A recording stand-in for the Supabase query builder: every call is logged, every chain resolves.
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: (table: string) => {
      const ops: string[] = [];
      const chain: unknown = new Proxy(() => undefined, {
        get: (_target, prop: string) => {
          if (prop === 'then') {
            return (resolve: (v: unknown) => void) =>
              // An update answers with the row it changed (the edit form asks for it, to notice a refused write).
              resolve({ data: ops.includes('single') ? { id: 'c1' } : ops.includes('update') ? [{ id: 'row' }] : [], error: null });
          }
          return (...args: unknown[]) => {
            ops.push(prop);
            hoisted.calls.push({ table, op: prop, args });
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
const payload = (table: string, op: 'insert' | 'update') =>
  hoisted.calls.find((c) => c.table === table && c.op === op)?.args[0] as Record<string, unknown>;

describe('SongForm — song flags are derived in the database', () => {
  it('create does not write has_chords or has_melody', async () => {
    render(<SongForm mode="create" />);
    await hoisted.mutationFn!({ ...formData('Anna Lee'), youtubeLink: 'https://www.youtube.com/watch?v=x' });
    const insert = payload('compositions', 'insert');
    expect(insert).toMatchObject({ title: 'Morning Sun' });
    expect(insert).not.toHaveProperty('has_chords');
    expect(insert).not.toHaveProperty('has_melody');
  });

  it('edit does not write has_chords or has_melody', async () => {
    render(<SongForm mode="edit" songId="s1" versionId="v1" initialData={formData('Anna Lee')} />);
    await hoisted.mutationFn!({ ...formData('Anna Lee'), content: 'Only words now' });
    const update = payload('compositions', 'update');
    expect(update).toMatchObject({ title: 'Morning Sun' });
    expect(update).not.toHaveProperty('has_chords');
    expect(update).not.toHaveProperty('has_melody');
  });

  it('edit does not read the other versions to compute the flags', async () => {
    render(<SongForm mode="edit" songId="s1" versionId="v1" initialData={formData('Anna Lee')} />);
    await hoisted.mutationFn!(formData('Anna Lee'));
    // updateVersionRow asks for the changed row's id; no select reads the other versions' content or media.
    const contentReads = hoisted.calls.filter(
      (c) => c.table === 'song_versions' && c.op === 'select' && String(c.args[0] ?? '').includes('content_chordpro')
    );
    expect(contentReads).toEqual([]);
  });
});
