import { revalidateSongCatalog } from '@/app/actions/revalidateSongCatalog';

/**
 * #962: call after a browser edit of a song, a version or a category. The server then drops the cached guest song list,
 * so guests see the edit at once instead of after the cache's time to live. Never throws: the edit itself is saved.
 */
export async function notifySongCatalogChanged(): Promise<void> {
  try {
    await revalidateSongCatalog();
  } catch (error) {
    console.error('Could not expire the guest song cache:', error);
  }
}
