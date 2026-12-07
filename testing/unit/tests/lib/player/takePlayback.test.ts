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

describe('without a connection', () => {
  it('a network error is not a refusal: nothing is removed and the singer is told it could not load', async () => {
    const { element, playback, deps } = setup({}, [{ status: 'unreachable' }]);
    await expect(playback.start()).resolves.toBe('unreachable');
    expect(deps.onDenied).not.toHaveBeenCalled();
    expect(deps.onUnreachable).toHaveBeenCalledTimes(1);
    expect(element.log).not.toContain('play');
  });

  it('still plays audio that is already loaded when the check gets no answer', async () => {
    const { element, playback, deps } = setup({}, [granted('link-1'), { status: 'unreachable' }]);
    await playback.start();
    element.loaded();
    playback.pause();
    await expect(playback.start()).resolves.toBe('started');
    expect(element.paused).toBe(false);
    expect(deps.onUnreachable).not.toHaveBeenCalled();
  });

  it('plays loaded audio at once when the browser says it is offline', async () => {
    const { element, playback, requestLink, clock } = setup();
    await playback.start();
    element.loaded();
    playback.pause();
    clock.online = false;
    element.log = [];
    const outcome = playback.start();
    expect(element.log).toEqual(['play']);
    await expect(outcome).resolves.toBe('started');
    expect(requestLink).toHaveBeenCalledTimes(1);
  });
});

describe('play of one’s own take', () => {
  it('starts inside the tap, with the link from the list and no request', async () => {
    const { element, playback, requestLink } = setup({ isOwner: true });
    const outcome = playback.start();
    expect(element.log).toEqual(['src list-link', 'play']);
    await expect(outcome).resolves.toBe('started');
    expect(requestLink).not.toHaveBeenCalled();
  });

  it('asks for a new link only when the one from the list has expired', async () => {
    const { element, playback, requestLink, clock } = setup({ isOwner: true });
    clock.now = 300_000;
    await expect(playback.start()).resolves.toBe('started');
    expect(requestLink).toHaveBeenCalledWith('o/t1.webm', true);
    expect(element.src).toBe('link-1');
  });
});

describe('browsers that only allow audio started by a tap (iOS Safari)', () => {
  it('touches the new audio element inside the tap, before waiting for the check', async () => {
    const { element, playback } = setup();
    const outcome = playback.start();
    expect(element.log).toEqual(['load']);
    await outcome;
    expect(element.log).toEqual(['load', 'src link-1', 'play']);
  });

  it('does not reload an element that already has audio', async () => {
    const { element, playback } = setup({}, [granted('link-1'), granted('link-2')]);
    await playback.start();
    element.loaded();
    playback.pause();
    element.log = [];
    await playback.start();
    expect(element.log).toEqual(['play']);
  });

  it('when the browser blocks the delayed start, the next tap plays at once', async () => {
    const { element, playback, requestLink } = setup();
    element.blockPlay = true;
    await expect(playback.start()).resolves.toBe('blocked');
    element.log = [];
    const second = playback.start();
    expect(element.log).toEqual(['play']);
    await expect(second).resolves.toBe('started');
    expect(requestLink).toHaveBeenCalledTimes(1);
  });

  it('checks again when that next tap comes much later', async () => {
    const { element, playback, requestLink, clock } = setup({}, [granted('link-1'), { status: 'denied' }]);
    element.blockPlay = true;
    await playback.start();
    clock.now = 30_000;
    await expect(playback.start()).resolves.toBe('denied');
    expect(requestLink).toHaveBeenCalledTimes(2);
  });
});

describe('a start that is overtaken', () => {
  it('does not play when pause or another take came before the answer', async () => {
    const { element, playback } = setup();
    const outcome = playback.start();
    playback.pause();
    await expect(outcome).resolves.toBe('superseded');
    expect(element.log).not.toContain('play');
  });
});

describe('a link that expired', () => {
  const two = [granted('link-1', 300_000), granted('link-2', 700_000)];

  async function paused(answers: RecordingLink[] = two) {
    const ctx = setup({}, answers);
    await ctx.playback.start();
    ctx.element.loaded(20);
    ctx.element.currentTime = 15;
    ctx.playback.pause();
    ctx.clock.now = 400_000;
    return ctx;
  }

  it('is replaced when play is pressed after a long pause, and playback continues at the same position', async () => {
    const { element, playback } = await paused();
    await expect(playback.start()).resolves.toBe('started');
    expect(element.src).toBe('link-2');
    element.loaded(20);
    expect(element.currentTime).toBe(15);
  });

  it('is replaced when a paused take is moved past what is loaded, without starting to play', async () => {
    const { element, playback } = await paused();
    await playback.seek(90);
    expect(element.src).toBe('link-2');
    element.loaded(20);
    expect(element.currentTime).toBe(90);
    expect(element.paused).toBe(true);
  });

  it('is kept for a jump inside the loaded part', async () => {
    const { element, playback, requestLink } = await paused();
    await playback.seek(5);
    expect(element.currentTime).toBe(5);
    expect(requestLink).toHaveBeenCalledTimes(1);
  });

  it('is renewed once while a playing take is moved several times, ending at the last position', async () => {
    const { element, playback, requestLink, clock } = setup({}, two);
    await playback.start();
    element.loaded(20);
    clock.now = 400_000;
    await Promise.all([playback.seek(60), playback.seek(90)]);
    element.loaded(20);
    expect(requestLink).toHaveBeenCalledTimes(2);
    expect(element.currentTime).toBe(90);
    expect(element.paused).toBe(false);
  });

  it('is not replaced when the take became private meanwhile: it stops and says so', async () => {
    const { element, playback, deps } = await paused([granted('link-1'), { status: 'denied' }]);
    await playback.seek(90);
    expect(element.src).toBe('');
    expect(deps.onDenied).toHaveBeenCalledTimes(1);
  });
});

describe('the browser fails while the take is in use', () => {
  const two = [granted('link-1', 300_000), granted('link-2', 700_000)];

  async function playing(answers: RecordingLink[] = two) {
    const ctx = setup({}, answers);
    await ctx.playback.start();
    ctx.element.loaded(20);
    ctx.element.currentTime = 20;
    return ctx;
  }

  it('recovers by itself from an expired link and continues at the same position', async () => {
    const { element, playback, clock } = await playing();
    clock.now = 400_000;
    element.error = { code: 2 };
    await playback.recover();
    expect(element.src).toBe('link-2');
    element.loaded(40);
    expect(element.currentTime).toBe(20);
    expect(element.paused).toBe(false);
  });

  it('tries only once at one position, so a broken file does not loop', async () => {
    const { element, playback, requestLink } = await playing([...two, granted('link-3')]);
    element.error = { code: 4 };
    await playback.recover();
    element.error = { code: 4 };
    await playback.recover();
    expect(requestLink).toHaveBeenCalledTimes(2);
  });

  it('leaves a file the browser cannot decode alone', async () => {
    const { element, playback, requestLink } = await playing();
    element.error = { code: 3 };
    await playback.recover();
    expect(requestLink).toHaveBeenCalledTimes(1);
  });

  it('renews when playback waits for data on an expired link, and not on a link that is still good', async () => {
    const { element, playback, requestLink, clock } = await playing();
    await playback.recover();
    expect(requestLink).toHaveBeenCalledTimes(1);
    clock.now = 400_000;
    await playback.recover();
    expect(element.src).toBe('link-2');
  });

  it('stops and says so when the take became private meanwhile', async () => {
    const { element, playback, deps } = await playing([granted('link-1'), { status: 'denied' }]);
    element.error = { code: 2 };
    await playback.recover();
    expect(deps.onDenied).toHaveBeenCalledTimes(1);
    expect(element.paused).toBe(true);
  });
});

describe('after a renewal that got no answer', () => {
  async function failedJump() {
    const ctx = setup({}, [granted('link-1'), { status: 'unreachable' }, granted('link-3', 900_000), granted('link-4', 900_000)]);
    await ctx.playback.start();
    ctx.element.loaded(20);
    ctx.element.currentTime = 10;
    ctx.playback.pause();
    ctx.clock.now = 400_000;
    await ctx.playback.seek(90);
    return ctx;
  }

  it('a later jump still works', async () => {
    const { element, playback } = await failedJump();
    await playback.seek(5);
    expect(element.currentTime).toBe(5);
  });

  it('stop forgets the position that was asked for', async () => {
    const { element, playback } = await failedJump();
    playback.stop();
    await playback.start();
    element.loaded(20);
    expect(element.src).toBe('link-3');
    expect(element.currentTime).toBe(0);
    expect(element.paused).toBe(false);
  });
});

describe('after a refusal', () => {
  it('the audio is unloaded, so nothing is left that a button could resume', async () => {
    const { element, playback } = setup({}, [granted('link-1'), { status: 'denied' }]);
    await playback.start();
    element.loaded();
    playback.pause();
    await playback.start();
    expect(element.src).toBe('');
    expect(element.buffered.length).toBe(0);
    expect(element.log.slice(-2)).toEqual(['unload', 'load']);
  });
});

describe('a take the system paused (a phone call, the lock screen)', () => {
  async function systemPaused() {
    const ctx = setup({}, [granted('link-1', 300_000), granted('link-2', 700_000)]);
    await ctx.playback.start();
    ctx.element.loaded(20);
    ctx.element.pause(); // not through the app
    ctx.clock.now = 400_000;
    return ctx;
  }

  it('does not start by a jump past the loaded part', async () => {
    const { element, playback } = await systemPaused();
    await playback.seek(90);
    element.loaded(20);
    expect(element.src).toBe('link-2');
    expect(element.currentTime).toBe(90);
    expect(element.paused).toBe(true);
  });

  it('does not start when the expired link reports an error', async () => {
    const { element, playback } = await systemPaused();
    element.error = { code: 2 };
    await playback.recover();
    expect(element.src).toBe('link-2');
    expect(element.paused).toBe(true);
  });
});
