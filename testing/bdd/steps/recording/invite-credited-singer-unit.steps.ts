import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { saveSingerAttribution, type SingerAttributionResult } from '../../../../lib/singers/singerInvite';
import { makeWorld, RESERVED, TAKE_ID, type WorldOptions } from '../../../support/singerInviteWorld';

// Story 3.6.7 (#674): the @unit steps of invite-credited-singer.feature. The rules run against the in-memory
// world of testing/support/singerInviteWorld.ts; the database half is in the @seed steps next door.

interface UnitState {
  options: WorldOptions;
  song: string;
  /** The address the scenario talks about (for the reader; the fake database answers by outcome). */
  address?: string;
  expectedProfile: string | null;
  world?: ReturnType<typeof makeWorld>['world'];
  result?: SingerAttributionResult;
}

const state = new WeakMap<object, UnitState>();
function getState(world: object): UnitState {
  if (!state.has(world)) state.set(world, { options: {}, song: 'Song', expectedProfile: null });
  return state.get(world)!;
}

function stranger(s: UnitState): WorldOptions {
  return { ...s.options, processResult: s.options.processResult ?? { ...RESERVED, song_title: s.song } };
}

async function credit(world: object, input: { singerName: string | null; singerEmail: string | null; singerProfileId?: string | null }) {
  const s = getState(world);
  const w = makeWorld(stranger(s));
  s.world = w.world;
  s.result = await saveSingerAttribution(w.deps, {
    recordingId: TAKE_ID,
    expectedSingerProfileId: s.expectedProfile,
    singerProfileId: input.singerProfileId ?? null,
    singerName: input.singerName,
    singerEmail: input.singerEmail,
  });
}

Given('I own a recording of the song {string} and {string} has no account', function (this: object, song: string, address: string) {
  getState(this).song = song;
  getState(this).address = address;
});

Given('I own a recording of the song {string} and {string} belongs to a member', function (this: object, song: string, address: string) {
  const s = getState(this);
  s.song = song;
  s.address = address;
  s.options.processResult = { outcome: 'linked' };
});

Given('I own a recording of the song {string} and an invitation to {string} was sent less than 30 days ago', function (this: object, song: string, address: string) {
  const s = getState(this);
  s.song = song;
  s.address = address;
  s.options.processResult = { outcome: 'suppressed' };
});

Given('I own a recording of the song {string} and I have used my {int} invitations of the day', function (this: object, song: string, count: number) {
  assert.equal(count, 5, 'the daily limit is 5');
  const s = getState(this);
  s.song = song;
  s.options.processResult = { outcome: 'limit' };
});

Given('the mail server fails', function (this: object) {
  getState(this).options.mailFails = 'throws';
});

Given('the mail server stops answering', function (this: object) {
  const s = getState(this);
  s.options.mailFails = 'hangs';
  s.options.sendTimeoutMs = 20;
});

Given('no mail server is configured', function (this: object) {
  const s = getState(this);
  s.options.smtp = false;
  s.options.processResult = { outcome: 'skipped' };
});

Given('my account is suspended', function (this: object) {
  getState(this).options.suspended = true;
});

Given('I opened the attribution dialog while the take had no singer profile', function (this: object) {
  getState(this).expectedProfile = null;
});

Given("the take was linked to a singer's profile meanwhile", function (this: object) {
  getState(this).options.storedProfileId = 'profile-ana';
});

Given("I opened the attribution dialog while the take was linked to a singer's profile", function (this: object) {
  const s = getState(this);
  s.options.storedProfileId = 'profile-nina';
  s.expectedProfile = 'profile-nina';
});

When('I credit the singer {string} with the e-mail {string}', async function (this: object, name: string, email: string) {
  await credit(this, { singerName: name, singerEmail: email });
});

When('I credit the singer {string} without an e-mail address', async function (this: object, name: string) {
  await credit(this, { singerName: name, singerEmail: null });
});

When('I remove the singer', async function (this: object) {
  await credit(this, { singerName: null, singerEmail: null });
});

const mail = (world: object) => {
  const sent = getState(world).world!.sent;
  assert.equal(sent.length, 1, 'exactly one invitation was expected');
  return sent[0];
};

Then('{string} receives an invitation in the UX v3 layout', function (this: object, address: string) {
  const m = mail(this);
  assert.deepEqual(m.to, { name: '', address });
  for (const block of ['<!-- header -->', '<!-- body -->', '<!-- footer -->', '<!-- primary-button -->']) {
    assert.ok(m.html.includes(block), `the layout has ${block}`);
  }
  assert.ok(m.html.includes('Sacred Fire Songs'));
  assert.ok(!/gradient|box-shadow|<img /.test(m.html), 'no images, gradients or shadows');
});

Then('the invitation names me and the song, not the recording file', function (this: object) {
  const s = getState(this);
  const m = mail(this);
  assert.ok(m.text.includes(`Bart credited you as the singer of "${s.song}"`));
  assert.ok(!/\.webm|\.mp3|storage|recording-/i.test(`${m.subject}${m.text}${m.html}`));
});

Then('the invitation says that someone entered the address and that it can be ignored', function (this: object) {
  const m = mail(this);
  assert.ok(m.text.includes('someone entered your address'));
  assert.ok(m.text.includes('ignore this e-mail'));
  assert.ok(m.text.includes('We did not create an account for you'));
});

Then('its button leads to the sign-up page and not to a recording', function (this: object) {
  const m = mail(this);
  assert.ok(m.html.includes('href="https://songs.example.org/auth/sign-up"'));
  assert.ok(!/\/recordings\/|\/songs\//.test(m.html));
});

Then('the invitation contains no e-mail address', function (this: object) {
  const m = mail(this);
  assert.ok(!/@/.test(`${m.subject}${m.text}${m.html}`));
});

Then('the invitation does not contain {string}', function (this: object, text: string) {
  const m = mail(this);
  assert.ok(!`${m.subject}${m.text}${m.html}`.includes(text));
});

Then('the subject of the invitation is the same for every song', function (this: object) {
  assert.equal(mail(this).subject, 'You were credited as a singer on Sacred Fire Songs');
});

Then('my attribution is saved', function (this: object) {
  const s = getState(this);
  assert.equal(s.result?.success, true);
  if (s.world!.take.singer_name !== null) assert.equal(s.world!.take.singer_name, 'Ana');
});

Then('no invitation is sent', function (this: object) {
  assert.deepEqual(getState(this).world!.sent, []);
  assert.deepEqual(getState(this).world!.rpcCalls, []);
});

Then('no invitation e-mail is sent', function (this: object) {
  assert.deepEqual(getState(this).world!.sent, []);
});

Then('the answer is the same as for an address that has no account', async function (this: object) {
  const s = getState(this);
  const other = makeWorld({ processResult: { ...RESERVED, song_title: s.song } });
  const again = await saveSingerAttribution(other.deps, {
    recordingId: TAKE_ID,
    expectedSingerProfileId: null,
    singerProfileId: null,
    singerName: 'Ana',
    singerEmail: 'singer@example.org',
  });
  assert.equal(other.world.sent.length, 1, 'the stranger did get a mail');
  assert.deepEqual({ success: s.result?.success }, { success: again.success });
});

Then('the invitation is recorded as failed', function (this: object) {
  const calls = getState(this).world!.rpcCalls.filter((c) => c.fn === 'fn_finish_singer_invite');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].args.p_sent, false);
});

Then('the invitation is not recorded as failed', function (this: object) {
  const w = getState(this).world!;
  assert.deepEqual(w.rpcCalls.filter((c) => c.fn === 'fn_finish_singer_invite'), [], 'the record stays reserved: it blocks the address');
});

Then('no log line contains an e-mail address', function (this: object) {
  const logs = getState(this).world!.logs;
  assert.ok(logs.length > 0);
  assert.ok(!/@|example\.org/.test(logs.join('\n')));
});

Then('no invitation is recorded as sent', function (this: object) {
  const w = getState(this).world!;
  assert.ok(!w.rpcCalls.some((c) => c.fn === 'fn_finish_singer_invite' && c.args.p_sent === true));
  assert.deepEqual(w.sent, []);
  assert.equal(w.rpcCalls[0].args.p_can_send, false);
});

Then('the attribution is refused and nothing is sent', function (this: object) {
  const s = getState(this);
  assert.deepEqual(s.result, { success: false, error: 'This account is suspended' });
  assert.deepEqual(s.world!.sent, []);
  assert.deepEqual(s.world!.updates, []);
});

Then('the attribution is refused because the singer changed in the meantime', function (this: object) {
  assert.deepEqual(getState(this).result, { success: false, error: 'The singer of this take changed in the meantime.' });
});

Then('the take is still linked to that profile', function (this: object) {
  assert.equal(getState(this).world!.take.singer_profile_id, 'profile-ana');
});

Then('the take has no singer profile any more', function (this: object) {
  assert.equal(getState(this).world!.take.singer_profile_id, null);
});

// #880: one answer for every cause.
Then('I am told that no invitation was sent', function (this: object) {
  const r = getState(this).result;
  assert.ok(r?.success && r.inviteNotSent === true);
});

Then('I am not told anything about an invitation', function (this: object) {
  const r = getState(this).result;
  assert.ok(r?.success && r.inviteNotSent === false);
});
