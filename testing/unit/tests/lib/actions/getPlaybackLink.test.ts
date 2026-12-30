// @vitest-environment node
// Story 4.6.11 (#849), review finding 1: "no longer available" is only said when storage refused
// the viewer, not a request that went out as a guest because the session could not be refreshed.
// The real supabase-js client is used; only the network is faked.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { getPlaybackLink } from '@/lib/actions/rehearsal';

const holder = vi.hoisted(() => ({ client: null as unknown }));
vi.mock('@/lib/actions/notifications', () => ({ sendRecordingShareEmail: vi.fn() }));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => holder.client }));

const KEY = 'sb-test-auth';
const NOT_FOUND = { statusCode: '404', error: 'not_found', message: 'Object not found' };
let online = true;
let signedWith: string[] = [];
let signAnswer: () => Response;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const fakeFetch = async (input: unknown, init?: RequestInit) => {
  const url = String(input);
  if (!online) throw new TypeError('fetch failed');
  if (url.includes('/auth/v1/token')) return json({ message: 'unused' }, 500);
  signedWith.push(new Headers(init?.headers).get('authorization') ?? '');
  return signAnswer();
};

/** A client whose stored session (when there is one) has an expired access token. */
function client(signedIn: boolean) {
  const store = new Map<string, string>();
  if (signedIn) {
    store.set(KEY, JSON.stringify({
      access_token: 'old', refresh_token: 'refresh', token_type: 'bearer',
      expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) - 60, user: { id: 'me' },
    }));
  }
  holder.client = createClient('http://supabase.test', 'anon-key', {
    global: { fetch: fakeFetch as typeof fetch },
    auth: {
      storageKey: KEY,
      autoRefreshToken: false,
      storage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
    },
  });
}

const ask = async () => {
  const answer = getPlaybackLink('other/take.webm', false);
  await vi.advanceTimersByTimeAsync(40_000);
  return answer;
};

beforeEach(() => {
  vi.useFakeTimers();
  online = true;
  signedWith = [];
  signAnswer = () => json(NOT_FOUND, 400);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => vi.useRealTimers());

describe('getPlaybackLink with a session that cannot be refreshed', () => {
  it('is unreachable, offline and also after the connection is back, and never asks as a guest', async () => {
    client(true);
    online = false;
    await expect(ask()).resolves.toEqual({ status: 'unreachable' });
    online = true;
    await expect(ask()).resolves.toEqual({ status: 'unreachable' });
    expect(signedWith).not.toContain('Bearer anon-key');
  });

  it('a guest without any session still gets a link', async () => {
    client(false);
    signAnswer = () => json({ signedURL: '/object/sign/rehearsals/other/take.webm?token=t' }, 200);
    await expect(ask()).resolves.toMatchObject({ status: 'ok' });
    expect(signedWith).toEqual(['Bearer anon-key']);
  });

  it('a guest is refused by storage’s own "not found"', async () => {
    client(false);
    await expect(ask()).resolves.toEqual({ status: 'denied' });
  });
});
