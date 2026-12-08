import { beforeEach, describe, expect, it, vi } from 'vitest';
import { runRecordingCleanup } from '@/lib/admin/recordingCleanup';

// Story 7.1.14 (#753): which files count as left behind is decided in the database (recording-cleanup.feature).

const rpc = vi.fn();
const remove = vi.fn();
const from = vi.fn(() => ({ remove }));
const admin = { rpc, storage: { from } } as unknown as Parameters<typeof runRecordingCleanup>[0];

const leftBehind = (files: string[], count = files.length) =>
  rpc.mockResolvedValue({ data: { files, file_count: count, bytes: count * 1000, recordings_without_file: 3 }, error: null });

beforeEach(() => {
  vi.clearAllMocks();
  remove.mockImplementation(async (paths: string[]) => ({ data: paths.map((name) => ({ name })), error: null }));
});

describe('runRecordingCleanup without a limit', () => {
  it('only reports: the numbers, no file names, and nothing is removed', async () => {
    leftBehind(['a/1.webm', 'b/2.webm']);

    await expect(runRecordingCleanup(admin, 0)).resolves.toEqual({
      leftoverFiles: 2,
      leftoverBytes: 2000,
      recordingsWithoutFile: 3,
      removed: 0,
      overLimit: false,
    });
    expect(from).not.toHaveBeenCalled();
  });

  it('fails when the check fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'no database' } });
    await expect(runRecordingCleanup(admin, 0)).rejects.toThrow('no database');
  });
});
