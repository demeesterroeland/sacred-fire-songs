import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';

// Story 3.6.12 (#847): @seed steps. "Tester" is the seeded expert, renamed for the scenario; the
// member who searches, records and shares is the seeded member.

const OWNER_EMAIL = 'member@sfs.example';
const TESTER_EMAIL = 'expert@sfs.example';

interface State {
  results?: { id: string }[];
}

const state = new WeakMap<object, State>();
function getState(world: object): State {
  if (!state.has(world)) state.set(world, {});
  return state.get(world)!;
}

async function setStatus(status: 'active' | 'suspended'): Promise<void> {
  const db = await seedDb();
  await db.query('UPDATE public.profiles SET status = $2 WHERE id = $1', [await profileIdByEmail(TESTER_EMAIL), status]);
}

Given('"Tester" is a member', async function () {
  const db = await seedDb();
  await db.query(`UPDATE public.profiles SET full_name = 'Tester' WHERE id = $1`, [await profileIdByEmail(TESTER_EMAIL)]);
});

Given('"Tester" is suspended', async function () {
  await setStatus('suspended');
});

When('a member searches for "Tester" in the singer or the share dialog', async function (this: object) {
  getState(this).results = await queryAsUser<{ id: string }>(
    await profileIdByEmail(OWNER_EMAIL),
    `SELECT id FROM public.search_users_for_sharing('Tester')`,
  );
});

Then('"Tester" is not in the results', async function (this: object) {
  assert.deepEqual(getState(this).results, []);
});
