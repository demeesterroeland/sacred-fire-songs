// Story 4.6.11 (#849) — testing/bdd/features/recording/private-takes-immediately.feature
import { Given, When, Then } from '@cucumber/cucumber';
import { QueryClient, QueryObserver, focusManager } from '@tanstack/react-query';
import assert from 'node:assert/strict';
import { refetchSongRecordingsOnReturn } from '../../../../lib/player/refreshOnReturn';
import { createTakePlayback } from '../../../../lib/player/takePlayback';
import type { RecordingLink } from '../../../../lib/player/recordingAccess';
import { FakeTakeElement } from '../../support/fakeTakeElement';

interface State {
  isPublic: boolean;
  list: string[];
  message: string | null;
  element: FakeTakeElement;
  playback: ReturnType<typeof createTakePlayback>;
}

const states = new WeakMap<object, State>();
const st = (w: object): State => states.get(w)!;

/** A guest looking at one take; storage answers from the take's visibility at the moment of asking. */
function open(world: object) {
  const element = new FakeTakeElement();
  const state = { isPublic: true, list: ['Take 1'], message: null, element } as State;
  state.playback = createTakePlayback({ id: 't1', isOwner: false, path: 'o/t1.webm' }, element, {
    requestLink: async (): Promise<RecordingLink> =>
      state.isPublic ? { status: 'ok', url: 'link', expiresAt: 300_000 } : { status: 'denied' },
    isOnline: () => true,
    now: () => 0,
    onDenied: () => {
      state.list = [];
      state.message = 'no longer available';
    },
    onUnreachable: () => {},
  });
  states.set(world, state);
}

Given('a guest has a song page open with a public recording', function (this: object) {
  open(this);
});

Given('a recording is still public', function (this: object) {
  open(this);
});

Given('the owner makes that recording private', function (this: object) {
  st(this).isPublic = false;
});

When('the guest presses play', async function (this: object) {
  await st(this).playback.start();
});

When('a guest plays, pauses and seeks', async function (this: object) {
  const { playback, element } = st(this);
  await playback.start();
  element.loaded();
  playback.pause();
  await playback.seek(30);
  await playback.start();
});

Then('the recording does not play', function (this: object) {
  assert.equal(st(this).element.log.includes('play'), false);
});

Then('it disappears from the list with a message that it is no longer available', function (this: object) {
  assert.deepEqual(st(this).list, []);
  assert.equal(st(this).message, 'no longer available');
});

Then('playback works as before', function (this: object) {
  const { element, list } = st(this);
  assert.equal(element.paused, false);
  assert.equal(element.currentTime, 30);
  assert.equal(element.src, 'link');
  assert.deepEqual(list, ['Take 1']);
});

When('the guest returns to the tab', async function (this: object) {
  const state = st(this);
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 0 } } });
  const queryKey = ['song-recordings', 'v1'];
  client.mount();
  client.setQueryData(queryKey, state.list, { updatedAt: Date.now() - 10_000 });
  const unsubscribe = new QueryObserver(client, {
    queryKey,
    // The list a guest gets: only takes that are public at that moment.
    queryFn: async () => (state.isPublic ? ['Take 1'] : []),
    refetchOnWindowFocus: refetchSongRecordingsOnReturn,
  }).subscribe(() => {});
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  await new Promise((resolve) => setTimeout(resolve, 0));
  state.list = client.getQueryData<string[]>(queryKey)!;
  unsubscribe();
  client.unmount();
  client.clear();
  focusManager.setFocused(undefined);
});

Then('the recording is no longer in the list', function (this: object) {
  assert.deepEqual(st(this).list, []);
});
