import { describe, expect, it } from 'vitest';
import { removeUserFiles, type StorageClient } from '@/lib/admin/userFiles';

const USER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const OTHER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';

/** Storage in memory: `list` shows one folder level per page, like the real API (a folder has no id). */
function fakeStorage(files: Record<string, string[]>, fail: { list?: boolean; remove?: boolean } = {}) {
  const store = new Map(Object.entries(files).map(([bucket, paths]) => [bucket, new Set(paths)]));
  const client = {
    from(bucket: string) {
      const paths = store.get(bucket) ?? new Set<string>();
      return {
        async list(folder: string, { limit, offset }: { limit: number; offset: number }) {
          if (fail.list) return { data: null, error: { message: 'list failed' } };
          const entries = new Map<string, string | null>();
          for (const path of [...paths].sort()) {
            if (!path.startsWith(`${folder}/`)) continue;
            const [name, ...rest] = path.slice(folder.length + 1).split('/');
            entries.set(name, rest.length > 0 ? null : path);
          }
          const data = [...entries].map(([name, id]) => ({ name, id })).slice(offset, offset + limit);
          return { data, error: null };
        },
        async remove(batch: string[]) {
          if (fail.remove) return { data: null, error: { message: 'remove failed' } };
          if (batch.length > 1000) throw new Error('too many paths');
          batch.forEach((path) => paths.delete(path));
          return { data: [], error: null };
        },
      };
    },
  } as unknown as StorageClient;
  const left = () => Object.fromEntries([...store].map(([bucket, paths]) => [bucket, [...paths]]));
  return { client, left };
}

describe('removeUserFiles', () => {
  it('removes every file of the person in both buckets, also in subfolders, and nothing of anybody else', async () => {
    const { client, left } = fakeStorage({
      rehearsals: [`${USER}/a.webm`, `${USER}/song/b.webm`, `${USER}/song/deep/c.webm`, `${OTHER}/a.webm`],
      avatars: [`${USER}/me.png`, `${OTHER}/${USER}/trick.png`],
    });
    await expect(removeUserFiles(client, USER)).resolves.toBe(4);
    expect(left()).toEqual({ rehearsals: [`${OTHER}/a.webm`], avatars: [`${OTHER}/${USER}/trick.png`] });
  });

  it('removes more files than fit on one page', async () => {
    const { client, left } = fakeStorage({
      rehearsals: Array.from({ length: 2300 }, (_, i) => `${USER}/${String(i).padStart(4, '0')}.webm`),
    });
    await expect(removeUserFiles(client, USER)).resolves.toBe(2300);
    expect(left().rehearsals).toEqual([]);
  });

  it('does nothing, without an error, when there are no files', async () => {
    const { client } = fakeStorage({});
    await expect(removeUserFiles(client, USER)).resolves.toBe(0);
  });

  it.each(['', '/', '..', `${USER}/..`, 'avatars'])('refuses %j, which is no user id', async (id) => {
    const { client, left } = fakeStorage({ rehearsals: [`${OTHER}/a.webm`] });
    await expect(removeUserFiles(client, id)).rejects.toThrow('user id');
    expect(left().rehearsals).toHaveLength(1);
  });

  it.each(['list', 'remove'] as const)('throws when %s fails, so the account is not deleted yet', async (step) => {
    const { client } = fakeStorage({ rehearsals: [`${USER}/a.webm`] }, { [step]: true });
    await expect(removeUserFiles(client, USER)).rejects.toThrow(`${step} failed`);
  });
});
