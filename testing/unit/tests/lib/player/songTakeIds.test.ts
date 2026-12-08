// Story 4.6.11 (#849): a refresh may take the playing take out of the list. It keeps playing,
// so its mini player stays (and leaving the page still stops it).
import { describe, it, expect } from 'vitest';
import { isMiniPlayerVisible, songTakeIds } from '@/lib/player/miniPlayer';

const playing = { id: 'gone', song_version_id: 'v1' };

describe('songTakeIds', () => {
  it('keeps the active take of this song after it left the list', () => {
    const ids = songTakeIds([{ id: 'a' }], playing, 'v1');
    expect(ids).toEqual(['a', 'gone']);
    expect(isMiniPlayerVisible({ mediaSessionStarted: false, activePlaybackId: 'gone', songRecordingIds: ids })).toBe(true);
  });

  it('ignores the active take of another song, and lists no take twice', () => {
    expect(songTakeIds([{ id: 'a' }], playing, 'v2')).toEqual(['a']);
    expect(songTakeIds([{ id: 'gone' }], playing, 'v1')).toEqual(['gone']);
    expect(songTakeIds([{ id: 'a' }], null, 'v1')).toEqual(['a']);
  });
});
