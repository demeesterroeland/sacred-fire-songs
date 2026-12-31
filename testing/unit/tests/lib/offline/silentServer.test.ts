/**
 * A tap inside the app while the server is silent (Story 4.3.5, #361). Next.js then waits without a limit and the
 * service worker does not see it as a page navigation, so the app itself opens the address again after 5 seconds.
 */
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SERVER_LIMIT_MS, watchNavigation, type NavigationWindow } from '@/lib/offline/silentServer';

let here: string;
let mayOpen: boolean;
let page: NavigationWindow;

beforeEach(() => {
  vi.useFakeTimers();
  here = 'https://app.test/songs';
  mayOpen = true;
  page = {
    currentUrl: () => here,
    reportSilentServer: vi.fn(async () => mayOpen),
    open: vi.fn(),
  };
});
afterEach(() => {
  vi.useRealTimers();
});

describe('watching a tap inside the app', () => {
  it('opens the address again when nothing has happened after 5 seconds, not earlier', async () => {
    watchNavigation('/songs/abc?version=2', 'push', page);
    await vi.advanceTimersByTimeAsync(SERVER_LIMIT_MS - 1);
    expect(page.reportSilentServer).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(page.reportSilentServer).toHaveBeenCalledWith('https://app.test/songs/abc?version=2');
    expect(page.open).toHaveBeenCalledWith('https://app.test/songs/abc?version=2');
  });

  it('does nothing when the page has arrived', async () => {
    watchNavigation('/songs/abc', 'push', page);
    here = 'https://app.test/songs/abc';
    await vi.advanceTimersByTimeAsync(SERVER_LIMIT_MS * 2);
    expect(page.reportSilentServer).not.toHaveBeenCalled();
  });

  it('keeps waiting when there is no stored library', async () => {
    mayOpen = false;
    watchNavigation('/songs/abc', 'push', page);
    await vi.advanceTimersByTimeAsync(SERVER_LIMIT_MS * 2);
    expect(page.reportSilentServer).toHaveBeenCalledTimes(1);
    expect(page.open).not.toHaveBeenCalled();
  });

  it('does not leave when the page arrives while the service worker is asked', async () => {
    page.reportSilentServer = async () => {
      here = 'https://app.test/songs/abc';
      return true;
    };
    watchNavigation('/songs/abc', 'push', page);
    await vi.advanceTimersByTimeAsync(SERVER_LIMIT_MS);
    expect(page.open).not.toHaveBeenCalled();
  });

  it('counts from the last tap', async () => {
    watchNavigation('/songs/abc', 'push', page);
    await vi.advanceTimersByTimeAsync(3000);
    watchNavigation('/songs/def', 'push', page);
    await vi.advanceTimersByTimeAsync(3000);
    expect(page.open).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2000);
    expect(page.open).toHaveBeenCalledExactlyOnceWith('https://app.test/songs/def');
  });

  it.each([
    ['back and forward', '/songs/abc', 'traverse' as const],
    ['a filter on the same page', '/songs?category=x', 'replace' as const],
    ['another site', 'https://other.test/', 'push' as const],
  ])('leaves %s alone', async (_what, url, type) => {
    watchNavigation(url, type, page);
    await vi.advanceTimersByTimeAsync(SERVER_LIMIT_MS * 2);
    expect(page.reportSilentServer).not.toHaveBeenCalled();
  });
});

it('has the same limit as public/sw.js', () => {
  expect(readFileSync('public/sw.js', 'utf8')).toContain(`const SERVER_LIMIT_MS = ${SERVER_LIMIT_MS};`);
});
