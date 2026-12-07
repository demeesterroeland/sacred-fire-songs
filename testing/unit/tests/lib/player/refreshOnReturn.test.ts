// Story 4.6.11 (#849): returning to the tab refreshes the list, without a burst of requests.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { QueryClient, QueryObserver, focusManager } from '@tanstack/react-query';
import { refetchSongRecordingsOnReturn } from '@/lib/player/refreshOnReturn';

const key = ['song-recordings', 'v1'];
let stop = () => {};

function open(loadedAgoMs: number) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 0 } } });
  client.mount();
  client.setQueryData(key, ['Take 1'], { updatedAt: Date.now() - loadedAgoMs });
  const fetchList = vi.fn(async () => [] as string[]);
  const unsubscribe = new QueryObserver(client, { queryKey: key, queryFn: fetchList, refetchOnWindowFocus: refetchSongRecordingsOnReturn }).subscribe(() => {});
  stop = () => {
    unsubscribe();
    client.unmount();
    client.clear();
  };
  return { client, fetchList };
}

const comeBack = async () => {
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  await new Promise((resolve) => setTimeout(resolve, 0));
};

afterEach(() => {
  stop();
  focusManager.setFocused(undefined);
});

describe('returning to the tab', () => {
  it('loads the list again even when it is younger than the usual minute', async () => {
    const { client, fetchList } = open(10_000);
    await comeBack();
    expect(fetchList).toHaveBeenCalledTimes(1);
    expect(client.getQueryData(key)).toEqual([]);
  });

  it('asks once when someone switches back and forth quickly', async () => {
    const { fetchList } = open(10_000);
    await comeBack();
    await comeBack();
    await comeBack();
    expect(fetchList).toHaveBeenCalledTimes(1);
  });

  it('does not ask again for a list that was just loaded', async () => {
    const { fetchList } = open(1_000);
    await comeBack();
    expect(fetchList).not.toHaveBeenCalled();
  });
});
