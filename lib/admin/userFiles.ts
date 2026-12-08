import type { SupabaseClient } from '@supabase/supabase-js';
import { isUuid } from '@/lib/validation/uuid';

/**
 * Remove all files of one user (Story 3.6.14, #912). Files live in `<user id>/…` of each bucket and only that user
 * can upload there (storage policies), so everything in the folder is theirs. Paths stored in the database are not
 * used: the client chooses them, so they could point at somebody else's file.
 */

export type StorageClient = Pick<SupabaseClient['storage'], 'from'>;

/** Every bucket in which users have a folder of their own. */
const USER_BUCKETS = ['rehearsals', 'avatars'] as const;

const PAGE = 1000;

type Bucket = ReturnType<StorageClient['from']>;

async function listFiles(bucket: Bucket, folder: string): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await bucket.list(folder, { limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw new Error(`Listing files failed: ${error.message}`);
    for (const entry of data) {
      const path = `${folder}/${entry.name}`;
      // A folder has no id.
      if (entry.id === null) files.push(...(await listFiles(bucket, path)));
      else files.push(path);
    }
    if (data.length < PAGE) return files;
  }
}

/** Returns the number of removed files. Throws when something fails; calling it again continues. */
export async function removeUserFiles(storage: StorageClient, userId: string): Promise<number> {
  if (!isUuid(userId)) throw new Error('Not a user id');
  let removed = 0;
  for (const name of USER_BUCKETS) {
    const bucket = storage.from(name);
    const files = await listFiles(bucket, userId);
    for (let i = 0; i < files.length; i += PAGE) {
      const batch = files.slice(i, i + PAGE);
      const { error } = await bucket.remove(batch);
      if (error) throw new Error(`Removing files failed: ${error.message}`);
      removed += batch.length;
    }
  }
  return removed;
}
