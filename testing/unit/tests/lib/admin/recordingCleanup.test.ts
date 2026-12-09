import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanupLimit, runRecordingCleanup } from '@/lib/admin/recordingCleanup';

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

describe('runRecordingCleanup with a limit', () => {
  it('removes the files without a recording from the recordings bucket only', async () => {
    leftBehind(['a/1.webm', 'b/2.webm']);

    await expect(runRecordingCleanup(admin, 2)).resolves.toMatchObject({ leftoverFiles: 2, removed: 2, overLimit: false });
    expect(rpc).toHaveBeenCalledWith('fn_check_recording_files', { p_limit: 2 });
    expect(from.mock.calls).toEqual([['rehearsals']]);
    expect(remove.mock.calls).toEqual([[['a/1.webm', 'b/2.webm']]]);
  });

  it('removes nothing at all when there are more files than the limit', async () => {
    leftBehind(['a/1.webm', 'b/2.webm'], 3);

    await expect(runRecordingCleanup(admin, 2)).resolves.toMatchObject({ leftoverFiles: 3, removed: 0, overLimit: true });
    expect(remove).not.toHaveBeenCalled();
  });

  it('does not call the storage when there is nothing to remove', async () => {
    leftBehind([]);
    await expect(runRecordingCleanup(admin, 2)).resolves.toMatchObject({ removed: 0, overLimit: false });
    expect(remove).not.toHaveBeenCalled();
  });

  it('counts only the files the storage says it removed', async () => {
    leftBehind(['a/1.webm', 'b/2.webm']);
    remove.mockResolvedValue({ data: [{ name: 'a/1.webm' }], error: null });
    await expect(runRecordingCleanup(admin, 2)).resolves.toMatchObject({ leftoverFiles: 2, removed: 1 });
  });

  it('removes a limit above 1000 files in parts the storage accepts', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const files = Array.from({ length: 2500 }, (_, n) => `a/${n}.webm`);
    leftBehind(files);

    await expect(runRecordingCleanup(admin, 5000)).resolves.toMatchObject({ leftoverFiles: 2500, removed: 2500 });
    expect(remove.mock.calls.map(([paths]) => paths.length)).toEqual([1000, 1000, 500]);
    info.mockRestore();
  });

  it('logs at most 100 removed files per line, so a line stays below the 16 KiB a log driver keeps whole', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    leftBehind(Array.from({ length: 250 }, (_, n) => `a/${n}.webm`));

    await runRecordingCleanup(admin, 1000);

    expect(info.mock.calls.map(([line]) => (line as string).match(/removed (\d+) files/)?.[1])).toEqual(['100', '100', '50']);
    info.mockRestore();
  });

  it('writes every removed file to the server log, so a removal can be traced', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    leftBehind(['a/1.webm', 'b/2.webm']);
    remove.mockResolvedValue({ data: [{ name: 'a/1.webm' }], error: null });

    await runRecordingCleanup(admin, 2);

    expect(info.mock.calls).toEqual([['[recordingCleanup] removed 1 file: ["a/1.webm"]']]);
    info.mockRestore();
  });

  it('writes the removed files on one log line, so a log collector keeps the whole list', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    leftBehind(['a/1.webm', 'b/2.webm']);

    await runRecordingCleanup(admin, 2);

    expect(info.mock.calls).toEqual([['[recordingCleanup] removed 2 files: ["a/1.webm","b/2.webm"]']]);
    info.mockRestore();
  });

  it('fails when the storage fails', async () => {
    leftBehind(['a/1.webm']);
    remove.mockResolvedValue({ data: null, error: { message: 'storage is down' } });
    await expect(runRecordingCleanup(admin, 2)).rejects.toThrow('storage is down');
  });
});

describe('cleanupLimit', () => {
  it.each([
    [undefined, 0],
    ['', 0],
    ['0', 0],
    ['-5', 0],
    ['2.5', 0],
    ['many', 0],
    ['50 files', 0],
    [' 50 ', 50],
    ['1000', 1000],
    ['5000', 5000],
    ['100000', 100000],
    ['999999', 100000],
  ])('RECORDING_CLEANUP_MAX=%s removes at most %i files', (value, limit) => {
    expect(cleanupLimit({ RECORDING_CLEANUP_MAX: value })).toBe(limit);
  });
});
