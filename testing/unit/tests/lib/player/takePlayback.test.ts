import { describe, it, expect, vi } from 'vitest';
import { createTakePlayback, type PlayableTake, type TakePlaybackDeps } from '@/lib/player/takePlayback';
import type { RecordingLink } from '@/lib/player/recordingAccess';
import { FakeTakeElement } from '../../../../bdd/support/fakeTakeElement';

// Story 4.6.11 (#849): making a recording private takes effect immediately.

const granted = (url: string, expiresAt = 300_000): RecordingLink => ({ status: 'ok', url, expiresAt });

function setup(take: Partial<PlayableTake> = {}, answers: RecordingLink[] = [granted('link-1')]) {
  const element = new FakeTakeElement();
  const clock = { now: 0, online: true };
  const queue = [...answers];
  const requestLink = vi.fn(async () => queue.shift() ?? ({ status: 'unreachable' } as RecordingLink));
  const deps: TakePlaybackDeps = {
    requestLink,
    isOnline: () => clock.online,
    now: () => clock.now,
    onDenied: vi.fn(),
    onUnreachable: vi.fn(),
  };
  const playback = createTakePlayback(
    { id: 't1', isOwner: false, path: 'o/t1.webm', url: 'list-link', expiresAt: 300_000, ...take },
    element,
    deps,
  );
  return { element, playback, deps, requestLink, clock };
}

describe('play of somebody else’s take', () => {
  it('asks for access first and plays the link it got, not the one from the list', async () => {
    const { element, playback, requestLink } = setup();
    await expect(playback.start()).resolves.toBe('started');
    expect(requestLink).toHaveBeenCalledWith('o/t1.webm', false);
    expect(element.src).toBe('link-1');
    expect(element.paused).toBe(false);
    expect(element.log).not.toContain('src list-link');
  });

  it('does not play when access is refused, and says so', async () => {
    const { element, playback, deps } = setup({}, [{ status: 'denied' }]);
    await expect(playback.start()).resolves.toBe('denied');
    expect(element.log).not.toContain('play');
    expect(deps.onDenied).toHaveBeenCalledTimes(1);
  });

  it('asks again on every play press, so audio that was already loaded stops being offered', async () => {
    const { element, playback, deps, requestLink } = setup({}, [granted('link-1'), { status: 'denied' }]);
    await playback.start();
    element.loaded();
    playback.pause();
    element.log = [];
    await expect(playback.start()).resolves.toBe('denied');
    expect(requestLink).toHaveBeenCalledTimes(2);
    expect(element.log).not.toContain('play');
    expect(deps.onDenied).toHaveBeenCalledTimes(1);
  });

  it('keeps the loaded audio and position when access is still there', async () => {
    const { element, playback } = setup({}, [granted('link-1'), granted('link-2')]);
    await playback.start();
    element.loaded();
    element.currentTime = 42;
    playback.pause();
    await playback.start();
    expect(element.src).toBe('link-1');
    expect(element.currentTime).toBe(42);
    expect(element.paused).toBe(false);
  });
});
