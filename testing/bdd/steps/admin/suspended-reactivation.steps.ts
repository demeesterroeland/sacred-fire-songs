import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { reactivateUser, type SuspensionDeps, type SuspensionResult } from '../../../../lib/admin/userSuspension';

// Story 3.6.12 (#847): @unit steps. The database function that links is exercised by the @seed scenarios.

const TARGET = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';

interface State {
  linkCalls: Array<{ name: string; args: unknown }>;
  result?: SuspensionResult;
}

const state = new WeakMap<object, State>();

Given('a suspended account that recordings credit by e-mail address', function (this: object) {
  state.set(this, { linkCalls: [] });
});

When('an admin reactivates that account', async function (this: object) {
  const s = state.get(this)!;
  s.result = await reactivateUser({
    targetId: TARGET,
    userClient: { rpc: async () => ({ data: null, error: null }) } as unknown as SuspensionDeps['userClient'],
    adminClient: {
      auth: { admin: { updateUserById: async () => ({ error: null }) } },
      rpc: async (name: string, args: unknown) => {
        s.linkCalls.push({ name, args });
        return { data: 1, error: null };
      },
    } as unknown as SuspensionDeps['adminClient'],
  });
});

Then('the recordings that credit the address are linked to it', function (this: object) {
  const s = state.get(this)!;
  assert.deepEqual(s.result, { ok: true });
  assert.deepEqual(s.linkCalls, [{ name: 'fn_link_credited_recordings', args: { p_user_id: TARGET } }]);
});
