import { describe, expect, it } from 'vitest';
import { config } from '@/proxy';

/**
 * The proxy must run for pages, server actions and API calls, also when the path ends in an image extension
 * (`/songs/x.png` is the `/songs/[id]` page, `/supabase-api/…/user%3Fx=.png` an API call): the suspension and
 * forced-password checks live there (Story 3.6.10, #719). Only real static files skip it.
 */
const source = config.matcher[0];
const runsFor = (pathname: string) => new RegExp(`^${source}$`).test(pathname);

describe('proxy matcher', () => {
  it('skips real static files', () => {
    for (const path of [
      '/_next/static/chunks/app.js',
      '/_next/image',
      '/favicon.ico',
      '/favicon.svg',
      '/manifest.webmanifest',
      '/sw.js',
      '/offline.html',
      '/icons/icon-192.png',
      '/icons/icon.svg',
      '/images/feedback/step-1.webp',
      '/images/feedback/nested/deeper/shot.jpg',
      '/next.svg',
    ]) {
      expect(runsFor(path), path).toBe(false);
    }
  });

  it('runs for pages and API paths, also when they end in an image extension', () => {
    for (const path of [
      '/',
      '/songs',
      '/songs/abc',
      '/songs/x.png',
      '/library/playlists/x.svg',
      '/auth/update-password/submit',
      '/supabase-api/auth/v1/user%3Fx=.png',
      '/supabase-api/storage/v1/object/public/avatars/me.png',
      '/icons',
      '/imagesx/a.png',
      '/songs/icons/a.png',
    ]) {
      expect(runsFor(path), path).toBe(true);
    }
  });
});
