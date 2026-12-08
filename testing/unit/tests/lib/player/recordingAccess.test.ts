import { describe, it, expect, vi } from 'vitest';
import {
  OTHERS_LINK_SECONDS,
  OWNER_LINK_SECONDS,
  linkSeconds,
  requestRecordingLink,
} from '@/lib/player/recordingAccess';

// Story 4.6.11 (#849): access is asked at the moment of play, under the viewer's own rights.
// The error shapes below are the ones Supabase Storage really returns.

const refused = { name: 'StorageApiError', status: 400, statusCode: '404', message: 'Object not found' };

describe('linkSeconds', () => {
  it('gives others a much shorter link than the owner', () => {
    expect(linkSeconds(true)).toBe(OWNER_LINK_SECONDS);
    expect(linkSeconds(false)).toBe(OTHERS_LINK_SECONDS);
    expect(OWNER_LINK_SECONDS).toBe(3600);
    expect(OTHERS_LINK_SECONDS).toBe(300);
  });
});

describe('requestRecordingLink', () => {
  it('returns the signed link and when it expires', async () => {
    const sign = vi.fn(async () => ({ data: { signedUrl: 'https://audio.test/a' }, error: null }));
    const result = await requestRecordingLink(sign, 'o/a.webm', 300, { now: () => 1_000 });
    expect(sign).toHaveBeenCalledWith('o/a.webm', 300);
    expect(result).toEqual({ status: 'ok', url: 'https://audio.test/a', expiresAt: 301_000 });
  });

  it('reads the storage refusal as "no longer allowed"', async () => {
    const result = await requestRecordingLink(async () => ({ data: null, error: refused }), 'o/a.webm', 300);
    expect(result).toEqual({ status: 'denied' });
  });

  it.each([
    ['a failed fetch', { name: 'StorageUnknownError', message: 'fetch failed' }],
    ['a proxy error', { name: 'StorageApiError', status: 500, statusCode: '500', message: 'Supabase API proxy error' }],
    ['an expired session token', { name: 'StorageApiError', status: 400, statusCode: '403', message: '"exp" claim timestamp check failed' }],
  ])('reads %s as unreachable, never as refused', async (_label, error) => {
    const result = await requestRecordingLink(async () => ({ data: null, error }), 'o/a.webm', 300);
    expect(result).toEqual({ status: 'unreachable' });
  });

  it('reads a thrown error as unreachable', async () => {
    const result = await requestRecordingLink(async () => { throw new TypeError('Failed to fetch'); }, 'o/a.webm', 300);
    expect(result).toEqual({ status: 'unreachable' });
  });

  it('gives up on a request that never answers', async () => {
    const result = await requestRecordingLink(() => new Promise(() => {}), 'o/a.webm', 300, { timeoutMs: 5 });
    expect(result).toEqual({ status: 'unreachable' });
  });
});

describe('only storage’s own "not found" is a refusal', () => {
  it.each([
    // What the real storage client makes of a plain-text 404, for example from a reverse proxy.
    ['a plain 404 from a proxy', { name: 'StorageApiError', status: 404, statusCode: '404', message: 'Not Found' }],
    ['a 404 about something else', { name: 'StorageApiError', status: 404, statusCode: '404', message: 'Bucket not found' }],
  ])('%s is unreachable', async (_label, error) => {
    await expect(requestRecordingLink(async () => ({ data: null, error }), 'o/a.webm', 300)).resolves.toEqual({ status: 'unreachable' });
  });
});
