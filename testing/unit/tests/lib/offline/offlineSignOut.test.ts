// @vitest-environment jsdom
// Story 4.3.7 (#363): signing out while offline ends the session on this device without the network, checks that it
// is really gone, and only then wipes the saved library. Nothing is claimed that did not happen (L2).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { signOutThisDevice, signOutThisDeviceInBrowser, type OfflineSignOutDeps, type OfflineSignOutResult } from '@/lib/offline/offlineSignOut';

const AUTH_COOKIE = 'sb-auth-token.0=base64-abc';
const deps = (over: Partial<OfflineSignOutDeps> = {}) => {
  let cookies = `theme=dark; ${AUTH_COOKIE}`;
  const made: OfflineSignOutDeps = {
    signOut: vi.fn(async () => { cookies = 'theme=dark'; return { error: null }; }),
    cookies: () => cookies,
    removeSession: vi.fn(),
    wipe: vi.fn(async () => undefined),
    ...over,
  };
  return made;
};

afterEach(() => vi.useRealTimers());

describe('signOutThisDevice', () => {
  it('signs out with scope local, then wipes the library', async () => {
    const d = deps();
    const result = await signOutThisDevice(d);
    expect(d.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(d.wipe).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ signedOut: true, libraryWiped: true });
  });

  it('counts as signed out when the revoke request fails but the session is gone from the device', async () => {
    let cookies = AUTH_COOKIE;
    const d = deps({
      cookies: () => cookies,
      signOut: vi.fn(async () => { cookies = ''; return { error: { message: 'Failed to fetch' } }; }),
    });
    expect(await signOutThisDevice(d)).toEqual({ signedOut: true, libraryWiped: true });
  });

  it('counts as signed out when signOut throws after it removed the session', async () => {
    let cookies = AUTH_COOKIE;
    const d = deps({
      cookies: () => cookies,
      signOut: vi.fn(async () => { cookies = ''; throw new TypeError('Failed to fetch'); }),
    });
    expect(await signOutThisDevice(d)).toEqual({ signedOut: true, libraryWiped: true });
  });

  it('says it did not sign out, and keeps the library, while the session cookie is still there', async () => {
    const d = deps({ cookies: () => AUTH_COOKIE, signOut: vi.fn(async () => ({ error: null })) });
    const result = await signOutThisDevice(d);
    expect(result).toEqual({ signedOut: false, libraryWiped: false });
    expect(d.wipe).not.toHaveBeenCalled();
  });

  it('says the library was not wiped when the wipe fails, but still reports the sign-out', async () => {
    const d = deps({ wipe: vi.fn(async () => { throw new Error('IndexedDB blocked'); }) });
    expect(await signOutThisDevice(d)).toEqual({ signedOut: true, libraryWiped: false });
  });

  it('does not keep the person waiting when the server never answers the revoke request', async () => {
    vi.useFakeTimers();
    let cookies = AUTH_COOKIE;
    const d = deps({
      cookies: () => cookies,
      signOut: vi.fn(() => { cookies = ''; return new Promise<never>(() => undefined); }),
    });
    let result: unknown;
    void signOutThisDevice(d).then((value) => (result = value));
    await vi.advanceTimersByTimeAsync(5000);
    expect(result).toEqual({ signedOut: true, libraryWiped: true });
  });

  // With an expired token the Supabase client first tries to refresh it, for up to 30 seconds without a connection,
  // and only then removes the session.
  it('removes the session itself when the client has not done so in time', async () => {
    vi.useFakeTimers();
    document.cookie = 'sb-auth-token.0=base64-abc; path=/';
    document.cookie = 'sb-auth-token.1=def; path=/';
    document.cookie = 'theme=dark; path=/';
    let result: OfflineSignOutResult | undefined;
    void signOutThisDeviceInBrowser(() => new Promise<never>(() => undefined)).then((value) => (result = value));
    await vi.advanceTimersByTimeAsync(5000);
    expect(document.cookie).toBe('theme=dark');
    await vi.waitFor(() => expect(result?.signedOut).toBe(true));
  });
});
