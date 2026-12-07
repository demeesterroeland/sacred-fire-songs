// Chore 10.1.16 (#799): the playlist actions refuse an invalid title or description before they touch the database (L2).
import { beforeEach, describe, expect, it, vi } from 'vitest';

const createClient = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/server', () => ({ createClient }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

import { createPlaylist, renamePlaylist, updatePlaylistDescription } from '@/app/actions/playlistActions';

const ID = '550e8400-e29b-41d4-a716-446655440000';

beforeEach(() => {
  createClient.mockReset();
  createClient.mockRejectedValue(new Error('the database was reached'));
});

describe('invalid playlist input', () => {
  it.each([
    ['a blank title', '   ', 'Title required'],
    ['a title of 201 characters', 'a'.repeat(201), 'Title too long'],
  ])('%s is refused on create and on rename', async (_name, title, error) => {
    expect(await createPlaylist(title)).toEqual({ error });
    expect(await renamePlaylist(ID, title)).toEqual({ error });
  });

  it('a description of 2001 characters is refused', async () => {
    expect(await updatePlaylistDescription(ID, 'd'.repeat(2001))).toEqual({ error: 'Description too long' });
  });
});
