// #962: browsers of guests read the song list and the filter counts from these routes (the server cache), not from the
// database through the Supabase proxy. Same body for every guest.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ getGuestSongs: vi.fn(), getPublicSongCounts: vi.fn() }));
vi.mock('@/lib/songs/guestSongs', () => h);

import { GET as getSongs } from '@/app/api/songs/public/route';
import { GET as getCounts } from '@/app/api/songs/public/counts/route';

const req = (path: string, cookie?: string) =>
  new Request(`http://localhost${path}`, { headers: cookie ? { cookie } : {} });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  h.getGuestSongs.mockResolvedValue([{ id: 'a', title: 'A' }]);
  h.getPublicSongCounts.mockResolvedValue({ total: 10, chords: 4, melody: 2 });
});

describe('GET /api/songs/public', () => {
  it('returns the cached public list and lets browsers and a CDN keep it for a short while', async () => {
    const res = await getSongs(req('/api/songs/public'));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual([{ id: 'a', title: 'A' }]);
    expect(res.headers.get('cache-control')).toMatch(/public/);
    expect(res.headers.get('cache-control')).toMatch(/s-maxage=\d+/);
  });

  it('keeps the browser and CDN window short: the server cache does the heavy lifting, an edit must show quickly', async () => {
    const res = await getSongs(req('/api/songs/public'));
    const header = res.headers.get('cache-control') ?? '';
    const seconds = (name: string) => Number(new RegExp(`${name}=(\\d+)`).exec(header)?.[1]);
    expect(seconds('max-age')).toBeLessThanOrEqual(30);
    expect(seconds('s-maxage')).toBeLessThanOrEqual(60);
    expect(seconds('stale-while-revalidate')).toBeLessThanOrEqual(60);
  });

  it('answers a request with a session cookie on the counts route privately too', async () => {
    const res = await getCounts(req('/api/songs/public/counts', 'sb-auth-token=abc'));
    expect(res.headers.get('cache-control')).toBe('private, no-store');
  });

  it('is never kept by a shared cache when the request carries a session (it may come with a refreshed cookie)', async () => {
    const res = await getSongs(req('/api/songs/public', 'sb-auth-token=abc; theme=dark'));
    expect(res.headers.get('cache-control')).toBe('private, no-store');
  });

  it('answers 500 without caching when the list cannot be read', async () => {
    h.getGuestSongs.mockRejectedValue(new Error('db down'));
    const res = await getSongs(req('/api/songs/public'));
    expect(res.status).toBe(500);
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});

describe('GET /api/songs/public/counts', () => {
  it('returns the chords and melody counts of the public songs', async () => {
    const res = await getCounts(req('/api/songs/public/counts'));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ total: 10, chords: 4, melody: 2 });
    expect(res.headers.get('cache-control')).toMatch(/s-maxage=\d+/);
  });

  it('answers 500 without caching when the counts cannot be read', async () => {
    h.getPublicSongCounts.mockRejectedValue(new Error('db down'));
    const res = await getCounts(req('/api/songs/public/counts'));
    expect(res.status).toBe(500);
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});
