import { describe, it, expect, vi, beforeEach } from 'vitest';
import { deleteUserRecording } from '@/lib/actions/rehearsal';

// Story 7.1.14 (#753): the recording goes first, then the file the database had stored for it.

const OWNER = 'user-owner';
const STORED_PATH = `${OWNER}/version-1/stored.webm`;

const steps: string[] = [];
const mockGetUser = vi.fn();
const deleteResult = vi.fn();
const filters = vi.fn();
const selected = vi.fn();
const removeFiles = vi.fn();

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: { getUser: mockGetUser },
    from: (table: string) => {
      const chain = (kind: 'read' | 'delete') => {
        const builder = {
          eq: (column: string, value: string) => {
            if (kind === 'delete') filters(column, value);
            return builder;
          },
          select: (columns?: string) => {
            if (kind === 'delete') selected(columns);
            return builder;
          },
          maybeSingle: async () => {
            if (kind === 'read') return { data: { user_id: OWNER, storage_path: STORED_PATH }, error: null };
            steps.push(`delete ${table}`);
            return deleteResult();
          },
          // A delete that is awaited without reading the row back.
          then: (resolve: (value: unknown) => void) => {
            steps.push(`delete ${table}`);
            resolve(deleteResult());
          },
        };
        return builder;
      };
      return { select: () => chain('read'), delete: () => chain('delete') };
    },
    storage: {
      from: (bucket: string) => ({
        remove: async (paths: string[]) => {
          steps.push(`remove ${bucket}`);
          return removeFiles(paths);
        },
      }),
    },
  }),
}));

describe('deleteUserRecording', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    steps.length = 0;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetUser.mockResolvedValue({ data: { user: { id: OWNER } } });
    deleteResult.mockReturnValue({ data: { storage_path: STORED_PATH }, error: null });
    removeFiles.mockReturnValue({ data: [], error: null });
  });

  it("deletes the member's own recording first and then the file stored with it", async () => {
    expect(await deleteUserRecording('rec-1')).toBe(true);

    expect(steps).toEqual(['delete user_recordings', 'remove rehearsals']);
    expect(filters.mock.calls).toEqual([['id', 'rec-1'], ['user_id', OWNER]]);
    // Only this column: members have no right to read every column of the table.
    expect(selected.mock.calls).toEqual([['storage_path']]);
    expect(removeFiles).toHaveBeenCalledWith([STORED_PATH]);
  });

  it('keeps the file when the recording could not be deleted', async () => {
    deleteResult.mockReturnValue({ data: null, error: { message: 'refused' } });

    expect(await deleteUserRecording('rec-1')).toBe(false);
    expect(removeFiles).not.toHaveBeenCalled();
  });

  it("keeps the file when no recording of the member was deleted (someone else's, or already gone)", async () => {
    deleteResult.mockReturnValue({ data: null, error: null });

    expect(await deleteUserRecording('rec-1')).toBe(false);
    expect(removeFiles).not.toHaveBeenCalled();
  });

  it('counts as deleted when only the file could not be removed, and logs it', async () => {
    removeFiles.mockReturnValue({ data: null, error: { message: 'storage is down' } });

    expect(await deleteUserRecording('rec-1')).toBe(true);
    expect(console.error).toHaveBeenCalled();
  });

  it('does nothing for a guest', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    expect(await deleteUserRecording('rec-1')).toBe(false);
    expect(steps).toEqual([]);
  });
});
